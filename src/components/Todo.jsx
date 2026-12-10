import { useState } from "react";
import useTodosContext from "../hooks/useTodosContext";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

export default function Todo({ todo }) {
  const { toggleTodo, updateTodo, deleteTodo, isReadOnly } = useTodosContext();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [draft, setDraft] = useState({
    title: todo.title,
    details: todo.details,
  });

  function openEdit() {
    setDraft({ title: todo.title, details: todo.details });
    setEditOpen(true);
  }

  function saveEdit(event) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    updateTodo(todo.id, draft.title, draft.details);
    setEditOpen(false);
  }

  function confirmDelete() {
    deleteTodo(todo.id);
    setDeleteOpen(false);
  }

  return (
    <>
      <article
        className={`todo-item${todo.isCompleted ? " is-completed" : ""}`}
      >
        <Checkbox
          checked={todo.isCompleted}
          onChange={() => toggleTodo(todo.id)}
          color="secondary"
          slotProps={{
            input: {
              "aria-label": `Mark ${todo.title} as ${
                todo.isCompleted ? "active" : "completed"
              }`,
            },
          }}
          className="todo-checkbox"
          disabled={isReadOnly}
        />
        <div className="todo-copy">
          <Typography component="h3" className="todo-title">
            {todo.title}
          </Typography>
          {todo.details && (
            <Typography className="todo-details">{todo.details}</Typography>
          )}
        </div>
        <div className="todo-actions">
          <IconButton
            onClick={openEdit}
            aria-label={`Edit ${todo.title}`}
            className="edit-action"
            disabled={isReadOnly}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => setDeleteOpen(true)}
            aria-label={`Delete ${todo.title}`}
            className="delete-action"
            disabled={isReadOnly}
          >
            <DeleteOutlineRoundedIcon fontSize="small" />
          </IconButton>
        </div>
      </article>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="xs"
        aria-labelledby={`edit-title-${todo.id}`}
      >
        <form onSubmit={saveEdit}>
          <DialogTitle id={`edit-title-${todo.id}`}>Edit task</DialogTitle>
          <DialogContent className="dialog-fields">
            <TextField
              autoFocus
              fullWidth
              required
              label="Task title"
              value={draft.title}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Notes (optional)"
              value={draft.details}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  details: event.target.value,
                }))
              }
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setEditOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!draft.title.trim()}
            >
              Save changes
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        fullWidth
        maxWidth="xs"
        aria-labelledby={`delete-title-${todo.id}`}
      >
        <DialogTitle id={`delete-title-${todo.id}`}>
          Delete this task?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            “{todo.title}” will be permanently removed. This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmDelete} variant="contained" color="error">
            Delete task
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
