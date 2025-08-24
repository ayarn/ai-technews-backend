const Parser = require("rss-parser");
const cheerio = require("cheerio");
const axios = require("axios");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const Cnet = async () => {
  try {
    const feed = await parser.parseURL("https://www.cnet.com/rss/news/");

    for (const item of feed.items) {
      let fullText = "";
      let mainImage = "";

      try {
        // Fetch the article HTML
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        const $ = cheerio.load(data);

        // CNET article body usually inside .c-pageArticle_content or article p
        fullText =
          $(".c-pageArticle_content p, article p")
            .map((i, el) => $(el).text().trim())
            .get()
            .join("\n\n") ||
          item.contentSnippet ||
          item.description;

        // Primary image from og:image
        mainImage =
          $("meta[property='og:image']").attr("content") ||
          item["media:content"]?.url ||
          item["media:thumbnail"]?.url ||
          "";
      } catch (err) {
        console.error("Error fetching CNET article:", item.link, err.message);

        // fallback: use RSS feed data
        fullText = item.contentSnippet || item.description || "";
        mainImage =
          item["media:content"]?.url || item["media:thumbnail"]?.url || "";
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
          "cnet"
        );
      } catch (dbErr) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ CNET scrape done.");
  } catch (error) {
    console.error("Error fetching CNET RSS:", error.message);
  }
};

module.exports = { Cnet };
