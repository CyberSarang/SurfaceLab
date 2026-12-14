import type { PointClassification } from '../engine/mathSolver';

export interface ClassificationVisuals {
  label: string;
  shortLabel: string;
  hex: string;
  bgTint: string;
  textHex: string;
  borderHex: string;
  icon: string;
  markerSymbol2D: string;
}

export const CLASSIFICATION_THEME: Record<PointClassification, ClassificationVisuals> = {
  maximum: {
    label: 'Local Maximum',
    shortLabel: 'Maximum',
    hex: '#1A73E8',
    bgTint: '#E8F0FE',
    textHex: '#174EA6',
    borderHex: '#AECBFA',
    icon: 'arrow_upward',
    markerSymbol2D: 'triangle-up',
  },
  minimum: {
    label: 'Local Minimum',
    shortLabel: 'Minimum',
    hex: '#1E8E3E',
    bgTint: '#E6F4EA',
    textHex: '#137333',
    borderHex: '#A8DAB5',
    icon: 'arrow_downward',
    markerSymbol2D: 'triangle-down',
  },
  saddle: {
    label: 'Saddle Point',
    shortLabel: 'Saddle',
    hex: '#D93025',
    bgTint: '#FCE8E6',
    textHex: '#A50E0E',
    borderHex: '#F6AEA9',
    icon: 'swap_vert',
    markerSymbol2D: 'diamond',
  },
  doubtful: {
    label: 'Doubtful Case',
    shortLabel: 'Doubtful',
    hex: '#5F6368',
    bgTint: '#F1F3F4',
    textHex: '#3C4043',
    borderHex: '#DADCE0',
    icon: 'help',
    markerSymbol2D: 'circle',
  },
};
