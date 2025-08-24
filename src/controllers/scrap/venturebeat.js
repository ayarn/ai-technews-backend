const Parser = require("rss-parser");
const axios = require("axios");
const cheerio = require("cheerio");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const VentureBeat = async () => {
  try {
    const feed = await parser.parseURL("https://venturebeat.com/feed/");

    for (const item of feed.items) {
      let fullText = "";
      let mainImage = "";

      try {
        // Fetch full article HTML
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });

        const $ = cheerio.load(data);

        // VentureBeat article body lives inside .article-content > p
        fullText = $(".article-content p")
          .map((i, el) => $(el).text().trim())
          .get()
          .join("\n\n");

        // Get featured image
        mainImage =
          $("meta[property='og:image']").attr("content") ||
          item["media:content"]?.url ||
          "";
      } catch (err) {
        console.error(
          "Error fetching VentureBeat article:",
          item.link,
          err.message
        );

        // fallback: use RSS data
        fullText = item.contentSnippet || item.description || "";
        mainImage = item["media:content"]?.url || "";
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
          "venturebeat"
        );
      } catch (dbErr) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ VentureBeat scrape done.");
  } catch (error) {
    console.error("Error fetching VentureBeat RSS:", error.message);
  }
};

module.exports = { VentureBeat };
