require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDb } = require("./src/config/db");
const { router } = require("./src/routes/index");
require("./src/jobs/cron");

const PORT = process.env.PORT || 8000;

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server Up to Date");
});
app.use("/api/v1", router);

const startServer = async () => {
  try {
    await connectDb();

    app.listen(PORT, () => {
      console.log(`Server running on PORT: ${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
