
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // Load and upgrade previously saved tasks
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("taskflow-tasks") || "[]"
      );

      return saved.map((task) => ({
        ...task,
        priority: task.priority || "Medium",
        category: task.category || "Personal",
        dueDate: task.dueDate || "",
      }));
    } catch {
      return [];
    }
  });

  // Form states
  const [taskInput, setTaskInput] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");

  // Editing state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");
  const [editCategory, setEditCategory] = useState("Personal");
  const [editDueDate, setEditDueDate] = useState("");

  // Filter and search states
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Theme state
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("taskflow-theme") === "dark"
  );

  // Save tasks
  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Save theme
  useEffect(() => {
    localStorage.setItem(
      "taskflow-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // Add task
  const addTask = (e) => {
    e.preventDefault();

    if (!taskInput.trim()) return;

    const newTask = {
      id: crypto.randomUUID(),
      title: taskInput.trim(),
      completed: false,
      priority,
      category,
      dueDate,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [...prev, newTask]);

    setTaskInput("");
    setPriority("Medium");
    setCategory("Personal");
    setDueDate("");
  };

  // Complete / uncomplete task
  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));

    if (editingId === id) {
      cancelEdit();
    }
  };

  // Start editing
  const startEdit = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setEditCategory(task.category);
    setEditDueDate(task.dueDate);
  };

  // Save edited task
  const saveEdit = (e) => {
    e.preventDefault();

    if (!editTitle.trim()) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === editingId
          ? {
            ...task,
            title: editTitle.trim(),
            priority: editPriority,
            category: editCategory,
            dueDate: editDueDate,
          }
          : task
      )
    );

    cancelEdit();
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  // Today's date in local YYYY-MM-DD format
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Check overdue tasks
  const isOverdue = (task) =>
    !task.completed && task.dueDate && task.dueDate < todayString;

  // Search and filter
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      filter === "all" ||
      (filter === "active" && !task.completed) ||
      (filter === "completed" && task.completed);

    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" ||
      task.category === categoryFilter;

    return matchesStatus && matchesSearch && matchesCategory;
  });

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;
  const activeTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter(isOverdue).length;

  const categories = [
    "All",
    "Personal",
    "Work",
    "Learning",
    "Shopping",
    "Other",
  ];

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className={darkMode ? "app-container dark" : "app-container"}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>TaskFlow</span>
        </div>

        <div className="topbar-actions">
          <span className="topbar-label">MY WORKSPACE</span>

          <button
            className="theme-button"
            onClick={() => setDarkMode((prev) => !prev)}
            type="button"
            aria-label="Toggle dark mode"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <div>
            <p className="date-label">{formattedDate}</p>
            <h1>My Tasks</h1>
            <p className="subtitle">
              Plan your day. Prioritize your goals. Get things done.
            </p>
          </div>

          <div className="profile-circle">U</div>
        </section>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
            <span>All tasks</span>
          </div>

          <div className="stat-card">
            <p>Active Tasks</p>
            <h2>{activeTasks}</h2>
            <span>In progress</span>
          </div>

          <div className="stat-card">
            <p>Completed</p>
            <h2>{completedTasks}</h2>
            <span>Successfully finished</span>
          </div>

          <div className="stat-card">
            <p>Overdue</p>
            <h2>{overdueTasks}</h2>
            <span>Past deadline</span>
          </div>
        </section>

        <section className="task-section">
          <div className="section-heading">
            <div>
              <h2>My To-Do List</h2>
              <p>Organize your daily activities</p>
            </div>

            <span className="task-count">
              {activeTasks} remaining
            </span>
          </div>

          {/* Add task form */}
          <form className="task-form level-two-form" onSubmit={addTask}>
            <input
              type="text"
              placeholder="What do you need to do?"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
            />

            <div className="form-options">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.slice(1).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={todayString}
                aria-label="Task due date"
              />

              <button type="submit">+ Add Task</button>
            </div>
          </form>

          {/* Search */}
          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search your tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Status filters */}
          <div className="filter-tabs">
            {["all", "active", "completed"].map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? "filter active" : "filter"}
                onClick={() => setFilter(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          {/* Category filters */}
          <div className="category-filters">
            <span>Category:</span>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Task list */}
          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <h3>No matching tasks</h3>
                <p>Try adding a task or changing your filters.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div className="task-item" key={task.id}>
                  {editingId === task.id ? (
                    <form className="edit-form" onSubmit={saveEdit}>
                      <input
                        className="edit-title-input"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        required
                      />

                      <div className="edit-options">
                        <select
                          value={editPriority}
                          onChange={(e) =>
                            setEditPriority(e.target.value)
                          }
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>

                        <select
                          value={editCategory}
                          onChange={(e) =>
                            setEditCategory(e.target.value)
                          }
                        >
                          {categories.slice(1).map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>

                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) =>
                            setEditDueDate(e.target.value)
                          }
                        />

                        <button className="save-button" type="submit">
                          Save
                        </button>

                        <button
                          className="cancel-button"
                          type="button"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <label className="task-details">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTask(task.id)}
                        />

                        <div className="task-content">
                          <span
                            className={
                              task.completed
                                ? "task-title completed"
                                : "task-title"
                            }
                          >
                            {task.title}
                          </span>

                          <div className="task-meta">
                            <span className={`priority ${task.priority.toLowerCase()}`}>
                              {task.priority}
                            </span>

                            <span className="category-tag">
                              {task.category}
                            </span>

                            {task.dueDate && (
                              <span className={isOverdue(task) ? "due-date overdue" : "due-date"}>
                                {isOverdue(task) ? "Overdue: " : "Due: "}
                                {task.dueDate}
                              </span>
                            )}
                          </div>
                        </div>
                      </label>

                      <div className="task-actions">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => startEdit(task)}
                          aria-label="Edit task"
                          title="Edit task"
                        >
                          ✎
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => deleteTask(task.id)}
                          aria-label="Delete task"
                          title="Delete task"
                        >
                          ✕
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Progress */}
          {totalTasks > 0 && (
            <div className="task-footer">
              <span>
                {completedTasks} of {totalTasks} completed
              </span>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(completedTasks / totalTasks) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </section>

        <footer className="footer">
          Made with React · Stay focused, stay productive.
        </footer>
      </main>
    </div>
  );
}

export default App;
