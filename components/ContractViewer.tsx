'use client';
export function ContractHeatmap({ text, risks }: any) {
  if (!risks) return <pre>{text}</pre>;

  const segments = [];
  let lastIndex = 0;

  risks
    .sort((a: any, b: any) => a.start_index - b.start_index)
    .forEach((risk: any, i: number) => {
      segments.push(
        <span key={`plain-${i}`}>{text.slice(lastIndex, risk.start_index)}</span>,
      );

      const color =
        risk.severity === 'high'
          ? 'bg-red-200'
          : risk.severity === 'medium'
            ? 'bg-yellow-200'
            : 'bg-green-200';

      segments.push(
        <span key={`risk-${i}`} className={`${color} px-1 rounded`}>
          {text.slice(risk.start_index, risk.end_index)}
        </span>,
      );

      lastIndex = risk.end_index;
    });

  segments.push(<span key='end'>{text.slice(lastIndex)}</span>);

  return (
    <div className='p-4 border rounded-xl h-[600px] overflow-auto whitespace-pre-wrap leading-7'>
      {segments}
    </div>
  );
}
