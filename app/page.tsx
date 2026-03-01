'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Upload from '@/components/Upload';
import { RiskPanel } from '@/components/RiskPanel';
import { ContractHeatmap } from '@/components/ContractHeatmap';
import { Button } from '@/components/ui/button';

/* ================================
   TYPES
================================ */

interface RiskItem {
  clause: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  start_index: number;
  end_index: number;
}

interface ContractAnalysis {
  mode: 'contract';
  risks: RiskItem[];
  payment_terms: string;
  ip_ownership: string;
  termination: string;
  unfair_clauses: string[];
  overall_risk_score: number;
  confidence: number;
  contractText?: string;
}

interface ChatAnalysis {
  mode: 'chat';
  answer: string;
  key_points: string[];
  practical_advice: string;
  risk_level: 'Low' | 'Medium' | 'High';
  confidence: number;
}

/* ================================
   COMPONENT
================================ */

export default function HomePage() {
  const [contractAnalysis, setContractAnalysis] = useState<ContractAnalysis | null>(null);

  const [question, setQuestion] = useState<string>('');
  const [chatAnalysis, setChatAnalysis] = useState<ChatAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const [contractText, setContractText] = useState<string>('');
  const [selectedRedline, setSelectedRedline] = useState<string | null>(null);
  const [rewriteText, setRewriteText] = useState<string | null>(null);
  const [isAnalyzing, SetIsAnalyzing] = useState(false);

  /* ================================
     CONTRACT UPLOAD
  ================================= */

  async function handleAnalyze(file: File) {
    const form = new FormData();
    form.append('file', file);
    SetIsAnalyzing(true);
    const res = await fetch('/api/analyze', {
      method: 'POST',
      body: form,
    });

    const data = await res.json();

    setChatAnalysis(null); // clear chat mode
    setContractAnalysis(data);
    setContractText(data.contractText || '');
    SetIsAnalyzing(false);
  }

  /* ================================
     REDLINE
  ================================= */

  async function handleRedline(clause: string) {
    const res = await fetch('/api/redline', {
      method: 'POST',
      body: JSON.stringify({ clause }),
    });

    const data = await res.json();
    setSelectedRedline(data.redline);
    console.log({ selectedRedline: data }); // TOBE CORECTED
    setRewriteText(data.rewrite);
  }

  /* ================================
     CHAT QUESTION
  ================================= */

  async function handleAskQuestion() {
    if (!question.trim()) return;
    setLoading(true);
    const res = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ question: question.trim() }),
    });

    const data = await res.json();

    setContractAnalysis(null); // clear contract mode
    setChatAnalysis(data); // <-- IMPORTANT FIX
    // console.log({ data });
    // setQuestion('');
    setLoading(false);
  }

  /* ================================
     UI
  ================================= */
  console.log({ contractAnalysis });
  return (
    <div className='min-h-screen bg-gray-50 p-8'>
      <div className='max-w-7xl mx-auto space-y-8'>
        {/* HEADER */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className='text-3xl font-bold'>AI Freelance Contract Analyzer</h1>
          <p className='text-gray-500 mt-2'>
            Upload a contract or ask software IP questions.
          </p>
        </motion.div>

        {/* ========================
            UPLOAD SECTION
        ======================== */}
        <Upload onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />

        {/* ========================
            CHAT SECTION
        ======================== */}
        <div className='bg-white rounded-2xl shadow p-6'>
          <h2 className='font-semibold mb-3'>Ask a Software IP Question</h2>

          <div className='flex gap-2'>
            <input
              type='text'
              placeholder='e.g., Can I release my project under MIT?'
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className='flex-1 border rounded px-3 py-2'
            />
            <Button
              onClick={handleAskQuestion}
              disabled={loading}
              variant={'outline'}
              className='px-4 py-5 bg-black text-white rounded'
            >
              {loading ? 'Searching' : 'Ask'}
            </Button>
          </div>

          {/* CHAT RESULT */}
          {chatAnalysis && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='mt-6 space-y-4'
            >
              <div className='border rounded p-4 bg-gray-50'>
                <h3 className='font-medium mb-2'>Question</h3>
                <p>{question}</p>
              </div>
              <div className='border rounded p-4 bg-gray-50'>
                <h3 className='font-medium mb-2'>Answer</h3>
                <p>{chatAnalysis.answer}</p>
              </div>
              <div>
                <h4 className='font-medium mb-2'>Key Points</h4>
                <ul className='list-disc ml-6 text-sm space-y-1'>
                  {chatAnalysis.key_points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className='border-t pt-4 text-sm'>
                <p>
                  <strong>Practical Advice:</strong> {chatAnalysis.practical_advice}
                </p>
                <p className='mt-2'>
                  <strong>Risk Level:</strong> {chatAnalysis.risk_level}
                </p>
                <p>
                  <strong>Confidence:</strong>{' '}
                  {(chatAnalysis.confidence * 100).toFixed(0)}%
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* ========================
            CONTRACT ANALYSIS
        ======================== */}
        <AnimatePresence>
          {contractAnalysis && contractAnalysis.risks.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8'
            >
              <div className='bg-white rounded-2xl shadow p-4'>
                <h2 className='font-semibold mb-4'>Contract Heatmap</h2>
                <ContractHeatmap text={contractText} risks={contractAnalysis.risks} />
              </div>

              <div className='bg-white rounded-2xl shadow p-4 space-y-6'>
                <h2 className='font-semibold'>Risk Analysis</h2>

                <div>
                  <strong>Overall Risk:</strong> {contractAnalysis.overall_risk_score}/10
                </div>

                <div>
                  <strong>Confidence:</strong>{' '}
                  {(contractAnalysis.confidence * 100).toFixed(0)}%
                </div>

                <RiskPanel data={contractAnalysis} onRedline={handleRedline} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ========================
            REDLINE MODAL
        ======================== */}
        <AnimatePresence>
          {selectedRedline && (
            <motion.div className='fixed inset-0 bg-black/40 flex items-center justify-center'>
              <div className='bg-white rounded-xl p-6 w-full max-w-3xl space-y-4'>
                <h3 className='text-lg font-semibold'>Redline Comparison</h3>

                <div
                  dangerouslySetInnerHTML={{ __html: selectedRedline }}
                  className='border p-4 text-sm'
                />

                <p className='text-sm'>
                  <strong>Suggested Rewrite:</strong> {rewriteText}
                </p>

                <button
                  onClick={() => setSelectedRedline(null)}
                  className='px-4 py-2 bg-black text-white rounded'
                >
                  Close
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DISCLAIMER */}
        <div className='text-xs text-gray-400 text-center pt-10'>
          AI-generated analysis for informational purposes only.
        </div>
      </div>
    </div>
  );
}
