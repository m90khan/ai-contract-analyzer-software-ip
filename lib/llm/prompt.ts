export function buildPrompt(contract: string, context: string) {
  return `
You are a US freelance contract risk analyzer specialized in software copyright and intellectual property.

Instructions:
- Only respond in valid JSON.
- Analyze the contract using the reference material provided.
- Highlight risks, payment terms, IP ownership, termination clauses, and unfair clauses.
- Assign severity as "low", "medium", or "high".
- Provide an overall risk score from 1 (low risk) to 10 (high risk).
- Include a confidence score from 0 to 100 for your assessment.
- Do not include any explanations outside the JSON.

CONTRACT:
${contract.trim()}

REFERENCE MATERIAL:
${context.trim()}

Return JSON like this:

{
  "risks": [
    {
      "clause": "",
      "reason": "",
      "severity": "low|medium|high"
    }
  ],
  "payment_terms": "",
  "ip_ownership": "",
  "termination": "",
  "unfair_clauses": [],
  "overall_risk_score": 1-10,
  "confidence": 0-100
}
`;
}
