import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import { ScatterChart } from "@mui/x-charts/ScatterChart";
import { useCoordinates } from "../context/CoordinateContext";
import type { GraphPoint, CoordinateType } from "../types";
import { COORDINATE_TYPE_COLORS } from "../types";

const CoordinateGraph: React.FC = () => {
  const { coordinates, centroid } = useCoordinates();

  // Group coordinates by type
  const coordinatesByType = coordinates.reduce((acc, coord) => {
    if (!acc[coord.type]) {
      acc[coord.type] = [];
    }
    acc[coord.type].push({
      x: coord.x,
      y: coord.y,
      id: coord.id,
      label: coord.label,
    });
    return acc;
  }, {} as Record<CoordinateType, GraphPoint[]>);

  // Add centroid to data if it exists
  const centroidData: GraphPoint[] = centroid
    ? [
        {
          x: centroid.x.toFixed(2),
          y: centroid.y.toFixed(2),
          id: "centroid",
        },
      ]
    : [];

  // Calculate axis ranges with padding, aligned to 0.5 grid steps
  const getAxisRange = (values: number[], defaultRange: number = 10) => {
    if (values.length === 0) return [-defaultRange, defaultRange];

    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = Math.max(0.5, (max - min) * 0.1);

    // Round to nearest 0.5 to align with grid
    const roundToHalf = (num: number) => Math.round(num * 2) / 2;
    
    return [
      roundToHalf(min - padding),
      roundToHalf(max + padding)
    ];
  };

  const allXValues = [
    ...coordinates.map((c) => c.x),
    ...(centroid ? [centroid.x] : []),
  ];
  const allYValues = [
    ...coordinates.map((c) => c.y),
    ...(centroid ? [centroid.y] : []),
  ];

  const xAxisRange = getAxisRange(allXValues);
  const yAxisRange = getAxisRange(allYValues);

  return (
    <Paper elevation={3} sx={{ p: 3, width: "100%" }}>
      <Typography variant="h6" gutterBottom>
        Coordinate Graph
      </Typography>

      {coordinates.length === 0 ? (
        <Box
          sx={{
            height: 400,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px dashed #ccc",
            borderRadius: 1,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Add coordinates to see them plotted on the graph
          </Typography>
        </Box>
      ) : (
        <Box sx={{ width: "100%", height: "100%" }}>
          <ScatterChart
            height="600"
            series={[
              // Create a series for each coordinate type
              ...Object.entries(coordinatesByType).map(([type, data]) => ({
                data,
                label: `${type.charAt(0).toUpperCase() + type.slice(1)} Points`,
                id: type,
                color: COORDINATE_TYPE_COLORS[type as CoordinateType],
              })),
              // Add centroid series if exists
              ...(centroidData.length > 0
                ? [
                    {
                      data: centroidData,
                      label: "Basement",
                      id: "centroid",
                      color: "#d32f2f",
                    },
                  ]
                : []),
            ]}
            xAxis={[
              {
                label: "X Coordinate",
                min: xAxisRange[0],
                max: xAxisRange[1],
                tickMinStep: 0.5,
              },
            ]}
            yAxis={[
              {
                label: "Y Coordinate",
                min: yAxisRange[0],
                max: yAxisRange[1],
                tickMinStep: 0.5,
              },
            ]}
            grid={{ horizontal: true, vertical: true }}
          />
        </Box>
      )}
    </Paper>
  );
};

export default CoordinateGraph;
