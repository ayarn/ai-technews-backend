const Parser = require("rss-parser");
const cheerio = require("cheerio");
const axios = require("axios");
const { saveIfNew } = require("../saveArticle");

const parser = new Parser();

const TechCrunch = async () => {
  try {
    const feed = await parser.parseURL("https://techcrunch.com/feed/");

    for (const item of feed.items) {
      let fullText = "";
      let mainImage = "";

      try {
        const { data } = await axios.get(item.link, {
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        const $ = cheerio.load(data);

        fullText = $(".wp-block-paragraph")
          .map((i, el) => $(el).text().trim())
          .get()
          .join("\n\n");

        mainImage = $(".wp-block-post-featured-image img").attr("src") || "";
      } catch (err) {
        console.error("Error fetching article HTML:", item.link, err.message);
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
          "techcrunch"
        );
      } catch (error) {
        console.error("DB save error:", item.link, dbErr.message);
      }
    }

    console.log("✅ TechCrunch scrape done.");
  } catch (error) {
    console.error("Error fetching TechCrunch RSS:", error.message);
  }
};

module.exports = { TechCrunch };
