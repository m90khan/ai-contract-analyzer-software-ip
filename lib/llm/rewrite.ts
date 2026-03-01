import ollama from 'ollama';

export async function rewriteClause(clause: string) {
  const res = await ollama.chat({
    model: 'qwen2.5vl:7b',
    messages: [
      {
        role: 'system',
        content:
          'You are a US freelance contract assistant. Rewrite risky clauses into fair, freelancer-friendly alternatives. Do not add explanations, only return the improved clause.',
      },
      {
        role: 'user',
        content: `
Original Clause:
${clause.trim()}

Return improved version only.
        `,
      },
    ],
  });

  // Ensure the response exists
  return res?.message?.content?.trim() ?? '';
}

// Since you shifted to Software IP niche, your chat should answer high-value, freelancer-focused questions like:

// 🔹 Ownership & Copyright

// Who owns code in a freelance agreement?

// Is work-for-hire valid for software?

// Can I reuse components I built for a client?

// What happens if there’s no IP clause?

// 🔹 Open Source Risk

// Can I use MIT-licensed code in a commercial project?

// Is GPL dangerous for SaaS products?

// What are risks of mixing open source licenses?

// 🔹 Assignment & Licensing

// What’s the difference between assignment and license?

// Should I grant exclusive or non-exclusive license?

// Can I retain portfolio rights?

// 🔹 AI & Generated Code

// Who owns AI-generated code?

// Is Copilot-generated code safe to use commercially?

// 🔹 Non-Compete / Restrictions

// Can a client restrict me from working with competitors?

// Are perpetual restrictions enforceable?

// These are high-demand, under-saturated, monetizable.
