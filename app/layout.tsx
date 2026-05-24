import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LegalDoc - AI Document Summarization for Lawyers',
  description: 'Extract key clauses and summarize legal documents in seconds.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-900 text-slate-100">{children}</body>
    </html>
  );
}
