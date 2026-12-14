import { useEffect, useMemo, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import {
  formatCleanNumber,
  type DomainRange,
  type SolveResult,
  type StationaryPoint,
} from '../engine/mathSolver';
import { CLASSIFICATION_THEME } from '../utils/classificationTheme';
import { MathTex } from './MathTex';

export type PlotViewMode = 'surface' | 'contour' | 'slicer';

interface SurfacePlotPanelProps {
  result: SolveResult;
  domain: DomainRange;
  selectedPointId: string | null;
  onSelectPoint: (id: string) => void;
}

const GOOGLE_SURFACE_COLORSCALE: Array<[number, string]> = [
  [0.0, '#0B57D0'],
  [0.22, '#1A73E8'],
  [0.45, '#669DF6'],
  [0.65, '#AECBFA'],
  [0.82, '#FCE8B2'],
  [1.0, '#F28B82'],
];

const GOOGLE_CONTOUR_COLORSCALE: Array<[number, string]> = [
  [0.0, '#174EA6'],
  [0.25, '#1A73E8'],
  [0.5, '#8AB4F8'],
  [0.72, '#E8F0FE'],
  [0.88, '#FDE293'],
  [1.0, '#EA4335'],
];

function linspace(min: number, max: number, count: number): number[] {
  const arr: number[] = [];
  const step = (max - min) / (count - 1);
  for (let i = 0; i < count; i++) {
    arr.push(min + i * step);
  }
  return arr;
}

export function SurfacePlotPanel({
  result,
  domain,
  selectedPointId,
  onSelectPoint,
}: SurfacePlotPanelProps) {
  const [viewMode, setViewMode] = useState<PlotViewMode>('surface');
  const [sliceAngleMode, setSliceAngleMode] = useState<'axes' | 'diagonal'>('axes');
  const plotContainerRef = useRef<HTMLDivElement | null>(null);

  const selectedPoint: StationaryPoint | null = useMemo(() => {
    if (!result.stationaryPoints.length) return null;
    if (selectedPointId) {
      const found = result.stationaryPoints.find((pt) => pt.id === selectedPointId);
      if (found) return found;
    }
    return result.stationaryPoints[0];
  }, [result.stationaryPoints, selectedPointId]);

  // Fallback manual slice coordinates when no stationary points exist in the current domain
  const [manualSliceX, setManualSliceX] = useState<number>((domain.xMin + domain.xMax) / 2);
  const [manualSliceY, setManualSliceY] = useState<number>((domain.yMin + domain.yMax) / 2);

  useEffect(() => {
    setManualSliceX((domain.xMin + domain.xMax) / 2);
    setManualSliceY((domain.yMin + domain.yMax) / 2);
  }, [domain.xMin, domain.xMax, domain.yMin, domain.yMax]);

  // Precompute grid for 3D surface and 2D contour
  const gridData = useMemo(() => {
    const n = 56;
    const xs = linspace(domain.xMin, domain.xMax, n);
    const ys = linspace(domain.yMin, domain.yMax, n);
    const zMatrix: (number | null)[][] = [];
    const finiteVals: number[] = [];

    for (let j = 0; j < n; j++) {
      const row: (number | null)[] = [];
      for (let i = 0; i < n; i++) {
        const val = result.evaluateF(xs[i], ys[j]);
        if (Number.isFinite(val)) {
          row.push(val);
          finiteVals.push(val);
        } else {
          row.push(null);
        }
      }
      zMatrix.push(row);
    }

    // Determine sensible z bounds while always including stationary points
    let zMin = -1;
    let zMax = 1;
    if (finiteVals.length > 0) {
      finiteVals.sort((a, b) => a - b);
      const p02 = finiteVals[Math.floor(finiteVals.length * 0.02)];
      const p98 = finiteVals[Math.floor(finiteVals.length * 0.98)];
      const minRaw = finiteVals[0];
      const maxRaw = finiteVals[finiteVals.length - 1];
      const span = Math.max(p98 - p02, 1e-3);

      // Only clamp extreme singularities (e.g., 1/x or huge exponentials)
      const clampLow = minRaw < p02 - span * 4 ? p02 - span * 2 : minRaw;
      const clampHigh = maxRaw > p98 + span * 4 ? p98 + span * 2 : maxRaw;

      zMin = clampLow;
      zMax = clampHigh;

      for (const pt of result.stationaryPoints) {
        if (Number.isFinite(pt.z)) {
          if (pt.z < zMin) zMin = pt.z;
          if (pt.z > zMax) zMax = pt.z;
        }
      }

      if (Math.abs(zMax - zMin) < 1e-6) {
        zMin -= 1;
        zMax += 1;
      }

      // Apply soft clamping to zMatrix only if clamping was triggered
      if (clampLow > minRaw || clampHigh < maxRaw) {
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) {
            const v = zMatrix[j][i];
            if (v !== null) {
              if (v < zMin) zMatrix[j][i] = zMin;
              else if (v > zMax) zMatrix[j][i] = zMax;
            }
          }
        }
      }
    }

    return { xs, ys, zMatrix, zMin, zMax };
  }, [result, domain]);

  // Render Plotly chart
  useEffect(() => {
    const el = plotContainerRef.current;
    if (!el) return;

    const traces: Record<string, unknown>[] = [];
    let layout: Record<string, unknown> = {};

    const commonFont = {
      family: 'Roboto, -apple-system, sans-serif',
      color: '#3C4043',
      size: 12,
    };

    if (viewMode === 'surface') {
      // Surface trace
      traces.push({
        type: 'surface',
        x: gridData.xs,
        y: gridData.ys,
        z: gridData.zMatrix,
        colorscale: GOOGLE_SURFACE_COLORSCALE,
        opacity: 0.92,
        showscale: true,
        colorbar: {
          title: { text: 'z', font: { size: 12, color: '#5F6368' } },
          thickness: 12,
          len: 0.65,
          outlinewidth: 0,
          tickfont: { size: 11, color: '#5F6368' },
        },
        contours: {
          z: {
            show: true,
            usecolormap: false,
            color: 'rgba(255, 255, 255, 0.35)',
            width: 1,
            highlightcolor: '#1A73E8',
            project: { z: true },
          },
        },
        hovertemplate: 'x = %{x:.3f}<br>y = %{y:.3f}<br>z = %{z:.3f}<extra>Surface z = f(x, y)</extra>',
      });

      // Stationary point markers grouped cleanly
      if (result.stationaryPoints.length > 0) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers+text',
          name: 'Stationary Points',
          x: result.stationaryPoints.map((p) => p.x),
          y: result.stationaryPoints.map((p) => p.y),
          z: result.stationaryPoints.map((p) => p.z),
          customdata: result.stationaryPoints.map((p) => p.id),
          text: result.stationaryPoints.map((p) => p.label),
          textposition: 'top center',
          textfont: {
            family: 'Plus Jakarta Sans, sans-serif',
            size: 12,
            color: '#1F1F1F',
          },
          marker: {
            size: result.stationaryPoints.map((p) => (p.id === selectedPoint?.id ? 10 : 7.5)),
            color: result.stationaryPoints.map((p) => CLASSIFICATION_THEME[p.classification].hex),
            line: { color: '#FFFFFF', width: 2.5 },
            symbol: 'circle',
          },
          hovertext: result.stationaryPoints.map(
            (p) =>
              `<b>${p.label}: ${p.classificationLabel}</b><br>` +
              `(${formatCleanNumber(p.x, 3)}, ${formatCleanNumber(p.y, 3)}, ${formatCleanNumber(p.z, 3)})<br>` +
              `r = ${formatCleanNumber(p.r, 3)}, s = ${formatCleanNumber(p.s, 3)}, t = ${formatCleanNumber(p.t, 3)}<br>` +
              `rt − s² = ${formatCleanNumber(p.delta, 3)}`
          ),
          hoverinfo: 'text',
          showlegend: false,
        });

        // Focused point drop-line & outer ring highlight
        if (selectedPoint) {
          const theme = CLASSIFICATION_THEME[selectedPoint.classification];
          traces.push({
            type: 'scatter3d',
            mode: 'lines',
            x: [selectedPoint.x, selectedPoint.x],
            y: [selectedPoint.y, selectedPoint.y],
            z: [gridData.zMin, selectedPoint.z],
            line: {
              color: theme.hex,
              width: 3,
              dash: 'dot',
            },
            hoverinfo: 'skip',
            showlegend: false,
          });

          traces.push({
            type: 'scatter3d',
            mode: 'markers',
            x: [selectedPoint.x],
            y: [selectedPoint.y],
            z: [selectedPoint.z],
            marker: {
              size: 15,
              color: 'rgba(255, 255, 255, 0.15)',
              line: { color: theme.hex, width: 3 },
            },
            hoverinfo: 'skip',
            showlegend: false,
          });
        }
      }

      // Compute gentle camera focus shift when a point is selected
      let cameraCenter = { x: 0, y: 0, z: 0 };
      if (selectedPoint) {
        const nx =
          ((selectedPoint.x - domain.xMin) / Math.max(domain.xMax - domain.xMin, 1e-6) - 0.5) * 0.45;
        const ny =
          ((selectedPoint.y - domain.yMin) / Math.max(domain.yMax - domain.yMin, 1e-6) - 0.5) * 0.45;
        const nz =
          ((selectedPoint.z - gridData.zMin) / Math.max(gridData.zMax - gridData.zMin, 1e-6) - 0.5) * 0.35;
        cameraCenter = { x: nx, y: ny, z: nz };
      }

      layout = {
        paper_bgcolor: '#FFFFFF',
        plot_bgcolor: '#FFFFFF',
        font: commonFont,
        margin: { l: 0, r: 0, t: 8, b: 0 },
        uirevision: `${result.normalizedExpression}-${domain.xMin}-${domain.xMax}-${domain.yMin}-${domain.yMax}-${selectedPoint?.id ?? 'none'}`,
        scene: {
          bgcolor: '#FFFFFF',
          aspectmode: 'cube',
          camera: {
            eye: { x: 1.55, y: 1.55, z: 1.15 },
            center: cameraCenter,
          },
          xaxis: {
            title: { text: 'x', font: { size: 13, color: '#3C4043' } },
            backgroundcolor: '#FFFFFF',
            gridcolor: '#E8EAED',
            zerolinecolor: '#BDC1C6',
            showbackground: true,
            range: [domain.xMin, domain.xMax],
          },
          yaxis: {
            title: { text: 'y', font: { size: 13, color: '#3C4043' } },
            backgroundcolor: '#FFFFFF',
            gridcolor: '#E8EAED',
            zerolinecolor: '#BDC1C6',
            showbackground: true,
            range: [domain.yMin, domain.yMax],
          },
          zaxis: {
            title: { text: 'z = f(x, y)', font: { size: 13, color: '#3C4043' } },
            backgroundcolor: '#FFFFFF',
            gridcolor: '#E8EAED',
            zerolinecolor: '#BDC1C6',
            showbackground: true,
          },
        },
      };
    } else if (viewMode === 'contour') {
      traces.push({
        type: 'contour',
        x: gridData.xs,
        y: gridData.ys,
        z: gridData.zMatrix,
        colorscale: GOOGLE_CONTOUR_COLORSCALE,
        ncontours: 22,
        contours: {
          coloring: 'heatmap',
          showlabels: true,
          labelfont: {
            size: 10,
            color: '#1F1F1F',
            family: 'Roboto, sans-serif',
          },
        },
        line: { color: 'rgba(31, 31, 31, 0.25)', width: 1 },
        colorbar: {
          title: { text: 'z', font: { size: 12, color: '#5F6368' } },
          thickness: 12,
          outlinewidth: 0,
          tickfont: { size: 11, color: '#5F6368' },
        },
        hovertemplate: 'x = %{x:.3f}<br>y = %{y:.3f}<br>z = %{z:.3f}<extra></extra>',
      });

      const shapes: Record<string, unknown>[] = [];

      if (selectedPoint) {
        const theme = CLASSIFICATION_THEME[selectedPoint.classification];
        shapes.push(
          {
            type: 'line',
            x0: selectedPoint.x,
            x1: selectedPoint.x,
            y0: domain.yMin,
            y1: domain.yMax,
            line: { color: theme.hex, width: 1.5, dash: 'dash' },
          },
          {
            type: 'line',
            x0: domain.xMin,
            x1: domain.xMax,
            y0: selectedPoint.y,
            y1: selectedPoint.y,
            line: { color: theme.hex, width: 1.5, dash: 'dash' },
          }
        );
      }

      if (result.stationaryPoints.length > 0) {
        traces.push({
          type: 'scatter',
          mode: 'markers+text',
          x: result.stationaryPoints.map((p) => p.x),
          y: result.stationaryPoints.map((p) => p.y),
          customdata: result.stationaryPoints.map((p) => p.id),
          text: result.stationaryPoints.map((p) => p.label),
          textposition: 'top center',
          textfont: {
            family: 'Plus Jakarta Sans, sans-serif',
            size: 12,
            color: '#1F1F1F',
          },
          marker: {
            size: result.stationaryPoints.map((p) => (p.id === selectedPoint?.id ? 14 : 11)),
            symbol: result.stationaryPoints.map(
              (p) => CLASSIFICATION_THEME[p.classification].markerSymbol2D
            ),
            color: result.stationaryPoints.map((p) => CLASSIFICATION_THEME[p.classification].hex),
            line: { color: '#FFFFFF', width: 2.5 },
          },
          hovertext: result.stationaryPoints.map(
            (p) =>
              `<b>${p.label}: ${p.classificationLabel}</b><br>` +
              `(${formatCleanNumber(p.x, 3)}, ${formatCleanNumber(p.y, 3)}) → z = ${formatCleanNumber(p.z, 3)}<br>` +
              `rt − s² = ${formatCleanNumber(p.delta, 3)}`
          ),
          hoverinfo: 'text',
          showlegend: false,
        });
      }

      layout = {
        paper_bgcolor: '#FFFFFF',
        plot_bgcolor: '#FFFFFF',
        font: commonFont,
        margin: { l: 52, r: 20, t: 18, b: 48 },
        shapes,
        xaxis: {
          title: { text: 'x', font: { size: 13, color: '#3C4043' } },
          gridcolor: '#F1F3F4',
          zerolinecolor: '#BDC1C6',
          range: [domain.xMin, domain.xMax],
        },
        yaxis: {
          title: { text: 'y', font: { size: 13, color: '#3C4043' } },
          gridcolor: '#F1F3F4',
          zerolinecolor: '#BDC1C6',
          range: [domain.yMin, domain.yMax],
        },
      };
    } else {
      // Cross-Section Slicer Mode
      const cx = selectedPoint ? selectedPoint.x : manualSliceX;
      const cy = selectedPoint ? selectedPoint.y : manualSliceY;
      const cz = selectedPoint ? selectedPoint.z : result.evaluateF(cx, cy);
      const markerColor = selectedPoint
        ? CLASSIFICATION_THEME[selectedPoint.classification].hex
        : '#1A73E8';

      const sampleCount = 160;

      if (sliceAngleMode === 'axes') {
        const xs = linspace(domain.xMin, domain.xMax, sampleCount);
        const zAlongX = xs.map((xv) => {
          const v = result.evaluateF(xv, cy);
          return Number.isFinite(v) ? v : null;
        });

        const ys = linspace(domain.yMin, domain.yMax, sampleCount);
        const zAlongY = ys.map((yv) => {
          const v = result.evaluateF(cx, yv);
          return Number.isFinite(v) ? v : null;
        });

        traces.push(
          {
            type: 'scatter',
            mode: 'lines',
            x: xs,
            y: zAlongX,
            xaxis: 'x',
            yaxis: 'y',
            name: `y = ${formatCleanNumber(cy, 2)}`,
            line: { color: '#1A73E8', width: 2.75 },
            hovertemplate: 'x = %{x:.3f}<br>z = %{y:.3f}<extra>Slice y = y₀</extra>',
          },
          {
            type: 'scatter',
            mode: 'markers',
            x: [cx],
            y: [cz],
            xaxis: 'x',
            yaxis: 'y',
            marker: {
              size: 11,
              color: markerColor,
              line: { color: '#FFFFFF', width: 2.5 },
            },
            hovertemplate: `x₀ = ${formatCleanNumber(cx, 3)}<br>z₀ = ${formatCleanNumber(cz, 3)}<extra>${selectedPoint ? selectedPoint.label : 'Slice Point'}</extra>`,
            showlegend: false,
          },
          {
            type: 'scatter',
            mode: 'lines',
            x: ys,
            y: zAlongY,
            xaxis: 'x2',
            yaxis: 'y2',
            name: `x = ${formatCleanNumber(cx, 2)}`,
            line: { color: '#1E8E3E', width: 2.75 },
            hovertemplate: 'y = %{x:.3f}<br>z = %{y:.3f}<extra>Slice x = x₀</extra>',
          },
          {
            type: 'scatter',
            mode: 'markers',
            x: [cy],
            y: [cz],
            xaxis: 'x2',
            yaxis: 'y2',
            marker: {
              size: 11,
              color: markerColor,
              line: { color: '#FFFFFF', width: 2.5 },
            },
            hovertemplate: `y₀ = ${formatCleanNumber(cy, 3)}<br>z₀ = ${formatCleanNumber(cz, 3)}<extra>${selectedPoint ? selectedPoint.label : 'Slice Point'}</extra>`,
            showlegend: false,
          }
        );

        layout = {
          paper_bgcolor: '#FFFFFF',
          plot_bgcolor: '#FFFFFF',
          font: commonFont,
          showlegend: false,
          margin: { l: 54, r: 24, t: 44, b: 48 },
          grid: { rows: 1, columns: 2, pattern: 'independent', xgap: 0.14 },
          annotations: [
            {
              text: `<b>Slice along y = ${formatCleanNumber(cy, 2)}</b>  (varies x)`,
              x: 0.22,
              y: 1.09,
              xref: 'paper',
              yref: 'paper',
              showarrow: false,
              font: { size: 12.5, color: '#1A73E8', family: 'Plus Jakarta Sans, sans-serif' },
            },
            {
              text: `<b>Slice along x = ${formatCleanNumber(cx, 2)}</b>  (varies y)`,
              x: 0.78,
              y: 1.09,
              xref: 'paper',
              yref: 'paper',
              showarrow: false,
              font: { size: 12.5, color: '#1E8E3E', family: 'Plus Jakarta Sans, sans-serif' },
            },
          ],
          xaxis: {
            title: { text: 'x', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
          yaxis: {
            title: { text: 'z = f(x, y₀)', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
          xaxis2: {
            title: { text: 'y', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
          yaxis2: {
            title: { text: 'z = f(x₀, y)', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
        };
      } else {
        // Diagonal ±45° slices through (cx, cy) — ideal for saddles where r = t = 0 and s ≠ 0
        const maxSpan = Math.min(domain.xMax - domain.xMin, domain.yMax - domain.yMin) * 0.45;
        const uVals = linspace(-maxSpan, maxSpan, sampleCount);
        const invSqrt2 = Math.SQRT1_2;

        const zDiagPlus = uVals.map((u) => {
          const v = result.evaluateF(cx + u * invSqrt2, cy + u * invSqrt2);
          return Number.isFinite(v) ? v : null;
        });

        const zDiagMinus = uVals.map((u) => {
          const v = result.evaluateF(cx + u * invSqrt2, cy - u * invSqrt2);
          return Number.isFinite(v) ? v : null;
        });

        traces.push(
          {
            type: 'scatter',
            mode: 'lines',
            x: uVals,
            y: zDiagPlus,
            xaxis: 'x',
            yaxis: 'y',
            line: { color: '#1A73E8', width: 2.75 },
            hovertemplate: 'u = %{x:.3f}<br>z = %{y:.3f}<extra>+45° Diagonal</extra>',
          },
          {
            type: 'scatter',
            mode: 'markers',
            x: [0],
            y: [cz],
            xaxis: 'x',
            yaxis: 'y',
            marker: {
              size: 11,
              color: markerColor,
              line: { color: '#FFFFFF', width: 2.5 },
            },
            hoverinfo: 'skip',
            showlegend: false,
          },
          {
            type: 'scatter',
            mode: 'lines',
            x: uVals,
            y: zDiagMinus,
            xaxis: 'x2',
            yaxis: 'y2',
            line: { color: '#D93025', width: 2.75 },
            hovertemplate: 'u = %{x:.3f}<br>z = %{y:.3f}<extra>−45° Diagonal</extra>',
          },
          {
            type: 'scatter',
            mode: 'markers',
            x: [0],
            y: [cz],
            xaxis: 'x2',
            yaxis: 'y2',
            marker: {
              size: 11,
              color: markerColor,
              line: { color: '#FFFFFF', width: 2.5 },
            },
            hoverinfo: 'skip',
            showlegend: false,
          }
        );

        layout = {
          paper_bgcolor: '#FFFFFF',
          plot_bgcolor: '#FFFFFF',
          font: commonFont,
          showlegend: false,
          margin: { l: 54, r: 24, t: 44, b: 48 },
          grid: { rows: 1, columns: 2, pattern: 'independent', xgap: 0.14 },
          annotations: [
            {
              text: '<b>Diagonal +45°</b>  (y − y₀ = x − x₀)',
              x: 0.22,
              y: 1.09,
              xref: 'paper',
              yref: 'paper',
              showarrow: false,
              font: { size: 12.5, color: '#1A73E8', family: 'Plus Jakarta Sans, sans-serif' },
            },
            {
              text: '<b>Diagonal −45°</b>  (y − y₀ = −(x − x₀))',
              x: 0.78,
              y: 1.09,
              xref: 'paper',
              yref: 'paper',
              showarrow: false,
              font: { size: 12.5, color: '#D93025', family: 'Plus Jakarta Sans, sans-serif' },
            },
          ],
          xaxis: {
            title: { text: 'Distance u from point', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
          yaxis: {
            title: { text: 'z (+45° slice)', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
          xaxis2: {
            title: { text: 'Distance u from point', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
          yaxis2: {
            title: { text: 'z (−45° slice)', font: { size: 12 } },
            gridcolor: '#F1F3F4',
            zerolinecolor: '#DADCE0',
          },
        };
      }
    }

    const config: Record<string, unknown> = {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d', 'sendDataToCloud'],
    };

    Plotly.react(el, traces, layout, config).then((graphDiv) => {
      if (graphDiv.removeAllListeners) {
        graphDiv.removeAllListeners('plotly_click');
      }
      graphDiv.on('plotly_click', (eventData: unknown) => {
        const payload = eventData as {
          points?: Array<{ customdata?: string }>;
        };
        const clickedId = payload?.points?.[0]?.customdata;
        if (typeof clickedId === 'string' && clickedId.startsWith('pt-')) {
          onSelectPoint(clickedId);
        }
      });
    });

    const handleResize = () => {
      if (plotContainerRef.current) {
        Plotly.Plots.resize(plotContainerRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [viewMode, sliceAngleMode, gridData, result, domain, selectedPoint, manualSliceX, manualSliceY, onSelectPoint]);

  useEffect(() => {
    const el = plotContainerRef.current;
    return () => {
      if (el) {
        Plotly.purge(el);
      }
    };
  }, []);

  const showDiagonalHint =
    viewMode === 'slicer' &&
    selectedPoint &&
    selectedPoint.classification === 'saddle' &&
    Math.abs(selectedPoint.r) < 1e-5 &&
    Math.abs(selectedPoint.t) < 1e-5 &&
    Math.abs(selectedPoint.s) > 1e-5;

  return (
    <section className="rounded-[24px] border border-[#E3E3E3] bg-white overflow-hidden">
      {/* Top Toolbar: Google MD3 Segmented Control + Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-b border-[#ECEEF0]">
        <div
          role="tablist"
          aria-label="Graph visualization mode"
          className="inline-flex items-center p-1 rounded-full bg-[#F1F3F4] border border-[#E3E3E3] self-start"
        >
          {(
            [
              { id: 'surface', label: '3D Surface', icon: 'view_in_ar' },
              { id: 'contour', label: '2D Contour Map', icon: 'grain' },
              { id: 'slicer', label: 'Cross-Section Slicer', icon: 'stacked_line_chart' },
            ] as const
          ).map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D3E3FD] text-[#041E49]'
                    : 'text-[#444746] hover:text-[#1F1F1F] hover:bg-white/60'
                }`}
              >
                <span className="material-symbols-rounded !text-[17px]" aria-hidden="true">
                  {mode.icon}
                </span>
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Clean Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#444746]">
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-rounded !text-[15px] text-[#1A73E8]" aria-hidden="true">
              arrow_upward
            </span>
            <span>Maximum</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-rounded !text-[15px] text-[#1E8E3E]" aria-hidden="true">
              arrow_downward
            </span>
            <span>Minimum</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-rounded !text-[15px] text-[#D93025]" aria-hidden="true">
              swap_vert
            </span>
            <span>Saddle</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-rounded !text-[15px] text-[#5F6368]" aria-hidden="true">
              help
            </span>
            <span>Doubtful</span>
          </span>
        </div>
      </div>

      {/* Cross-Section Slicer Contextual Control Strip */}
      {viewMode === 'slicer' && (
        <div className="px-5 py-3 bg-[#F8F9FA] border-b border-[#ECEEF0] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {result.stationaryPoints.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5F6368] mr-1">Slicing through:</span>
              {result.stationaryPoints.map((pt) => {
                const isSelected = pt.id === selectedPoint?.id;
                const theme = CLASSIFICATION_THEME[pt.classification];
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => onSelectPoint(pt.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#D3E3FD] border-[#A8C7FA] text-[#041E49]'
                        : 'bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F1F3F4]'
                    }`}
                  >
                    <span
                      className="material-symbols-rounded !text-[14px]"
                      style={{ color: theme.hex }}
                      aria-hidden="true"
                    >
                      {theme.icon}
                    </span>
                    <span>{pt.label}</span>
                    <span className="text-[#5F6368] font-mono tabular-nums">
                      ({formatCleanNumber(pt.x, 2)}, {formatCleanNumber(pt.y, 2)})
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#3C4043]">
              <label className="inline-flex items-center gap-2">
                <span className="font-medium">x₀ = {formatCleanNumber(manualSliceX, 2)}</span>
                <input
                  type="range"
                  min={domain.xMin}
                  max={domain.xMax}
                  step={(domain.xMax - domain.xMin) / 40}
                  value={manualSliceX}
                  onChange={(e) => setManualSliceX(Number(e.target.value))}
                  className="accent-[#1A73E8] w-28"
                />
              </label>
              <label className="inline-flex items-center gap-2">
                <span className="font-medium">y₀ = {formatCleanNumber(manualSliceY, 2)}</span>
                <input
                  type="range"
                  min={domain.yMin}
                  max={domain.yMax}
                  step={(domain.yMax - domain.yMin) / 40}
                  value={manualSliceY}
                  onChange={(e) => setManualSliceY(Number(e.target.value))}
                  className="accent-[#1E8E3E] w-28"
                />
              </label>
            </div>
          )}

          {/* Axis vs Diagonal Slice toggle */}
          <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-white border border-[#DADCE0] self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSliceAngleMode('axes')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                sliceAngleMode === 'axes'
                  ? 'bg-[#D3E3FD] text-[#041E49]'
                  : 'text-[#5F6368] hover:text-[#1F1F1F]'
              }`}
            >
              Axis Slices (x = x₀, y = y₀)
            </button>
            <button
              type="button"
              onClick={() => setSliceAngleMode('diagonal')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                sliceAngleMode === 'diagonal'
                  ? 'bg-[#D3E3FD] text-[#041E49]'
                  : 'text-[#5F6368] hover:text-[#1F1F1F]'
              }`}
            >
              Diagonal ±45° Slices
            </button>
          </div>
        </div>
      )}

      {/* Educational hint when r = t = 0 saddle is viewed along axes */}
      {showDiagonalHint && sliceAngleMode === 'axes' && (
        <div className="px-5 py-2.5 bg-[#E8F0FE] border-b border-[#D2E3FC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#174EA6]">
          <span>
            At {selectedPoint.label}, both <MathTex tex="r = 0" /> and <MathTex tex="t = 0" /> while{' '}
            <MathTex tex={`s = ${formatCleanNumber(selectedPoint.s, 2)} \\neq 0`} />, so the saddle bends along the ±45° diagonals.
          </span>
          <button
            type="button"
            onClick={() => setSliceAngleMode('diagonal')}
            className="font-medium underline hover:text-[#0B57D0] cursor-pointer whitespace-nowrap"
          >
            Switch to ±45° Diagonals
          </button>
        </div>
      )}

      {/* Main Plotly Canvas */}
      <div className="relative w-full h-[430px] sm:h-[500px] bg-white">
        <div ref={plotContainerRef} className="w-full h-full" />
      </div>

      {/* Focused Point Footer Strip */}
      <div className="px-5 py-3 bg-[#F8F9FA] border-t border-[#ECEEF0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#444746]">
        {selectedPoint ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-[#1F1F1F]">Focused: {selectedPoint.label}</span>
              <span aria-hidden="true">·</span>
              <MathTex
                tex={`(${selectedPoint.xTex},\\; ${selectedPoint.yTex})`}
                className="text-[#1F1F1F]"
              />
              <span aria-hidden="true">·</span>
              <span
                className="inline-flex items-center gap-1 font-medium"
                style={{ color: CLASSIFICATION_THEME[selectedPoint.classification].textHex }}
              >
                <span className="material-symbols-rounded !text-[15px]" aria-hidden="true">
                  {CLASSIFICATION_THEME[selectedPoint.classification].icon}
                </span>
                {selectedPoint.classificationLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#1F1F1F]">
                z = {formatCleanNumber(selectedPoint.z, 4)}
              </span>
            </div>
            <span className="text-[#5F6368]">
              {viewMode === 'surface'
                ? 'Drag to rotate · Scroll to zoom · Click markers or table rows to focus'
                : viewMode === 'contour'
                  ? 'Dashed crosshairs mark the focused stationary point'
                  : 'Compare concavity along orthogonal slices through the point'}
            </span>
          </>
        ) : (
          <div className="flex items-center justify-between w-full">
            <span>No real stationary points found inside this plotting range. Try widening x or y bounds.</span>
            <span className="text-[#5F6368] hidden sm:inline">Drag to rotate · Scroll to zoom</span>
          </div>
        )}
      </div>
    </section>
  );
}
