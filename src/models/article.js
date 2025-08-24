const mongoose = require("mongoose");

const ArticleSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    title: String,
    summary: String,
    fullText: String,
    image: String,
    publishDate: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Article", ArticleSchema);
