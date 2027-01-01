// Clearlist — Interactive To-Do List with LocalStorage (Vanilla JavaScript)
// Strictly uses DOM APIs and textContent — never assigns user text to innerHTML.

(function () {
  "use strict";

  const STORAGE_KEY = "clearlist_tasks_v1";
  const MAX_LENGTH = 240;
  const VALID_PRIORITIES = new Set(["low", "normal", "high"]);
  const VALID_CATEGORIES = new Set(["General", "Work", "Personal", "Errands"]);
  const PRIORITY_RANK = { high: 3, normal: 2, low: 1 };
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Application state (single source of truth)
  let tasks = loadTasks();
  let statusFilter = "all";
  let categoryFilter = "all";
  let sortOrder = "newest";
  let searchQuery = "";
  let editingTaskId = null;
  let undoEntry = null;
  let feedbackTimerId = null;

  // DOM element references
  const taskForm = document.getElementById("task-form");
  const newTaskInput = document.getElementById("new-task-input");
  const categorySelect = document.getElementById("category-select");
  const prioritySelect = document.getElementById("priority-select");
  const composerHint = document.getElementById("composer-hint");
  const headerNewTaskBtn = document.getElementById("header-new-task-btn");
  const headerSummary = document.getElementById("header-summary");
  const viewTitle = document.getElementById("view-title");
  const showingCount = document.getElementById("showing-count");
  const storageWarning = document.getElementById("storage-warning");

  const statusFilterButtons = document.querySelectorAll("[data-status-filter]");
  const categoryFilterButtons = document.querySelectorAll("[data-category-filter]");
  const statusTabButtons = document.querySelectorAll("[data-tab-status]");

  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");
  const sortSelect = document.getElementById("sort-select");

  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const emptyAddBtn = document.getElementById("empty-add-btn");
  const noMatchState = document.getElementById("no-match-state");
  const clearFiltersBtn = document.getElementById("clear-filters-btn");

  const listFooter = document.getElementById("list-footer");
  const remainingCount = document.getElementById("remaining-count");
  const footerClearBtn = document.getElementById("footer-clear-btn");
  const footerTip = document.getElementById("footer-tip");

  const progressText = document.getElementById("progress-text");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");

  const toggleAllBtn = document.getElementById("toggle-all-btn");
  const toggleAllLabel = document.getElementById("toggle-all-label");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  const exportJsonBtn = document.getElementById("export-json-btn");
  const importJsonBtn = document.getElementById("import-json-btn");
  const importFileInput = document.getElementById("import-file-input");

  const feedbackBanner = document.getElementById("feedback-banner");
  const feedbackMessage = document.getElementById("feedback-message");
  const undoBtn = document.getElementById("undo-btn");
  const dismissFeedbackBtn = document.getElementById("dismiss-feedback-btn");

  // --- Persistence Helpers ---

  function isValidTask(value) {
    return (
      typeof value === "object" &&
      value !== null &&
      typeof value.id === "string" &&
      value.id.length > 0 &&
      typeof value.text === "string" &&
      value.text.trim().length > 0 &&
      typeof value.completed === "boolean" &&
      typeof value.priority === "string" &&
      VALID_PRIORITIES.has(value.priority) &&
      typeof value.category === "string" &&
      VALID_CATEGORIES.has(value.category) &&
      typeof value.createdAt === "number" &&
      Number.isFinite(value.createdAt) &&
      (value.completedAt === null ||
        (typeof value.completedAt === "number" && Number.isFinite(value.completedAt)))
    );
  }

  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(isValidTask);
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      const serialized = JSON.stringify(tasks);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      storageWarning.hidden = true;
    } catch {
      storageWarning.hidden = false;
    }
  }

  function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "task-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
  }

  // --- UI Helpers ---

  function createSvgIcon(paths, sizeClass, strokeWidth) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth || 2));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add(sizeClass);

    for (const def of paths) {
      const el = document.createElementNS(SVG_NS, def.tag);
      for (const [key, val] of Object.entries(def.attrs)) {
        el.setAttribute(key, val);
      }
      svg.appendChild(el);
    }
    return svg;
  }

  function formatTimestamp(timestamp) {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const isSameDay =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();

      if (isSameDay) {
        return (
          "Added " +
          date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
        );
      }
      return (
        "Added " +
        date.toLocaleDateString([], { month: "short", day: "numeric" })
      );
    } catch {
      return "Added recently";
    }
  }

  function focusComposer() {
    newTaskInput.focus();
    newTaskInput.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function updateComposerHint(errorText) {
    if (errorText) {
      composerHint.textContent = errorText;
      composerHint.className = "composer-hint is-error";
      composerHint.setAttribute("role", "alert");
      newTaskInput.setAttribute("aria-invalid", "true");
      return;
    }

    composerHint.removeAttribute("role");
    newTaskInput.setAttribute("aria-invalid", "false");
    if (newTaskInput.value.length > 180) {
      composerHint.textContent = newTaskInput.value.length + " / " + MAX_LENGTH;
      composerHint.className = "composer-hint is-mono";
    } else {
      composerHint.textContent = "Press Enter to add";
      composerHint.className = "composer-hint";
    }
  }

  function showFeedback(message, options) {
    const opts = options || {};
    if (feedbackTimerId !== null) {
      window.clearTimeout(feedbackTimerId);
      feedbackTimerId = null;
    }

    feedbackMessage.textContent = message;
    feedbackBanner.classList.toggle("is-error", Boolean(opts.isError));
    undoEntry = opts.undoEntry || null;
    undoBtn.hidden = !undoEntry;
    feedbackBanner.hidden = false;

    const duration = opts.duration || 4500;
    feedbackTimerId = window.setTimeout(function () {
      hideFeedback();
    }, duration);
  }

  function hideFeedback() {
    if (feedbackTimerId !== null) {
      window.clearTimeout(feedbackTimerId);
      feedbackTimerId = null;
    }
    undoEntry = null;
    feedbackBanner.hidden = true;
  }

  // --- Filtering & Sorting ---

  function getFilteredTasks() {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter(function (task) {
      if (statusFilter === "active" && task.completed) {
        return false;
      }
      if (statusFilter === "completed" && !task.completed) {
        return false;
      }
      if (categoryFilter !== "all" && task.category !== categoryFilter) {
        return false;
      }
      if (
        query &&
        !task.text.toLowerCase().includes(query) &&
        !task.category.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      if (sortOrder === "oldest") {
        return a.createdAt - b.createdAt;
      }
      if (sortOrder === "priority") {
        const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (diff !== 0) {
          return diff;
        }
        return b.createdAt - a.createdAt;
      }
      return b.createdAt - a.createdAt;
    });

    return filtered;
  }

  // --- Safe DOM Builder (Rebuilds list from tasks array) ---

  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = "task-row" + (task.completed ? " is-completed" : "");
    li.dataset.id = task.id;

    // Checkbox toggle button
    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "check-btn";
    checkBtn.setAttribute("aria-pressed", String(task.completed));
    checkBtn.setAttribute(
      "aria-label",
      task.completed
        ? 'Mark "' + task.text + '" as active'
        : 'Mark "' + task.text + '" as complete'
    );
    checkBtn.addEventListener("click", function () {
      toggleTask(task.id);
    });

    const checkBox = document.createElement("span");
    checkBox.className = "check-box";
    if (task.completed) {
      checkBox.appendChild(
        createSvgIcon([{ tag: "path", attrs: { d: "M20 6 9 17l-5-5" } }], "icon-sm", 2.75)
      );
    }
    checkBtn.appendChild(checkBox);
    li.appendChild(checkBtn);

    // Body (either inline editor or display text + metadata)
    const body = document.createElement("div");
    body.className = "task-body";

    if (editingTaskId === task.id) {
      const editRow = document.createElement("div");
      editRow.className = "edit-row";

      const editLabel = document.createElement("label");
      editLabel.className = "sr-only";
      editLabel.setAttribute("for", "edit-" + task.id);
      editLabel.textContent = "Edit task text";

      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.id = "edit-" + task.id;
      editInput.className = "edit-input";
      editInput.maxLength = MAX_LENGTH;
      editInput.value = task.text;

      let editFinished = false;
      function finishEdit(saveChanges) {
        if (editFinished) {
          return;
        }
        editFinished = true;
        if (saveChanges) {
          const trimmed = editInput.value.trim();
          if (trimmed && trimmed !== task.text) {
            updateTaskText(task.id, trimmed);
            return;
          }
        }
        editingTaskId = null;
        render();
      }

      editInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          finishEdit(true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          finishEdit(false);
        }
      });

      editInput.addEventListener("blur", function () {
        finishEdit(true);
      });

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "edit-cancel";
      cancelBtn.setAttribute("aria-label", "Cancel editing");
      cancelBtn.addEventListener("mousedown", function (event) {
        event.preventDefault();
      });
      cancelBtn.addEventListener("click", function () {
        finishEdit(false);
      });
      cancelBtn.appendChild(
        createSvgIcon(
          [
            { tag: "path", attrs: { d: "M18 6 6 18" } },
            { tag: "path", attrs: { d: "m6 6 12 12" } },
          ],
          "icon-md",
          2
        )
      );

      editRow.appendChild(editLabel);
      editRow.appendChild(editInput);
      editRow.appendChild(cancelBtn);
      body.appendChild(editRow);
      li.appendChild(body);

      // Focus input after element is attached to DOM
      window.requestAnimationFrame(function () {
        editInput.focus();
        editInput.select();
      });

      return li;
    }

    const textEl = document.createElement("p");
    textEl.className = "task-text";
    textEl.title = "Double-click to edit";
    textEl.textContent = task.text; // Safe plain-text binding
    textEl.addEventListener("dblclick", function () {
      editingTaskId = task.id;
      render();
    });
    body.appendChild(textEl);

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const categorySpan = document.createElement("span");
    categorySpan.textContent = task.category;
    meta.appendChild(categorySpan);

    if (task.priority === "high" || task.priority === "low") {
      meta.appendChild(createSeparator());
      const prioritySpan = document.createElement("span");
      if (task.priority === "high") {
        prioritySpan.className = "meta-high";
        prioritySpan.textContent = "High priority";
      } else {
        prioritySpan.textContent = "Low priority";
      }
      meta.appendChild(prioritySpan);
    }

    meta.appendChild(createSeparator());
    const timeSpan = document.createElement("span");
    timeSpan.className = "meta-time";
    timeSpan.textContent = formatTimestamp(task.createdAt);
    meta.appendChild(timeSpan);

    if (task.completed) {
      meta.appendChild(createSeparator());
      const doneSpan = document.createElement("span");
      doneSpan.className = "meta-completed";
      doneSpan.textContent = "Completed";
      meta.appendChild(doneSpan);
    }

    body.appendChild(meta);
    li.appendChild(body);

    // Action buttons (edit & delete)
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn";
    editBtn.setAttribute("aria-label", 'Edit "' + task.text + '"');
    editBtn.addEventListener("click", function () {
      editingTaskId = task.id;
      render();
    });
    editBtn.appendChild(
      createSvgIcon(
        [
          { tag: "path", attrs: { d: "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" } },
          { tag: "path", attrs: { d: "m15 5 4 4" } },
        ],
        "icon-md",
        2
      )
    );

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn is-delete";
    deleteBtn.setAttribute("aria-label", 'Delete "' + task.text + '"');
    deleteBtn.addEventListener("click", function () {
      deleteTask(task.id);
    });
    deleteBtn.appendChild(
      createSvgIcon(
        [
          { tag: "path", attrs: { d: "M3 6h18" } },
          { tag: "path", attrs: { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" } },
          { tag: "path", attrs: { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" } },
        ],
        "icon-md",
        2
      )
    );

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    li.appendChild(actions);

    return li;
  }

  function createSeparator() {
    const sep = document.createElement("span");
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "·";
    return sep;
  }

  function render() {
    const totalCount = tasks.length;
    let completedCount = 0;
    const categoryCounts = { General: 0, Work: 0, Personal: 0, Errands: 0 };

    for (const task of tasks) {
      if (task.completed) {
        completedCount += 1;
      }
      categoryCounts[task.category] += 1;
    }

    const activeCount = totalCount - completedCount;
    const visibleTasks = getFilteredTasks();
    const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    const allCompleted = totalCount > 0 && activeCount === 0;

    // Header & title
    headerSummary.textContent = activeCount + " active · " + completedCount + " completed";
    viewTitle.textContent =
      categoryFilter !== "all"
        ? categoryFilter
        : statusFilter === "active"
        ? "Active tasks"
        : statusFilter === "completed"
        ? "Completed tasks"
        : "All tasks";
    showingCount.textContent = "Showing " + visibleTasks.length + " of " + totalCount;

    // Sidebar status counts & active states
    document.querySelector('[data-count-status="all"]').textContent = String(totalCount);
    document.querySelector('[data-count-status="active"]').textContent = String(activeCount);
    document.querySelector('[data-count-status="completed"]').textContent = String(completedCount);

    statusFilterButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.statusFilter === statusFilter);
    });

    // Toolbar tab states
    statusTabButtons.forEach(function (btn) {
      const isSelected = btn.dataset.tabStatus === statusFilter;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });

    // Category counts & active states
    document.querySelector('[data-count-category="all"]').textContent = String(totalCount);
    for (const cat of VALID_CATEGORIES) {
      const countEl = document.querySelector('[data-count-category="' + cat + '"]');
      if (countEl) {
        countEl.textContent = String(categoryCounts[cat]);
      }
    }

    categoryFilterButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.categoryFilter === categoryFilter);
    });

    // Progress bar
    progressText.textContent = completedCount + " of " + totalCount + " done";
    progressBar.setAttribute("aria-valuenow", String(progressPercent));
    progressFill.style.transform = "scaleX(" + progressPercent / 100 + ")";

    // Action button states
    toggleAllBtn.disabled = totalCount === 0;
    toggleAllLabel.textContent = allCompleted ? "Mark all active" : "Mark all complete";
    clearCompletedBtn.disabled = completedCount === 0;
    exportJsonBtn.disabled = totalCount === 0;

    // Search clear button
    clearSearchBtn.hidden = searchQuery.length === 0;

    // Rebuild task list DOM from array
    taskList.replaceChildren();
    if (visibleTasks.length > 0) {
      const fragment = document.createDocumentFragment();
      for (const task of visibleTasks) {
        fragment.appendChild(createTaskElement(task));
      }
      taskList.appendChild(fragment);
      taskList.hidden = false;
      emptyState.hidden = true;
      noMatchState.hidden = true;
    } else if (totalCount === 0) {
      taskList.hidden = true;
      emptyState.hidden = false;
      noMatchState.hidden = true;
    } else {
      taskList.hidden = true;
      emptyState.hidden = true;
      noMatchState.hidden = false;
    }

    // List footer
    if (totalCount > 0) {
      listFooter.hidden = false;
      remainingCount.textContent = activeCount + (activeCount === 1 ? " task" : " tasks") + " left";
      if (completedCount > 0) {
        footerClearBtn.hidden = false;
        footerClearBtn.textContent = "Clear completed (" + completedCount + ")";
        footerTip.hidden = true;
      } else {
        footerClearBtn.hidden = true;
        footerTip.hidden = false;
      }
    } else {
      listFooter.hidden = true;
    }
  }

  // --- Task Mutations ---

  function addTask(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed) {
      updateComposerHint("Enter a task description before adding.");
      newTaskInput.focus();
      return;
    }

    const category = categorySelect.value;
    const priority = prioritySelect.value;

    const newTask = {
      id: createTaskId(),
      text: trimmed,
      completed: false,
      priority: VALID_PRIORITIES.has(priority) ? priority : "normal",
      category: VALID_CATEGORIES.has(category) ? category : "General",
      createdAt: Date.now(),
      completedAt: null,
    };

    tasks.unshift(newTask);
    if (statusFilter === "completed") {
      statusFilter = "all";
    }
    if (categoryFilter !== "all" && categoryFilter !== newTask.category) {
      categoryFilter = "all";
    }

    newTaskInput.value = "";
    updateComposerHint(null);
    saveTasks();
    render();
  }

  function toggleTask(id) {
    tasks = tasks.map(function (task) {
      if (task.id !== id) {
        return task;
      }
      return {
        id: task.id,
        text: task.text,
        completed: !task.completed,
        priority: task.priority,
        category: task.category,
        createdAt: task.createdAt,
        completedAt: task.completed ? null : Date.now(),
      };
    });
    saveTasks();
    render();
  }

  function updateTaskText(id, nextText) {
    tasks = tasks.map(function (task) {
      if (task.id !== id) {
        return task;
      }
      return {
        id: task.id,
        text: nextText,
        completed: task.completed,
        priority: task.priority,
        category: task.category,
        createdAt: task.createdAt,
        completedAt: task.completedAt,
      };
    });
    editingTaskId = null;
    saveTasks();
    render();
  }

  function deleteTask(id) {
    const index = tasks.findIndex(function (task) {
      return task.id === id;
    });
    if (index === -1) {
      return;
    }
    const removed = tasks[index];
    tasks.splice(index, 1);
    if (editingTaskId === id) {
      editingTaskId = null;
    }
    saveTasks();
    render();
    showFeedback("Task deleted.", {
      undoEntry: { task: removed, index: index },
      duration: 5500,
    });
  }

  function undoDelete() {
    if (!undoEntry) {
      return;
    }
    const entry = undoEntry;
    if (!tasks.some(function (t) { return t.id === entry.task.id; })) {
      const insertAt = Math.min(Math.max(entry.index, 0), tasks.length);
      tasks.splice(insertAt, 0, entry.task);
    }
    hideFeedback();
    saveTasks();
    render();
  }

  function toggleAllTasks() {
    if (tasks.length === 0) {
      return;
    }
    const allDone = tasks.every(function (task) { return task.completed; });
    const now = Date.now();
    tasks = tasks.map(function (task) {
      return {
        id: task.id,
        text: task.text,
        completed: !allDone,
        priority: task.priority,
        category: task.category,
        createdAt: task.createdAt,
        completedAt: allDone ? null : task.completedAt || now,
      };
    });
    saveTasks();
    render();
  }

  function clearCompletedTasks() {
    const before = tasks.length;
    tasks = tasks.filter(function (task) { return !task.completed; });
    const removedCount = before - tasks.length;
    if (removedCount > 0) {
      saveTasks();
      render();
      showFeedback(
        "Cleared " + removedCount + " completed " + (removedCount === 1 ? "task." : "tasks.")
      );
    }
  }

  function exportTasksAsJson() {
    try {
      const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "clearlist-tasks-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      showFeedback("Exported tasks as JSON.");
    } catch {
      showFeedback("Could not export tasks.", { isError: true });
    }
  }

  function importTasksFromFile(file) {
    file
      .text()
      .then(function (rawText) {
        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          showFeedback("That file does not contain valid JSON.", { isError: true });
          return;
        }
        if (!Array.isArray(parsed)) {
          showFeedback("That file does not contain a valid tasks JSON array.", { isError: true });
          return;
        }
        const valid = parsed.filter(isValidTask);
        if (parsed.length > 0 && valid.length === 0) {
          showFeedback("No valid tasks were found in that file.", { isError: true });
          return;
        }
        tasks = valid;
        editingTaskId = null;
        saveTasks();
        render();
        showFeedback(
          "Loaded " + valid.length + " " + (valid.length === 1 ? "task" : "tasks") + " from JSON."
        );
      })
      .catch(function () {
        showFeedback("Could not read that JSON file.", { isError: true });
      });
  }

  // --- Event Listeners ---

  taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    addTask(newTaskInput.value);
  });

  newTaskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTask(newTaskInput.value);
    }
  });

  newTaskInput.addEventListener("input", function () {
    updateComposerHint(null);
  });

  headerNewTaskBtn.addEventListener("click", focusComposer);
  emptyAddBtn.addEventListener("click", focusComposer);

  statusFilterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      statusFilter = btn.dataset.statusFilter;
      render();
    });
  });

  statusTabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      statusFilter = btn.dataset.tabStatus;
      render();
    });
  });

  categoryFilterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      categoryFilter = btn.dataset.categoryFilter;
      if (categoryFilter !== "all") {
        categorySelect.value = categoryFilter;
      }
      render();
    });
  });

  searchInput.addEventListener("input", function () {
    searchQuery = searchInput.value;
    render();
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && searchQuery) {
      searchQuery = "";
      searchInput.value = "";
      render();
    }
  });

  clearSearchBtn.addEventListener("click", function () {
    searchQuery = "";
    searchInput.value = "";
    searchInput.focus();
    render();
  });

  sortSelect.addEventListener("change", function () {
    sortOrder = sortSelect.value;
    render();
  });

  clearFiltersBtn.addEventListener("click", function () {
    statusFilter = "all";
    categoryFilter = "all";
    searchQuery = "";
    searchInput.value = "";
    render();
  });

  toggleAllBtn.addEventListener("click", toggleAllTasks);
  clearCompletedBtn.addEventListener("click", clearCompletedTasks);
  footerClearBtn.addEventListener("click", clearCompletedTasks);
  exportJsonBtn.addEventListener("click", exportTasksAsJson);

  importJsonBtn.addEventListener("click", function () {
    importFileInput.click();
  });

  importFileInput.addEventListener("change", function () {
    const file = importFileInput.files && importFileInput.files[0];
    if (file) {
      importTasksFromFile(file);
    }
    importFileInput.value = "";
  });

  undoBtn.addEventListener("click", undoDelete);
  dismissFeedbackBtn.addEventListener("click", hideFeedback);

  // Sync changes across open tabs
  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY || event.key === null) {
      tasks = loadTasks();
      render();
    }
  });

  // Initial render
  render();
})();
