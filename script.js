const STORAGE_KEY = "taskly-todo-tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const filterSelect = document.getElementById("filter-select");
const emptyState = document.getElementById("empty-state");
const activeCount = document.getElementById("active-count");
const completedCount = document.getElementById("completed-count");
const totalCount = document.getElementById("total-count");
const footerMessage = document.getElementById("footer-message");
const clearCompletedButton = document.getElementById("clear-completed");
const clearAllButton = document.getElementById("clear-all");

let tasks = loadTasks();

/**
 * Load saved tasks from LocalStorage.
 * JSON.parse converts the stored text back into a JavaScript array.
 */
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];
        return Array.isArray(parsedTasks) ? parsedTasks : [];
    } catch (error) {
        console.error("Could not read saved tasks:", error);
        return [];
    }
}

/**
 * Save the complete task array as JSON text in LocalStorage.
 */
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/** Create a new task from the input field. */
function addTask(taskText) {
    const cleanText = taskText.trim();
    if (!cleanText) return;

    const newTask = {
        id: (window.crypto && crypto.randomUUID)
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        text: cleanText,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = "";
    taskInput.focus();
}

/** Change a task's completed state. */
function toggleTask(taskId) {
    tasks = tasks.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

/** Delete one task by its unique ID. */
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
}

/** Draw the visible task list from the tasks array. */
function renderTasks() {
    const filter = filterSelect.value;
    const visibleTasks = tasks.filter(task => {
        if (filter === "active") return !task.completed;
        if (filter === "completed") return task.completed;
        return true;
    });

    // Remove old rows and build the list again from the data.
    taskList.replaceChildren();

    visibleTasks.forEach(task => {
        const item = document.createElement("li");
        item.className = `task-item${task.completed ? " is-completed" : ""}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Mark "${task.text}" ${task.completed ? "active" : "completed"}`);
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const text = document.createElement("span");
        text.className = "task-text";
        // textContent treats user input as plain text and prevents HTML injection.
        text.textContent = task.text;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "icon-button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", `Delete "${task.text}"`);
        deleteButton.title = "Delete task";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.append(deleteButton);
        item.append(checkbox, text, actions);
        taskList.append(item);
    });

    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;

    activeCount.textContent = active;
    completedCount.textContent = completed;
    totalCount.textContent = tasks.length;
    footerMessage.textContent = active === 1
        ? "You have 1 task left to do."
        : `You have ${active} tasks left to do.`;

    emptyState.hidden = visibleTasks.length > 0;
    taskList.hidden = visibleTasks.length === 0;
    clearCompletedButton.disabled = completed === 0;
    clearAllButton.disabled = tasks.length === 0;
    clearCompletedButton.style.opacity = completed === 0 ? "0.45" : "1";
    clearAllButton.style.opacity = tasks.length === 0 ? "0.45" : "1";
}

// Submit works with both the Add button and the Enter key.
taskForm.addEventListener("submit", event => {
    event.preventDefault();
    addTask(taskInput.value);
});

filterSelect.addEventListener("change", renderTasks);

clearCompletedButton.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

clearAllButton.addEventListener("click", () => {
    if (tasks.length === 0) return;
    const shouldClear = window.confirm("Delete all tasks? This cannot be undone.");
    if (!shouldClear) return;
    tasks = [];
    saveTasks();
    renderTasks();
});

// Initial page render loads the saved tasks (or an empty list).
renderTasks();
