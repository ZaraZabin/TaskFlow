
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // Get previously saved tasks from Local Storage
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("taskflow-tasks");
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  // Store the task entered by the user
  const [taskInput, setTaskInput] = useState("");

  // Store the currently selected filter
  const [filter, setFilter] = useState("all");

  // Save tasks whenever the tasks state changes
  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Add a new task
  const addTask = (e) => {
    e.preventDefault();

    if (taskInput.trim() === "") return;

    const newTask = {
      id: crypto.randomUUID(),
      title: taskInput.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);
    setTaskInput("");
  };

  // Mark a task as completed or active
  const toggleTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  // Delete a task
  const deleteTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  // Calculate task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;
  const activeTasks = totalTasks - completedTasks;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="app-container">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>TaskFlow</span>
        </div>
        <div className="topbar-label">MY WORKSPACE</div>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <div>
            <p className="date-label">{today}</p>
            <h1>My Tasks</h1>
            <p className="subtitle">
              Stay organized and get things done.
            </p>
          </div>
          <div className="profile-circle">U</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
            <span>All your tasks</span>
          </div>

          <div className="stat-card">
            <p>Active Tasks</p>
            <h2>{activeTasks}</h2>
            <span>Still in progress</span>
          </div>

          <div className="stat-card">
            <p>Completed</p>
            <h2>{completedTasks}</h2>
            <span>Tasks finished</span>
          </div>
        </section>

        <section className="task-section">
          <div className="section-heading">
            <div>
              <h2>My To-Do List</h2>
              <p>Manage your daily activities</p>
            </div>
            <span className="task-count">
              {activeTasks} remaining
            </span>
          </div>

          <form className="task-form" onSubmit={addTask}>
            <input
              type="text"
              placeholder="What do you need to do?"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
            />
            <button type="submit">+ Add Task</button>
          </form>

          <div className="filter-tabs">
            {["all", "active", "completed"].map((item) => (
              <button
                key={item}
                className={filter === item ? "filter active" : "filter"}
                onClick={() => setFilter(item)}
                type="button"
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <h3>
                  {tasks.length === 0
                    ? "No tasks yet"
                    : "No matching tasks"}
                </h3>
                <p>
                  {tasks.length === 0
                    ? "Add your first task and start being productive!"
                    : "Try selecting another filter."}
                </p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <label className="task-details">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                    />

                    <span
                      className={
                        task.completed
                          ? "task-title completed"
                          : "task-title"
                      }
                    >
                      {task.title}
                    </span>
                  </label>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                    type="button"
                    aria-label={`Delete ${task.title}`}
                    title="Delete task"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>

          {totalTasks > 0 && (
            <div className="task-footer">
              <span>{completedTasks} of {totalTasks} completed</span>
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
