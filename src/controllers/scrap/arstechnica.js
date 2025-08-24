const Parser = require("rss-parser");
const axios = require("axios");
const cheerio = require("cheerio");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const ArsTechnica = async () => {
  try {
    const feed = await parser.parseURL("https://arstechnica.com/feed/");

    for (const item of feed.items) {
      let fullText = "";
      let mainImage = "";

      try {
        // Fetch full article HTML
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });

        const $ = cheerio.load(data);

        // Ars Technica article body paragraphs
        fullText = item.content;
        // fullText = $("div.article-content p")
        //   .map((i, el) => $(el).text().trim())
        //   .get()
        //   .join("\n\n");

        // Featured image from og:image meta tag
        mainImage =
          $("meta[property='og:image']").attr("content") ||
          item["media:thumbnail"]?.url ||
          "";
      } catch (err) {
        console.error(
          "Error fetching ArsTechnica article:",
          item.link,
          err.message
        );

        // fallback to RSS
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
          "arstechnica"
        );
      } catch (dbErr) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ Ars Technica scrape done.");
  } catch (error) {
    console.error("Error fetching Ars Technica RSS:", error.message);
  }
};

module.exports = { ArsTechnica };
