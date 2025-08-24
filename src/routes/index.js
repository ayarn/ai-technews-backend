const express = require("express");
const router = express.Router();
const { getArticles } = require("../controllers/getArticles");
const { runCron } = require("../controllers/runCron");

router.get("/feed", getArticles);
router.get("/run-cron", runCron);

module.exports = { router };
