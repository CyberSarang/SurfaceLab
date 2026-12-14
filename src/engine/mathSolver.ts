import { parse, derivative, simplify, type MathNode } from 'mathjs';

export type PointClassification = 'maximum' | 'minimum' | 'saddle' | 'doubtful';

export interface DomainRange {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface StationaryPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  xTex: string;
  yTex: string;
  zTex: string;
  r: number;
  s: number;
  t: number;
  delta: number;
  classification: PointClassification;
  classificationLabel: string;
  reasonTex: string;
  residual: number;
  isBoundary: boolean;
}

export interface SolveResult {
  ok: true;
  expression: string;
  normalizedExpression: string;
  fTex: string;
  pTex: string;
  qTex: string;
  rTex: string;
  sTex: string;
  tTex: string;
  stationaryPoints: StationaryPoint[];
  hasDegenerateContinuum: boolean;
  evaluateF: (x: number, y: number) => number;
  evaluateP: (x: number, y: number) => number;
  evaluateQ: (x: number, y: number) => number;
}

export interface SolveError {
  ok: false;
  error: string;
}

export type MathSolveOutput = SolveResult | SolveError;

const ALLOWED_CONSTANTS = new Set(['e', 'pi', 'E', 'PI']);
const ALLOWED_VARIABLES = new Set(['x', 'y']);
const ALLOWED_FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
  'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh',
  'exp', 'log', 'ln', 'sqrt', 'abs', 'cbrt', 'pow',
]);

/**
 * Normalizes student-friendly math input into clean mathjs syntax.
 */
export function normalizeExpression(raw: string): string {
  let expr = raw.trim();
  if (!expr) return '';

  // Strip optional leading "f(x, y) =" or "z ="
  expr = expr.replace(/^(?:f\s*\(\s*x\s*,\s*y\s*\)|z)\s*=\s*/i, '');

  // Replace unicode operators and constants
  expr = expr
    .replace(/[−–—]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/\*\*+/g, '^');

  // Convert ln(...) to log(...) because mathjs log is natural logarithm
  expr = expr.replace(/\bln\s*\(/gi, 'log(');

  // Convert glued xy / yx tokens (e.g. 3xy -> 3*x*y, xy -> x*y) without breaking function names
  expr = expr.replace(/(\d)(xy)(?![a-zA-Z])/g, '$1*x*y');
  expr = expr.replace(/(\d)(yx)(?![a-zA-Z])/g, '$1*y*x');
  expr = expr.replace(/(?<![a-zA-Z])xy(?![a-zA-Z])/g, 'x*y');
  expr = expr.replace(/(?<![a-zA-Z])yx(?![a-zA-Z])/g, 'y*x');

  // Handle implicit multiplication like 3x -> 3*x, 2(x+y) -> 2*(x+y), )x -> )*x, )( -> )*(
  expr = expr.replace(/(\d)\s*([xy(])/gi, '$1*$2');
  expr = expr.replace(/\)\s*([xy\d(])/gi, ')*$1');

  return expr;
}

/**
 * Cleans up mathjs .toTex() output so it matches textbook engineering math notation.
 */
function cleanLatex(tex: string): string {
  return tex
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\cdot\s*\{\s*([a-zA-Z])\s*\}/g, '$1')
    .replace(/\\cdot\s*([a-zA-Z\\])/g, '\\,$1')
    .replace(/\\log\\left\(/g, '\\ln\\left(')
    .replace(/\\exp\\left\(([^)]+)\\right\)/g, 'e^{$1}')
    .replace(/~/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function previewExpressionToTex(raw: string): { tex: string; error: string | null } {
  const normalized = normalizeExpression(raw);
  if (!normalized) {
    return { tex: '', error: null };
  }
  try {
    const node = parse(normalized);
    return { tex: cleanLatex(node.toTex()), error: null };
  } catch (err) {
    return {
      tex: '',
      error: err instanceof Error ? err.message : 'Invalid mathematical expression',
    };
  }
}

interface SymbolicMatch {
  value: number;
  tex: string;
}

function buildSymbolicCandidates(val: number): SymbolicMatch[] {
  const candidates: SymbolicMatch[] = [];

  // Exact integers
  const rounded = Math.round(val);
  candidates.push({ value: rounded, tex: `${rounded === 0 ? 0 : rounded}` });

  // Simple rational fractions (denominators 2, 3, 4, 6)
  for (const denom of [2, 3, 4, 6]) {
    const num = Math.round(val * denom);
    if (num !== 0 && num % denom !== 0) {
      const sign = num < 0 ? '-' : '';
      const absNum = Math.abs(num);
      candidates.push({
        value: num / denom,
        tex: `${sign}\\frac{${absNum}}{${denom}}`,
      });
    }
  }

  // Exact multiples of pi / 6 (covers pi/6, pi/3, pi/2, 2pi/3, pi, etc.)
  const kPi6 = Math.round((val * 6) / Math.PI);
  if (kPi6 !== 0 && Math.abs(kPi6) <= 24) {
    const g = gcd(Math.abs(kPi6), 6);
    const num = kPi6 / g;
    const den = 6 / g;
    const sign = num < 0 ? '-' : '';
    const absNum = Math.abs(num);
    let tex = '';
    if (den === 1) {
      tex = absNum === 1 ? `${sign}\\pi` : `${sign}${absNum}\\pi`;
    } else {
      const numStr = absNum === 1 ? '\\pi' : `${absNum}\\pi`;
      tex = `${sign}\\frac{${numStr}}{${den}}`;
    }
    candidates.push({ value: (kPi6 * Math.PI) / 6, tex });
  }

  // Exact multiples of pi / 4
  const kPi4 = Math.round((val * 4) / Math.PI);
  if (kPi4 !== 0 && kPi4 % 2 !== 0 && Math.abs(kPi4) <= 16) {
    const sign = kPi4 < 0 ? '-' : '';
    const absNum = Math.abs(kPi4);
    const numStr = absNum === 1 ? '\\pi' : `${absNum}\\pi`;
    candidates.push({
      value: (kPi4 * Math.PI) / 4,
      tex: `${sign}\\frac{${numStr}}{4}`,
    });
  }

  // Common square roots: ±sqrt(2), ±sqrt(3), ±sqrt(5), ±3*sqrt(3)/2, etc.
  const rootDefs: SymbolicMatch[] = [
    { value: Math.SQRT2, tex: '\\sqrt{2}' },
    { value: -Math.SQRT2, tex: '-\\sqrt{2}' },
    { value: Math.SQRT1_2, tex: '\\frac{\\sqrt{2}}{2}' },
    { value: -Math.SQRT1_2, tex: '-\\frac{\\sqrt{2}}{2}' },
    { value: Math.sqrt(3), tex: '\\sqrt{3}' },
    { value: -Math.sqrt(3), tex: '-\\sqrt{3}' },
    { value: Math.sqrt(3) / 2, tex: '\\frac{\\sqrt{3}}{2}' },
    { value: -Math.sqrt(3) / 2, tex: '-\\frac{\\sqrt{3}}{2}' },
    { value: (3 * Math.sqrt(3)) / 2, tex: '\\frac{3\\sqrt{3}}{2}' },
    { value: -(3 * Math.sqrt(3)) / 2, tex: '-\\frac{3\\sqrt{3}}{2}' },
    { value: Math.sqrt(5), tex: '\\sqrt{5}' },
    { value: -Math.sqrt(5), tex: '-\\sqrt{5}' },
  ];
  candidates.push(...rootDefs);

  return candidates;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export function formatCleanNumber(val: number, decimals = 4): string {
  if (!Number.isFinite(val)) return 'NaN';
  const clean = Math.abs(val) < 1e-8 ? 0 : val;
  if (Math.abs(clean - Math.round(clean)) < 1e-6) {
    return String(Math.round(clean));
  }
  return Number(clean.toFixed(decimals)).toString();
}

function formatSymbolicValue(val: number): { value: number; tex: string } {
  if (!Number.isFinite(val)) {
    return { value: val, tex: '\\text{undefined}' };
  }
  const clean = Math.abs(val) < 1e-8 ? 0 : val;
  const candidates = buildSymbolicCandidates(clean);
  for (const cand of candidates) {
    if (Math.abs(clean - cand.value) < 2e-5) {
      return { value: cand.value === 0 ? 0 : cand.value, tex: cand.tex };
    }
  }
  const str = formatCleanNumber(clean, 4);
  return { value: clean, tex: str };
}

function safeEval(compiled: { evaluate: (scope: Record<string, number>) => unknown }, x: number, y: number): number {
  try {
    const res = compiled.evaluate({ x, y });
    if (typeof res === 'number' && Number.isFinite(res)) {
      return res;
    }
    return Number.NaN;
  } catch {
    return Number.NaN;
  }
}

/**
 * Pattern-search polish for degenerate/singular critical points where rt - s^2 = 0
 * (e.g., (0, 0) in x^4 + y^4 - 2x^2 + 4xy - 2y^2 or x^4 + y^4).
 */
function patternSearchPolish(
  startX: number,
  startY: number,
  evalP: (x: number, y: number) => number,
  evalQ: (x: number, y: number) => number,
  domain: DomainRange
): { x: number; y: number; residual: number } {
  let x = startX;
  let y = startY;
  const evalObj = (cx: number, cy: number) => {
    const pv = evalP(cx, cy);
    const qv = evalQ(cx, cy);
    if (!Number.isFinite(pv) || !Number.isFinite(qv)) return Number.POSITIVE_INFINITY;
    return pv * pv + qv * qv;
  };

  let best = evalObj(x, y);
  let step = Math.max(domain.xMax - domain.xMin, domain.yMax - domain.yMin) * 0.02;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.7071, 0.7071],
    [-0.7071, 0.7071],
    [0.7071, -0.7071],
    [-0.7071, -0.7071],
  ];

  for (let iter = 0; iter < 80 && step > 1e-11; iter++) {
    let improved = false;
    for (const [dx, dy] of dirs) {
      const nx = x + dx * step;
      const ny = y + dy * step;
      const val = evalObj(nx, ny);
      if (val < best) {
        best = val;
        x = nx;
        y = ny;
        improved = true;
      }
    }
    if (!improved) {
      step *= 0.45;
    }
    if (best < 1e-22) break;
  }

  return { x, y, residual: Math.sqrt(best) };
}

/**
 * Hybrid 2D Newton-Raphson + Levenberg-Marquardt solver starting from (x0, y0).
 */
function refineRoot(
  x0: number,
  y0: number,
  evalP: (x: number, y: number) => number,
  evalQ: (x: number, y: number) => number,
  evalR: (x: number, y: number) => number,
  evalS: (x: number, y: number) => number,
  evalT: (x: number, y: number) => number,
  domain: DomainRange
): { x: number; y: number; residual: number } | null {
  let x = x0;
  let y = y0;
  const padX = (domain.xMax - domain.xMin) * 0.35 + 1;
  const padY = (domain.yMax - domain.yMin) * 0.35 + 1;
  const minX = domain.xMin - padX;
  const maxX = domain.xMax + padX;
  const minY = domain.yMin - padY;
  const maxY = domain.yMax + padY;

  for (let iter = 0; iter < 55; iter++) {
    const px = evalP(x, y);
    const qy = evalQ(x, y);
    if (!Number.isFinite(px) || !Number.isFinite(qy)) return null;

    const errSq = px * px + qy * qy;
    const err = Math.sqrt(errSq);
    if (err < 1e-11) {
      return { x, y, residual: err };
    }

    let r = evalR(x, y);
    let s = evalS(x, y);
    let t = evalT(x, y);

    // Fallback numerical Jacobian if symbolic second derivative hits NaN
    if (!Number.isFinite(r) || !Number.isFinite(s) || !Number.isFinite(t)) {
      const h = 1e-6;
      r = (evalP(x + h, y) - evalP(x - h, y)) / (2 * h);
      s = (evalP(x, y + h) - evalP(x, y - h)) / (2 * h);
      t = (evalQ(x, y + h) - evalQ(x, y - h)) / (2 * h);
      if (!Number.isFinite(r) || !Number.isFinite(s) || !Number.isFinite(t)) {
        return null;
      }
    }

    const det = r * t - s * s;
    let moved = false;

    // 1. Standard Damped 2D Newton-Raphson step when Jacobian is well-conditioned
    if (Math.abs(det) > 1e-9) {
      const dx = -(t * px - s * qy) / det;
      const dy = -(-s * px + r * qy) / det;

      if (Number.isFinite(dx) && Number.isFinite(dy)) {
        let alpha = 1.0;
        for (let ls = 0; ls < 8; ls++) {
          const nx = x + alpha * dx;
          const ny = y + alpha * dy;
          if (nx >= minX && nx <= maxX && ny >= minY && ny <= maxY) {
            const npx = evalP(nx, ny);
            const nqy = evalQ(nx, ny);
            if (Number.isFinite(npx) && Number.isFinite(nqy)) {
              const nErrSq = npx * npx + nqy * nqy;
              if (nErrSq < errSq * 0.9999 || nErrSq < 1e-22) {
                x = nx;
                y = ny;
                moved = true;
                break;
              }
            }
          }
          alpha *= 0.5;
        }
      }
    }

    // 2. Levenberg-Marquardt fallback for singular or ill-conditioned Hessians
    if (!moved) {
      const gx = r * px + s * qy;
      const gy = s * px + t * qy;
      const a11 = r * r + s * s;
      const a12 = r * s + s * t;
      const a22 = s * s + t * t;

      for (const lambda of [1e-6, 1e-4, 1e-2, 0.1, 1, 10]) {
        const m11 = a11 + lambda;
        const m22 = a22 + lambda;
        const mDet = m11 * m22 - a12 * a12;
        if (Math.abs(mDet) < 1e-14) continue;

        const dx = -(m22 * gx - a12 * gy) / mDet;
        const dy = -(-a12 * gx + m11 * gy) / mDet;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= minX && nx <= maxX && ny >= minY && ny <= maxY) {
          const npx = evalP(nx, ny);
          const nqy = evalQ(nx, ny);
          if (Number.isFinite(npx) && Number.isFinite(nqy) && npx * npx + nqy * nqy < errSq) {
            x = nx;
            y = ny;
            moved = true;
            break;
          }
        }
      }
    }

    if (!moved) {
      if (err < 1e-2) {
        const polished = patternSearchPolish(x, y, evalP, evalQ, domain);
        return polished.residual < 1e-5 ? polished : null;
      }
      return null;
    }
  }

  const finalP = evalP(x, y);
  const finalQ = evalQ(x, y);
  const finalErr = Math.hypot(finalP, finalQ);
  if (Number.isFinite(finalErr) && finalErr < 1e-5) {
    return { x, y, residual: finalErr };
  }
  if (Number.isFinite(finalErr) && finalErr < 5e-3) {
    const polished = patternSearchPolish(x, y, evalP, evalQ, domain);
    return polished.residual < 1e-5 ? polished : null;
  }
  return null;
}

/**
 * Validates all symbol nodes so unexpected identifiers produce clear error messages.
 */
function validateSymbols(node: MathNode): string | null {
  const unknown: string[] = [];
  node.traverse((child: MathNode, path: string, parent: MathNode) => {
    if (child.type === 'SymbolNode') {
      const sym = (child as unknown as { name: string }).name;
      // Skip function names when this symbol is the callee of a FunctionNode
      if (parent && parent.type === 'FunctionNode' && path === 'fn') {
        if (!ALLOWED_FUNCTIONS.has(sym)) {
          unknown.push(sym);
        }
        return;
      }
      if (!ALLOWED_VARIABLES.has(sym) && !ALLOWED_CONSTANTS.has(sym)) {
        unknown.push(sym);
      }
    }
  });
  if (unknown.length > 0) {
    const unique = Array.from(new Set(unknown));
    return `Unsupported symbol${unique.length > 1 ? 's' : ''}: ${unique.join(', ')}. Use variables x and y (and standard functions like sin, cos, exp, ln).`;
  }
  return null;
}

/**
 * Main deterministic solver:
 * 1. Exact symbolic p, q, r, s, t via mathjs
 * 2. Multi-start 2D Newton-Raphson + Levenberg-Marquardt stationary point finder
 * 3. Exact engineering classification via rt - s^2 and r
 */
export function solveMaximaMinima(rawExpression: string, domain: DomainRange): MathSolveOutput {
  const normalized = normalizeExpression(rawExpression);
  if (!normalized) {
    return { ok: false, error: 'Please enter a function f(x, y) to analyze.' };
  }

  if (
    !Number.isFinite(domain.xMin) ||
    !Number.isFinite(domain.xMax) ||
    !Number.isFinite(domain.yMin) ||
    !Number.isFinite(domain.yMax) ||
    domain.xMax <= domain.xMin ||
    domain.yMax <= domain.yMin
  ) {
    return {
      ok: false,
      error: 'Please ensure x_min < x_max and y_min < y_max with valid finite numbers.',
    };
  }

  let fNode: MathNode;
  try {
    fNode = parse(normalized);
  } catch (err) {
    return {
      ok: false,
      error: `Could not parse expression: ${err instanceof Error ? err.message : 'Syntax error'}.`,
    };
  }

  const symbolErr = validateSymbols(fNode);
  if (symbolErr) {
    return { ok: false, error: symbolErr };
  }

  let pNode: MathNode;
  let qNode: MathNode;
  let rNode: MathNode;
  let sNode: MathNode;
  let tNode: MathNode;

  try {
    pNode = simplify(derivative(fNode, 'x'));
    qNode = simplify(derivative(fNode, 'y'));
    rNode = simplify(derivative(pNode, 'x'));
    sNode = simplify(derivative(pNode, 'y'));
    tNode = simplify(derivative(qNode, 'y'));
  } catch (err) {
    return {
      ok: false,
      error: `Symbolic differentiation failed: ${err instanceof Error ? err.message : 'Unsupported expression'}.`,
    };
  }

  const fComp = fNode.compile();
  const pComp = pNode.compile();
  const qComp = qNode.compile();
  const rComp = rNode.compile();
  const sComp = sNode.compile();
  const tComp = tNode.compile();

  const evaluateF = (x: number, y: number) => safeEval(fComp, x, y);
  const evaluateP = (x: number, y: number) => safeEval(pComp, x, y);
  const evaluateQ = (x: number, y: number) => safeEval(qComp, x, y);
  const evaluateR = (x: number, y: number) => safeEval(rComp, x, y);
  const evaluateS = (x: number, y: number) => safeEval(sComp, x, y);
  const evaluateT = (x: number, y: number) => safeEval(tComp, x, y);

  // Build dense multi-start seed set
  const seeds: Array<[number, number]> = [];
  const gridN = 15;
  const dx = (domain.xMax - domain.xMin) / (gridN - 1);
  const dy = (domain.yMax - domain.yMin) / (gridN - 1);

  for (let i = 0; i < gridN; i++) {
    const gx = domain.xMin + i * dx;
    for (let j = 0; j < gridN; j++) {
      const gy = domain.yMin + j * dy;
      seeds.push([gx, gy]);
    }
  }

  // Add exact canonical seeds inside the domain (0, 0), center, and pi multiples for trig
  const centerX = (domain.xMin + domain.xMax) / 2;
  const centerY = (domain.yMin + domain.yMax) / 2;
  seeds.push([centerX, centerY]);

  if (0 >= domain.xMin - 1e-6 && 0 <= domain.xMax + 1e-6 && 0 >= domain.yMin - 1e-6 && 0 <= domain.yMax + 1e-6) {
    seeds.push([0, 0]);
  }

  // Add integer points if range is modest
  if (domain.xMax - domain.xMin <= 12 && domain.yMax - domain.yMin <= 12) {
    for (let ix = Math.ceil(domain.xMin); ix <= Math.floor(domain.xMax); ix++) {
      for (let iy = Math.ceil(domain.yMin); iy <= Math.floor(domain.yMax); iy++) {
        seeds.push([ix, iy]);
      }
    }
  }

  // Add pi/6 lattice points if expression uses trig functions
  if (/\b(sin|cos|tan)\b/i.test(normalized)) {
    const stepPi = Math.PI / 6;
    const minKx = Math.ceil((domain.xMin - 1e-6) / stepPi);
    const maxKx = Math.floor((domain.xMax + 1e-6) / stepPi);
    const minKy = Math.ceil((domain.yMin - 1e-6) / stepPi);
    const maxKy = Math.floor((domain.yMax + 1e-6) / stepPi);
    if ((maxKx - minKx + 1) * (maxKy - minKy + 1) <= 144) {
      for (let kx = minKx; kx <= maxKx; kx++) {
        for (let ky = minKy; ky <= maxKy; ky++) {
          seeds.push([kx * stepPi, ky * stepPi]);
        }
      }
    }
  }

  const epsDomain = 1e-4;
  const rawRoots: Array<{ x: number; y: number; residual: number }> = [];

  for (const [sx, sy] of seeds) {
    // Direct check before refinement (catches exact grid points like (0,0) or (pi,pi) instantly)
    const pDirect = evaluateP(sx, sy);
    const qDirect = evaluateQ(sx, sy);
    if (Number.isFinite(pDirect) && Number.isFinite(qDirect) && Math.hypot(pDirect, qDirect) < 1e-10) {
      rawRoots.push({ x: sx, y: sy, residual: Math.hypot(pDirect, qDirect) });
      continue;
    }

    const root = refineRoot(sx, sy, evaluateP, evaluateQ, evaluateR, evaluateS, evaluateT, domain);
    if (
      root &&
      root.x >= domain.xMin - epsDomain &&
      root.x <= domain.xMax + epsDomain &&
      root.y >= domain.yMin - epsDomain &&
      root.y <= domain.yMax + epsDomain
    ) {
      rawRoots.push(root);
    }
  }

  // Snap near-exact coordinates when snapping preserves p=0, q=0
  const snappedRoots = rawRoots.map((root) => {
    let bx = Math.abs(root.x) < 1e-7 ? 0 : root.x;
    let by = Math.abs(root.y) < 1e-7 ? 0 : root.y;
    let bRes = root.residual;

    const xSym = formatSymbolicValue(bx);
    const ySym = formatSymbolicValue(by);
    const pSnap = evaluateP(xSym.value, ySym.value);
    const qSnap = evaluateQ(xSym.value, ySym.value);
    const snapRes = Math.hypot(pSnap, qSnap);

    if (Number.isFinite(snapRes) && snapRes < 1e-5) {
      bx = xSym.value;
      by = ySym.value;
      bRes = snapRes;
    }

    return { x: bx, y: by, residual: bRes };
  });

  // Deduplicate nearby roots (keep lowest residual)
  const dedupTol = Math.max(1e-3, Math.min(domain.xMax - domain.xMin, domain.yMax - domain.yMin) * 1e-4);
  const uniqueRoots: Array<{ x: number; y: number; residual: number }> = [];

  for (const cand of snappedRoots) {
    const existingIdx = uniqueRoots.findIndex(
      (u) => Math.hypot(u.x - cand.x, u.y - cand.y) < dedupTol
    );
    if (existingIdx === -1) {
      uniqueRoots.push(cand);
    } else if (cand.residual < uniqueRoots[existingIdx].residual) {
      uniqueRoots[existingIdx] = cand;
    }
  }

  // Sort deterministically by x, then y
  uniqueRoots.sort((a, b) => {
    if (Math.abs(a.x - b.x) > 1e-3) return a.x - b.x;
    return a.y - b.y;
  });

  const hasDegenerateContinuum = uniqueRoots.length > 20;
  const cappedRoots = uniqueRoots.slice(0, 20);

  // Build classified stationary points
  const stationaryPoints: StationaryPoint[] = [];

  cappedRoots.forEach((pt, idx) => {
    const zVal = evaluateF(pt.x, pt.y);
    const rRaw = evaluateR(pt.x, pt.y);
    const sRaw = evaluateS(pt.x, pt.y);
    const tRaw = evaluateT(pt.x, pt.y);

    if (
      !Number.isFinite(zVal) ||
      !Number.isFinite(rRaw) ||
      !Number.isFinite(sRaw) ||
      !Number.isFinite(tRaw)
    ) {
      return;
    }

    const r = Math.abs(rRaw) < 1e-7 ? 0 : rRaw;
    const s = Math.abs(sRaw) < 1e-7 ? 0 : sRaw;
    const t = Math.abs(tRaw) < 1e-7 ? 0 : tRaw;
    const deltaRaw = r * t - s * s;
    const delta = Math.abs(deltaRaw) < 1e-6 ? 0 : deltaRaw;

    let classification: PointClassification;
    let classificationLabel: string;
    let reasonTex: string;

    if (delta > 0 && r < 0) {
      classification = 'maximum';
      classificationLabel = 'Local Maximum';
      reasonTex = 'rt - s^2 > 0,\\; r < 0';
    } else if (delta > 0 && r > 0) {
      classification = 'minimum';
      classificationLabel = 'Local Minimum';
      reasonTex = 'rt - s^2 > 0,\\; r > 0';
    } else if (delta < 0) {
      classification = 'saddle';
      classificationLabel = 'Saddle Point';
      reasonTex = 'rt - s^2 < 0';
    } else {
      classification = 'doubtful';
      classificationLabel = 'Doubtful Case';
      reasonTex = 'rt - s^2 = 0';
    }

    const xFmt = formatSymbolicValue(pt.x);
    const yFmt = formatSymbolicValue(pt.y);
    const zFmt = formatSymbolicValue(zVal);

    const isBoundary =
      Math.abs(pt.x - domain.xMin) < 1e-3 ||
      Math.abs(pt.x - domain.xMax) < 1e-3 ||
      Math.abs(pt.y - domain.yMin) < 1e-3 ||
      Math.abs(pt.y - domain.yMax) < 1e-3;

    stationaryPoints.push({
      id: `pt-${idx + 1}`,
      label: `P${idx + 1}`,
      x: pt.x,
      y: pt.y,
      z: Math.abs(zVal) < 1e-8 ? 0 : zVal,
      xTex: xFmt.tex,
      yTex: yFmt.tex,
      zTex: zFmt.tex,
      r,
      s,
      t,
      delta,
      classification,
      classificationLabel,
      reasonTex,
      residual: pt.residual,
      isBoundary,
    });
  });

  return {
    ok: true,
    expression: rawExpression.trim(),
    normalizedExpression: normalized,
    fTex: cleanLatex(fNode.toTex()),
    pTex: cleanLatex(pNode.toTex()),
    qTex: cleanLatex(qNode.toTex()),
    rTex: cleanLatex(rNode.toTex()),
    sTex: cleanLatex(sNode.toTex()),
    tTex: cleanLatex(tNode.toTex()),
    stationaryPoints,
    hasDegenerateContinuum,
    evaluateF,
    evaluateP,
    evaluateQ,
  };
}
