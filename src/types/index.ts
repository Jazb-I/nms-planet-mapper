// Types for the coordinate tracker application
export type CoordinateType = 'energy' | 'gas' | 'mineral' | 'deposito_curioso';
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
  id: string;
  name: string;
  radius?: number; // in units
  coordinates: Coordinate[];
  createdAt: Date;
  updatedAt: Date;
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
  // Current sphere data
  currentSphere: SphereData | null;
  spheres: SphereData[];
  
  // Sphere management
  createSphere: (name: string, radius?: number) => void;
  selectSphere: (sphereId: string) => void;
  deleteSphere: (sphereId: string) => void;
  updateSphereData: (sphereId: string, name: string, radius?: number) => void;
  
  // Coordinate operations (work on current sphere)
  coordinates: Coordinate[];
  addCoordinate: (x: number, y: number, type: CoordinateType, coordinateClass?: CoordinateClass, label?: string) => void;
  editCoordinate: (id: string, x: number, y: number, type: CoordinateType, coordinateClass: CoordinateClass, label?: string) => void;
  deleteCoordinate: (id: string) => void;
  clearCoordinates: () => void;
  importCoordinates: (coordinates: Coordinate[]) => void;
  exportCoordinates: () => string;
  
  // Legacy support
  sphereData: SphereData | null;
  setSphereData: (data: Partial<SphereData>) => void;
  centroid: Centroid | null;
}

// Color mapping for coordinate types
export const COORDINATE_TYPE_COLORS: Record<CoordinateType, string> = {
  energy: '#FF6B35', // Orange-red
  gas: '#4ECDC4',    // Teal
  mineral: '#45B7D1', // Blue
  deposito_curioso: '#F39C00' // Purple
};

export const COORDINATE_TYPE_LABELS: Record<CoordinateType, string> = {
  energy: 'Energy',
  gas: 'Gas',
  mineral: 'Mineral',
  deposito_curioso: 'Depósito Curioso'
};

// Color mapping for coordinate classes
export const COORDINATE_CLASS_COLORS: Record<CoordinateClass, string> = {
  'S': '#F39C00', // Gold
  'A': '#9D44D0', // Purple
  'B': '#1466CF', // Blue
  'C': '#3CAE88', // Green
  '?': '#808080'  // Gray
};