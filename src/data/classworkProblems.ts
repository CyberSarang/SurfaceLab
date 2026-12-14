import type { DomainRange } from '../engine/mathSolver';

export interface ClassworkProblem {
  id: string;
  number: number;
  title: string;
  topicTag: string;
  expression: string;
  tex: string;
  domain: DomainRange;
  domainLabel: string;
  summary: string;
  handChecked: {
    partialDerivativesTex: string;
    stationaryPointsTex: string;
    classificationSummary: Array<{
      pointTex: string;
      valuesTex: string;
      verdict: string;
      extremeValueTex?: string;
    }>;
    verificationNote: string;
  };
}

/**
 * 5 Classic First-Year Engineering Mathematics Maxima & Minima Problems.
 * Edit this file directly to swap in your own classwork set.
 */
export const CLASSWORK_PROBLEMS: ClassworkProblem[] = [
  {
    id: 'prob-1',
    number: 1,
    title: 'Cubic Surface with Mixed Term',
    topicTag: 'Polynomial · Saddle & Minimum',
    expression: 'x^3 + y^3 - 3*x*y',
    tex: 'f(x, y) = x^3 + y^3 - 3xy',
    domain: { xMin: -2, xMax: 2.5, yMin: -2, yMax: 2.5 },
    domainLabel: '[-2, 2.5] × [-2, 2.5]',
    summary: 'Classic university exam problem illustrating both a saddle point at the origin and a strict local minimum.',
    handChecked: {
      partialDerivativesTex: 'p = 3x^2 - 3y, \\quad q = 3y^2 - 3x, \\quad r = 6x, \\quad s = -3, \\quad t = 6y',
      stationaryPointsTex: 'p = 0 \\Rightarrow y = x^2 \\;\\text{and}\\; x^4 - x = 0 \\Rightarrow (0, 0),\\; (1, 1)',
      classificationSummary: [
        {
          pointTex: '(0, 0)',
          valuesTex: 'r = 0,\\; s = -3,\\; t = 0,\\; rt - s^2 = -9 < 0',
          verdict: 'Saddle Point',
          extremeValueTex: 'f(0, 0) = 0',
        },
        {
          pointTex: '(1, 1)',
          valuesTex: 'r = 6 > 0,\\; s = -3,\\; t = 6,\\; rt - s^2 = 27 > 0',
          verdict: 'Local Minimum',
          extremeValueTex: 'f_{\\min} = -1',
        },
      ],
      verificationNote:
        'Matches hand derivation exactly: the solver snaps both (0, 0) and (1, 1) cleanly, yielding rt - s² = -9 (Saddle) and rt - s² = 27 with r = 6 > 0 (Local Minimum, z = -1).',
    },
  },
  {
    id: 'prob-2',
    number: 2,
    title: 'Shifted Circular Paraboloid',
    topicTag: 'Quadratic · Single Global Minimum',
    expression: 'x^2 + y^2 + 6*x + 12',
    tex: 'f(x, y) = x^2 + y^2 + 6x + 12',
    domain: { xMin: -6, xMax: 1, yMin: -3.5, yMax: 3.5 },
    domainLabel: '[-6, 1] × [-3.5, 3.5]',
    summary: 'Completing the square gives (x + 3)² + y² + 3, a clean convex bowl with a unique minimum shifted along the x-axis.',
    handChecked: {
      partialDerivativesTex: 'p = 2x + 6, \\quad q = 2y, \\quad r = 2, \\quad s = 0, \\quad t = 2',
      stationaryPointsTex: '2x + 6 = 0 \\Rightarrow x = -3, \\quad 2y = 0 \\Rightarrow y = 0 \\;\\Rightarrow\\; (-3, 0)',
      classificationSummary: [
        {
          pointTex: '(-3, 0)',
          valuesTex: 'r = 2 > 0,\\; s = 0,\\; t = 2,\\; rt - s^2 = 4 > 0',
          verdict: 'Local Minimum',
          extremeValueTex: 'f_{\\min} = 3',
        },
      ],
      verificationNote:
        'Matches hand derivation exactly: unique stationary point at (-3, 0) with constant positive second derivatives r = 2, t = 2, confirming a minimum value of z = 3.',
    },
  },
  {
    id: 'prob-3',
    number: 3,
    title: 'Four-Stationary-Point Cubic Surface',
    topicTag: 'Cubic · Max, Min & Two Saddles',
    expression: 'x^3 + 3*x*y^2 - 15*x^2 - 15*y^2 + 72*x',
    tex: 'f(x, y) = x^3 + 3xy^2 - 15x^2 - 15y^2 + 72x',
    domain: { xMin: 2.5, xMax: 7.5, yMin: -2.5, yMax: 2.5 },
    domainLabel: '[2.5, 7.5] × [-2.5, 2.5]',
    summary: 'Rich benchmark surface featuring every primary classification simultaneously: one local maximum, one local minimum, and two symmetric saddle points.',
    handChecked: {
      partialDerivativesTex: 'p = 3(x^2 + y^2 - 10x + 24), \\quad q = 6y(x - 5), \\quad r = 6x - 30, \\quad s = 6y, \\quad t = 6x - 30',
      stationaryPointsTex: 'y = 0 \\Rightarrow (4, 0),\\; (6, 0); \\quad x = 5 \\Rightarrow (5, 1),\\; (5, -1)',
      classificationSummary: [
        {
          pointTex: '(4, 0)',
          valuesTex: 'r = -6 < 0,\\; s = 0,\\; t = -6,\\; rt - s^2 = 36 > 0',
          verdict: 'Local Maximum',
          extremeValueTex: 'f_{\\max} = 112',
        },
        {
          pointTex: '(6, 0)',
          valuesTex: 'r = 6 > 0,\\; s = 0,\\; t = 6,\\; rt - s^2 = 36 > 0',
          verdict: 'Local Minimum',
          extremeValueTex: 'f_{\\min} = 108',
        },
        {
          pointTex: '(5, 1),\\; (5, -1)',
          valuesTex: 'r = 0,\\; s = \\pm 6,\\; t = 0,\\; rt - s^2 = -36 < 0',
          verdict: 'Saddle Points',
          extremeValueTex: 'f = 110',
        },
      ],
      verificationNote:
        'Matches hand derivation across all four critical points: (4, 0) gives Local Maximum 112, (6, 0) gives Local Minimum 108, and (5, ±1) both give Saddle Points at z = 110.',
    },
  },
  {
    id: 'prob-4',
    number: 4,
    title: 'Quartic Double-Well with Doubtful Origin',
    topicTag: 'Quartic · Doubtful Case (rt − s² = 0)',
    expression: 'x^4 + y^4 - 2*x^2 + 4*x*y - 2*y^2',
    tex: 'f(x, y) = x^4 + y^4 - 2x^2 + 4xy - 2y^2',
    domain: { xMin: -2.4, xMax: 2.4, yMin: -2.4, yMax: 2.4 },
    domainLabel: '[-2.4, 2.4] × [-2.4, 2.4]',
    summary: 'Essential exam case showing why rt − s² = 0 is inconclusive at (0, 0), flanked by two deep symmetric minima at (±√2, ∓√2).',
    handChecked: {
      partialDerivativesTex: 'p = 4x^3 - 4x + 4y, \\quad q = 4y^3 + 4x - 4y, \\quad r = 12x^2 - 4, \\quad s = 4, \\quad t = 12y^2 - 4',
      stationaryPointsTex: 'p + q = 0 \\Rightarrow y = -x \\Rightarrow x^3 - 2x = 0 \\Rightarrow (0, 0),\\; (\\sqrt{2}, -\\sqrt{2}),\\; (-\\sqrt{2}, \\sqrt{2})',
      classificationSummary: [
        {
          pointTex: '(0, 0)',
          valuesTex: 'r = -4,\\; s = 4,\\; t = -4,\\; rt - s^2 = 0',
          verdict: 'Doubtful Case',
          extremeValueTex: 'f(0, 0) = 0',
        },
        {
          pointTex: '(\\sqrt{2}, -\\sqrt{2}),\\; (-\\sqrt{2}, \\sqrt{2})',
          valuesTex: 'r = 20 > 0,\\; s = 4,\\; t = 20,\\; rt - s^2 = 384 > 0',
          verdict: 'Local Minima',
          extremeValueTex: 'f_{\\min} = -8',
        },
      ],
      verificationNote:
        'Matches hand derivation: the second-derivative test gives rt - s² = 0 at (0, 0), flagging it as a Doubtful Case. By inspection along y = x (f = 2x⁴ > 0) and y = -x (f = 2x⁴ - 8x² < 0), the origin behaves as a saddle, while (±√2, ∓√2) are verified local minima with z = -8.',
    },
  },
  {
    id: 'prob-5',
    number: 5,
    title: 'Trigonometric Sum on [0, π]',
    topicTag: 'Trigonometric · Bounded Domain',
    expression: 'sin(x) + sin(y) + sin(x + y)',
    tex: 'f(x, y) = \\sin(x) + \\sin(y) + \\sin(x + y)',
    domain: { xMin: 0, xMax: Math.PI, yMin: 0, yMax: Math.PI },
    domainLabel: '[0, π] × [0, π]',
    summary: 'Classic engineering calculus trigonometric extremum problem over the first-quadrant square [0, π] × [0, π].',
    handChecked: {
      partialDerivativesTex: 'p = \\cos x + \\cos(x+y), \\quad q = \\cos y + \\cos(x+y), \\quad r = -\\sin x - \\sin(x+y), \\quad s = -\\sin(x+y), \\quad t = -\\sin y - \\sin(x+y)',
      stationaryPointsTex: '\\cos x = \\cos y \\Rightarrow x = y \\Rightarrow \\cos x + \\cos 2x = 0 \\Rightarrow x = y = \\frac{\\pi}{3}\\; (\\text{interior}),\\; (\\pi, \\pi)\\; (\\text{boundary})',
      classificationSummary: [
        {
          pointTex: '\\left(\\frac{\\pi}{3}, \\frac{\\pi}{3}\\right)',
          valuesTex: 'r = -\\sqrt{3} < 0,\\; s = -\\frac{\\sqrt{3}}{2},\\; t = -\\sqrt{3},\\; rt - s^2 = \\frac{9}{4} > 0',
          verdict: 'Local Maximum',
          extremeValueTex: 'f_{\\max} = \\frac{3\\sqrt{3}}{2} \\approx 2.5981',
        },
        {
          pointTex: '(\\pi, \\pi)\\; \\text{(boundary)}',
          valuesTex: 'r = 0,\\; s = 0,\\; t = 0,\\; rt - s^2 = 0',
          verdict: 'Doubtful Case',
          extremeValueTex: 'f(\\pi, \\pi) = 0',
        },
      ],
      verificationNote:
        'Matches hand derivation: inside (0, π) × (0, π), the unique stationary point is (π/3, π/3) ≈ (1.0472, 1.0472) with rt - s² = 2.25 > 0 and r ≈ -1.7321 < 0, giving Local Maximum 3√3/2 ≈ 2.5981. The corner (π, π) also satisfies p = q = 0 with rt - s² = 0.',
    },
  },
];
