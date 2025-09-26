import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Collapse,
  IconButton,
} from "@mui/material";
import {
  Add as AddIcon,
  Clear as ClearIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from "@mui/icons-material";
import { useCoordinates } from "../context/CoordinateContext";
import type {
  CoordinateType,
  CoordinateClass,
  COORDINATE_TYPE_LABELS,
} from "../types";

const CoordinateForm: React.FC = () => {
  const [y, setY] = useState<string>(""); // First input is Y
  const [x, setX] = useState<string>(""); // Second input is X
  const [type, setType] = useState<CoordinateType>("energy"); // Default to energy
  const [coordinateClass, setCoordinateClass] = useState<CoordinateClass>("?"); // Default to '?'
  const [label, setLabel] = useState<string>(""); // Label for the coordinate
  const [error, setError] = useState<string>("");
  const [expanded, setExpanded] = useState<boolean>(false);

  const {
    addCoordinate,
    clearCoordinates,
    importCoordinates,
    exportCoordinates,
  } = useCoordinates();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const yNum = parseFloat(y); // First value is Y
    const xNum = parseFloat(x); // Second value is X

    if (isNaN(yNum) || isNaN(xNum)) {
      setError("Please enter valid numeric coordinates");
      return;
    }

    // Pass coordinates in correct X,Y order to the context with type, class and optional label
    addCoordinate(xNum, yNum, type, coordinateClass, label || undefined);
    setY("");
    setX("");
    setType("energy");
    setCoordinateClass("?");
    setLabel("");
  };

  const handleClear = () => {
    setX("");
    setY("");
    setType("energy");
    setCoordinateClass("?");
    setLabel("");
    setError("");
  };

  const handleClearAll = () => {
    clearCoordinates();
    setX("");
    setY("");
    setError("");
  };

  const handleExport = () => {
    const data = exportCoordinates();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coordinates-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const coordinates = JSON.parse(content);

        // Validate the data structure
        if (Array.isArray(coordinates)) {
          importCoordinates(coordinates);
          setError("");
        } else {
          setError(
            "Invalid file format. Please select a valid coordinates JSON file."
          );
        }
      } catch (error) {
        setError("Failed to import coordinates. Please check the file format.");
      }
    };
    reader.readAsText(file);

    // Reset the input value so the same file can be selected again
    event.target.value = "";
  };

  return (
    <Paper elevation={2}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
        }}
      >
        <Typography variant="h6" component="div">
          Add Coordinate
        </Typography>
        <IconButton onClick={() => setExpanded(!expanded)}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ p: 3, pt: 0 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                label="Y Coordinate"
                value={y}
                onChange={(e) => setY(e.target.value)}
                type="number"
                variant="outlined"
                fullWidth
                inputProps={{ step: "any" }}
              />
              <TextField
                label="X Coordinate"
                value={x}
                onChange={(e) => setX(e.target.value)}
                type="number"
                variant="outlined"
                fullWidth
                inputProps={{ step: "any" }}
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
                <MenuItem value="deposito_curioso">🔮 Depósito Curioso</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth variant="outlined">
              <InputLabel>Class</InputLabel>
              <Select
                value={coordinateClass}
                onChange={(e) =>
                  setCoordinateClass(e.target.value as CoordinateClass)
                }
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

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={<AddIcon />}
                fullWidth
                disabled={!x.trim() || !y.trim()}
              >
                Add Coordinate
              </Button>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                type="button"
                variant="outlined"
                onClick={handleClear}
                fullWidth
                disabled={!x.trim() && !y.trim()}
              >
                Clear Form
              </Button>
              <Button
                type="button"
                variant="outlined"
                color="error"
                startIcon={<ClearIcon />}
                fullWidth
                onClick={handleClearAll}
              >
                Clear All
              </Button>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleExport}
                fullWidth
              >
                Export Data
              </Button>
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                component="label"
                fullWidth
              >
                Import Data
                <input
                  type="file"
                  accept=".json"
                  hidden
                  onChange={handleImport}
                />
              </Button>
            </Box>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default CoordinateForm;
