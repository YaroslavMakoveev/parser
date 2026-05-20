import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";

async function parsePage(url) {
  try {
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    const title = $("h1").first().text().trim() || "no-title";

    const paragraphs = [];

    $("p").each((_, el) => {
      const text = $(el).text().trim();
      if (text) paragraphs.push(text);
    });

    return {
      title,
      content: paragraphs.join("\n"),
      url
    };

  } catch (err) {
    console.error("Ошибка:", err.message);
  }
}

// 🧠 чистим имя файла
function safeFileName(name) {
  return name
    .replace(/[\/\\?%*:|"<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

async function run(url) {
  const data = await parsePage(url);
  if (!data) return;

  const fileName = safeFileName(data.title) || "article";

  // 🔥 уникальное имя файла (каждый запуск новый файл)
  const uniqueFileName = `${fileName}_${Date.now()}`;

  const output = {
    ...data,
    scrapedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    `${uniqueFileName}.json`,
    JSON.stringify(output, null, 2),
    "utf-8"
  );

  console.log(`✅ Сохранено в файл: ${uniqueFileName}.json`);
}

run("https://www.kp.ru/expert/elektronika/luchshie-prilozheniya-dlya-zanyatij-sportom-doma/");