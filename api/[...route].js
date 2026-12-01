const app = require("../backend/server");
const connectDB = require("../backend/config/db");

module.exports = async function handler(req, res) {
  if (!process.env.MONGODB_URI) {
    return res.status(503).json({ message: "MONGODB_URI is not configured." });
  }

  try {
    await connectDB();
    req.url = req.url.replace(/^\/api(?=\/|$)/, "") || "/";
    return app(req, res);
  } catch (error) {
    console.error("API request failed:", error);
    return res.status(503).json({ message: "Database unavailable." });
  }
};
