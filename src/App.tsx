import React from "react";
import { Typography, Grid, Box, CssBaseline } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { CoordinateProvider } from "./context/CoordinateContext";
import CoordinateForm from "./components/CoordinateForm";
import CoordinateList from "./components/CoordinateList";
import CoordinateGraph from "./components/CoordinateGraph";
import SphereDataSection from "./components/SphereDataSection";
import SphereManager from "./components/SphereManager";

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
          <SphereManager />
          <SphereDataSection />

          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography variant="h3" component="h1" gutterBottom>
              Coordinate Tracker
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Add coordinates, view them in a list, and see them plotted on a
              graph with centroid calculation
            </Typography>
          </Box>

          <Box
            display="flex"
            gap={3}
            flexDirection={{ xs: "column", md: "row" }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                flex: 1,
                alignSelf: "stretch",
              }}
            >
              <CoordinateForm />
              <CoordinateList />
            </Box>
            <Box flex={{ xs: "1", md: "2" }}>
              <CoordinateGraph />
            </Box>
          </Box>
        </Box>
      </CoordinateProvider>
    </ThemeProvider>
  );
}

export default App;
