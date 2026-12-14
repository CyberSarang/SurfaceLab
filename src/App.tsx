import { useCallback, useMemo, useState } from 'react';
import { CLASSWORK_PROBLEMS, type ClassworkProblem } from './data/classworkProblems';
import {
  solveMaximaMinima,
  type DomainRange,
  type SolveResult,
} from './engine/mathSolver';
import { InputPanel } from './components/InputPanel';
import { SurfacePlotPanel } from './components/SurfacePlotPanel';
import { StepByStepSolution } from './components/StepByStepSolution';
import { ShortTheoryTab } from './components/ShortTheoryTab';
import { ClassworkProblemsTab } from './components/ClassworkProblemsTab';

type AppTab = 'solver' | 'theory' | 'problems';

const INITIAL_PROBLEM = CLASSWORK_PROBLEMS[0];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('solver');

  // Form draft states
  const [expressionInput, setExpressionInput] = useState<string>(INITIAL_PROBLEM.expression);
  const [domainInput, setDomainInput] = useState({
    xMin: String(INITIAL_PROBLEM.domain.xMin),
    xMax: String(INITIAL_PROBLEM.domain.xMax),
    yMin: String(INITIAL_PROBLEM.domain.yMin),
    yMax: String(INITIAL_PROBLEM.domain.yMax),
  });

  // Committed solved states
  const [activeExpression, setActiveExpression] = useState<string>(INITIAL_PROBLEM.expression);
  const [activeDomain, setActiveDomain] = useState<DomainRange>(INITIAL_PROBLEM.domain);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const solveOutput = useMemo(
    () => solveMaximaMinima(activeExpression, activeDomain),
    [activeExpression, activeDomain]
  );

  // Keep last valid solve result visible if user enters a syntax error, while surfacing the error banner
  const [lastValidResult, setLastValidResult] = useState<SolveResult | null>(() => {
    const init = solveMaximaMinima(INITIAL_PROBLEM.expression, INITIAL_PROBLEM.domain);
    return init.ok ? init : null;
  });

  const currentResult: SolveResult | null = solveOutput.ok ? solveOutput : lastValidResult;

  const resolvedSelectedPointId = useMemo(() => {
    if (!currentResult || currentResult.stationaryPoints.length === 0) return null;
    if (
      selectedPointId &&
      currentResult.stationaryPoints.some((pt) => pt.id === selectedPointId)
    ) {
      return selectedPointId;
    }
    return currentResult.stationaryPoints[0].id;
  }, [currentResult, selectedPointId]);

  const handleDomainInputChange = useCallback((field: keyof DomainRange, value: string) => {
    setDomainInput((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleCompute = useCallback(() => {
    const parsedDomain: DomainRange = {
      xMin: Number(domainInput.xMin),
      xMax: Number(domainInput.xMax),
      yMin: Number(domainInput.yMin),
      yMax: Number(domainInput.yMax),
    };

    const next = solveMaximaMinima(expressionInput, parsedDomain);
    if (!next.ok) {
      setInputError(next.error);
      return;
    }

    setInputError(null);
    setActiveExpression(expressionInput);
    setActiveDomain(parsedDomain);
    setLastValidResult(next);
    setSelectedPointId(next.stationaryPoints[0]?.id ?? null);
  }, [expressionInput, domainInput]);

  const handleApplyPresetDomain = useCallback(
    (domain: DomainRange) => {
      setDomainInput({
        xMin: String(domain.xMin),
        xMax: String(domain.xMax),
        yMin: String(domain.yMin),
        yMax: String(domain.yMax),
      });
      const next = solveMaximaMinima(expressionInput, domain);
      if (!next.ok) {
        setInputError(next.error);
        return;
      }
      setInputError(null);
      setActiveExpression(expressionInput);
      setActiveDomain(domain);
      setLastValidResult(next);
      setSelectedPointId(next.stationaryPoints[0]?.id ?? null);
    },
    [expressionInput]
  );

  const handleLoadProblem = useCallback((problem: ClassworkProblem) => {
    const formattedDomain = {
      xMin: Number(problem.domain.xMin.toFixed(4)),
      xMax: Number(problem.domain.xMax.toFixed(4)),
      yMin: Number(problem.domain.yMin.toFixed(4)),
      yMax: Number(problem.domain.yMax.toFixed(4)),
    };
    setExpressionInput(problem.expression);
    setDomainInput({
      xMin: String(formattedDomain.xMin),
      xMax: String(formattedDomain.xMax),
      yMin: String(formattedDomain.yMin),
      yMax: String(formattedDomain.yMax),
    });

    const next = solveMaximaMinima(problem.expression, problem.domain);
    if (next.ok) {
      setInputError(null);
      setActiveExpression(problem.expression);
      setActiveDomain(problem.domain);
      setLastValidResult(next);
      setSelectedPointId(next.stationaryPoints[0]?.id ?? null);
    }
    setActiveTab('solver');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#1F1F1F]">
      {/* Google Material Design 3 Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E3E3E3]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('solver')}
            className="inline-flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-[#D3E3FD] text-[#0B57D0] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-rounded !text-[22px]" aria-hidden="true">
                landscape
              </span>
            </span>
            <span className="font-display text-[17px] font-semibold tracking-tight text-[#1F1F1F]">
              SurfaceLab
            </span>
          </button>

          {/* 3 Google MD3 Navigation Pill Tabs */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1.5 overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'solver', label: 'Solver & 3D Explorer', icon: 'explore' },
                { id: 'theory', label: 'Short Theory', icon: 'menu_book' },
                { id: 'problems', label: '5 Verified Classwork Problems', icon: 'assignment_turned_in' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                    isActive
                      ? 'bg-[#D3E3FD] text-[#041E49]'
                      : 'text-[#444746] hover:bg-[#F1F3F4] hover:text-[#1F1F1F]'
                  }`}
                >
                  <span
                    className={`material-symbols-rounded !text-[18px] ${isActive ? 'filled' : ''}`}
                    aria-hidden="true"
                  >
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'solver' && (
          <div className="space-y-6">
            {/* Compact Quick Problem Switcher Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-semibold text-[#1F1F1F] tracking-tight">
                  Maxima &amp; Minima Finder
                </h1>
                <p className="text-xs sm:text-sm text-[#5F6368] mt-0.5">
                  Partial differentiation solver for z = f(x, y) with interactive 3D surface, contour, and cross-section analysis.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#5F6368] mr-1">Classwork presets:</span>
                {CLASSWORK_PROBLEMS.map((prob) => {
                  const isCurrent = activeExpression.trim() === prob.expression.trim();
                  return (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => handleLoadProblem(prob)}
                      className={`h-8 px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#D3E3FD] border-[#A8C7FA] text-[#041E49]'
                          : 'bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F1F3F4]'
                      }`}
                    >
                      Problem {prob.number}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Two-Zone Educational Sandbox Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Left Zone: Function & Range Input Deck */}
              <div className="xl:col-span-4">
                <InputPanel
                  expressionInput={expressionInput}
                  onExpressionChange={setExpressionInput}
                  domainInput={domainInput}
                  onDomainInputChange={handleDomainInputChange}
                  onApplyPresetDomain={handleApplyPresetDomain}
                  onCompute={handleCompute}
                  error={inputError}
                />
              </div>

              {/* Right Zone: Interactive Plotly 3D / 2D / Slicer Stage */}
              <div className="xl:col-span-8">
                {currentResult && (
                  <SurfacePlotPanel
                    result={currentResult}
                    domain={activeDomain}
                    selectedPointId={resolvedSelectedPointId}
                    onSelectPoint={setSelectedPointId}
                  />
                )}
              </div>
            </div>

            {/* Step-by-Step Engineering Solution Cards */}
            {currentResult && (
              <StepByStepSolution
                result={currentResult}
                domain={activeDomain}
                selectedPointId={resolvedSelectedPointId}
                onSelectPoint={setSelectedPointId}
              />
            )}
          </div>
        )}

        {activeTab === 'theory' && <ShortTheoryTab />}

        {activeTab === 'problems' && (
          <ClassworkProblemsTab onLoadProblem={handleLoadProblem} />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E3E3E3] bg-white mt-10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6368]">
          <span>SurfaceLab — First-Year Engineering Mathematics (Partial Differentiation)</span>
          <span>100% client-side symbolic &amp; numerical solver</span>
        </div>
      </footer>
    </div>
  );
}
