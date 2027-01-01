# Clearlist — Interactive To-Do List

Clearlist is a responsive task-management web application built with **HTML5, CSS3, and vanilla JavaScript**. It lets users create and organize everyday tasks, track their progress, and keep their task list available after refreshing the browser using **LocalStorage**.

This project was developed as **Project 02** for a Full Stack Web Development internship. It demonstrates core frontend concepts such as DOM manipulation, event handling, JavaScript state management, browser storage, and JSON data handling.

## Features

- **Add tasks:** Create a task by clicking the add action or pressing `Enter`.
- **Choose a category:** Organize tasks under General, Work, Personal, or Errands.
- **Set a priority:** Assign Low, Normal, or High priority to a task.
- **Mark tasks complete:** Toggle a task between active and completed.
- **Edit tasks:** Edit task text inline; double-clicking the task text also opens editing.
- **Delete tasks:** Remove an individual task and use the available Undo action to restore a recently deleted task.
- **Bulk actions:** Mark all tasks complete/active or clear completed tasks.
- **Filter tasks:** View all, active, or completed tasks and filter by category.
- **Search tasks:** Search task text and category.
- **Sort tasks:** Change the task order using the available sort options, including priority.
- **Track progress:** View task counts and a completion progress indicator.
- **Persist data:** Save tasks in browser LocalStorage so they remain after a page reload or browser restart (unless browser data is cleared).
- **Import and export JSON:** Download a JSON backup of tasks and import a valid JSON task file.
- **Responsive layout:** Use the interface on desktop and smaller screens.
- **Accessible interactions:** Uses labels, button names, status announcements, and semantic page structure where applicable.

## Technologies Used

| Technology | Purpose |
| --- | --- |
| HTML5 | Defines the page structure and controls. |
| CSS3 | Provides the visual design, layout, and responsive styling. |
| Vanilla JavaScript | Implements task operations, DOM updates, filters, sorting, and event handling. |
| Browser LocalStorage | Persists task data locally in the browser. |
| JSON | Provides a portable format for task import and export. |

No frontend framework or backend server is required.

## Project Structure

```text
Clearlist/
├── index.html       # Main application markup
├── style.css        # Application styles and responsive layout
├── script.js        # Task logic, event listeners, and LocalStorage
├── metadata.json    # Project information and capability metadata
├── package.json     # Project metadata and optional syntax-check script
└── README.md        # Project documentation
```

## Getting Started

### Option 1: Open directly in a browser

1. Download or clone this repository.
2. Extract the ZIP file if you downloaded one.
3. Open the `Clearlist` project folder.
4. Double-click `index.html` or open it in a modern browser.
5. Start adding tasks.

The app is a static frontend project, so no `npm install`, build command, or server setup is needed for normal use.

### Option 2: Open with VS Code

1. Open the project folder in Visual Studio Code.
2. Open `index.html` in your browser.
3. Optionally use a local preview extension such as Live Server if you prefer automatic browser refresh while editing.

## How to Use

1. Enter a task in the task input field.
2. Select a category and priority.
3. Click the add button or press `Enter` to create the task.
4. Use the completion control to mark a task done or active.
5. Edit a task using its edit action or by double-clicking its text.
6. Use the delete action to remove a task. Use Undo in the feedback message if you deleted it by mistake.
7. Use the status and category views, search field, and sorting control to find tasks.
8. Use the bulk actions to update all tasks or clear completed tasks.
9. Use **Export JSON** to download a backup or **Import JSON** to load tasks from a compatible JSON file.

## LocalStorage and Data Persistence

Clearlist stores its task array in the browser under this LocalStorage key:

```text
clearlist_tasks_v1
```

The app converts the JavaScript task array into a JSON string with `JSON.stringify()` before saving it. When the page loads, it reads the stored value and uses `JSON.parse()` to restore the tasks.

Each task follows this data structure:

```json
{
  "id": "task-unique-id",
  "text": "Complete the JavaScript project",
  "completed": false,
  "priority": "normal",
  "category": "Work",
  "createdAt": 1798800000000,
  "completedAt": null
}
```

Valid priority values are `low`, `normal`, and `high`. Valid categories are `General`, `Work`, `Personal`, and `Errands`.

**Important:** LocalStorage is specific to the browser and origin/profile being used. Tasks are not automatically synchronized to another device or browser. Clearing the browser's site data can remove saved tasks, so export a JSON backup if you need to keep a copy.

## JSON Import and Export

- **Export:** The app downloads the current task list as a `.json` file.
- **Import:** Choose a compatible JSON file containing an array of task objects. The app validates the entries and loads the valid tasks from that file.
- **Note:** Importing replaces the task list currently loaded in the app; export your current list first if you want to keep a backup.

## JavaScript Concepts Demonstrated

### 1. DOM Manipulation

JavaScript selects HTML elements, creates task elements, updates their content and classes, and re-renders the task list when application state changes.

### 2. Event Listeners

The app responds to user actions through event listeners, including:

- Form submission and `Enter` key to add tasks.
- Click events to complete, edit, delete, filter, and run bulk actions.
- Input events for live search.
- Change events for sorting.
- Keyboard events such as `Escape` to clear the search field.

### 3. LocalStorage

The app saves and loads task data using `localStorage.setItem()` and `localStorage.getItem()` so tasks persist across reloads.

### 4. JSON Handling

`JSON.stringify()` and `JSON.parse()` are used for browser persistence and task-file import/export.

### 5. State Management

A JavaScript task array acts as the main application state. After task data changes, the app saves the state and updates the visible interface.

## Optional JavaScript Syntax Check

If Node.js is installed, run this command from the project directory:

```bash
npm run check
```

This runs `node --check script.js` to check JavaScript syntax. Node.js is only needed for this optional check, not to run the website.

## Testing Checklist

- [ ] Add a task using the button.
- [ ] Add a task using the `Enter` key.
- [ ] Try adding an empty task and confirm it is rejected.
- [ ] Mark a task complete and active again.
- [ ] Edit a task.
- [ ] Delete a task and test Undo.
- [ ] Filter by status and category.
- [ ] Search for a task.
- [ ] Change the sort order.
- [ ] Mark all tasks complete/active.
- [ ] Clear completed tasks.
- [ ] Refresh the page and confirm tasks remain.
- [ ] Export tasks to JSON and import the exported file.
- [ ] Check the layout on a narrow/mobile screen.

## Limitations

- Task data is stored locally in the browser; there is no user account, cloud database, or cross-device synchronization.
- Imported JSON must follow the task structure and supported category/priority values.
- Tasks can be lost if the browser's LocalStorage/site data is cleared and no backup exists.

## Future Improvements

Possible enhancements include user accounts, cloud synchronization, due dates and reminders, custom categories, drag-and-drop ordering, and automated tests.

## Author

**Guruprasath**  
Full Stack Web Development Intern  
Project: **Clearlist — Interactive To-Do List with LocalStorage**

---

*Built to practice frontend development fundamentals with HTML, CSS, and JavaScript.*
