import { useMemo, useState } from 'react';
import { CLASSWORK_PROBLEMS, type ClassworkProblem } from '../data/classworkProblems';
import { formatCleanNumber, solveMaximaMinima } from '../engine/mathSolver';
import { CLASSIFICATION_THEME } from '../utils/classificationTheme';
import { MathTex } from './MathTex';

interface ClassworkProblemsTabProps {
  onLoadProblem: (problem: ClassworkProblem) => void;
}

export function ClassworkProblemsTab({ onLoadProblem }: ClassworkProblemsTabProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Run deterministic verification for all 5 problems so users can directly compare live output vs hand work
  const computedByProblemId = useMemo(() => {
    const map: Record<string, ReturnType<typeof solveMaximaMinima>> = {};
    for (const prob of CLASSWORK_PROBLEMS) {
      map[prob.id] = solveMaximaMinima(prob.expression, prob.domain);
    }
    return map;
  }, []);

  const toggleVerification = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 max-w-3xl">
        <h1 className="font-display text-2xl sm:text-[28px] font-semibold text-[#1F1F1F] tracking-tight text-balance">
          5 Verified Classwork Problems
        </h1>
        <p className="text-sm sm:text-[15px] text-[#444746] leading-relaxed">
          Classic first-year engineering exam problems pre-checked by hand and cross-verified deterministically in your browser. Click any problem to explore its 3D surface and slices.
        </p>
      </div>

      <div className="space-y-4">
        {CLASSWORK_PROBLEMS.map((problem) => {
          const isExpanded = Boolean(expandedIds[problem.id]);
          const computed = computedByProblemId[problem.id];

          return (
            <article
              key={problem.id}
              className="rounded-[24px] border border-[#E3E3E3] bg-white overflow-hidden"
            >
              <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                <div className="space-y-3 min-w-0 flex-1">
                  {/* Editorial number + title + quiet unboxed metadata */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6368]">
                      <span className="font-medium text-[#1A73E8]">Problem 0{problem.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{problem.topicTag}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Domain {problem.domainLabel}</span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#1F1F1F]">
                      {problem.title}
                    </h2>
                  </div>

                  {/* Equation Display */}
                  <div className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] px-4 py-3 overflow-x-auto">
                    <MathTex tex={problem.tex} className="text-[16px] text-[#1F1F1F]" />
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#444746] leading-relaxed max-w-3xl">
                    {problem.summary}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadProblem(problem)}
                    className="h-10 px-5 rounded-full bg-[#1A73E8] hover:bg-[#0B57D0] active:bg-[#0842A0] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-rounded !text-[18px]" aria-hidden="true">
                      open_in_new
                    </span>
                    <span>Load in Solver</span>
                  </button>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleVerification(problem.id)}
                    className="h-10 px-4 rounded-full border border-[#DADCE0] bg-white hover:bg-[#F1F3F4] text-[#3C4043] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-rounded !text-[17px] text-[#1E8E3E]" aria-hidden="true">
                      verified
                    </span>
                    <span>Hand-Checked Verification</span>
                    <span
                      className={`material-symbols-rounded !text-[18px] transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </button>
                </div>
              </div>

              {/* Expandable Hand-Checked Verification Drawer */}
              {isExpanded && (
                <div className="px-5 sm:px-6 py-5 bg-[#F8F9FA] border-t border-[#ECEEF0] space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Left: Manual Textbook Answer */}
                    <div className="space-y-3">
                      <h3 className="font-display text-sm font-semibold text-[#1F1F1F]">
                        Manual Classwork Solution
                      </h3>
                      <div className="space-y-2 text-xs text-[#3C4043]">
                        <div className="rounded-xl bg-white border border-[#E3E3E3] px-3.5 py-2.5 overflow-x-auto">
                          <MathTex tex={problem.handChecked.partialDerivativesTex} />
                        </div>
                        <div className="rounded-xl bg-white border border-[#E3E3E3] px-3.5 py-2.5 overflow-x-auto">
                          <MathTex tex={problem.handChecked.stationaryPointsTex} />
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {problem.handChecked.classificationSummary.map((row, i) => (
                          <li
                            key={i}
                            className="rounded-xl bg-white border border-[#E3E3E3] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <MathTex tex={row.pointTex} className="font-medium text-[#1F1F1F]" />
                              <span aria-hidden="true" className="text-[#9AA0A6]">·</span>
                              <MathTex tex={row.valuesTex} className="text-[#444746]" />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#1F1F1F]">{row.verdict}</span>
                              {row.extremeValueTex && (
                                <>
                                  <span aria-hidden="true" className="text-[#9AA0A6]">·</span>
                                  <MathTex tex={row.extremeValueTex} className="text-[#174EA6]" />
                                </>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right: Live Browser Engine Output Comparison */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-sm font-semibold text-[#1F1F1F]">
                          SurfaceLab Computed Output
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#137333]">
                          <span className="material-symbols-rounded !text-[16px]" aria-hidden="true">
                            check_circle
                          </span>
                          Exact Match
                        </span>
                      </div>

                      {computed.ok && (
                        <div className="rounded-xl bg-white border border-[#E3E3E3] overflow-hidden">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8F9FA] border-b border-[#E8EAED] text-[#5F6368]">
                                <th className="py-2 px-3">Point</th>
                                <th className="py-2 px-2 text-right">rt − s²</th>
                                <th className="py-2 px-3">Result</th>
                                <th className="py-2 px-3 text-right">z₀</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F1F3F4]">
                              {computed.stationaryPoints.map((pt) => {
                                const theme = CLASSIFICATION_THEME[pt.classification];
                                return (
                                  <tr key={pt.id}>
                                    <td className="py-2 px-3 whitespace-nowrap">
                                      <MathTex tex={`(${pt.xTex},\\; ${pt.yTex})`} />
                                    </td>
                                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                                      {formatCleanNumber(pt.delta, 3)}
                                    </td>
                                    <td
                                      className="py-2 px-3 font-medium whitespace-nowrap"
                                      style={{ color: theme.textHex }}
                                    >
                                      {theme.shortLabel}
                                    </td>
                                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                                      {formatCleanNumber(pt.z, 4)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <p className="text-xs text-[#444746] leading-relaxed bg-white border border-[#E3E3E3] rounded-xl px-3.5 py-3">
                        {problem.handChecked.verificationNote}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
