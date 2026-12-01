const crypto = require("crypto");

let tasks = [];

function toTask(title, status, dueDate) {
  return {
    _id: crypto.randomUUID(),
    title,
    status,
    dueDate: dueDate || null,
    createdAt: new Date(),
  };
}

module.exports = {
  find(status) {
    return tasks
      .filter((task) => !status || task.status === status)
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  create(data) {
    const task = toTask(data.title, data.status || "todo", data.dueDate);
    tasks.push(task);
    return task;
  },

  update(id, updates) {
    const task = tasks.find((item) => item._id === id);
    if (!task) return null;
    Object.assign(task, updates);
    return task;
  },

  delete(id) {
    const index = tasks.findIndex((item) => item._id === id);
    if (index === -1) return null;
    return tasks.splice(index, 1)[0];
  },
};
