import { MathTex } from './MathTex';

export function ShortTheoryTab() {
  return (
    <div className="space-y-6">
      {/* Intro Section Header */}
      <div className="space-y-1.5 max-w-3xl">
        <h1 className="font-display text-2xl sm:text-[28px] font-semibold text-[#1F1F1F] tracking-tight text-balance">
          Maxima &amp; Minima of Two-Variable Functions
        </h1>
        <p className="text-sm sm:text-[15px] text-[#444746] leading-relaxed">
          Concise first-year engineering mathematics reference for classifying critical points of{' '}
          <MathTex tex="z = f(x, y)" /> using partial derivatives.
        </p>
      </div>

      {/* Card 1: What is a Stationary Point? */}
      <section className="rounded-[24px] border border-[#E3E3E3] bg-white p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#1F1F1F]">
            1. What is a Stationary Point?
          </h2>
          <p className="text-sm text-[#3C4043] leading-relaxed">
            For a smooth surface <MathTex tex="z = f(x, y)" />, a point <MathTex tex="(x_0, y_0)" /> is a{' '}
            <strong className="font-medium text-[#1F1F1F]">stationary point</strong> when the tangent plane to the surface is completely horizontal — meaning the slope is zero in both the <MathTex tex="x" />-direction and the <MathTex tex="y" />-direction simultaneously.
          </p>
          <div className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] px-5 py-3.5 inline-block">
            <MathTex
              tex="p = \frac{\partial f}{\partial x} = 0 \qquad \text{and} \qquad q = \frac{\partial f}{\partial y} = 0"
              display
            />
          </div>
          <p className="text-xs text-[#5F6368] leading-relaxed">
            Every local maximum or local minimum of a smooth function occurs at a stationary point, though not every stationary point is an extremum (it could be a saddle point).
          </p>
        </div>

        {/* Clean SVG Illustration: Horizontal Tangent Plane */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F8F9FA] border border-[#ECEEF0] p-4 flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 320 180"
            className="w-full max-w-[300px] h-auto"
            role="img"
            aria-label="Illustration of a horizontal tangent plane touching a smooth surface peak"
          >
            {/* Subtle base axes */}
            <line x1="36" y1="146" x2="286" y2="146" stroke="#DADCE0" strokeWidth="1.5" />
            <line x1="160" y1="156" x2="160" y2="26" stroke="#DADCE0" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* Smooth dome surface */}
            <path
              d="M 52 146 Q 160 12 268 146"
              fill="#E8F0FE"
              fillOpacity="0.65"
              stroke="#1A73E8"
              strokeWidth="2.5"
            />
            <path
              d="M 88 146 Q 160 44 232 146"
              fill="none"
              stroke="#8AB4F8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {/* Horizontal tangent plane */}
            <polygon
              points="84,84 134,64 236,64 186,84"
              fill="#D3E3FD"
              fillOpacity="0.7"
              stroke="#0B57D0"
              strokeWidth="1.5"
            />
            {/* Stationary point dot */}
            <circle cx="160" cy="79" r="5.5" fill="#1A73E8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="172" y="54" fill="#174EA6" fontSize="11" fontFamily="Roboto, sans-serif" fontWeight="500">
              Horizontal tangent plane
            </text>
            <text x="172" y="98" fill="#3C4043" fontSize="11" fontFamily="Roboto, sans-serif">
              p = 0, q = 0
            </text>
          </svg>
        </div>
      </section>

      {/* Card 2: Visual Intuition Cards (Peak, Valley, Saddle) */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#1F1F1F] px-1">
          2. Geometric Intuition of Stationary Points
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Peak (Maximum) */}
          <article className="rounded-[20px] border border-[#E3E3E3] bg-white p-5 space-y-4">
            <div className="rounded-2xl bg-[#F8F9FA] border border-[#ECEEF0] p-3 flex items-center justify-center h-[132px]">
              <svg viewBox="0 0 220 120" className="w-full h-full max-w-[200px]" role="img" aria-label="Local Maximum Peak">
                <path d="M 24 102 Q 110 8 196 102" fill="#E8F0FE" stroke="#1A73E8" strokeWidth="2.5" />
                <path d="M 50 102 Q 110 34 170 102" fill="none" stroke="#8AB4F8" strokeWidth="1.5" />
                <line x1="65" y1="55" x2="155" y2="55" stroke="#0B57D0" strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx="110" cy="55" r="5.5" fill="#1A73E8" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#174EA6] font-display font-semibold text-[15px]">
                <span className="material-symbols-rounded !text-[18px]" aria-hidden="true">
                  arrow_upward
                </span>
                <span>Peak (Local Maximum)</span>
              </div>
              <p className="text-xs text-[#444746] leading-relaxed">
                Surface curves <strong>downward</strong> in every direction around the point, like the summit of a dome.
              </p>
              <div className="pt-1 text-xs text-[#1F1F1F]">
                <MathTex tex="rt - s^2 > 0 \;\text{and}\; r < 0" />
              </div>
            </div>
          </article>

          {/* Valley (Minimum) */}
          <article className="rounded-[20px] border border-[#E3E3E3] bg-white p-5 space-y-4">
            <div className="rounded-2xl bg-[#F8F9FA] border border-[#ECEEF0] p-3 flex items-center justify-center h-[132px]">
              <svg viewBox="0 0 220 120" className="w-full h-full max-w-[200px]" role="img" aria-label="Local Minimum Valley">
                <path d="M 24 20 Q 110 112 196 20" fill="#E6F4EA" stroke="#1E8E3E" strokeWidth="2.5" />
                <path d="M 50 20 Q 110 86 170 20" fill="none" stroke="#81C995" strokeWidth="1.5" />
                <line x1="65" y1="66" x2="155" y2="66" stroke="#137333" strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx="110" cy="66" r="5.5" fill="#1E8E3E" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#137333] font-display font-semibold text-[15px]">
                <span className="material-symbols-rounded !text-[18px]" aria-hidden="true">
                  arrow_downward
                </span>
                <span>Valley (Local Minimum)</span>
              </div>
              <p className="text-xs text-[#444746] leading-relaxed">
                Surface curves <strong>upward</strong> in every direction around the point, like the bottom of a bowl.
              </p>
              <div className="pt-1 text-xs text-[#1F1F1F]">
                <MathTex tex="rt - s^2 > 0 \;\text{and}\; r > 0" />
              </div>
            </div>
          </article>

          {/* Saddle (Pringles / Pass) */}
          <article className="rounded-[20px] border border-[#E3E3E3] bg-white p-5 space-y-4">
            <div className="rounded-2xl bg-[#F8F9FA] border border-[#ECEEF0] p-3 flex items-center justify-center h-[132px]">
              <svg viewBox="0 0 220 120" className="w-full h-full max-w-[200px]" role="img" aria-label="Saddle Point Shape">
                {/* Upward curve */}
                <path d="M 26 24 Q 110 96 194 24" fill="none" stroke="#1E8E3E" strokeWidth="2.2" />
                {/* Downward curve */}
                <path d="M 38 102 Q 110 18 182 102" fill="none" stroke="#D93025" strokeWidth="2.5" />
                <circle cx="110" cy="60" r="5.5" fill="#D93025" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#A50E0E] font-display font-semibold text-[15px]">
                <span className="material-symbols-rounded !text-[18px]" aria-hidden="true">
                  swap_vert
                </span>
                <span>Pass / Pringles (Saddle Point)</span>
              </div>
              <p className="text-xs text-[#444746] leading-relaxed">
                Curves <strong>upward</strong> along one slice and <strong>downward</strong> along the perpendicular slice — neither a max nor a min.
              </p>
              <div className="pt-1 text-xs text-[#1F1F1F]">
                <MathTex tex="rt - s^2 < 0" />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Card 3 & 4: 4-Step Working Rule & rt - s^2 Decision Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 4-Step Working Rule */}
        <section className="lg:col-span-5 rounded-[24px] border border-[#E3E3E3] bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1F1F1F]">
            3. Standard 4-Step Working Rule
          </h2>
          <ol className="space-y-4">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <div className="text-sm text-[#3C4043] space-y-1">
                <p className="font-medium text-[#1F1F1F]">Compute first-order partial derivatives</p>
                <MathTex tex="p = \frac{\partial f}{\partial x}, \quad q = \frac{\partial f}{\partial y}" />
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <div className="text-sm text-[#3C4043] space-y-1">
                <p className="font-medium text-[#1F1F1F]">Find stationary points</p>
                <p className="text-xs text-[#5F6368]">
                  Solve <MathTex tex="p = 0" /> and <MathTex tex="q = 0" /> simultaneously to get all real pairs <MathTex tex="(x_0, y_0)" />.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <div className="text-sm text-[#3C4043] space-y-1">
                <p className="font-medium text-[#1F1F1F]">Compute second-order partial derivatives</p>
                <MathTex tex="r = \frac{\partial^2 f}{\partial x^2}, \quad s = \frac{\partial^2 f}{\partial x\,\partial y}, \quad t = \frac{\partial^2 f}{\partial y^2}" />
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-display font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                4
              </span>
              <div className="text-sm text-[#3C4043] space-y-1">
                <p className="font-medium text-[#1F1F1F]">Evaluate and classify each point</p>
                <p className="text-xs text-[#5F6368]">
                  Substitute <MathTex tex="(x_0, y_0)" /> into <MathTex tex="r, s, t" />, compute <MathTex tex="\Delta = rt - s^2" />, apply the decision table, and report extreme values <MathTex tex="f(x_0, y_0)" />.
                </p>
              </div>
            </li>
          </ol>
        </section>

        {/* rt - s^2 Decision Table */}
        <section className="lg:col-span-7 rounded-[24px] border border-[#E3E3E3] bg-white overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-[#ECEEF0]">
            <h2 className="font-display text-lg font-semibold text-[#1F1F1F]">
              4. The <MathTex tex="rt - s^2" /> Decision Table
            </h2>
            <p className="text-xs text-[#5F6368] mt-0.5">
              Evaluate <MathTex tex="r, s, t" /> at each stationary point <MathTex tex="(x_0, y_0)" /> and check the sign of <MathTex tex="rt - s^2" />.
            </p>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E8EAED] text-xs font-medium text-[#5F6368]">
                  <th className="py-3.5 px-5">Condition on rt − s²</th>
                  <th className="py-3.5 px-4">Sign of r</th>
                  <th className="py-3.5 px-5">Conclusion at (x₀, y₀)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF0] text-sm">
                <tr>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <MathTex tex="rt - s^2 > 0" />
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <MathTex tex="r < 0" />
                  </td>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#174EA6]">
                      <span className="material-symbols-rounded !text-[17px]" aria-hidden="true">
                        arrow_upward
                      </span>
                      Local Maximum
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <MathTex tex="rt - s^2 > 0" />
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <MathTex tex="r > 0" />
                  </td>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#137333]">
                      <span className="material-symbols-rounded !text-[17px]" aria-hidden="true">
                        arrow_downward
                      </span>
                      Local Minimum
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <MathTex tex="rt - s^2 < 0" />
                  </td>
                  <td className="py-4 px-4 text-[#5F6368] text-xs">Any sign</td>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#A50E0E]">
                      <span className="material-symbols-rounded !text-[17px]" aria-hidden="true">
                        swap_vert
                      </span>
                      Saddle Point (neither max nor min)
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <MathTex tex="rt - s^2 = 0" />
                  </td>
                  <td className="py-4 px-4 text-[#5F6368] text-xs">Any sign</td>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#3C4043]">
                      <span className="material-symbols-rounded !text-[17px]" aria-hidden="true">
                        help
                      </span>
                      Doubtful Case (further investigation required)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3.5 bg-[#F8F9FA] border-t border-[#ECEEF0] text-xs text-[#5F6368]">
            Exam tip: When <MathTex tex="rt - s^2 = 0" />, inspect the sign of{' '}
            <MathTex tex="f(x_0 + h, y_0 + k) - f(x_0, y_0)" /> along simple paths like <MathTex tex="y = x" /> and <MathTex tex="y = -x" />.
          </div>
        </section>
      </div>
    </div>
  );
}
