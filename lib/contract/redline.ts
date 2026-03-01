import { diffWords } from 'diff';

export function generateRedline(original: string, revised: string) {
  const differences = diffWords(original, revised);

  return differences
    .map((part, index) => {
      if (part.added) {
        return `<span style="background-color:#d4f8d4;">${part.value}</span>`;
      }
      if (part.removed) {
        return `<span style="background-color:#f8d4d4;text-decoration:line-through;">${part.value}</span>`;
      }
      return part.value;
    })
    .join('');
}
