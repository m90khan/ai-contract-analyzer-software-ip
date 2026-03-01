// lib/llm/analyze.ts
import ollama from 'ollama';

interface RiskItem {
  clause: string;
  risk_level: 'Low' | 'Medium' | 'High';
  explanation: string;
  suggestion: string;
}

interface ContractAnalysis {
  mode: 'contract';
  overall_risk_score: number;
  risks: RiskItem[];
  summary: string;
  confidence: number;
}

interface ChatAdvisory {
  mode: 'chat';
  answer: string;
  key_points: string[];
  practical_advice: string;
  risk_level: 'Low' | 'Medium' | 'High';
  confidence: number;
}

type AnalysisResult = ContractAnalysis | ChatAdvisory;

export async function analyzeContract(
  input: string,
  context: string,
  mode: 'contract' | 'chat',
): Promise<AnalysisResult> {
  const systemPrompt =
    mode === 'contract'
      ? `
You are a US Software Intellectual Property expert specializing in freelance contracts.

Analyze the contract:
- Identify risky clauses
- Score risk from 1–10
- Provide explanations
- Suggest safer rewrites

Return ONLY valid JSON.
`
      : `
You are a US Software Intellectual Property expert advising freelance developers.

Answer the question clearly.
- Provide structured explanation
- Highlight legal risks
- Give practical advice
- Be concise but complete

Return ONLY valid JSON.
`;

  const userPrompt =
    mode === 'contract'
      ? `
Context:
${context}

Contract:
${input}

Return JSON:

{
  "mode": "contract",
  "overall_risk_score": number,
  "risks": [
    {
      "clause": string,
      "risk_level": "Low" | "Medium" | "High",
      "explanation": string,
      "suggestion": string
    }
  ],
  "summary": string,
  "confidence": number
}
`
      : `
Context:
${context}

Question:
${input}

Return JSON:

{
  "mode": "chat",
  "answer": string,
  "key_points": string[],
  "practical_advice": string,
  "risk_level": "Low" | "Medium" | "High",
  "confidence": number
}
`;

  const response = await ollama.chat({
    model: 'qwen2.5vl:7b',
    format: 'json',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  return JSON.parse(response.message.content);
}
