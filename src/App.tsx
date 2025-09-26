import React from "react";
import { Typography, Grid, Box, CssBaseline } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { CoordinateProvider } from "./context/CoordinateContext";
import CoordinateForm from "./components/CoordinateForm";
import CoordinateList from "./components/CoordinateList";
import CoordinateGraph from "./components/CoordinateGraph";
import SphereDataSection from "./components/SphereDataSection";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#dc004e",
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CoordinateProvider>
        <Box p={3}>
          <SphereDataSection />

          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h3" component="h1" gutterBottom>
              Coordinate Tracker
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Add coordinates, view them in a list, and see them plotted on a
              graph with centroid calculation
            </Typography>
          </Box>

          <Grid flexDirection="row" display="flex" gap={3}>
            <Grid item sx={12} lg={4}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <CoordinateForm />
                <CoordinateList />
              </Box>
            </Grid>
            <Grid item flexGrow={1} backgroundColor="#f5f5f5" padding={2} borderRadius={2}>
              <CoordinateGraph />
            </Grid>
          </Grid>
        </Box>
      </CoordinateProvider>
    </ThemeProvider>
  );
}

export default App;
