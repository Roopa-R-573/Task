const app = require("./server");
const connectDB = require("./config/db");

module.exports = async function handler(req, res) {
  try {
    await connectDB();
    const url = new URL(req.url, "http://localhost");
    const taskId = url.searchParams.get("taskId");
    if (taskId) {
      url.pathname = `/tasks/${encodeURIComponent(taskId)}`;
      url.searchParams.delete("taskId");
      req.url = `${url.pathname}${url.search}`;
    } else {
      req.url = req.url.replace(/^\/api(?=\/|$)/, "") || "/";
    }
    return app(req, res);
  } catch (error) {
    console.error("API request failed:", error);
    return res.status(503).json({ message: "Database unavailable." });
  }
};
