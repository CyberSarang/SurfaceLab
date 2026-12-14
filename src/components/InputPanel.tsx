import { useRef } from 'react';
import { previewExpressionToTex, type DomainRange } from '../engine/mathSolver';
import { MathTex } from './MathTex';

interface InputPanelProps {
  expressionInput: string;
  onExpressionChange: (value: string) => void;
  domainInput: {
    xMin: string;
    xMax: string;
    yMin: string;
    yMax: string;
  };
  onDomainInputChange: (field: keyof DomainRange, value: string) => void;
  onApplyPresetDomain: (domain: DomainRange) => void;
  onCompute: () => void;
  error: string | null;
}

const KEYPAD_TOKENS = [
  { label: 'x²', insert: 'x^2' },
  { label: 'y²', insert: 'y^2' },
  { label: 'x³', insert: 'x^3' },
  { label: 'y³', insert: 'y^3' },
  { label: 'x·y', insert: 'x*y' },
  { label: 'sin(x)', insert: 'sin(x)' },
  { label: 'cos(y)', insert: 'cos(y)' },
  { label: 'eˣ', insert: 'e^x' },
];

export function InputPanel({
  expressionInput,
  onExpressionChange,
  domainInput,
  onDomainInputChange,
  onApplyPresetDomain,
  onCompute,
  error,
}: InputPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const preview = previewExpressionToTex(expressionInput);

  const handleInsertToken = (token: string) => {
    const el = inputRef.current;
    if (!el) {
      onExpressionChange(expressionInput ? `${expressionInput} + ${token}` : token);
      return;
    }
    const start = el.selectionStart ?? expressionInput.length;
    const end = el.selectionEnd ?? expressionInput.length;
    const before = expressionInput.slice(0, start);
    const after = expressionInput.slice(end);
    const nextVal = `${before}${token}${after}`;
    onExpressionChange(nextVal);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + token.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompute();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[24px] border border-[#E3E3E3] bg-white p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#1F1F1F] tracking-tight">
            Function &amp; Domain
          </h2>
          <p className="text-xs text-[#5F6368] mt-0.5">
            Enter a smooth function of x and y to find stationary points and extreme values.
          </p>
        </div>
      </div>

      {/* Expression Input */}
      <div className="space-y-2">
        <label
          htmlFor="function-expression"
          className="block text-xs font-medium text-[#444746]"
        >
          Expression z = f(x, y)
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-3.5 text-sm font-mono text-[#5F6368] select-none pointer-events-none">
            f(x, y) =
          </span>
          <input
            ref={inputRef}
            id="function-expression"
            type="text"
            value={expressionInput}
            onChange={(e) => onExpressionChange(e.target.value)}
            placeholder="x^3 + y^3 - 3*x*y"
            spellCheck={false}
            autoComplete="off"
            className="w-full h-12 pl-[88px] pr-10 rounded-2xl border border-[#C4C7C5] bg-white text-[15px] font-mono text-[#1F1F1F] placeholder:text-[#9AA0A6] focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#D3E3FD] transition-all"
          />
          {expressionInput && (
            <button
              type="button"
              onClick={() => {
                onExpressionChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear expression"
              className="absolute right-2.5 w-7 h-7 rounded-full inline-flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#1F1F1F] transition-colors cursor-pointer"
            >
              <span className="material-symbols-rounded !text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>

        {/* Live KaTeX Preview */}
        <div className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] px-4 py-3 min-h-[54px] flex items-center justify-between gap-3">
          {preview.tex ? (
            <div className="overflow-x-auto py-0.5 w-full">
              <MathTex
                tex={`z = f(x, y) = ${preview.tex}`}
                className="text-[#1F1F1F] text-[15px]"
              />
            </div>
          ) : preview.error ? (
            <span className="text-xs text-[#D93025]">
              Preview error: check parentheses or operators
            </span>
          ) : (
            <span className="text-xs text-[#5F6368]">Live textbook equation preview appears here</span>
          )}
        </div>
      </div>

      {/* Quick-Insert Math Keypad */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#444746]">Quick Insert</span>
          <span className="text-[11px] text-[#5F6368]">Click to insert at cursor</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {KEYPAD_TOKENS.map((item) => (
            <button
              key={item.insert}
              type="button"
              onClick={() => handleInsertToken(item.insert)}
              className="px-3 py-1.5 rounded-full border border-[#DADCE0] bg-white text-xs font-mono font-medium text-[#3C4043] hover:bg-[#E8F0FE] hover:border-[#AECBFA] hover:text-[#0B57D0] active:bg-[#D3E3FD] transition-colors cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Plotting Domain Controls */}
      <div className="space-y-3 pt-1 border-t border-[#ECEEF0]">
        <div className="flex items-center justify-between gap-2 pt-2">
          <span className="text-xs font-medium text-[#444746]">Plotting &amp; Search Range</span>
          <div className="flex items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => onApplyPresetDomain({ xMin: -3, xMax: 3, yMin: -3, yMax: 3 })}
              className="px-2 py-0.5 rounded-md text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors cursor-pointer font-medium"
            >
              [-3, 3]
            </button>
            <button
              type="button"
              onClick={() => onApplyPresetDomain({ xMin: -6, xMax: 6, yMin: -6, yMax: 6 })}
              className="px-2 py-0.5 rounded-md text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors cursor-pointer font-medium"
            >
              [-6, 6]
            </button>
            <button
              type="button"
              onClick={() =>
                onApplyPresetDomain({ xMin: 0, xMax: Number(Math.PI.toFixed(4)), yMin: 0, yMax: Number(Math.PI.toFixed(4)) })
              }
              className="px-2 py-0.5 rounded-md text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors cursor-pointer font-medium"
            >
              [0, π]
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="x-min" className="block text-[11px] text-[#5F6368] mb-1">
              x min
            </label>
            <input
              id="x-min"
              type="number"
              step="any"
              value={domainInput.xMin}
              onChange={(e) => onDomainInputChange('xMin', e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#C4C7C5] bg-white text-sm font-mono tabular-nums text-[#1F1F1F] focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#D3E3FD]"
            />
          </div>
          <div>
            <label htmlFor="x-max" className="block text-[11px] text-[#5F6368] mb-1">
              x max
            </label>
            <input
              id="x-max"
              type="number"
              step="any"
              value={domainInput.xMax}
              onChange={(e) => onDomainInputChange('xMax', e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#C4C7C5] bg-white text-sm font-mono tabular-nums text-[#1F1F1F] focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#D3E3FD]"
            />
          </div>
          <div>
            <label htmlFor="y-min" className="block text-[11px] text-[#5F6368] mb-1">
              y min
            </label>
            <input
              id="y-min"
              type="number"
              step="any"
              value={domainInput.yMin}
              onChange={(e) => onDomainInputChange('yMin', e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#C4C7C5] bg-white text-sm font-mono tabular-nums text-[#1F1F1F] focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#D3E3FD]"
            />
          </div>
          <div>
            <label htmlFor="y-max" className="block text-[11px] text-[#5F6368] mb-1">
              y max
            </label>
            <input
              id="y-max"
              type="number"
              step="any"
              value={domainInput.yMax}
              onChange={(e) => onDomainInputChange('yMax', e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#C4C7C5] bg-white text-sm font-mono tabular-nums text-[#1F1F1F] focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#D3E3FD]"
            />
          </div>
        </div>
      </div>

      {/* Inline Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FCE8E6] border border-[#F6AEA9] px-4 py-3 flex items-start gap-2.5 text-xs text-[#A50E0E]"
        >
          <span className="material-symbols-rounded !text-[18px] shrink-0 mt-0.5" aria-hidden="true">
            error
          </span>
          <span>{error}</span>
        </div>
      )}

      {/* Primary Action Pill Button */}
      <button
        type="submit"
        className="w-full h-11 rounded-full bg-[#1A73E8] hover:bg-[#0B57D0] active:bg-[#0842A0] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <span className="material-symbols-rounded !text-[19px]" aria-hidden="true">
          calculate
        </span>
        <span>Find Maxima &amp; Minima</span>
      </button>
    </form>
  );
}
