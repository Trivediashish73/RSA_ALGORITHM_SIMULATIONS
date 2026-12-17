import katex from 'katex';

interface MathFormulaProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathFormula({ tex, displayMode = false, className = '' }: MathFormulaProps) {
  const html = katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: false,
  });

  return (
    <span
      className={className}
      // KaTeX generates sanitized math markup from pure LaTeX strings
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
