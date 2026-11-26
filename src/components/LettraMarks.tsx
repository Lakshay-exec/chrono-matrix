import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Woodcut 4-petal flower square stamp (matches Lettra preloader, docs logo & footer) */
export const FlowerStampIcon: React.FC<{
  className?: string;
  frame?: number;
  inverted?: boolean;
}> = ({ className = 'w-8 h-8', frame = 3, inverted = false }) => {
  const bg = inverted ? '#f2eeea' : '#191919';
  const fg = inverted ? '#191919' : '#f2eeea';
  const scale = 0.55 + Math.min(3, frame) * 0.15;

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect x="2" y="2" width="60" height="60" rx="4" fill={bg} />
      <g transform={`translate(32 32) scale(${scale}) translate(-32 -32)`}>
        <path
          d="M32 10c4.8 0 8.5 4.2 7.5 9.2-.6 3-3 5.2-5 6.8 2.6-1.2 6.2-3 9.8-1.6 4.6 1.8 6.4 7.2 4 11.4-2.2 4-7.6 5.2-11.4 2.4-2-1.4-3-2.8-3.8-4.4-.2 2.4-.5 5.2-2.2 7.6-2.8 4-8.4 4.2-11.8.8-3.4-3.4-2.8-9.2 1.4-12 1.8-1.2 3.4-1.6 5.4-2-2.8-1-5.8-2-7-5.2-1.8-4.4.8-9.4 5.4-10.6 4.2-1.2 8.2 1.2 9.4 4.8-.6-3.6 1-7.2 4.3-7.2z"
          fill={fg}
        />
        <circle cx="32" cy="32" r="4.5" fill={bg} />
      </g>
    </svg>
  );
};

/** Small star/flower geometric bullet used before footer headings */
export const FooterBulletIcon: React.FC<{ className?: string }> = ({ className = 'w-2.5 h-2.5' }) => (
  <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
    <path d="M8 1.5l1.6 4.1 4.4-.3-2.9 3.3 2.5 3.6-4.2-1L8 15l-1.4-3.8-4.2 1 2.5-3.6L2 5.3l4.4.3z" />
  </svg>
);

/** Official JOYCO studio geometric lockup matching footer credit */
export const JoycoLogo: React.FC<{ className?: string }> = ({ className = 'h-4' }) => (
  <span className={`inline-flex items-center gap-2 font-sans font-bold tracking-tight text-white ${className}`}>
    <svg viewBox="0 0 42 22" className="h-4 w-auto" fill="currentColor" aria-hidden>
      <path d="M2 2h38v10l-8 8H2V2zm5 4v9h20l6-6V6H7z" />
      <rect x="25" y="9" width="4" height="4" />
    </svg>
    <span className="tracking-[0.06em] text-sm font-extrabold">JOYCO</span>
  </span>
);

/** Botanical Oak Leaf & Acorn illustration (`fig. 1 — Quercus rubra`) drawn on the parchment sheet */
export const QuercusRubraSvg: React.FC<{ className?: string }> = ({ className = 'w-28 h-36' }) => (
  <svg viewBox="0 0 160 200" className={className} fill="none" stroke="rgba(66, 52, 34, 0.42)" strokeWidth="1.3">
    <path d="M78 168V28" strokeLinecap="round" />
    <path
      d="M78 24 C86 38, 108 32, 106 48 C104 58, 92 60, 96 68 C104 74, 126 68, 122 86 C118 98, 98 98, 102 108 C110 118, 122 122, 112 138 C102 148, 86 138, 78 148 C70 138, 54 148, 44 138 C34 122, 46 118, 54 108 C58 98, 38 98, 34 86 C30 68, 52 74, 60 68 C64 60, 52 58, 50 48 C48 32, 70 38, 78 24 Z"
      fill="rgba(130, 96, 52, 0.06)"
    />
    {/* Leaf veins */}
    <path d="M78 46L102 44 M78 68L52 60 M78 88L114 82 M78 106L42 96 M78 126L106 128 M78 128L50 130" strokeLinecap="round" opacity="0.7" />
    {/* Acorn sketch beside stem */}
    <g transform="translate(106, 130) rotate(12)">
      <path d="M12 0C18 0 22 4 22 9H2C2 4 6 0 12 0Z" fill="rgba(120, 88, 44, 0.18)" />
      <path d="M3 9C3 18 7 24 12 26C17 24 21 18 21 9" />
      <line x1="12" y1="-4" x2="12" y2="0" />
    </g>
    <text
      x="10"
      y="186"
      fill="rgba(66, 52, 34, 0.55)"
      stroke="none"
      fontSize="11"
      fontStyle="italic"
      fontFamily="Roboto Serif, Georgia, serif"
    >
      fig. 1 — Quercus rubra
    </text>
  </svg>
);

/** Syntax-highlighted TypeScript code block matching Lettra docs & Read More drawers */
export const LettraCodeBlock: React.FC<{
  code: string;
  filename?: string;
  lightPaper?: boolean;
}> = ({ code, filename, lightPaper = false }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  // Tokenize keywords cleanly without external dependencies
  const highlightLine = (line: string) => {
    if (line.trim().startsWith('//')) {
      return (
        <span style={{ color: lightPaper ? 'rgba(25,25,25,0.4)' : 'var(--ui-code-comment)' }}>
          {line}
        </span>
      );
    }

    const parts = line.split(
      /(\b(?:import|from|const|let|await|export|function|return|new)\b|'[^']*'|`[^`]*`|\b\d+(?:\.\d+)?\b|[{}().,:])/g
    );

    return parts.map((part, idx) => {
      if (!part) return null;
      if (/^(import|from|const|let|await|export|function|return|new)$/.test(part)) {
        return <span key={idx} style={{ color: 'var(--ui-code-keyword)' }}>{part}</span>;
      }
      if (/^'.*'$/.test(part) || /^`.*`$/.test(part)) {
        return <span key={idx} style={{ color: 'var(--ui-code-function)' }}>{part}</span>;
      }
      if (/^\d+(?:\.\d+)?$/.test(part)) {
        return <span key={idx} style={{ color: 'var(--ui-code-value)' }}>{part}</span>;
      }
      if (/^(createText|createRichText|loadFont|loadFontTexture|warmup|setText|composeEffects|wipe|scramble|distance|threshold|coverage|smoothstep|mx_noise_float)$/.test(part)) {
        return <span key={idx} style={{ color: 'var(--ui-code-type)' }}>{part}</span>;
      }
      return (
        <span key={idx} style={{ color: lightPaper ? '#2a2623' : '#e8e6e3' }}>
          {part}
        </span>
      );
    });
  };

  const lines = code.split('\n');

  return (
    <div className="my-4">
      {filename && (
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-t-xl border border-b-0 text-[11px] font-mono-lettra"
          style={{
            backgroundColor: lightPaper ? 'var(--paper-track)' : '#1e1e1e',
            borderColor: lightPaper ? 'var(--paper-code-border)' : '#343434',
            color: lightPaper ? 'var(--paper-ink)' : 'rgba(255,255,255,0.6)',
          }}
        >
          <span>&lt;/&gt;</span>
          <span>{filename}</span>
        </div>
      )}
      <div
        className={`relative p-4 ${filename ? 'rounded-b-xl rounded-tr-xl' : 'rounded-xl'} border overflow-x-auto font-mono-lettra text-[12px] sm:text-[13px] leading-[1.55]`}
        style={{
          backgroundColor: lightPaper ? 'var(--paper-code-bg)' : 'var(--ui-code-surface)',
          borderColor: lightPaper ? 'var(--paper-code-border)' : 'rgba(255,255,255,0.08)',
        }}
      >
        <button
          type="button"
          onClick={copyCode}
          aria-label="Copy code"
          className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center bg-[#191919] text-white hover:scale-105 transition-transform cursor-pointer shadow-md"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>

        <pre className="m-0 pr-8">
          <code>
            {lines.map((ln, i) => (
              <div key={i} className="table-row">
                {filename && (
                  <span
                    className="table-cell select-none pr-4 text-right text-[11px] opacity-35"
                    style={{ color: lightPaper ? '#191919' : '#fff' }}
                  >
                    {i + 1}
                  </span>
                )}
                <span className="table-cell whitespace-pre">{highlightLine(ln)}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};
