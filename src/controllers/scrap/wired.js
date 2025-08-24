const Parser = require("rss-parser");
const axios = require("axios");
const cheerio = require("cheerio");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const Wired = async () => {
  try {
    const feed = await parser.parseURL("https://www.wired.com/feed");

    for (const item of feed.items) {
      let fullText = "";
      let mainImage = "";

      try {
        // Get full article content (optional - Wired uses complex layouts)
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });

        const $ = cheerio.load(data);

        // Wired articles usually keep body in <div class="body__inner-container">
        fullText = $(".body__inner-container p")
          .map((i, el) => $(el).text().trim())
          .get()
          .join("\n\n");

        // fallback to RSS thumbnail if article scraping fails
        mainImage =
          $("meta[property='og:image']").attr("content") ||
          item["media:thumbnail"]?.url ||
          "";
      } catch (err) {
        console.error("Error fetching Wired article:", item.link, err.message);

        // fallback: use RSS data
        fullText = item.contentSnippet || item.description || "";
        mainImage = item["media:thumbnail"]?.url || "";
      }

      // Save into DB
      try {
        await saveIfNew(
          {
            title: item.title,
            url: item.link,
            date: item.pubDate,
            fullText,
            mainImage,
          },
          "wired"
        );
      } catch (dbErr) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ Wired scrape done.");
  } catch (error) {
    console.error("Error fetching Wired RSS:", error.message);
  }
};

module.exports = { Wired };
