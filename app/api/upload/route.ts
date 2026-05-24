import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { fileBase64, fileName, fileType, userId } = await request.json();

    if (!fileBase64 || !fileName || !userId) {
      return NextResponse.json({ error: 'Missing file data or userId' }, { status: 400 });
    }

    // Initialize Supabase with service role key
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const fileId = Date.now();
    const filePath = `${userId}/${fileId}-${fileName}`;

    // Convert base64 to binary
    const binaryString = atob(fileBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, bytes, {
        contentType: fileType || 'application/octet-stream',
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    // Get public URL
    const { data: publicData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);

    // Create document record in database
    const { data: docData, error: dbError } = await supabase
      .from('documents')
      .insert({
        user_id: userId,
        file_name: fileName,
        file_url: publicData.publicUrl,
        status: 'uploaded',
        created_at: new Date().toISOString(),
      })
      .select();

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      documentId: docData[0].id,
      documentUrl: publicData.publicUrl,
      fileName: filePath,
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Upload error:', errorMsg);
    return NextResponse.json({ error: `Internal server error: ${errorMsg}` }, { status: 500 });
  }
}
