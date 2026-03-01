'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface RiskItem {
  clause: string;
  reason?: string;
  risk_level: 'Low' | 'Medium' | 'High';
  start_index?: number;
  end_index?: number;
}

interface Props {
  text: string;
  risks: RiskItem[];
}

export function ContractHeatmap({ text, risks }: Props) {
  const segments = useMemo(() => {
    if (!text || !risks || risks.length === 0) {
      return [{ text, severity: null, reason: null }];
    }

    // Compute start/end indices dynamically
    const risksWithIndexes: RiskItem[] = [];
    let searchStart = 0;

    risks.forEach((risk) => {
      const clause = risk.clause;
      const index = text.indexOf(clause, searchStart);
      if (index !== -1) {
        risksWithIndexes.push({
          ...risk,
          start_index: index,
          end_index: index + clause.length,
        });
        searchStart = index + clause.length;
      }
    });

    // Sort by start_index
    const sortedRisks = risksWithIndexes.sort(
      (a, b) => (a.start_index ?? 0) - (b.start_index ?? 0),
    );

    const result: {
      text: string;
      severity: 'low' | 'medium' | 'high' | null;
      reason: string | null;
    }[] = [];

    let currentIndex = 0;

    for (let i = 0; i < sortedRisks.length; i++) {
      const risk = sortedRisks[i];

      if (
        risk.start_index === undefined ||
        risk.end_index === undefined ||
        risk.start_index < 0 ||
        risk.end_index > text.length ||
        risk.start_index >= risk.end_index
      ) {
        continue;
      }

      // Add normal text before risk
      if (risk.start_index > currentIndex) {
        result.push({
          text: text.slice(currentIndex, risk.start_index),
          severity: null,
          reason: null,
        });
      }

      // Add highlighted risk segment
      result.push({
        text: text.slice(risk.start_index, risk.end_index),
        severity: risk.risk_level.toLowerCase() as 'low' | 'medium' | 'high',
        reason: risk.reason ?? risk.clause,
      });

      currentIndex = risk.end_index;
    }

    // Add remaining text
    if (currentIndex < text.length) {
      result.push({
        text: text.slice(currentIndex),
        severity: null,
        reason: null,
      });
    }

    return result;
  }, [text, risks]);

  function getSeverityStyles(severity: 'low' | 'medium' | 'high' | null) {
    if (!severity) return '';
    switch (severity) {
      case 'high':
        return 'bg-red-200 hover:bg-red-300';
      case 'medium':
        return 'bg-yellow-200 hover:bg-yellow-300';
      case 'low':
        return 'bg-green-200 hover:bg-green-300';
      default:
        return '';
    }
  }

  return (
    <div className='relative'>
      {/* Legend */}
      <div className='flex gap-4 text-xs mb-4'>
        <div className='flex items-center gap-1'>
          <span className='w-3 h-3 bg-red-200 rounded' />
          High Risk
        </div>
        <div className='flex items-center gap-1'>
          <span className='w-3 h-3 bg-yellow-200 rounded' />
          Medium Risk
        </div>
        <div className='flex items-center gap-1'>
          <span className='w-3 h-3 bg-green-200 rounded' />
          Low Risk
        </div>
      </div>

      {/* Contract Body */}
      <div className='p-4 border rounded-xl h-[600px] overflow-auto whitespace-pre-wrap leading-7 text-sm bg-white'>
        {segments.map((segment, index) => {
          if (!segment.severity) {
            return <span key={index}>{segment.text}</span>;
          }

          return (
            <motion.span
              key={index}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className={`${getSeverityStyles(
                segment.severity,
              )} px-1 rounded relative group cursor-pointer`}
            >
              {segment.text}

              {/* Tooltip */}
              <span className='absolute left-0 bottom-full mb-2 hidden group-hover:block bg-black text-white text-xs p-2 rounded shadow-lg max-w-xs z-50'>
                {segment.reason}
              </span>
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}
