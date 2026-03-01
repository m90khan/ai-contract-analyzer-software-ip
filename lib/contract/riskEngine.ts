export function applyRiskHeuristics(text: string) {
  const redFlags = [
    'royalty-free', // losing revenue rights
    'perpetuity', // rights granted forever
    'irrevocable', // cannot revoke assignment
    'without notice', // no warning for changes
    'no additional compensation',
    'assign all rights', // contributor giving all IP away
    'disclaimer of liability', // platform/vendor denies liability
    'open source without grant', // risky license terms
    'derivative works', // restrictions on derivatives
    'exclusive license', // might block your future usage
  ];

  let scoreBoost = 0;

  redFlags.forEach((flag) => {
    if (text.toLowerCase().includes(flag)) {
      scoreBoost += 1;
    }
  });

  return scoreBoost;
}
