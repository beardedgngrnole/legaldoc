'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-white">LegalDoc AI</div>
          <div className="space-x-4">
            <Link href="/auth/login" className="text-slate-300 hover:text-white">
              Sign In
            </Link>
            <Link href="/auth/signup" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-20">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Summarize Legal Documents in Seconds
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            AI-powered extraction of key clauses, obligations, and risks. Save 5+ hours per week on document review.
          </p>
          <Link
            href="/auth/signup"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold inline-block"
          >
            Start Free Trial
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-8 mt-20">
          <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
            <div className="text-3xl mb-4">📄</div>
            <h3 className="text-xl font-bold mb-2">Instant Summaries</h3>
            <p className="text-slate-400">Get plain-English summaries of complex contracts in seconds.</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
            <div className="text-3xl mb-4">🚩</div>
            <h3 className="text-xl font-bold mb-2">Red Flag Detection</h3>
            <p className="text-slate-400">Automatically identify risks and unusual clauses.</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
            <div className="text-3xl mb-4">💾</div>
            <h3 className="text-xl font-bold mb-2">Organize & Search</h3>
            <p className="text-slate-400">Save documents by client, deal type, and date for instant retrieval.</p>
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-32">
          <h2 className="text-4xl font-bold text-center mb-16">Simple Pricing</h2>
          <div className="grid grid-cols-3 gap-8">
            {/* Starter */}
            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-2">Starter</h3>
              <p className="text-slate-400 mb-4">5 documents/month</p>
              <p className="text-4xl font-bold mb-6">$49<span className="text-lg text-slate-400">/mo</span></p>
              <button className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded mb-4">
                Choose Plan
              </button>
              <ul className="text-slate-300 space-y-2 text-sm">
                <li>✓ Document extraction</li>
                <li>✓ Key clause identification</li>
                <li>✓ Plain-English summaries</li>
                <li>✓ Email support</li>
              </ul>
            </div>

            {/* Professional */}
            <div className="bg-slate-800 border border-blue-500 p-8 rounded-lg ring-2 ring-blue-500/20">
              <div className="bg-blue-600 text-white px-4 py-1 inline-block rounded text-xs font-bold mb-4">
                MOST POPULAR
              </div>
              <h3 className="text-2xl font-bold mb-2">Professional</h3>
              <p className="text-slate-400 mb-4">100 documents/month</p>
              <p className="text-4xl font-bold mb-6">$199<span className="text-lg text-slate-400">/mo</span></p>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded mb-4 font-semibold">
                Choose Plan
              </button>
              <ul className="text-slate-300 space-y-2 text-sm">
                <li>✓ Everything in Starter</li>
                <li>✓ Client folders & organization</li>
                <li>✓ Advanced risk detection</li>
                <li>✓ CSV export</li>
                <li>✓ Priority support</li>
              </ul>
            </div>

            {/* Enterprise */}
            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-2">Enterprise</h3>
              <p className="text-slate-400 mb-4">Unlimited documents</p>
              <p className="text-4xl font-bold mb-6">$499<span className="text-lg text-slate-400">/mo</span></p>
              <button className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded mb-4">
                Choose Plan
              </button>
              <ul className="text-slate-300 space-y-2 text-sm">
                <li>✓ Everything in Professional</li>
                <li>✓ Unlimited documents</li>
                <li>✓ Team seats (up to 5)</li>
                <li>✓ Custom integrations</li>
                <li>✓ Dedicated account manager</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-20 bg-blue-600/10 border border-blue-500/30 rounded-lg p-12 text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to save 5+ hours per week?</h3>
          <p className="text-slate-300 mb-6">14-day free trial. No credit card required.</p>
          <Link
            href="/auth/signup"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold inline-block"
          >
            Start Free Trial
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-800/50 mt-32 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-400 text-sm">
          © 2026 LegalDoc AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
