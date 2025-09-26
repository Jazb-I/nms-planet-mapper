import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import type { Coordinate, Centroid, CoordinateContextType, CoordinateType, CoordinateClass, SphereData } from '../types';

const STORAGE_KEY = 'coordinate-tracker-coordinates';
const SPHERE_STORAGE_KEY = 'coordinate-tracker-sphere-data';

const CoordinateContext = createContext<CoordinateContextType | undefined>(undefined);

// Helper functions for localStorage
const saveCoordinatesToStorage = (coordinates: Coordinate[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(coordinates));
  } catch (error) {
    console.error('Failed to save coordinates to localStorage:', error);
  }
};

const loadCoordinatesFromStorage = (): Coordinate[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Convert timestamp strings back to Date objects
      return parsed.map((coord: any) => ({
        ...coord,
        timestamp: new Date(coord.timestamp)
      }));
    }
  } catch (error) {
    console.error('Failed to load coordinates from localStorage:', error);
  }
  return [];
};

const saveSphereDataToStorage = (sphereData: SphereData) => {
  try {
    localStorage.setItem(SPHERE_STORAGE_KEY, JSON.stringify(sphereData));
  } catch (error) {
    console.error('Failed to save sphere data to localStorage:', error);
  }
};

const loadSphereDataFromStorage = (): SphereData => {
  try {
    const stored = localStorage.getItem(SPHERE_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load sphere data from localStorage:', error);
  }
  return {};
};

export const useCoordinates = () => {
  const context = useContext(CoordinateContext);
  if (!context) {
    throw new Error('useCoordinates must be used within a CoordinateProvider');
  }
  return context;
};

interface CoordinateProviderProps {
  children: React.ReactNode;
}

export const CoordinateProvider: React.FC<CoordinateProviderProps> = ({ children }) => {
  const [coordinates, setCoordinates] = useState<Coordinate[]>(() => {
    // Initialize with data from localStorage
    return loadCoordinatesFromStorage();
  });

  const [sphereData, setSphereDataState] = useState<SphereData>(() => {
    // Initialize sphere data from localStorage
    return loadSphereDataFromStorage();
  });

  const addCoordinate = useCallback((x: number, y: number, type: CoordinateType, coordinateClass: CoordinateClass = '?', label?: string) => {
    const newCoordinate: Coordinate = {
      id: crypto.randomUUID(),
      x,
      y,
      type,
      class: coordinateClass,
      label: label?.trim() || undefined,
      timestamp: new Date(),
    };
    setCoordinates(prev => [...prev, newCoordinate]);
  }, []);

  const deleteCoordinate = useCallback((id: string) => {
    setCoordinates(prev => prev.filter(coord => coord.id !== id));
  }, []);

  const editCoordinate = useCallback((id: string, x: number, y: number, type: CoordinateType, coordinateClass: CoordinateClass, label?: string) => {
    setCoordinates(prev => prev.map(coord => 
      coord.id === id 
        ? { ...coord, x, y, type, class: coordinateClass, label: label?.trim() || undefined }
        : coord
    ));
  }, []);

  const clearCoordinates = useCallback(() => {
    setCoordinates([]);
  }, []);

  const setSphereData = useCallback((data: SphereData) => {
    setSphereDataState(data);
  }, []);

  const importCoordinates = useCallback((importedCoordinates: Coordinate[]) => {
    // Validate and convert timestamps for imported data
    const validatedCoordinates = importedCoordinates.map(coord => ({
      ...coord,
      id: coord.id || crypto.randomUUID(), // Ensure each coordinate has an ID
      timestamp: coord.timestamp instanceof Date ? coord.timestamp : new Date(coord.timestamp)
    }));
    setCoordinates(validatedCoordinates);
  }, []);

  const exportCoordinates = useCallback((): string => {
    return JSON.stringify(coordinates, null, 2);
  }, [coordinates]);

  // Save coordinates to localStorage whenever they change
  useEffect(() => {
    saveCoordinatesToStorage(coordinates);
  }, [coordinates]);

  // Save sphere data to localStorage whenever it changes
  useEffect(() => {
    saveSphereDataToStorage(sphereData);
  }, [sphereData]);

  const centroid = useMemo((): Centroid | null => {
    if (coordinates.length === 0) return null;
    
    const sum = coordinates.reduce(
      (acc, coord) => ({
        x: acc.x + coord.x,
        y: acc.y + coord.y,
      }),
      { x: 0, y: 0 }
    );
    
    return {
      x: sum.x / coordinates.length,
      y: sum.y / coordinates.length,
    };
  }, [coordinates]);

  const value = useMemo(() => ({
    coordinates,
    addCoordinate,
    editCoordinate,
    deleteCoordinate,
    clearCoordinates,
    importCoordinates,
    exportCoordinates,
    sphereData,
    setSphereData,
    centroid,
  }), [coordinates, addCoordinate, editCoordinate, deleteCoordinate, clearCoordinates, importCoordinates, exportCoordinates, sphereData, setSphereData, centroid]);

  return (
    <CoordinateContext.Provider value={value}>
      {children}
    </CoordinateContext.Provider>
  );
};