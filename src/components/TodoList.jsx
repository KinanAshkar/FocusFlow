import { useMemo, useState, useRef } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  InputAdornment,
  LinearProgress,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import FormatListBulletedRoundedIcon from "@mui/icons-material/FormatListBulletedRounded";
import useTodosContext from "../hooks/useTodosContext";
import Todo from "./Todo";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";

export default function TodoList() {
  const {
    todos,
    addTodo,
    saveStatus,
    retrySave,
    isReadOnly,
    exportTodos,
    mergeTodos,
    replaceTodos,
  } = useTodosContext();

  const [titleInput, setTitleInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [pendingImport, setPendingImport] = useState(null);
  const [importError, setImportError] = useState("");
  const [importMode, setImportMode] = useState("merge");
  const [isReplaceDialogOpen, setIsReplaceDialogOpen] = useState(false);

  const importStats = useMemo(() => {
    if (!pendingImport) {
      return {
        newTasksCount: 0,
        existingIdsCount: 0,
      };
    }

    const existingIds = new Set(todos.map((todo) => String(todo.id)));

    const newTasksCount = pendingImport.todos.filter(
      (todo) => !existingIds.has(String(todo.id)),
    ).length;

    return {
      newTasksCount,
      existingIdsCount: pendingImport.todos.length - newTasksCount,
    };
  }, [todos, pendingImport]);

  const fileInputRef = useRef(null);

  const total = todos.length;
  const completed = todos.filter((todo) => todo.isCompleted).length;
  const remaining = total - completed;

  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const visibleTodos = useMemo(() => {
    const query = search.trim().toLowerCase();

    return todos.filter((todo) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "completed" ? todo.isCompleted : !todo.isCompleted);

      const matchesSearch =
        !query || `${todo.title} ${todo.details}`.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [todos, search, filter]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!titleInput.trim()) return;
    addTodo(titleInput);
    setTitleInput("");
    setSearch("");
    setFilter("all");
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;
    setPendingImport(null);
    setImportError("");
    setImportMode("merge");

    try {
      const MAX_FILE_SIZE = 2 * 1024 * 1024;

      if (file.size > MAX_FILE_SIZE) {
        throw new Error("The backup file must not exceed 2 MB.");
      }

      const content = await file.text();

      const importedTodos = JSON.parse(content);

      if (!Array.isArray(importedTodos)) {
        throw new Error("The selected file must contain an array.");
      }

      if (importedTodos.length === 0) {
        throw new Error("The backup file contains no tasks");
      }

      const areTaskValid = importedTodos.every((todo) => {
        return (
          todo !== null &&
          typeof todo === "object" &&
          !Array.isArray(todo) &&
          (typeof todo.id === "string" || typeof todo.id === "number") &&
          String(todo.id).trim() !== "" &&
          typeof todo.title === "string" &&
          todo.title.trim() !== "" &&
          typeof todo.isCompleted === "boolean" &&
          (todo.details === undefined || typeof todo.details === "string")
        );
      });

      if (!areTaskValid) {
        throw new Error("The file contains invalid tasks.");
      }

      const seenIds = new Set();
      const areIdsUnique = importedTodos.every((todo) => {
        const id = String(todo.id);

        if (seenIds.has(id)) {
          return false;
        }

        seenIds.add(id);
        return true;
      });

      if (!areIdsUnique) {
        throw new Error("The file contains duplicate task IDs.");
      }

      setPendingImport({
        fileName: file.name,
        todos: importedTodos,
      });
    } catch (error) {
      console.error("Could not import the selected file.", error);

      if (error instanceof SyntaxError) {
        setImportError("The selected file is not valid JSON.");
      } else {
        setImportError(
          error instanceof Error
            ? error.message
            : "Could not read the selected file.",
        );
      }
    } finally {
      event.target.value = "";
    }
  }

  function handleMergeImport() {
    if (!pendingImport || isReadOnly || importMode !== "merge") return;

    mergeTodos(pendingImport.todos);

    setPendingImport(null);
    setImportError("");
  }

  function handleConfirmReplace() {
    if (!pendingImport || isReadOnly || importMode !== "replace") return;

    replaceTodos(pendingImport.todos);

    setIsReplaceDialogOpen(false);
    setPendingImport(null);
    setImportError("");
  }

  return (
    <Container maxWidth="md" className="workspace">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <TaskAltRoundedIcon />
          </span>
          <span>
            focus<span className="brand-accent">flow</span>
          </span>
        </div>
        <span className="header-tagline">A little progress, every day.</span>
      </header>

      <main>
        <section className="welcome" aria-labelledby="page-title">
          <Chip
            icon={<AutoAwesomeRoundedIcon />}
            label="YOUR PRODUCTIVITY SPACE"
            className="eyebrow"
          />
          <Typography id="page-title" component="h1" className="hero-title">
            Make room for <span>what matters.</span>
          </Typography>
          <Typography className="hero-description">
            Bring your plans together, stay focused, and turn small steps into
            meaningful progress.
          </Typography>
        </section>

        <section className="dashboard" aria-label="Task overview">
          <div className="stat-card">
            <span className="stat-label">Total tasks</span>
            <strong className="stat-value">{todos.length}</strong>
            <span className="stat-hint">All your plans in one place</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">In progress</span>
            <strong className="stat-value">{remaining}</strong>
            <span className="stat-hint">Still on your radar</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong className="stat-value success-text">{completed}</strong>
            <span className="stat-hint">Wins worth celebrating</span>
          </div>
        </section>

        <section className="main-panel" aria-labelledby="tasks-heading">
          <div className="panel-heading">
            <div>
              <Typography
                id="tasks-heading"
                component="h2"
                className="section-heading"
              >
                My tasks
              </Typography>
              <Typography className="section-subheading">
                One task at a time. You've got this.
              </Typography>
            </div>
            <div className="panel-status">
              <div
                className="save-status"
                data-status={saveStatus}
                role="status"
                aria-live="polite"
              >
                {saveStatus === "saved" && (
                  <>
                    <CheckCircleOutlineRoundedIcon fontSize="small" />
                    <span>All changes saved</span>
                  </>
                )}
                {saveStatus === "error" && (
                  <>
                    <ErrorOutlineRoundedIcon fontSize="small" />
                    <span>Save failed</span>
                    <Button
                      size="small"
                      variant="text"
                      color="error"
                      onClick={retrySave}
                      startIcon={<RefreshRoundedIcon />}
                    >
                      Retry
                    </Button>
                  </>
                )}
                {saveStatus === "load-error" && (
                  <>
                    <ErrorOutlineRoundedIcon fontSize="small" />
                    <span>Saved tasks could not be loaded safely</span>
                  </>
                )}
              </div>
              <span className="count-pill">{percentage}% complete</span>
            </div>
          </div>
          <LinearProgress
            variant="determinate"
            value={percentage}
            aria-label="Overall task completion"
            className="progress-bar"
          />

          {isReadOnly && (
            <Alert
              severity="error"
              variant="outlined"
              sx={{ mt: 3, borderRadius: "12px", alignItems: "center" }}
            >
              <strong>Your saved tasks couldn't be loaded safely.</strong>
              <div>
                Editing is temporarily disabled to protect your existing data.
                Your stored data has not been overwritten.
              </div>
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} className="add-form">
            <TextField
              fullWidth
              value={titleInput}
              onChange={(event) => setTitleInput(event.target.value)}
              label="What needs to get done?"
              placeholder="e.g. Finish my portfolio"
              slotProps={{ htmlInput: { maxLength: 120 } }}
              disabled={isReadOnly}
            />
            <Button
              type="submit"
              variant="contained"
              startIcon={<AddRoundedIcon />}
              disabled={isReadOnly || !titleInput.trim()}
              className="add-button"
            >
              Add task
            </Button>
          </Box>

          <div className="toolbar">
            <ToggleButtonGroup
              exclusive
              size="small"
              color="primary"
              value={filter}
              onChange={(_, nextFilter) => {
                if (nextFilter !== null) setFilter(nextFilter);
              }}
              aria-label="Filter tasks"
              className="filter-group"
            >
              <ToggleButton value="all">
                All <span className="filter-count">{todos.length}</span>
              </ToggleButton>
              <ToggleButton value="active">
                Active <span className="filter-count">{remaining}</span>
              </ToggleButton>
              <ToggleButton value="completed">
                Completed <span className="filter-count">{completed}</span>
              </ToggleButton>
            </ToggleButtonGroup>
            <TextField
              className="search-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks"
              slotProps={{
                htmlInput: {
                  "aria-label": "Search tasks",
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </div>

          <Box
            sx={{
              display: "flex",
              justifyContent: { xs: "flex-start", sm: "flex-end" },
              alignItems: { xs: "stretch", sm: "center" },
              flexDirection: { xs: "column", sm: "row" },
              gap: 1,
              flexWrap: "wrap",
              mb: 2,
            }}
          >
            <input
              type="file"
              accept=".json,application/json"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />

            <Button
              variant="outlined"
              size="small"
              startIcon={<UploadFileRoundedIcon />}
              onClick={() => fileInputRef.current?.click()}
              disabled={isReadOnly}
            >
              Choose backup
            </Button>

            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadRoundedIcon />}
              onClick={exportTodos}
              disabled={isReadOnly}
            >
              Export tasks
            </Button>
          </Box>

          {pendingImport && (
            <Alert severity="info" sx={{ mb: 2 }}>
              File: {pendingImport.fileName}
              {" — "}
              Tasks found: {pendingImport.todos.length}
              {" — "}
              Not imported yet.
              <Box component="ul" sx={{ mt: 1, mb: 0, pl: 3 }}>
                {pendingImport.todos.slice(0, 5).map((todo) => (
                  <li key={String(todo.id)}>
                    {todo.title} - {todo.isCompleted ? "Completed" : "Active"}
                  </li>
                ))}
              </Box>
              {pendingImport.todos.length > 5 && (
                <Typography variant="caption">
                  And {pendingImport.todos.length - 5} more tasks.
                </Typography>
              )}
              <Typography variant="body2" sx={{ mt: 2, mb: 1 }}>
                Import Mode:
              </Typography>
              <ToggleButtonGroup
                value={importMode}
                exclusive
                size="small"
                aria-label="Import mode"
                onChange={(event, newMode) => {
                  if (newMode !== null) {
                    setImportMode(newMode);
                  }
                }}
              >
                <ToggleButton value="merge">Merge</ToggleButton>
                <ToggleButton value="replace">Replace</ToggleButton>
              </ToggleButtonGroup>
              <Typography variant="body2" sx={{ mt: 2 }}>
                {importMode === "merge"
                  ? `Merge will add ${importStats.newTasksCount} ${
                      importStats.newTasksCount === 1 ? "task" : "tasks"
                    } and skip ${importStats.existingIdsCount} existing ${importStats.existingIdsCount === 1 ? "ID" : "IDs"}.`
                  : `Replace will remove ${todos.length} current tasks and restore ${pendingImport.todos.length} tasks.`}
              </Typography>
              {importMode === "merge" && (
                <Button
                  variant="contained"
                  size="small"
                  sx={{ mt: 2 }}
                  onClick={handleMergeImport}
                  disabled={isReadOnly || importStats.newTasksCount === 0}
                >
                  Import new tasks
                </Button>
              )}
              {importMode === "replace" && (
                <Button
                  variant="contained"
                  color="error"
                  size="small"
                  sx={{ mt: 2 }}
                  onClick={() => setIsReplaceDialogOpen(true)}
                  disabled={isReadOnly}
                >
                  Review replacement
                </Button>
              )}
              <Button
                variant="text"
                size="small"
                sx={{ mt: 2, ml: 1 }}
                onClick={() => {
                  setPendingImport(null);
                  setImportError("");
                  setImportMode("merge");
                }}
              >
                Cancel import
              </Button>
            </Alert>
          )}

          {pendingImport && (
            <Dialog
              open={isReplaceDialogOpen}
              onClose={() => setIsReplaceDialogOpen(false)}
              fullWidth
              maxWidth="xs"
            >
              <DialogTitle>Replace all tasks?</DialogTitle>

              <DialogContent>
                This will replace your {todos.length} current tasks with{" "}
                {pendingImport.todos.length} tasks from the backup.
              </DialogContent>

              <DialogActions>
                <Button onClick={() => setIsReplaceDialogOpen(false)}>
                  Cancel
                </Button>

                <Button
                  variant="contained"
                  color="error"
                  onClick={handleConfirmReplace}
                  disabled={isReadOnly}
                >
                  Confirm replace
                </Button>
              </DialogActions>
            </Dialog>
          )}

          {importError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {importError}
            </Alert>
          )}

          <Stack spacing={1.5} className="todo-stack">
            {visibleTodos.length ? (
              visibleTodos.map((todo) => <Todo key={todo.id} todo={todo} />)
            ) : (
              <div className="empty-state">
                <FormatListBulletedRoundedIcon className="empty-icon" />
                <Typography component="h3" className="empty-title">
                  {isReadOnly
                    ? "Tasks temporarily unavailable"
                    : todos.length === 0
                      ? "Your list is a fresh start"
                      : "Nothing here right now"}
                </Typography>
                <Typography className="empty-description">
                  {isReadOnly
                    ? "Your saved tasks couldn't be loaded. Please resolve the storage issue."
                    : todos.length === 0
                      ? "Add your first task above to get started."
                      : "Try another filter or search for something else."}
                </Typography>
              </div>
            )}
          </Stack>
        </section>
      </main>
      <footer className="footer">
        FocusFlow · Designed for progress, not perfection.
      </footer>
    </Container>
  );
}
