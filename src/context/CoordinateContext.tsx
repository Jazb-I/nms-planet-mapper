import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import type { Coordinate, Centroid, CoordinateContextType, CoordinateType, CoordinateClass, SphereData } from '../types';

const SPHERES_STORAGE_KEY = 'coordinate-tracker-spheres';
const CURRENT_SPHERE_KEY = 'coordinate-tracker-current-sphere';

const CoordinateContext = createContext<CoordinateContextType | undefined>(undefined);

// Helper functions for localStorage
const saveSpheresToStorage = (spheres: SphereData[]) => {
  try {
    const serializedSpheres = spheres.map(sphere => ({
      ...sphere,
      coordinates: sphere.coordinates.map(coord => ({
        ...coord,
        timestamp: coord.timestamp.toISOString()
      })),
      createdAt: sphere.createdAt.toISOString(),
      updatedAt: sphere.updatedAt.toISOString()
    }));
    localStorage.setItem(SPHERES_STORAGE_KEY, JSON.stringify(serializedSpheres));
  } catch (error) {
    console.error('Failed to save spheres to localStorage:', error);
  }
};

const loadSpheresFromStorage = (): SphereData[] => {
  try {
    const stored = localStorage.getItem(SPHERES_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((sphere: any) => ({
        ...sphere,
        coordinates: sphere.coordinates.map((coord: any) => ({
          ...coord,
          timestamp: new Date(coord.timestamp)
        })),
        createdAt: new Date(sphere.createdAt),
        updatedAt: new Date(sphere.updatedAt)
      }));
    }
  } catch (error) {
    console.error('Failed to load spheres from localStorage:', error);
  }
  return [];
};

const saveCurrentSphereId = (sphereId: string | null) => {
  try {
    if (sphereId) {
      localStorage.setItem(CURRENT_SPHERE_KEY, sphereId);
    } else {
      localStorage.removeItem(CURRENT_SPHERE_KEY);
    }
  } catch (error) {
    console.error('Failed to save current sphere ID:', error);
  }
};

const loadCurrentSphereId = (): string | null => {
  try {
    return localStorage.getItem(CURRENT_SPHERE_KEY);
  } catch (error) {
    console.error('Failed to load current sphere ID:', error);
    return null;
  }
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
  const [spheres, setSpheres] = useState<SphereData[]>(() => {
    const loaded = loadSpheresFromStorage();
    // Create default sphere if none exist
    if (loaded.length === 0) {
      const defaultSphere: SphereData = {
        id: crypto.randomUUID(),
        name: 'Default Sphere',
        coordinates: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return [defaultSphere];
    }
    return loaded;
  });
  
  const [currentSphereId, setCurrentSphereId] = useState<string | null>(() => {
    const storedId = loadCurrentSphereId();
    const loadedSpheres = loadSpheresFromStorage();
    // Ensure the stored current sphere ID exists in the loaded spheres
    if (storedId && loadedSpheres.some(s => s.id === storedId)) {
      return storedId;
    }
    // If no valid current sphere, select the first one if available, or the default sphere
    const allSpheres = loadedSpheres.length > 0 ? loadedSpheres : [{
      id: crypto.randomUUID(),
      name: 'Default Sphere',
      coordinates: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }];
    return allSpheres[0].id;
  });

  // Current sphere and its coordinates
  const currentSphere = useMemo(() => 
    spheres.find(s => s.id === currentSphereId) || null, 
    [spheres, currentSphereId]
  );
  
  const coordinates = useMemo(() => 
    currentSphere?.coordinates || [], 
    [currentSphere]
  );

  // Save spheres to storage whenever they change
  useEffect(() => {
    saveSpheresToStorage(spheres);
  }, [spheres]);

  // Save current sphere ID whenever it changes
  useEffect(() => {
    saveCurrentSphereId(currentSphereId);
  }, [currentSphereId]);

  // Sphere management functions
  const createSphere = useCallback((name: string, radius?: number) => {
    const newSphere: SphereData = {
      id: crypto.randomUUID(),
      name,
      radius,
      coordinates: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setSpheres(prev => [...prev, newSphere]);
    setCurrentSphereId(newSphere.id);
  }, []);

  const selectSphere = useCallback((sphereId: string) => {
    setCurrentSphereId(sphereId);
  }, []);

  const deleteSphere = useCallback((sphereId: string) => {
    setSpheres(prev => prev.filter(s => s.id !== sphereId));
    if (currentSphereId === sphereId) {
      const remainingSpheres = spheres.filter(s => s.id !== sphereId);
      setCurrentSphereId(remainingSpheres.length > 0 ? remainingSpheres[0].id : null);
    }
  }, [currentSphereId, spheres]);

  const updateSphereData = useCallback((sphereId: string, name: string, radius?: number) => {
    setSpheres(prev => prev.map(sphere => 
      sphere.id === sphereId 
        ? { ...sphere, name, radius, updatedAt: new Date() }
        : sphere
    ));
  }, []);

  // Coordinate operations (work on current sphere)
  const addCoordinate = useCallback((x: number, y: number, type: CoordinateType, coordinateClass: CoordinateClass = '?', label?: string) => {
    if (!currentSphereId) return;
    
    const newCoordinate: Coordinate = {
      id: crypto.randomUUID(),
      x,
      y,
      type,
      class: coordinateClass,
      label: label?.trim() || undefined,
      timestamp: new Date(),
    };
    
    setSpheres(prev => prev.map(sphere => 
      sphere.id === currentSphereId 
        ? { 
            ...sphere, 
            coordinates: [...sphere.coordinates, newCoordinate],
            updatedAt: new Date()
          }
        : sphere
    ));
  }, [currentSphereId]);

  const deleteCoordinate = useCallback((id: string) => {
    if (!currentSphereId) return;
    
    setSpheres(prev => prev.map(sphere => 
      sphere.id === currentSphereId 
        ? { 
            ...sphere, 
            coordinates: sphere.coordinates.filter(coord => coord.id !== id),
            updatedAt: new Date()
          }
        : sphere
    ));
  }, [currentSphereId]);

  const editCoordinate = useCallback((id: string, x: number, y: number, type: CoordinateType, coordinateClass: CoordinateClass, label?: string) => {
    if (!currentSphereId) return;
    
    setSpheres(prev => prev.map(sphere => 
      sphere.id === currentSphereId 
        ? { 
            ...sphere, 
            coordinates: sphere.coordinates.map(coord => 
              coord.id === id 
                ? { ...coord, x, y, type, class: coordinateClass, label: label?.trim() || undefined }
                : coord
            ),
            updatedAt: new Date()
          }
        : sphere
    ));
  }, [currentSphereId]);

  const clearCoordinates = useCallback(() => {
    if (!currentSphereId) return;
    
    setSpheres(prev => prev.map(sphere => 
      sphere.id === currentSphereId 
        ? { ...sphere, coordinates: [], updatedAt: new Date() }
        : sphere
    ));
  }, [currentSphereId]);

  const importCoordinates = useCallback((importedCoordinates: Coordinate[]) => {
    if (!currentSphereId) return;
    
    const validatedCoordinates = importedCoordinates.map(coord => ({
      ...coord,
      id: coord.id || crypto.randomUUID(),
      timestamp: coord.timestamp instanceof Date ? coord.timestamp : new Date(coord.timestamp)
    }));
    
    setSpheres(prev => prev.map(sphere => 
      sphere.id === currentSphereId 
        ? { ...sphere, coordinates: validatedCoordinates, updatedAt: new Date() }
        : sphere
    ));
  }, [currentSphereId]);

  const exportCoordinates = useCallback((): string => {
    return JSON.stringify(coordinates, null, 2);
  }, [coordinates]);

  // Legacy support
  const setSphereData = useCallback((data: Partial<SphereData>) => {
    if (!currentSphereId || !data.name) return;
    updateSphereData(currentSphereId, data.name, data.radius);
  }, [currentSphereId, updateSphereData]);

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
    // Current sphere data
    currentSphere,
    spheres,
    
    // Sphere management
    createSphere,
    selectSphere,
    deleteSphere,
    updateSphereData,
    
    // Coordinate operations
    coordinates,
    addCoordinate,
    editCoordinate,
    deleteCoordinate,
    clearCoordinates,
    importCoordinates,
    exportCoordinates,
    
    // Legacy support
    sphereData: currentSphere,
    setSphereData,
    centroid,
  }), [
    currentSphere,
    spheres,
    createSphere,
    selectSphere,
    deleteSphere,
    updateSphereData,
    coordinates,
    addCoordinate,
    editCoordinate,
    deleteCoordinate,
    clearCoordinates,
    importCoordinates,
    exportCoordinates,
    setSphereData,
    centroid,
  ]);

  return (
    <CoordinateContext.Provider value={value}>
      {children}
    </CoordinateContext.Provider>
  );
};