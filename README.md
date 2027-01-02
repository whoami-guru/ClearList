# Taskly — To-Do List App

A clean, responsive to-do list application built with **HTML, CSS and vanilla JavaScript**. It lets a user add tasks, mark them complete, delete individual tasks, filter the list and clear tasks. Tasks are stored in the browser using **LocalStorage**, so they remain after refreshing or reopening the page in the same browser.

## 1. Features

- Add a task using the **Add task** button or by pressing **Enter**.
- Mark a task as completed using its checkbox. Select it again to mark it active.
- Delete an individual task.
- Filter the list by **All tasks**, **Active**, or **Completed**.
- See live counts for active, completed and total tasks.
- Clear all completed tasks.
- Clear all tasks (asks for confirmation first).
- Automatically save changes to LocalStorage.
- Responsive layout for desktop, tablet and mobile.
- User-entered task text is displayed safely with `textContent`, not `innerHTML`.

## 2. Project files

```text
todo-list-project/
├── index.html    # Page structure and controls
├── style.css     # Layout, colours and responsive design
├── script.js     # Task logic, DOM manipulation and LocalStorage
└── README.md     # Project documentation
```

## 3. How to run the project

This is a front-end project. It does not need PHP, Node.js, a database, or any installation.

1. Download and extract the ZIP file.
2. Open the `todo-list-project` folder.
3. Double-click `index.html` to open it in Chrome, Edge, Firefox or another modern browser.
4. Type a task and click **Add task**, or press **Enter**.
5. Refresh the page. Your tasks should still be there.

You can also open the folder in Visual Studio Code and use the **Live Server** extension to preview it.

## 4. How LocalStorage works

LocalStorage stores data as strings. This project uses one key:

```js
const STORAGE_KEY = "taskly-todo-tasks";
```

Each task is stored as an object in the `tasks` array. A task has an ID, text, completion status and creation date.

### Saving data

Whenever a task is added, completed, deleted or cleared, `saveTasks()` runs:

```js
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
```

`JSON.stringify()` converts the JavaScript array into a string because LocalStorage stores text values.

### Loading data

When the page starts, `loadTasks()` reads the stored value:

```js
const savedTasks = localStorage.getItem(STORAGE_KEY);
const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];
```

`JSON.parse()` converts the saved JSON string back into a JavaScript array. If no data exists, the app starts with an empty array. The `try...catch` also prevents invalid stored data from breaking the page.

### When is the data saved?

| User action | What happens |
|---|---|
| Add a task | Task is added to the array and saved |
| Check/uncheck a task | Its `completed` value is changed and saved |
| Delete a task | The task is removed and the updated array is saved |
| Clear completed | Completed tasks are removed and saved |
| Clear all | The array is emptied and saved |

**Important:** LocalStorage is specific to a browser and website origin. Tasks do not automatically sync to another device or another browser. Clearing browser site data may remove saved tasks.

## 5. JavaScript concepts used

### DOM manipulation
The app selects page elements with `document.getElementById()`, creates task elements with `document.createElement()`, updates text with `textContent()` / `textContent`, and inserts elements using `append()`.

### Event listeners
- `submit` handles the form. Pressing Enter inside the input also submits the form.
- `change` handles checkboxes and the filter dropdown.
- `click` handles delete and clear buttons.

### Array methods
- `filter()` selects tasks to display or remove.
- `map()` updates a task's completion status.
- `forEach()` creates each visible task row.

### Safe user input
The app uses `textContent` to show the task text. It does not place user-entered content into `innerHTML`, which helps prevent injected HTML or scripts from being interpreted by the browser.

## 6. Testing checklist

Test the following before submitting:

- [ ] Add a task by clicking **Add task**.
- [ ] Add another task by pressing **Enter**.
- [ ] Try submitting an empty or whitespace-only task.
- [ ] Mark a task complete and mark it active again.
- [ ] Delete one task.
- [ ] Check the Active and Completed filters.
- [ ] Clear completed tasks.
- [ ] Clear all tasks and test the confirmation dialog.
- [ ] Refresh the page and confirm that remaining tasks are still present.
- [ ] Open the app in a private/incognito window. It should start with an empty list because that window has separate browser storage.

## 7. How to publish the live app

### Option A — GitHub Pages (free)

1. Sign in to [GitHub](https://github.com/).
2. Create a new public repository, for example `todo-list-project`.
3. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the `main` branch and `/ (root)` folder, then save.
7. Wait for GitHub Pages to publish the website. Copy the live URL shown in the Pages section. It will look similar to `https://YOUR-USERNAME.github.io/todo-list-project/`.

Your code link is the repository URL, for example `https://github.com/YOUR-USERNAME/todo-list-project`.

### Option B — Netlify

1. Sign in to [Netlify](https://www.netlify.com/).
2. Choose **Add new site → Deploy manually**.
3. Drag the extracted project folder into the deploy area.
4. After deployment, copy the generated website URL.

## 8. What to submit

Your assignment asks for a live app link, a code link and a short explanation. After publishing, replace the placeholders below with your actual links.

**Live app:** `PASTE_YOUR_LIVE_APP_URL_HERE`

**Source code:** `PASTE_YOUR_GITHUB_REPOSITORY_URL_HERE`

**Short description:**

> I built a responsive To-Do List app using HTML, CSS and JavaScript. Users can add tasks by clicking the Add button or pressing Enter, mark tasks as completed, delete tasks, filter tasks and clear completed or all tasks. I store the task array in browser LocalStorage using `JSON.stringify()` and load it when the page opens using `JSON.parse()`. The task list is rebuilt from the JavaScript array, and user-entered text is displayed with `textContent` for safer DOM manipulation.

## 9. Troubleshooting

- **Tasks disappeared:** Make sure you are opening the same website origin and browser profile. LocalStorage is not shared between browsers, devices, or normal and private windows.
- **Page looks unstyled:** Check that `style.css` is in the same folder as `index.html` and that the file name matches exactly.
- **Buttons do not work:** Check that `script.js` is in the same folder and that the script tag in `index.html` points to `script.js`.
- **Google Font does not load:** The app will use a system font fallback. An internet connection is only needed for the optional Google Font.

## 10. Technologies

- HTML5
- CSS3 (Flexbox, responsive media query, gradients)
- JavaScript (DOM, events, arrays, JSON)
- Browser LocalStorage

---

**Project:** Interactive To-Do List with LocalStorage  
**Purpose:** Practice DOM manipulation, event listeners and browser storage.
