import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import TodoList from "./components/TodoList";
import { TodosContext } from "./context/todosContext";
import useTodos from "./hooks/useTodos";
import "./App.css";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#5146e5",
      dark: "#3f34c5",
      light: "#edeaff",
      contrastText: "#ffffff",
    },
    secondary: { main: "#0e9f83" },
    background: { default: "#f5f7fc", paper: "#ffffff" },
    text: { primary: "#20243b", secondary: "#737991" },
    divider: "#e9ebf4",
    error: { main: "#d94f64" },
  },
  typography: {
    fontFamily: 'Montserrat, "Segoe UI", Arial, sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, boxShadow: "none", minHeight: 46 },
        contained: { "&:hover": { boxShadow: "none" } },
      },
    },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 12, backgroundColor: "#fff" } },
    },
  },
});

export default function App() {
  const todoActions = useTodos();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TodosContext.Provider value={todoActions}>
        <div className="app-shell">
          <TodoList />
        </div>
      </TodosContext.Provider>
    </ThemeProvider>
  );
}
