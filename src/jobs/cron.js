const cron = require("node-cron");
const { TechCrunch } = require("../controllers/scrap/techcrunch");
const { Wired } = require("../controllers/scrap/wired");
const { TheVerge } = require("../controllers/scrap/theverge");
const { VentureBeat } = require("../controllers/scrap/venturebeat");
const { ArsTechnica } = require("../controllers/scrap/arstechnica");
const { Cnet } = require("../controllers/scrap/cnet");
const { Engadget } = require("../controllers/scrap/engadget");

cron.schedule("0 * * * *", async () => {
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
  } catch (error) {
    console.log("Error while running Cron: ", error.message);
  }
});

// cron.schedule("14 17 * * *", async () => {
//   try {
//     await Promise.all([ArsTechnica()]);

//     console.log("✅ All scrapers finished in parallel.");
//   } catch (error) {
//     console.log("Error while running Cron: ", error.message);
//   }
// });
