# FocusFlow

A modern, responsive task management application built with React and Material UI.

FocusFlow helps users organize daily tasks, track their progress, and manage their productivity through a clean and intuitive interface.

## Features

- Add, edit, complete, and delete tasks
- Add optional notes to each task
- Search tasks by title or notes
- Filter tasks by completion status
- Track total, completed, and remaining tasks
- Visualize progress with a progress bar
- Automatically save tasks in localStorage
- Export tasks as a JSON backup
- Import tasks from JSON backup files
- Merge imported tasks without duplicating existing IDs
- Replace existing tasks with confirmation
- Validate imported backup data
- Display save and error status messages
- Protect stored data with a read-only mode when loading fails
- Responsive design for desktop, tablet, and mobile
- Accessible controls and reduced-motion support

## Tech Stack

- React 19
- JavaScript
- Material UI (MUI)
- Emotion
- HTML5
- CSS3
- Vite
- Oxlint

## Getting Started

### Prerequisites

- Node.js compatible with the project's Vite version
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/KinanAshkar/FocusFlow.git
```

Navigate to the project directory:

```bash
cd FocusFlow
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Available Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the development server         |
| `npm run lint`    | Run static code analysis             |
| `npm run build`   | Create the production build          |
| `npm run preview` | Preview the production build locally |

## Data Storage

FocusFlow stores tasks locally in the browser using `localStorage`.

No account or backend server is required.

Tasks remain available after refreshing the page, provided the browser's stored data is preserved.

Users can export their tasks as a JSON file and import them later.

**Important:** Clearing browser storage may permanently remove locally saved tasks. Exporting regular backups is recommended.

## Backup and Restore

FocusFlow supports two import modes:

**Merge**

- Adds tasks that do not already exist by ID.
- Keeps existing tasks unchanged.

**Replace**

- Replaces the current task collection with imported tasks.
- Requires user confirmation before proceeding.

Imported files are validated before they can be applied.

## Project Structure

```text

focusflow/
├── public/
├── src/
│   ├── components/
│   │   ├── Todo.jsx
│   │   └── TodoList.jsx
│   ├── context/
│   │   └── todosContext.js
│   ├── hooks/
│   │   ├── useTodos.js
│   │   └── useTodosContext.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── test-data/
│   └── focusflow-test-invalid-task.json
├── index.html
├── package.json
├── README.md
└── vite.config.js

```

## Current Scope

FocusFlow is a frontend application.

It does not currently include user authentication, cloud synchronization, or a backend database.

## Future Improvements

Potential future additions include:

- Cloud synchronization
- User authentication
- Task reminders
- Additional task organization options

## Project Status

FocusFlow is being prepared for its initial public release.
