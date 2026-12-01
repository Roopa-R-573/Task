require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/tasks", require("./routes/taskRoutes"));

const frontendDist = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(frontendDist));
app.get("*", (req, res, next) => {
  if (req.accepts("html")) {
    return res.sendFile(path.join(frontendDist, "index.html"));
  }
  next();
});

app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
  res.status(500).json({ message: "Internal server error." });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`API listening on port ${PORT}`)))
    .catch(() => process.exit(1));
}

module.exports = app;
