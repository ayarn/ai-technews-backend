const Article = require("../models/article");

async function getArticles(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const articles = await Article.find({})
      .select("_id source url title summary image")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    const totalArticles = await Article.countDocuments();
    const totalPages = Math.ceil(totalArticles / limit);

    return res.json({
      success: true,
      message: "",
      data: {
        page,
        totalPages,
        totalArticles,
        articles,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching article:", error.message);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}

module.exports = { getArticles };
