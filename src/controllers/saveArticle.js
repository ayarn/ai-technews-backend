const Article = require("../models/article");
const { summarizeArticle } = require("../controllers/ai/summarizeArticle");

async function saveIfNew(article, source) {
  try {
    // Check if article already exists (by URL)
    const exists = await Article.findOne({ url: article.url });
    if (exists) {
      console.log("✅ Skipping existing article:", article.url);
      return null;
    }

    // Summarize before saving
    const summarized = await summarizeArticle(article);

    // Save to DB
    const saved = await Article.create({
      source,
      url: article.url,
      title: summarized.title,
      summary: summarized.summary,
      fullText: article.fullText,
      image: article.mainImage,
      publishDate: article.date,
    });

    console.log("🆕 Saved article:", saved.title);
    return saved;
  } catch (err) {
    console.error("❌ Error saving article:", article.url, err.message);
    return null;
  }
}

module.exports = { saveIfNew };
