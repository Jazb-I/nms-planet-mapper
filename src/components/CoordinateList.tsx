import React from "react";
import { Box, Paper, Typography, IconButton, Chip } from "@mui/material";
import {
  Delete as DeleteIcon,
  MyLocation as LocationIcon,
  Edit as EditIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import { useCoordinates } from "../context/CoordinateContext";
import {
  COORDINATE_TYPE_COLORS,
  COORDINATE_TYPE_LABELS,
  COORDINATE_CLASS_COLORS,
} from "../types";
import type { Coordinate } from "../types";
import EditCoordinateDialog from "./EditCoordinateDialog";

const CoordinateList: React.FC = () => {
  const { coordinates, deleteCoordinate, centroid, sphereData } =
    useCoordinates();
  const [editingCoordinate, setEditingCoordinate] =
    React.useState<Coordinate | null>(null);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);

  const formatCoordinate = (value: number): string => {
    return value.toFixed(2);
  };

  const formatTimestamp = (timestamp: Date): string => {
    return timestamp.toLocaleTimeString();
  };

  const calculateHaversineDistance = (
    coord: Coordinate,
    radius: number
  ): number => {
    if (!centroid) return 0;

    // Convert coordinates to radians (assuming coordinates are in degrees)
    const lat1 = (centroid.y * Math.PI) / 180;
    const lon1 = (centroid.x * Math.PI) / 180;
    const lat2 = (coord.y * Math.PI) / 180;
    const lon2 = (coord.x * Math.PI) / 180;

    const dlat = lat2 - lat1;
    const dlon = lon2 - lon1;

    const a =
      Math.sin(dlat / 2) * Math.sin(dlat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dlon / 2) * Math.sin(dlon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return radius * c; // Distance in units (u)
  };

  const formatDistance = (
    distance: number,
    isHaversine: boolean = false
  ): string => {
    if (isHaversine) {
      // For Haversine, distance is already in units (u) - no conversion needed
      return distance.toFixed(2);
    } else {
      // For regular distance, multiply by 1000 to get units
      const units = distance * 1000;
      return units.toFixed(0);
    }
  };

  const isCoordinateTooFar = (coord: Coordinate): boolean => {
    if (!centroid || !sphereData.radius) return false;
    const distance = calculateHaversineDistance(coord, sphereData.radius);
    return distance > 1000; // More than 1000 units from basement
  };

  const farCoordinatesCount = coordinates.filter(coord => isCoordinateTooFar(coord)).length;

  const handleEditClick = (coordinate: Coordinate) => {
    setEditingCoordinate(coordinate);
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setEditingCoordinate(null);
  };

  return (
    <>
      <Paper
        elevation={3}
        sx={{
          p: 0,
          height: "600px",
          overflow: "auto",
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
        }}
      >
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" gutterBottom>
              Coordinates ({coordinates.length})
            </Typography>
            {farCoordinatesCount > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <WarningIcon sx={{ color: 'error.main', fontSize: '1.2rem' }} />
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: 'error.main', 
                    fontWeight: 'bold',
                    bgcolor: 'error.50',
                    px: 1,
                    py: 0.25,
                    borderRadius: 1,
                  }}
                >
                  {farCoordinatesCount} far from base
                </Typography>
              </Box>
            )}
          </Box>

          {centroid && (
            <Box>
              <Chip
                icon={<LocationIcon />}
                label={`Basement: (${formatCoordinate(
                  centroid.x
                )}, ${formatCoordinate(centroid.y)})`}
                color="primary"
                variant="outlined"
              />
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1, overflow: "auto" }}>
          {coordinates.length === 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: "center", py: 3 }}
            >
              No coordinates added yet. Use the form above to add some
              coordinates.
            </Typography>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                p: 3,
                pt: 0,
              }}
            >
              {coordinates.map((coord) => (
                <Paper
                  key={coord.id}
                  elevation={1}
                  sx={{ p: 2, border: "1px solid", borderColor: "grey.200" }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* Left content */}
                    <Box sx={{ flex: 1 }}>
                      {/* Chips row */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 1,
                          flexWrap: "wrap",
                        }}
                      >
                        <Chip
                          label={COORDINATE_TYPE_LABELS[coord.type]}
                          size="small"
                          sx={{
                            backgroundColor: COORDINATE_TYPE_COLORS[coord.type],
                            color: "white",
                            fontWeight: "bold",
                          }}
                        />
                        <Chip
                          label={`Class ${coord.class}`}
                          size="small"
                          sx={{
                            backgroundColor:
                              COORDINATE_CLASS_COLORS[coord.class],
                            color: "white",
                            fontWeight: "bold",
                          }}
                        />
                        {coord.label && (
                          <Chip
                            label={coord.label}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: "bold" }}
                          />
                        )}
                        {isCoordinateTooFar(coord) && (
                          <Chip
                            icon={<WarningIcon />}
                            label="Far from Base"
                            size="small"
                            color="error"
                            variant="filled"
                            sx={{ 
                              fontWeight: "bold",
                              animation: "pulse 2s infinite",
                              "@keyframes pulse": {
                                "0%": { opacity: 1 },
                                "50%": { opacity: 0.7 },
                                "100%": { opacity: 1 },
                              },
                            }}
                          />
                        )}
                      </Box>

                      {/* Coordinates */}
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "monospace",
                          fontWeight: "bold",
                          mb: 0.5,
                        }}
                      >
                        ({formatCoordinate(coord.y)},{" "}
                        {formatCoordinate(coord.x)})
                      </Typography>

                      {/* Distance info */}
                      {centroid && sphereData.radius && (
                        <>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              mb: 0.5,
                              fontStyle: "italic",
                            }}
                          >
                            Base distance: {" "}
                            <Typography
                              component="span"
                              variant="body2"
                              fontWeight="bold"
                              sx={{
                                color: isCoordinateTooFar(coord) ? 'error.main' : 'inherit',
                              }}
                            >
                              {formatDistance(
                                calculateHaversineDistance(
                                  coord,
                                  sphereData.radius
                                ),
                                true
                              )}{" "}
                              u
                              {isCoordinateTooFar(coord) && " ⚠️"}
                            </Typography>
                          </Typography>
                        </>
                      )}

                      {/* Timestamp */}
                      <Typography variant="caption" color="text.secondary">
                        Added at {formatTimestamp(coord.timestamp)}
                      </Typography>
                    </Box>

                    {/* Right actions */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.5,
                        ml: 2,
                      }}
                    >
                      <IconButton
                        aria-label="edit"
                        onClick={() => handleEditClick(coord)}
                        color="primary"
                        size="small"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        aria-label="delete"
                        onClick={() => deleteCoordinate(coord.id)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </Box>
      </Paper>

      <EditCoordinateDialog
        open={editDialogOpen}
        coordinate={editingCoordinate}
        onClose={handleEditClose}
      />
    </>
  );
};

export default CoordinateList;
