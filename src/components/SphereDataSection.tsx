import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Box,
  Button,
  Collapse,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import { ExpandMore as ExpandMoreIcon, ExpandLess as ExpandLessIcon } from '@mui/icons-material';
import { useCoordinates } from '../context/CoordinateContext';

const SphereDataSection: React.FC = () => {
  const { currentSphere, updateSphereData, coordinates } = useCoordinates();
  const [expanded, setExpanded] = useState(false);
  const [tempName, setTempName] = useState(currentSphere?.name || '');
  const [tempRadius, setTempRadius] = useState(currentSphere?.radius?.toString() || '');

  // Update form fields when current sphere changes
  React.useEffect(() => {
    setTempName(currentSphere?.name || '');
    setTempRadius(currentSphere?.radius?.toString() || '');
  }, [currentSphere]);
  
  // Estimation states
  const [coord1X, setCoord1X] = useState('');
  const [coord1Y, setCoord1Y] = useState('');
  const [coord2X, setCoord2X] = useState('');
  const [coord2Y, setCoord2Y] = useState('');
  const [knownDistance, setKnownDistance] = useState('');
  const [estimatedRadius, setEstimatedRadius] = useState<number | null>(null);

  // Calculate radius based on two coordinates and known distance
  const calculateRadius = () => {
    const x1 = parseFloat(coord1X);
    const y1 = parseFloat(coord1Y);
    const x2 = parseFloat(coord2X);
    const y2 = parseFloat(coord2Y);
    const distance = parseFloat(knownDistance);

    if (isNaN(x1) || isNaN(y1) || isNaN(x2) || isNaN(y2) || isNaN(distance)) {
      alert('Please enter valid coordinates and distance');
      return;
    }

    // Convert coordinates to radians
    const lat1 = (y1 * Math.PI) / 180;
    const lon1 = (x1 * Math.PI) / 180;
    const lat2 = (y2 * Math.PI) / 180;
    const lon2 = (x2 * Math.PI) / 180;

    // Calculate angular distance using haversine formula
    const deltaLat = lat2 - lat1;
    const deltaLon = lon2 - lon1;
    const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Radius = distance / angular distance
    const radius = distance / c;
    
    setEstimatedRadius(radius);
    setTempRadius(radius.toFixed(2));
  };

  const useEstimatedRadius = () => {
    if (estimatedRadius) {
      setTempRadius(estimatedRadius.toFixed(2));
    }
  };

  const clearEstimation = () => {
    setCoord1X('');
    setCoord1Y('');
    setCoord2X('');
    setCoord2Y('');
    setKnownDistance('');
    setEstimatedRadius(null);
  };

  const handleSave = () => {
    if (!currentSphere) return;
    const radius = tempRadius ? parseFloat(tempRadius) : undefined;
    updateSphereData(
      currentSphere.id,
      tempName.trim() || currentSphere.name,
      radius && radius > 0 ? radius : undefined
    );
    setExpanded(false);
  };

  const handleCancel = () => {
    setTempName(currentSphere?.name || '');
    setTempRadius(currentSphere?.radius?.toString() || '');
    setExpanded(false);
  };

  const handleClear = () => {
    if (!currentSphere) return;
    updateSphereData(currentSphere.id, currentSphere.name, undefined);
    setTempName(currentSphere.name);
    setTempRadius('');
    setExpanded(false);
  };

  return (
    <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" component="div">
          Sphere Configuration
          {currentSphere?.name && (
            <Typography variant="body2" color="text.secondary" component="span" sx={{ ml: 1 }}>
              ({currentSphere.name}{currentSphere.radius ? `, radius: ${currentSphere.radius} u` : ''})
            </Typography>
          )}
        </Typography>
        <IconButton onClick={() => setExpanded(!expanded)}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Sphere Name (optional)"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            variant="outlined"
            fullWidth
            placeholder="e.g., Earth, Mars, Custom Planet"
          />
          
          <TextField
            label="Radius (u)"
            value={tempRadius}
            onChange={(e) => setTempRadius(e.target.value)}
            type="number"
            variant="outlined"
            fullWidth
            placeholder="e.g., sphere radius in units"
            inputProps={{ step: 'any', min: 0 }}
          />

          <Typography variant="body2" color="text.secondary">
            When radius is provided, distances will be calculated using the Haversine formula for spherical surfaces (in units).
          </Typography>

          {/* Radius Estimation Section */}
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Estimate Radius from Known Distance
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              If you know the real distance between two coordinates in units (u), we can estimate the sphere radius.
              <br />
              <strong>Example:</strong> If you know two points are 500 units apart, enter their coordinates and the 500u distance to calculate the sphere radius.
            </Typography>
            
            {coordinates.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Quick select from existing coordinates:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <FormControl size="small" sx={{ minWidth: 200 }}>
                    <InputLabel>Select Coordinate 1</InputLabel>
                    <Select
                      value=""
                      onChange={(e) => {
                        const coord = coordinates.find(c => c.id === e.target.value);
                        if (coord) {
                          setCoord1Y(coord.y.toString());
                          setCoord1X(coord.x.toString());
                        }
                      }}
                      label="Select Coordinate 1"
                    >
                      {coordinates.map((coord) => (
                        <MenuItem key={coord.id} value={coord.id}>
                          {coord.label || `(${coord.y}, ${coord.x})`}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  
                  <FormControl size="small" sx={{ minWidth: 200 }}>
                    <InputLabel>Select Coordinate 2</InputLabel>
                    <Select
                      value=""
                      onChange={(e) => {
                        const coord = coordinates.find(c => c.id === e.target.value);
                        if (coord) {
                          setCoord2Y(coord.y.toString());
                          setCoord2X(coord.x.toString());
                        }
                      }}
                      label="Select Coordinate 2"
                    >
                      {coordinates.map((coord) => (
                        <MenuItem key={coord.id} value={coord.id}>
                          {coord.label || `(${coord.y}, ${coord.x})`}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            )}
            
            <Typography variant="body2" sx={{ mb: 1 }}>
              Or enter coordinates manually:
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
              <TextField
                label="Coordinate 1 - Y (Latitude)"
                value={coord1Y}
                onChange={(e) => setCoord1Y(e.target.value)}
                type="number"
                size="small"
                inputProps={{ step: 'any' }}
              />
              <TextField
                label="Coordinate 1 - X (Longitude)"
                value={coord1X}
                onChange={(e) => setCoord1X(e.target.value)}
                type="number"
                size="small"
                inputProps={{ step: 'any' }}
              />
              <TextField
                label="Coordinate 2 - Y (Latitude)"
                value={coord2Y}
                onChange={(e) => setCoord2Y(e.target.value)}
                type="number"
                size="small"
                inputProps={{ step: 'any' }}
              />
              <TextField
                label="Coordinate 2 - X (Longitude)"
                value={coord2X}
                onChange={(e) => setCoord2X(e.target.value)}
                type="number"
                size="small"
                inputProps={{ step: 'any' }}
              />
            </Box>
            
            <TextField
              label="Known Distance Between Points (u)"
              value={knownDistance}
              onChange={(e) => setKnownDistance(e.target.value)}
              type="number"
              size="small"
              fullWidth
              sx={{ mb: 2 }}
              inputProps={{ step: 'any', min: 0 }}
            />

            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button 
                variant="outlined" 
                size="small" 
                onClick={calculateRadius}
              >
                Calculate Radius
              </Button>
              
              {estimatedRadius && (
                <>
                  <Typography variant="body2" color="success.main">
                    Estimated Radius: {estimatedRadius.toFixed(2)} u
                  </Typography>
                  <Button 
                    variant="contained" 
                    size="small" 
                    onClick={useEstimatedRadius}
                  >
                    Use This Radius
                  </Button>
                </>
              )}
              
              <Button 
                variant="text" 
                size="small" 
                onClick={clearEstimation}
              >
                Clear
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" onClick={handleSave}>
              Save Configuration
            </Button>
            <Button variant="outlined" onClick={handleCancel}>
              Cancel
            </Button>
            {currentSphere?.radius && (
              <Button variant="outlined" color="error" onClick={handleClear}>
                Clear Radius
              </Button>
            )}
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default SphereDataSection;