import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { FlowerStampIcon, LettraCodeBlock } from './LettraMarks';

interface LettraAiPageProps {
  onBackHome: () => void;
  onOpenDocs: () => void;
}

export const LettraAiPage: React.FC<LettraAiPageProps> = ({ onBackHome, onOpenDocs }) => {
  const [copied, setCopied] = useState(false);

  const skillCmd = 'npx skills add joyco-studio/lettra';

  return (
    <div className="min-h-screen w-full bg-[#f7f3ef] text-[#191919] font-serif-lettra py-12 px-6">
      <div className="max-w-[700px] mx-auto space-y-10">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2.5 cursor-pointer"
          >
            <FlowerStampIcon className="w-8 h-8" />
            <span className="italic font-semibold text-3xl tracking-tight">Lettra</span>
          </button>

          <button
            type="button"
            onClick={onOpenDocs}
            className="px-4 py-1.5 rounded-full bg-[#e6e2dd] text-xs font-mono-lettra cursor-pointer hover:bg-[#d4d2cf]"
          >
            Docs
          </button>
        </header>

        <section className="space-y-4">
          <div className="flex items-baseline gap-3">
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
              Lettra for agents.
            </h1>
            <span className="font-mono-lettra text-xs text-[#787878]">[LLMS.TXT]</span>
          </div>

          <p className="text-base leading-relaxed text-[#787878]">
            Give your coding agent the official Lettra skill so it bakes MSDF font atlases cleanly
            and composes shader nodes in Three.js without guessing APIs.
          </p>

          <div className="flex items-center gap-2 pt-2">
            <div className="flex-1 px-4 py-3 rounded-full bg-[#e6e2dd] font-mono-lettra text-sm text-[#191919]">
              {skillCmd}
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(skillCmd).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              aria-label="Copy skill command"
              className="w-10 h-10 rounded-full bg-[#191919] text-white flex items-center justify-center cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </section>

        <LettraCodeBlock
          lightPaper
          filename="agent-prompt.md"
          code={`# Using Lettra in Three.js
import { createText, loadFont, loadFontTexture } from 'lettra/three'

// Load pre-baked MSDF JSON + atlas texture
const [font, map] = await Promise.all([
  loadFont('/fonts/roboto-serif.json'),
  loadFontTexture('/fonts/roboto-serif.webp'),
])

const heading = createText({ font, map, text: 'Typography,\\nunbound.' })
scene.add(heading.mesh)`}
        />

        <footer className="pt-6 border-t border-[#d6d2cd] flex justify-between text-xs font-mono-lettra text-[#787878]">
          <button type="button" onClick={onBackHome} className="hover:text-[#191919] cursor-pointer">
            ← Back to showcase
          </button>
          <span>MIT · JOYCO</span>
        </footer>
      </div>
    </div>
  );
};
