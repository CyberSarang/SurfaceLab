import { formatCleanNumber, type DomainRange, type SolveResult } from '../engine/mathSolver';
import { CLASSIFICATION_THEME } from '../utils/classificationTheme';
import { MathTex } from './MathTex';

interface StepByStepSolutionProps {
  result: SolveResult;
  domain: DomainRange;
  selectedPointId: string | null;
  onSelectPoint: (id: string) => void;
}

export function StepByStepSolution({
  result,
  domain,
  selectedPointId,
  onSelectPoint,
}: StepByStepSolutionProps) {
  const maxima = result.stationaryPoints.filter((p) => p.classification === 'maximum');
  const minima = result.stationaryPoints.filter((p) => p.classification === 'minimum');
  const saddles = result.stationaryPoints.filter((p) => p.classification === 'saddle');
  const doubtful = result.stationaryPoints.filter((p) => p.classification === 'doubtful');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="font-display text-xl font-semibold text-[#1F1F1F] tracking-tight">
          Step-by-Step Engineering Solution
        </h2>
        <div className="text-xs text-[#5F6368] flex flex-wrap items-center gap-2">
          <span>{result.stationaryPoints.length} stationary point{result.stationaryPoints.length === 1 ? '' : 's'}</span>
          {maxima.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#174EA6] font-medium">{maxima.length} max</span>
            </>
          )}
          {minima.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#137333] font-medium">{minima.length} min</span>
            </>
          )}
          {saddles.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#A50E0E] font-medium">{saddles.length} saddle</span>
            </>
          )}
          {doubtful.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#3C4043] font-medium">{doubtful.length} doubtful</span>
            </>
          )}
        </div>
      </div>

      {/* Steps 1, 2, 3 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Step 1: Find p & q */}
        <article className="rounded-[20px] border border-[#E3E3E3] bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0">
                1
              </span>
              <h3 className="font-display text-[15px] font-semibold text-[#1F1F1F]">
                Find First-Order Partials (p, q)
              </h3>
            </div>
            <p className="text-xs text-[#5F6368] leading-relaxed">
              Differentiate <MathTex tex="f(x, y)" /> partially with respect to <MathTex tex="x" /> and <MathTex tex="y" />.
            </p>
          </div>
          <div className="space-y-2.5 pt-2 border-t border-[#F1F3F4]">
            <div className="rounded-xl bg-[#F8F9FA] px-3.5 py-2.5 overflow-x-auto">
              <MathTex tex={`p = \\frac{\\partial f}{\\partial x} = ${result.pTex}`} />
            </div>
            <div className="rounded-xl bg-[#F8F9FA] px-3.5 py-2.5 overflow-x-auto">
              <MathTex tex={`q = \\frac{\\partial f}{\\partial y} = ${result.qTex}`} />
            </div>
          </div>
        </article>

        {/* Step 2: Solve p = 0, q = 0 */}
        <article className="rounded-[20px] border border-[#E3E3E3] bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="font-display text-[15px] font-semibold text-[#1F1F1F]">
                Solve p = 0 and q = 0
              </h3>
            </div>
            <p className="text-xs text-[#5F6368] leading-relaxed">
              Real stationary points inside{' '}
              <span className="font-mono tabular-nums text-[#3C4043]">
                [{formatCleanNumber(domain.xMin, 2)}, {formatCleanNumber(domain.xMax, 2)}] × [{formatCleanNumber(domain.yMin, 2)}, {formatCleanNumber(domain.yMax, 2)}]
              </span>
              :
            </p>
          </div>

          <div className="pt-2 border-t border-[#F1F3F4] space-y-2">
            {result.stationaryPoints.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {result.stationaryPoints.map((pt) => {
                  const active = pt.id === selectedPointId;
                  const theme = CLASSIFICATION_THEME[pt.classification];
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => onSelectPoint(pt.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D3E3FD] border-[#A8C7FA] text-[#041E49]'
                          : 'bg-[#F8F9FA] border-[#E3E3E3] text-[#1F1F1F] hover:bg-[#F1F3F4]'
                      }`}
                    >
                      <span
                        className="material-symbols-rounded !text-[14px]"
                        style={{ color: theme.hex }}
                        aria-hidden="true"
                      >
                        {theme.icon}
                      </span>
                      <span className="font-medium">{pt.label}:</span>
                      <MathTex tex={`(${pt.xTex},\\; ${pt.yTex})`} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#5F6368] bg-[#F8F9FA] rounded-xl px-3.5 py-3">
                No stationary points detected inside this range. Expand the x or y domain to search further.
              </p>
            )}
            {result.hasDegenerateContinuum && (
              <p className="text-[11px] text-[#5F6368]">
                Note: This surface has a continuous ridge/line of stationary points; showing the first 20 sample points.
              </p>
            )}
          </div>
        </article>

        {/* Step 3: Find r, s, t */}
        <article className="rounded-[20px] border border-[#E3E3E3] bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0">
                3
              </span>
              <h3 className="font-display text-[15px] font-semibold text-[#1F1F1F]">
                Find Second-Order Partials (r, s, t)
              </h3>
            </div>
            <p className="text-xs text-[#5F6368] leading-relaxed">
              Compute the curvature terms used in the <MathTex tex="rt - s^2" /> classification test.
            </p>
          </div>
          <div className="space-y-2 pt-2 border-t border-[#F1F3F4]">
            <div className="rounded-xl bg-[#F8F9FA] px-3.5 py-2 overflow-x-auto">
              <MathTex tex={`r = \\frac{\\partial^2 f}{\\partial x^2} = ${result.rTex}`} />
            </div>
            <div className="rounded-xl bg-[#F8F9FA] px-3.5 py-2 overflow-x-auto">
              <MathTex tex={`s = \\frac{\\partial^2 f}{\\partial x\\,\\partial y} = ${result.sTex}`} />
            </div>
            <div className="rounded-xl bg-[#F8F9FA] px-3.5 py-2 overflow-x-auto">
              <MathTex tex={`t = \\frac{\\partial^2 f}{\\partial y^2} = ${result.tTex}`} />
            </div>
          </div>
        </article>
      </div>

      {/* Step 4: Classification Table */}
      <article className="rounded-[20px] border border-[#E3E3E3] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECEEF0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0">
              4
            </span>
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#1F1F1F]">
                Classification Table &amp; Extreme Values
              </h3>
              <p className="text-xs text-[#5F6368]">
                Click any row to highlight and focus that stationary point on the graph above.
              </p>
            </div>
          </div>
          <div className="text-xs text-[#5F6368]">
            <MathTex tex="\\Delta = rt - s^2" />
          </div>
        </div>

        {result.stationaryPoints.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E8EAED] text-xs font-medium text-[#5F6368]">
                  <th className="py-3 px-4 whitespace-nowrap">Point (x₀, y₀)</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">r</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">s</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">t</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">rt − s²</th>
                  <th className="py-3 px-4 whitespace-nowrap">Test Condition</th>
                  <th className="py-3 px-4 whitespace-nowrap">Classification</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Value z₀ = f(x₀, y₀)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF0] text-sm">
                {result.stationaryPoints.map((pt) => {
                  const isSelected = pt.id === selectedPointId;
                  const theme = CLASSIFICATION_THEME[pt.classification];
                  return (
                    <tr
                      key={pt.id}
                      onClick={() => onSelectPoint(pt.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#E8F0FE]/70' : 'hover:bg-[#F8F9FA]'
                      }`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-semibold text-xs text-[#5F6368]">
                            {pt.label}
                          </span>
                          <MathTex
                            tex={`(${pt.xTex},\\; ${pt.yTex})`}
                            className="text-[#1F1F1F] font-medium"
                          />
                          {pt.isBoundary && (
                            <span className="text-[11px] text-[#5F6368]">(boundary)</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#3C4043]">
                        {formatCleanNumber(pt.r, 4)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#3C4043]">
                        {formatCleanNumber(pt.s, 4)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#3C4043]">
                        {formatCleanNumber(pt.t, 4)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-medium text-[#1F1F1F]">
                        {formatCleanNumber(pt.delta, 4)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#444746]">
                        <MathTex tex={pt.reasonTex} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 font-medium text-[13px]"
                          style={{ color: theme.textHex }}
                        >
                          <span className="material-symbols-rounded !text-[16px]" aria-hidden="true">
                            {theme.icon}
                          </span>
                          <span>
                            {pt.classification === 'doubtful'
                              ? 'Further investigation required'
                              : theme.label}
                          </span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex flex-col items-end">
                          <MathTex tex={pt.zTex} className="text-[#1F1F1F] font-medium" />
                          {pt.zTex !== formatCleanNumber(pt.z, 4) && (
                            <span className="text-[11px] font-mono tabular-nums text-[#5F6368]">
                              ≈ {formatCleanNumber(pt.z, 4)}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-8 text-center text-sm text-[#5F6368]">
            No stationary points exist inside the current domain. Try adjusting x_min, x_max, y_min, or y_max.
          </div>
        )}
      </article>
    </div>
  );
}
