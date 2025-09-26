import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import { useCoordinates } from '../context/CoordinateContext';
import type { Coordinate, CoordinateType, CoordinateClass } from '../types';

interface EditCoordinateDialogProps {
  open: boolean;
  coordinate: Coordinate | null;
  onClose: () => void;
}

const EditCoordinateDialog: React.FC<EditCoordinateDialogProps> = ({ open, coordinate, onClose }) => {
  const [y, setY] = useState<string>('');
  const [x, setX] = useState<string>('');
  const [type, setType] = useState<CoordinateType>('energy');
  const [coordinateClass, setCoordinateClass] = useState<CoordinateClass>('?');
  const [label, setLabel] = useState<string>('');
  const [error, setError] = useState<string>('');

  const { editCoordinate } = useCoordinates();

  // Populate form when coordinate changes
  useEffect(() => {
    if (coordinate) {
      setY(coordinate.y.toString());
      setX(coordinate.x.toString());
      setType(coordinate.type);
      setCoordinateClass(coordinate.class);
      setLabel(coordinate.label || '');
      setError('');
    }
  }, [coordinate]);

  const handleSave = () => {
    setError('');

    const yNum = parseFloat(y);
    const xNum = parseFloat(x);

    if (isNaN(yNum) || isNaN(xNum)) {
      setError('Please enter valid numeric coordinates');
      return;
    }

    if (coordinate) {
      editCoordinate(coordinate.id, xNum, yNum, type, coordinateClass, label || undefined);
      onClose();
    }
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Coordinate</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Y Coordinate"
              value={y}
              onChange={(e) => setY(e.target.value)}
              type="number"
              variant="outlined"
              fullWidth
              inputProps={{ step: 'any' }}
            />
            <TextField
              label="X Coordinate"
              value={x}
              onChange={(e) => setX(e.target.value)}
              type="number"
              variant="outlined"
              fullWidth
              inputProps={{ step: 'any' }}
            />
          </Box>

          <FormControl fullWidth variant="outlined">
            <InputLabel>Coordinate Type</InputLabel>
            <Select
              value={type}
              onChange={(e) => setType(e.target.value as CoordinateType)}
              label="Coordinate Type"
            >
              <MenuItem value="energy">⚡ Energy</MenuItem>
              <MenuItem value="gas">💨 Gas</MenuItem>
              <MenuItem value="mineral">💎 Mineral</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth variant="outlined">
            <InputLabel>Class</InputLabel>
            <Select
              value={coordinateClass}
              onChange={(e) => setCoordinateClass(e.target.value as CoordinateClass)}
              label="Class"
            >
              <MenuItem value="S">🏆 S-Class</MenuItem>
              <MenuItem value="A">🥇 A-Class</MenuItem>
              <MenuItem value="B">🥈 B-Class</MenuItem>
              <MenuItem value="C">🥉 C-Class</MenuItem>
              <MenuItem value="?">❓ Unknown</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Label (optional)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            variant="outlined"
            fullWidth
            placeholder="Enter a label for this coordinate"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={handleClose}
          startIcon={<CancelIcon />}
          color="inherit"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          startIcon={<SaveIcon />}
          variant="contained"
          color="primary"
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditCoordinateDialog;