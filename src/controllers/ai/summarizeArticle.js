const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { ChatPromptTemplate } = require("@langchain/core/prompts");
const { StringOutputParser } = require("@langchain/core/output_parsers");

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  temperature: 0.1,
  apiKey: process.env.GOOGLE_API_KEY,
});

const SYSTEM_PROMPT = `
You are an expert news editor.

Your tasks:
1. Read the full article text carefully.
2. Produce a concise, factual summary of the article in **under 500 characters**.  
   - Focus only on the essential news point(s).
   - Avoid filler, opinions, repetition, and promotional tone.
   - Keep the language neutral and precise.
3. Check the article title:
   - If it is **60 characters or fewer**, keep it as is.  
   - If it exceeds 60 characters, **rewrite it** so it is under 60 characters, but still accurate, clear, and professional. Avoid clickbait.  
4. Only return the final answer in **valid JSON** with the fields:

{{
    "title": "<final_title>",
    "summary": "<summary_under_500_chars>"
}}

Rules:
- Do not include explanations, comments, or extra text outside the JSON.
- Ensure the JSON is valid and machine-readable.
`;

const prompt = ChatPromptTemplate.fromMessages([
  ["system", SYSTEM_PROMPT],
  ["human", "Title: {title}\n\nArticle:\n{article}"],
]);

const chain = prompt.pipe(llm).pipe(new StringOutputParser());

async function summarizeArticle(article) {
  try {
    let result = await chain.invoke({
      title: article.title,
      article: article.fullText,
    });

    result = result
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // Parse back JSON
    const parsed = JSON.parse(result);

    return {
      url: article.url,
      title: parsed.title,
      summary: parsed.summary,
      image: article.mainImage,
      publishDate: article.date,
    };
  } catch (err) {
    console.error("Error while summarizing:", err.message);
    return article;
  }
}

module.exports = { summarizeArticle };
