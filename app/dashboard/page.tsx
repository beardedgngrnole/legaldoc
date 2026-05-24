'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Document {
  id: string;
  file_name: string;
  file_url: string;
  status: string;
  summary: string;
  key_parties: string[];
  obligations: string[];
  risks: string[];
  payment_terms: string;
  dates: any;
  red_flags: string[];
  confidence_score: number;
  created_at: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [activeTab, setActiveTab] = useState<'upload' | 'archive'>('upload');
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Load userId and fetch documents on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (!storedUserId) {
      router.push('/auth/login');
      return;
    }
    setUserId(storedUserId);
    fetchDocuments(storedUserId);
  }, [router]);

  // Fetch documents (with optional search)
  const fetchDocuments = async (uid: string, query = '') => {
    setLoading(true);
    try {
      const url = new URL('/api/documents', window.location.origin);
      if (query) url.searchParams.append('q', query);
      
      const response = await fetch(url, {
        headers: { 'x-user-id': uid },
      });

      if (!response.ok) throw new Error('Failed to fetch documents');
      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error('Error fetching documents:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (userId) {
      fetchDocuments(userId, query);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const fileBase64 = reader.result?.toString().split(',')[1];

        try {
          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileBase64,
              fileName: file.name,
              fileType: file.type,
              userId,
            }),
          });

          if (!uploadResponse.ok) {
            const errorData = await uploadResponse.json();
            throw new Error(errorData.error || 'Upload failed');
          }

          const uploadData = await uploadResponse.json();
          const { documentUrl, documentId } = uploadData;

          // Extract with Claude
          setExtracting(true);
          const extractResponse = await fetch('/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              documentUrl,
              documentId,
              userId,
            }),
          });

          if (!extractResponse.ok) {
            const errorData = await extractResponse.json();
            throw new Error(errorData.error || 'Extraction failed');
          }

          // Refresh documents list
          await fetchDocuments(userId);
          setError('');
          // Reset file input
          const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
          if (fileInput) fileInput.value = '';
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
          setExtracting(false);
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setUploading(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('userId');
    router.push('/auth/login');
  };

  if (!userId) {
    return <div className="flex items-center justify-center min-h-screen bg-slate-900">Loading...</div>;
  }

  const filteredDocs = documents;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">LegalDoc</h1>
          <button onClick={handleSignOut} className="text-slate-300 hover:text-white text-sm">
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Plan Info */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-2">Your Plan</h2>
          <p className="text-blue-400 font-semibold">Professional - $199/month</p>
          <p className="text-slate-400 text-sm">100 documents remaining</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-900/20 border border-red-500 text-red-300 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-slate-700">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-3 font-medium border-b-2 transition ${
              activeTab === 'upload'
                ? 'text-blue-400 border-blue-400'
                : 'text-slate-400 border-transparent hover:text-slate-300'
            }`}
          >
            Upload New Document
          </button>
          <button
            onClick={() => setActiveTab('archive')}
            className={`px-4 py-3 font-medium border-b-2 transition ${
              activeTab === 'archive'
                ? 'text-blue-400 border-blue-400'
                : 'text-slate-400 border-transparent hover:text-slate-300'
            }`}
          >
            Document Archive ({documents.length})
          </button>
        </div>

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-12">
            <label className="cursor-pointer block">
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={uploading || extracting}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
              />
              <div className="border-2 border-dashed border-slate-600 rounded-lg p-12 text-center hover:border-blue-500 transition">
                <p className="text-slate-300 mb-2">
                  {uploading ? 'Uploading...' : extracting ? 'Extracting...' : 'Drag & drop or click to upload'}
                </p>
                <p className="text-slate-500 text-sm">PDF, DOC, or image files</p>
              </div>
            </label>
          </div>
        )}

        {/* Archive Tab */}
        {activeTab === 'archive' && (
          <div className="space-y-6">
            {/* Search */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <input
                type="text"
                placeholder="Search by filename or content..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Documents List */}
            {loading ? (
              <div className="text-center text-slate-400 py-8">Loading documents...</div>
            ) : filteredDocs.length === 0 ? (
              <div className="text-center text-slate-400 py-8">
                {searchQuery ? 'No documents match your search.' : 'No documents uploaded yet.'}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDocs.map((doc) => (
                  <div key={doc.id} className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
                    {/* Document Header */}
                    <button
                      onClick={() => setExpandedDocId(expandedDocId === doc.id ? null : doc.id)}
                      className="w-full px-6 py-4 text-left hover:bg-slate-700/50 transition flex items-start justify-between"
                    >
                      <div className="flex-1">
                        <p className="text-white font-semibold">{doc.file_name}</p>
                        <p className="text-slate-400 text-sm mt-1">{doc.summary}</p>
                        <p className="text-slate-500 text-xs mt-2">
                          {new Date(doc.created_at).toLocaleDateString()} • Confidence: {(doc.confidence_score * 100).toFixed(0)}%
                        </p>
                      </div>
                      <span className="text-slate-400 ml-4">
                        {expandedDocId === doc.id ? '−' : '+'}
                      </span>
                    </button>

                    {/* Expanded Details */}
                    {expandedDocId === doc.id && (
                      <div className="bg-slate-700/30 border-t border-slate-700 px-6 py-4 space-y-4">
                        {doc.key_parties && doc.key_parties.length > 0 && (
                          <div>
                            <h4 className="text-blue-300 font-semibold mb-2">Key Parties</h4>
                            <ul className="text-slate-300 text-sm space-y-1">
                              {doc.key_parties.map((party, idx) => (
                                <li key={idx}>• {party}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {doc.obligations && doc.obligations.length > 0 && (
                          <div>
                            <h4 className="text-blue-300 font-semibold mb-2">Obligations</h4>
                            <ul className="text-slate-300 text-sm space-y-1">
                              {doc.obligations.map((obl, idx) => (
                                <li key={idx}>• {obl}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {doc.risks && doc.risks.length > 0 && (
                          <div>
                            <h4 className="text-yellow-400 font-semibold mb-2">Risks</h4>
                            <ul className="text-slate-300 text-sm space-y-1">
                              {doc.risks.map((risk, idx) => (
                                <li key={idx}>• {risk}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {doc.red_flags && doc.red_flags.length > 0 && (
                          <div>
                            <h4 className="text-red-400 font-semibold mb-2">Red Flags</h4>
                            <ul className="text-slate-300 text-sm space-y-1">
                              {doc.red_flags.map((flag, idx) => (
                                <li key={idx}>• {flag}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {doc.payment_terms && (
                          <div>
                            <h4 className="text-blue-300 font-semibold mb-2">Payment Terms</h4>
                            <p className="text-slate-300 text-sm">{doc.payment_terms}</p>
                          </div>
                        )}

                        {doc.dates && Object.keys(doc.dates).length > 0 && (
                          <div>
                            <h4 className="text-blue-300 font-semibold mb-2">Dates</h4>
                            <div className="text-slate-300 text-sm space-y-1">
                              {Object.entries(doc.dates).map(([key, value]: [string, any]) => (
                                value !== 'not found' && (
                                  <p key={key}>
                                    <span className="text-slate-400">{key}:</span> {value}
                                  </p>
                                )
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
