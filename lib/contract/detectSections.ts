export function splitIntoSections(text: string) {
  const sections = text.split(/\n(?=[A-Z][A-Z\s]{3,})/g);
  return sections.filter((s) => s.length > 200);
}
