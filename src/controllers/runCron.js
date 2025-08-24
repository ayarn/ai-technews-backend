const runCron = async (req, res) => {
  console.log("================== CRON EVERY HOUR ==================");

  try {
    await Promise.all([
      TechCrunch(),
      Wired(),
      TheVerge(),
      VentureBeat(),
      ArsTechnica(),
      Cnet(),
      Engadget(),
    ]);

    console.log("✅ All scrapers finished in parallel.");
    return res.status(200).json({ success: true });
  } catch (error) {
    console.log("Error while running Cron: ", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { runCron };
