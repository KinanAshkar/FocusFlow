import { useEffect, useState } from "react";

const STORAGE_KEY = "todos";

const initialTodos = [
  {
    id: "starter-1",
    title: "Plan my priorities for the week",
    details: "Choose three goals to focus on.",
    isCompleted: true,
  },
  {
    id: "starter-2",
    title: "Review my React project",
    details: "Refine the interface and test it on mobile.",
    isCompleted: false,
  },
  {
    id: "starter-3",
    title: "Read for 20 minutes",
    details: "Make a little time for learning.",
    isCompleted: false,
  },
];

function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return {
        todos: initialTodos,
        canSave: true,
      };
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      throw new Error("Saved tasks must be an array.");
    }

    const seenIds = new Set();

    const todos = parsed
      .filter((item) => {
        if (
          item === null ||
          typeof item !== "object" ||
          Array.isArray(item) ||
          (typeof item.id !== "string" && typeof item.id !== "number") ||
          typeof item.title !== "string" ||
          !item.title.trim() ||
          typeof item.isCompleted !== "boolean" ||
          (item.details !== undefined && typeof item.details !== "string")
        ) {
          return false;
        }

        const id = String(item.id);

        if (!id.trim() || seenIds.has(id)) {
          return false;
        }

        seenIds.add(id);
        return true;
      })
      .map((item) => ({
        id: String(item.id),
        title: item.title,
        details: typeof item.details === "string" ? item.details : "",
        isCompleted: item.isCompleted,
      }));

    // Do not overwrite storage if validation discarded tasks.
    if (todos.length !== parsed.length) {
      throw new Error("Some saved tasks failed validation.");
    }

    return {
      todos,
      canSave: true,
    };
  } catch (error) {
    console.warn("Saved tasks could not be loaded safely.", error);

    return {
      todos: [],
      canSave: false,
    };
  }
}

function isValidImportedTodos(importedTodos) {
  if (!Array.isArray(importedTodos) || importedTodos.length === 0) {
    return false;
  }

  const seenIds = new Set();

  return importedTodos.every((todo) => {
    if (
      todo === null ||
      typeof todo !== "object" ||
      Array.isArray(todo) ||
      (typeof todo.id !== "string" && typeof todo.id !== "number") ||
      String(todo.id).trim() === "" ||
      typeof todo.title !== "string" ||
      todo.title.trim() === "" ||
      typeof todo.isCompleted !== "boolean" ||
      (todo.details !== undefined && typeof todo.details !== "string")
    ) {
      return false;
    }

    const id = String(todo.id);

    if (seenIds.has(id)) {
      return false;
    }

    seenIds.add(id);
    return true;
  });
}

export default function useTodos() {
  const [initialData] = useState(loadTodos);
  const [todos, setTodos] = useState(initialData.todos);
  const canSave = initialData.canSave;
  const isReadOnly = !canSave;
  const [saveStatus, setSaveStatus] = useState(
    canSave ? "saved" : "load-error",
  );

  useEffect(() => {
    if (!canSave) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));

      // Save status reflects the actual localStorage write result.
      // oxlint-disable-next-line react/set-state-in-effect
      setSaveStatus("saved");
    } catch (error) {
      console.warn("Could not save tasks.", error);

      // Report storage failures to the user.
      // oxlint-disable-next-line react/set-state-in-effect
      setSaveStatus("error");
    }
  }, [todos, canSave]);

  function retrySave() {
    if (!canSave) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      setSaveStatus("saved");
    } catch (error) {
      console.warn("Retry save failed.", error);
      setSaveStatus("error");
    }
  }

  function addTodo(title, details = "") {
    if (isReadOnly) return;
    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    setTodos((current) => [
      {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        details: details.trim(),
        isCompleted: false,
      },
      ...current,
    ]);
  }

  function toggleTodo(id) {
    if (isReadOnly) return;
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo,
      ),
    );
  }

  function updateTodo(id, title, details = "") {
    if (isReadOnly) return;
    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              title: trimmedTitle,
              details: details.trim(),
            }
          : todo,
      ),
    );
  }

  function deleteTodo(id) {
    if (isReadOnly) return;
    setTodos((current) => current.filter((todo) => todo.id !== id));
  }

  function mergeTodos(importedTodos) {
    if (isReadOnly || !isValidImportedTodos(importedTodos)) return;

    setTodos((currentTodos) => {
      const existingIds = new Set(currentTodos.map((todo) => String(todo.id)));

      const tasksToAdd = importedTodos
        .filter((todo) => !existingIds.has(String(todo.id)))
        .map((todo) => ({
          id: String(todo.id),
          title: todo.title,
          details: todo.details ?? "",
          isCompleted: todo.isCompleted,
        }));

      if (tasksToAdd.length === 0) {
        return currentTodos;
      }

      return [...tasksToAdd, ...currentTodos];
    });
  }

  function replaceTodos(importedTodos) {
    if (isReadOnly || !isValidImportedTodos(importedTodos)) return;

    const normalizedTodos = importedTodos.map((todo) => ({
      id: String(todo.id),
      title: todo.title,
      details: todo.details ?? "",
      isCompleted: todo.isCompleted,
    }));

    setTodos(normalizedTodos);
  }

  function exportTodos() {
    if (isReadOnly) return;

    const json = JSON.stringify(todos, null, 2);

    const blob = new Blob([json], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "focusflow-backup.json";

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return {
    todos,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    saveStatus,
    retrySave,
    isReadOnly,
    exportTodos,
    mergeTodos,
    replaceTodos,
  };
}
