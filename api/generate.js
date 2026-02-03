// api/generate.js
import OpenAI from "openai";

export default async function handler(req, res) {
  const place = req.query.name;

  // 如果请求缺少 place
  if (!place) {
    res.status(400).json({ error: "缺少地点参数" });
    return;
  }

  // 尝试先读取本地 JSON
  let data;
  try {
    data = await import(`../data/places/${place}.json`);
    res.status(200).json({ ...data });
    return;
  } catch {
    // JSON 不存在，就走 AI
  }

  // 使用 AI API 生成内容
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  try {
    const prompt = `请生成一份关于${place}的旅游攻略，风格慢节奏、人文、小众，分段描述，适合普通游客阅读。`;
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    });

    const aiContent = completion.choices[0].message.content;

    // 返回 AI 内容给前端
    res.status(200).json({
      name: place,
      intro: aiContent,
      blocks: []
    });
  } catch (err) {
    res.status(500).json({ error: "AI 生成失败", details: err.message });
  }
}
