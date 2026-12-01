import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const API = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "" : "http://localhost:5000")).replace(/\/$/, "");
const api = axios.create({ baseURL: `${API}/tasks` });
const statuses = ["todo", "in-progress", "done"];

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = filter === "all" ? {} : { status: filter };
      const { data } = await api.get("/", { params });
      setTasks(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks. Check that the backend is running.");
    } finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const counts = useMemo(() => ({
    all: tasks.length,
    todo: tasks.filter(t => t.status === "todo").length,
    progress: tasks.filter(t => t.status === "in-progress").length,
    done: tasks.filter(t => t.status === "done").length
  }), [tasks]);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true); setError("");
    try {
      await api.post("/", { title: title.trim(), dueDate: dueDate || null });
      setTitle(""); setDueDate("");
      await fetchTasks();
    } catch (err) { setError(err.response?.data?.message || "Unable to add task."); }
    finally { setSaving(false); }
  }

  async function changeStatus(id, status) {
    try {
      await api.patch("/", { status }, { params: { taskId: id } });
      await fetchTasks();
    } catch (err) { setError(err.response?.data?.message || "Unable to update task."); }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await api.delete("/", { params: { taskId: id } }); await fetchTasks(); }
    catch (err) { setError(err.response?.data?.message || "Unable to delete task."); }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand-mark">✓</div>
        <div><span className="eyebrow">YOUR WORKSPACE</span><h1>Mini Task Tracker</h1></div>
        <span className="live-pill"><span className="dot" /> Simple & focused</span>
      </header>

      <section className="intro">
        <div><p className="eyebrow">MAKE EVERY DAY COUNT</p><h2>Good work starts<br /><em>with a clear plan.</em></h2><p className="subtext">Capture your tasks, keep your momentum, and finish what matters.</p></div>
        <div className="intro-art" aria-hidden="true"><div className="art-card"><b>Today</b><i>✓ &nbsp;Plan your priorities</i><i>✓ &nbsp;Make progress</i><i>○ &nbsp;Celebrate wins</i></div></div>
      </section>

      <section className="stats">
        <Stat label="Total tasks" value={counts.all} icon="▤" accent="purple" />
        <Stat label="To do" value={counts.todo} icon="○" accent="blue" />
        <Stat label="In progress" value={counts.progress} icon="↗" accent="orange" />
        <Stat label="Completed" value={counts.done} icon="✓" accent="green" />
      </section>

      <section className="panel add-panel">
        <div className="section-heading"><div><h3>Add a task</h3><p>What's on your list?</p></div><span className="heading-icon">＋</span></div>
        <form onSubmit={addTask} className="task-form">
          <label className="title-input"><span className="sr-only">Task title</span><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Write a task you'd like to complete..." maxLength={200} /></label>
          <label className="date-input"><span className="sr-only">Due date</span><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></label>
          <button className="add-button" disabled={saving || !title.trim()}>{saving ? "Adding..." : "+ Add task"}</button>
        </form>
      </section>

      <section className="tasks-section">
        <div className="section-heading task-heading"><div><h3>Your tasks</h3><p>Stay on top of everything</p></div><div className="filter-tabs">
          {["all", ...statuses].map(s => <button key={s} onClick={() => setFilter(s)} className={filter === s ? "active" : ""}>{s === "all" ? "All" : s === "todo" ? "To do" : s === "in-progress" ? "In progress" : "Done"}</button>)}
        </div></div>
        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError("")}>×</button></div>}
        {loading ? <div className="empty-state"><div className="loader" /><p>Loading your tasks…</p></div> :
          tasks.length === 0 ? <div className="empty-state"><div className="empty-icon">✧</div><h4>{filter === "all" ? "Your task list is clear" : "No tasks in this category"}</h4><p>{filter === "all" ? "Add your first task above to get started." : "Try another filter or add a task."}</p></div> :
            <div className="task-list">{tasks.map(task => <TaskCard key={task._id} task={task} onStatus={changeStatus} onDelete={deleteTask} />)}
            </div>}
      </section>
      <footer>Built with React · Express · MongoDB <span>Keep moving forward ✦</span></footer>
    </main>
  );
}

function Stat({ label, value, icon, accent }) {
  return <div className={`stat-card ${accent}`}><div className="stat-icon">{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>;
}

function TaskCard({ task, onStatus, onDelete }) {
  const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "No due date";
  return <article className={`task-card ${task.status === "done" ? "completed" : ""}`}>
    <div className="task-symbol">{task.status === "done" ? "✓" : task.status === "in-progress" ? "↗" : "○"}</div>
    <div className="task-content"><h4>{task.title}</h4><p className="due">▦ &nbsp;{due}</p></div>
    <select aria-label={`Status for ${task.title}`} value={task.status} onChange={e => onStatus(task._id, e.target.value)} className={`status-select ${task.status}`}>
      {statuses.map(s => <option key={s} value={s}>{s === "todo" ? "To do" : s === "in-progress" ? "In progress" : "Done"}</option>)}
    </select>
    <button className="delete-button" onClick={() => onDelete(task._id)} aria-label={`Delete ${task.title}`} title="Delete task">⌫</button>
  </article>;
}

export default App;
