import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from './ui/button';

export function RiskPanel({ data }: any) {
  // Optional: store rewritten clauses per risk
  const [rewrites, setRewrites] = useState<{ [key: number]: string }>({});

  return (
    <div className='space-y-3'>
      <h2 className='font-semibold'>Risk Sections:</h2>

      {data.risks.map((risk: any, i: number) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`p-4 rounded-xl border ${
            risk.severity === 'high'
              ? 'border-red-500 bg-red-50'
              : risk.severity === 'medium'
                ? 'border-yellow-500 bg-yellow-50'
                : 'border-green-500 bg-green-50'
          }`}
        >
          <p className='font-semibold'>{risk.clause}</p>
          <p className='text-sm'>{risk.reason}</p>

          {/* Suggest Rewrite Button */}
          <Button
            onClick={async () => {
              const res = await fetch('/api/rewrite', {
                method: 'POST',
                body: JSON.stringify({ clause: risk.clause }),
              });
              const data = await res.json();
              // store rewritten clause in state
              setRewrites((prev) => ({ ...prev, [i]: data.rewrite }));
            }}
            className='text-xs underline mt-2'
          >
            Suggest Rewrite
          </Button>

          {/* Show rewritten text if available */}
          {rewrites[i] && <p className='mt-2 text-sm text-blue-700'>{rewrites[i]}</p>}
        </motion.div>
      ))}
    </div>
  );
}
