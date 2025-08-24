const Parser = require("rss-parser");
const cheerio = require("cheerio");
const axios = require("axios");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const TheVerge = async () => {
  try {
    const feed = await parser.parseURL(
      "https://www.theverge.com/rss/index.xml"
    );

    for (const item of feed.items) {
      let fullText = "";
      let mainImage = "";

      try {
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        const $ = cheerio.load(data);

        // Verge article body is inside <div class="duet--article--article-body-component">
        fullText = $("div.duet--article--article-body-component p")
          .map((i, el) => $(el).text().trim())
          .get()
          .join("\n\n");

        // Featured image → <meta property="og:image" content="...">
        mainImage = $("meta[property='og:image']").attr("content") || "";
      } catch (err) {
        console.error("Error fetching Verge article:", item.link, err.message);

        // Fallback from RSS feed
        fullText = item.contentSnippet || item.content || "";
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
          "theverge"
        );
      } catch (error) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ The Verge scrape done.");
  } catch (error) {
    console.error("Error fetching The Verge RSS:", error.message);
  }
};

module.exports = { TheVerge };
