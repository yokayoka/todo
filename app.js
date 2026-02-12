(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-items";

  // State
  let todos = loadTodos();
  let currentFilter = "all";

  // DOM elements
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const footer = document.getElementById("todo-footer");
  const countEl = document.getElementById("todo-count");
  const clearBtn = document.getElementById("clear-completed");
  const filterBtns = document.querySelectorAll(".filter-btn");

  // --- Persistence ---

  function loadTodos() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  // --- Render ---

  function render() {
    const filtered = getFilteredTodos();
    list.innerHTML = "";

    if (todos.length === 0) {
      list.innerHTML = '<li class="empty-message">タスクがありません</li>';
    } else if (filtered.length === 0) {
      list.innerHTML = '<li class="empty-message">該当するタスクがありません</li>';
    } else {
      filtered.forEach(function (todo) {
        list.appendChild(createTodoElement(todo));
      });
    }

    updateFooter();
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", function () {
      toggleTodo(todo.id);
    });

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;
    span.addEventListener("dblclick", function () {
      startEditing(li, todo);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "\u00d7";
    deleteBtn.title = "削除";
    deleteBtn.addEventListener("click", function () {
      deleteTodo(todo.id);
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);

    return li;
  }

  function updateFooter() {
    const activeCount = todos.filter(function (t) {
      return !t.completed;
    }).length;
    const completedCount = todos.length - activeCount;

    if (todos.length === 0) {
      footer.classList.add("hidden");
    } else {
      footer.classList.remove("hidden");
      countEl.textContent = "残り " + activeCount + " 件";
      clearBtn.style.display = completedCount > 0 ? "" : "none";
    }
  }

  // --- Filtering ---

  function getFilteredTodos() {
    if (currentFilter === "active") {
      return todos.filter(function (t) {
        return !t.completed;
      });
    }
    if (currentFilter === "completed") {
      return todos.filter(function (t) {
        return t.completed;
      });
    }
    return todos;
  }

  // --- CRUD ---

  function addTodo(text) {
    todos.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: text,
      completed: false,
    });
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find(function (t) {
      return t.id === id;
    });
    if (todo) {
      todo.completed = !todo.completed;
      saveTodos();
      render();
    }
  }

  function deleteTodo(id) {
    todos = todos.filter(function (t) {
      return t.id !== id;
    });
    saveTodos();
    render();
  }

  function editTodo(id, newText) {
    const todo = todos.find(function (t) {
      return t.id === id;
    });
    if (todo) {
      todo.text = newText;
      saveTodos();
      render();
    }
  }

  function clearCompleted() {
    todos = todos.filter(function (t) {
      return !t.completed;
    });
    saveTodos();
    render();
  }

  // --- Inline Editing ---

  function startEditing(li, todo) {
    if (li.querySelector(".todo-edit-input")) return;

    const span = li.querySelector(".todo-text");
    span.style.display = "none";

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "todo-edit-input";
    editInput.value = todo.text;

    function finishEdit() {
      const trimmed = editInput.value.trim();
      if (trimmed && trimmed !== todo.text) {
        editTodo(todo.id, trimmed);
      } else if (!trimmed) {
        deleteTodo(todo.id);
      } else {
        render();
      }
    }

    editInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        finishEdit();
      } else if (e.key === "Escape") {
        render();
      }
    });

    editInput.addEventListener("blur", finishEdit);

    li.insertBefore(editInput, li.querySelector(".btn-delete"));
    editInput.focus();
    editInput.select();
  }

  // --- Event Listeners ---

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (text) {
      addTodo(text);
      input.value = "";
      input.focus();
    }
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearBtn.addEventListener("click", clearCompleted);

  // --- Init ---
  render();
})();
