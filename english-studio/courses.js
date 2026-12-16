const repo = "LucianLei/lucian-studio";
const path = "english-studio/lessons";
const options = {
  headers: { "User-Agent": "English-Studio" },
  cf: { cacheTtlByStatus: { "200-299": 120, "400-599": 0 } },
};
async function publicJSON(url) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(4500) });
  if (!res.ok) throw Error("Course unavailable");
  return res.json();
}
export async function course(env, origin, date) {
  const asset = await env.ASSETS.fetch(new URL("/lessons/" + date + ".json", origin));
  if (asset.ok && asset.headers.get("content-type")?.includes("application/json"))
    return asset.json();
  if (!env.PUBLIC_LESSONS) return null;
  const saved = await env.DB.prepare("SELECT content_json FROM daily_lessons WHERE lesson_date=?").bind(date).first();
  if (saved) return JSON.parse(saved.content_json);
  try {
    const l = await publicJSON("https://raw.githubusercontent.com/" + repo + "/main/" + path + "/" + date + ".json");
    if (l?.topic && l.brief && l.speaking && l.reading && l.listening &&
        [l.words,l.phrases,l.speaking.questions,l.speaking.patterns,l.listening.questions,l.reading.questions,l.quiz].every(Array.isArray)
        && l.words.every(Array.isArray) && l.quiz.every(q => Array.isArray(q.options))) {
      await env.DB.prepare("INSERT OR IGNORE INTO daily_lessons(lesson_date,topic,level,content_json) VALUES(?,?,?,?)")
        .bind(date,l.topic,l.level ?? null,JSON.stringify(l)).run().catch(() => {});
      return l;
    }
  } catch {}
  return null;
}
export async function dates(env, origin) {
  const list = await (await env.ASSETS.fetch(new URL("/dates.json", origin))).json();
  if (env.PUBLIC_LESSONS) {
    const { results } = await env.DB.prepare("SELECT lesson_date FROM daily_lessons").all();
    list.push(...results.map(row => row.lesson_date));
    try {
      const files = await publicJSON("https://api.github.com/repos/" + repo + "/contents/" + path + "?ref=main");
      for (const f of files)
        if (/^\d{4}-\d\d-\d\d\.json$/.test(f.name)) list.push(f.name.slice(0,10));
    } catch {}
  }
  return [...new Set(list)].sort();
}
