import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Public as PublicIcon,
} from '@mui/icons-material';
import { useCoordinates } from '../context/CoordinateContext';

const SphereManager: React.FC = () => {
  const { 
    currentSphere, 
    spheres, 
    createSphere, 
    selectSphere, 
    deleteSphere, 
    updateSphereData 
  } = useCoordinates();
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [sphereName, setSphereName] = useState('');
  const [sphereRadius, setSphereRadius] = useState('');
  const [editingSphere, setEditingSphere] = useState<string | null>(null);

  const handleCreateSphere = () => {
    if (sphereName.trim()) {
      const radius = sphereRadius ? parseFloat(sphereRadius) : undefined;
      createSphere(sphereName.trim(), radius);
      setSphereName('');
      setSphereRadius('');
      setCreateDialogOpen(false);
    }
  };

  const handleEditSphere = () => {
    if (editingSphere && sphereName.trim()) {
      const radius = sphereRadius ? parseFloat(sphereRadius) : undefined;
      updateSphereData(editingSphere, sphereName.trim(), radius);
      setSphereName('');
      setSphereRadius('');
      setEditDialogOpen(false);
      setEditingSphere(null);
    }
  };

  const openEditDialog = (sphereId: string) => {
    const sphere = spheres.find(s => s.id === sphereId);
    if (sphere) {
      setEditingSphere(sphereId);
      setSphereName(sphere.name);
      setSphereRadius(sphere.radius?.toString() || '');
      setEditDialogOpen(true);
    }
  };

  const handleDeleteSphere = (sphereId: string) => {
    if (spheres.length > 1) {
      deleteSphere(sphereId);
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="div">
          <PublicIcon sx={{ mr: 1 }} />
          Sphere Manager
        </Typography>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={() => setCreateDialogOpen(true)}
        >
          New Sphere
        </Button>
      </Box>

      {/* Current Sphere Selection */}
      <Box sx={{ mb: 2 }}>
        <FormControl fullWidth>
          <InputLabel>Current Sphere</InputLabel>
          <Select
            value={currentSphere?.id || ''}
            onChange={(e) => selectSphere(e.target.value)}
            label="Current Sphere"
          >
            {spheres.map((sphere) => (
              <MenuItem key={sphere.id} value={sphere.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                  <Typography>{sphere.name}</Typography>
                  {sphere.radius && (
                    <Chip 
                      label={`R: ${sphere.radius}u`} 
                      size="small" 
                      variant="outlined" 
                    />
                  )}
                  <Chip 
                    label={`${sphere.coordinates.length} coords`} 
                    size="small" 
                    color="primary" 
                  />
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Sphere List */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {spheres.map((sphere) => (
          <Paper 
            key={sphere.id} 
            elevation={sphere.id === currentSphere?.id ? 2 : 0}
            sx={{ 
              p: 2, 
              border: sphere.id === currentSphere?.id ? '2px solid' : '1px solid',
              borderColor: sphere.id === currentSphere?.id ? 'primary.main' : 'grey.300',
              bgcolor: sphere.id === currentSphere?.id ? 'primary.50' : 'background.paper'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  {sphere.name}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                  {sphere.radius && (
                    <Chip label={`Radius: ${sphere.radius} u`} size="small" />
                  )}
                  <Chip 
                    label={`${sphere.coordinates.length} coordinates`} 
                    size="small" 
                    color="primary" 
                  />
                  <Chip 
                    label={`Updated: ${sphere.updatedAt.toLocaleDateString()}`} 
                    size="small" 
                    variant="outlined" 
                  />
                </Box>
              </Box>
              <Box>
                <IconButton
                  onClick={() => openEditDialog(sphere.id)}
                  color="primary"
                  size="small"
                >
                  <EditIcon />
                </IconButton>
                {spheres.length > 1 && (
                  <IconButton
                    onClick={() => handleDeleteSphere(sphere.id)}
                    color="error"
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* Create Sphere Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)}>
        <DialogTitle>Create New Sphere</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Sphere Name"
            fullWidth
            variant="outlined"
            value={sphereName}
            onChange={(e) => setSphereName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Radius (optional)"
            type="number"
            fullWidth
            variant="outlined"
            value={sphereRadius}
            onChange={(e) => setSphereRadius(e.target.value)}
            inputProps={{ step: 'any', min: 0 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateSphere} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Sphere Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
        <DialogTitle>Edit Sphere</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Sphere Name"
            fullWidth
            variant="outlined"
            value={sphereName}
            onChange={(e) => setSphereName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Radius (optional)"
            type="number"
            fullWidth
            variant="outlined"
            value={sphereRadius}
            onChange={(e) => setSphereRadius(e.target.value)}
            inputProps={{ step: 'any', min: 0 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSphere} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default SphereManager;