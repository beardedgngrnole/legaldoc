import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

interface ExtractionResult {
  summary: string;
  keyParties: string[];
  obligations: string[];
  risks: string[];
  paymentTerms: string;
  dates: { [key: string]: string };
  redFlags: string[];
  confidence_score: number;
}

const EXTRACTION_PROMPT = `You are a legal document analyst. Extract the following information from this legal document and return ONLY valid JSON with no markdown, no code blocks, no explanations — just raw JSON:

{
  "summary": "Brief 2-3 sentence summary of the document",
  "keyParties": ["Party 1", "Party 2"],
  "obligations": ["Obligation 1", "Obligation 2"],
  "risks": ["Risk 1", "Risk 2"],
  "paymentTerms": "Payment terms if any, or 'None specified'",
  "dates": {
    "effectiveDate": "YYYY-MM-DD or 'not found'",
    "expiryDate": "YYYY-MM-DD or 'not found'",
    "signedDate": "YYYY-MM-DD or 'not found'"
  },
  "redFlags": ["Red flag 1", "Red flag 2"],
  "confidence_score": 0.95
}

Be thorough. Extract ALL key information visible in the document.`;

export async function POST(request: NextRequest) {
  try {
    const { documentUrl, documentId, userId } = await request.json();

    if (!documentUrl) {
      return NextResponse.json({ error: 'Missing document URL' }, { status: 400 });
    }

    // Fetch the document
    const fetchResponse = await fetch(documentUrl, { signal: AbortSignal.timeout(15000) });
    if (!fetchResponse.ok) {
      return NextResponse.json({ error: `Failed to fetch document: HTTP ${fetchResponse.status}` }, { status: 400 });
    }

    const buffer = await fetchResponse.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString('base64');
    const contentType = fetchResponse.headers.get('content-type') || '';
    const lowerUrl = documentUrl.toLowerCase();

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    let extractedData: ExtractionResult;

    if (lowerUrl.includes('.pdf') || contentType.includes('pdf')) {
      // Native PDF support in SDK 0.24+
      const message = await anthropic.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'document',
                source: {
                  type: 'base64',
                  media_type: 'application/pdf',
                  data: base64Data,
                },
              } as any,
              {
                type: 'text',
                text: EXTRACTION_PROMPT,
              },
            ],
          },
        ],
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      extractedData = parseClaudeResponse(responseText);

    } else if (lowerUrl.includes('.png') || contentType.includes('image/png')) {
      extractedData = await extractFromImage(anthropic, base64Data, 'image/png');
    } else if (lowerUrl.includes('.gif') || contentType.includes('image/gif')) {
      extractedData = await extractFromImage(anthropic, base64Data, 'image/gif');
    } else if (lowerUrl.includes('.webp') || contentType.includes('image/webp')) {
      extractedData = await extractFromImage(anthropic, base64Data, 'image/webp');
    } else {
      // Default: try as JPEG image
      extractedData = await extractFromImage(anthropic, base64Data, 'image/jpeg');
    }

    // Save to Supabase
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    if (documentId && userId) {
      await supabase
        .from('documents')
        .update({
          status: 'extracted',
          summary: extractedData.summary,
          key_parties: extractedData.keyParties,
          obligations: extractedData.obligations,
          risks: extractedData.risks,
          payment_terms: extractedData.paymentTerms,
          dates: extractedData.dates,
          red_flags: extractedData.redFlags,
          confidence_score: extractedData.confidence_score,
          extracted_at: new Date().toISOString(),
        })
        .eq('id', documentId);
    }

    return NextResponse.json({ success: true, data: extractedData });

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Extract error:', errorMsg);
    return NextResponse.json({ error: `Internal server error: ${errorMsg}` }, { status: 500 });
  }
}

async function extractFromImage(
  anthropic: Anthropic,
  base64Data: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
): Promise<ExtractionResult> {
  const message = await anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: base64Data },
          },
          { type: 'text', text: EXTRACTION_PROMPT },
        ],
      },
    ],
  });

  const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
  return parseClaudeResponse(responseText);
}

function parseClaudeResponse(responseText: string): ExtractionResult {
  try {
    return JSON.parse(responseText);
  } catch {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error(`No valid JSON in response: ${responseText.substring(0, 300)}`);
  }
}
