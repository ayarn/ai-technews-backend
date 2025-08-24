const Parser = require("rss-parser");
const cheerio = require("cheerio");
const axios = require("axios");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const Engadget = async () => {
  try {
    const feed = await parser.parseURL("https://www.engadget.com/rss.xml");
    const items = feed.items.slice(0, 20);

    for (const item of items) {
      let fullText = "";
      let mainImage = "";

      try {
        // Fetch article page
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        const $ = cheerio.load(data);

        // Extract article body text
        fullText = item.contentSnippet;

        // Featured image
        mainImage =
          $("figure img").first().attr("src") ||
          $("meta[property='og:image']").attr("content") ||
          "";
      } catch (err) {
        console.error(
          "Error fetching Engadget article:",
          item.link,
          err.message
        );
      }

      // Save into DB
      try {
        await saveIfNew(
          {
            title: item.title,
            url: item.link,
            date: item.pubDate || item.isoDate,
            fullText,
            mainImage,
          },
          "engadget"
        );
      } catch (dbErr) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ Engadget scrape done.");
  } catch (error) {
    console.error("Error fetching Engadget RSS:", error.message);
  }
};

module.exports = { Engadget };
