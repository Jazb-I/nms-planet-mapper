// Types for the coordinate tracker application
export type CoordinateType = 'energy' | 'gas' | 'mineral';
export type CoordinateClass = 'S' | 'A' | 'B' | 'C' | '?';

export interface Coordinate {
  id: string;
  x: number;
  y: number;
  label?: string;
  type: CoordinateType;
  class: CoordinateClass;
  timestamp: Date;
}

export interface Centroid {
  x: number;
  y: number;
}

export interface SphereData {
  name?: string;
  radius?: number; // in kilometers
}

export interface CoordinateFormData {
  x: string;
  y: string;
}

export interface GraphPoint {
  x: number;
  y: number;
  id?: string;
}

export interface CoordinateContextType {
  coordinates: Coordinate[];
  addCoordinate: (x: number, y: number, type: CoordinateType, coordinateClass?: CoordinateClass, label?: string) => void;
  editCoordinate: (id: string, x: number, y: number, type: CoordinateType, coordinateClass: CoordinateClass, label?: string) => void;
  deleteCoordinate: (id: string) => void;
  clearCoordinates: () => void;
  importCoordinates: (coordinates: Coordinate[]) => void;
  exportCoordinates: () => string;
  sphereData: SphereData;
  setSphereData: (data: SphereData) => void;
  centroid: Centroid | null;
}

// Color mapping for coordinate types
export const COORDINATE_TYPE_COLORS: Record<CoordinateType, string> = {
  energy: '#FF6B35', // Orange-red
  gas: '#4ECDC4',    // Teal
  mineral: '#45B7D1' // Blue
};

export const COORDINATE_TYPE_LABELS: Record<CoordinateType, string> = {
  energy: 'Energy',
  gas: 'Gas',
  mineral: 'Mineral'
};

// Color mapping for coordinate classes
export const COORDINATE_CLASS_COLORS: Record<CoordinateClass, string> = {
  'S': '#FFD700', // Gold
  'A': '#32CD32', // Lime Green  
  'B': '#FFA500', // Orange
  'C': '#FF4500', // Red Orange
  '?': '#808080'  // Gray
};