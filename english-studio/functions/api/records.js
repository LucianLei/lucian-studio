const mapOf = (obj, check) =>
  obj &&
  typeof obj === "object" &&
  !Array.isArray(obj) &&
  Object.values(obj).every(check);
function valid(s) {
  return (
    Number.isInteger(s?.minutes) &&
    s.minutes >= 0 &&
    s.minutes <= 1440 &&
    mapOf(s.done, (v) => typeof v === "boolean") &&
    mapOf(s.words, (v) => typeof v === "boolean") &&
    mapOf(s.answers, (v) => typeof v === "string") &&
    mapOf(s.quiz, (v) => Number.isInteger(v) && v >= 0) &&
    (s.submittedAt == null ||
      (typeof s.submittedAt === "string" &&
        Number.isFinite(Date.parse(s.submittedAt))))
  );
}
export async function onRequest({ request, env }) {
  const out = (data, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (!env.DB || !env.ENGLISH_STUDIO_KEY)
    return out({ error: "Service unavailable" }, 503);
  if (
    request.headers.get("Authorization") !==
    "Bearer " + env.ENGLISH_STUDIO_KEY
  )
    return out({ error: "Unauthorized" }, 401);
  const date = new URL(request.url).searchParams.get("date");
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    !new Date(date).toISOString().startsWith(date)
  )
    return out({ error: "Invalid date" }, 400);
  const sql = (query, ...args) => env.DB.prepare(query).bind(...args);
  try {
    if (request.method === "GET") {
      const row = await sql(
        "SELECT state_json,updated_at FROM studio_snapshots WHERE lesson_date=?",
        date,
      ).first();
      return out({
        state: row ? JSON.parse(row.state_json) : null,
        updatedAt: row?.updated_at || null,
      });
    }
    if (request.method !== "PUT")
      return out({ error: "Method not allowed" }, 405);
    const raw = await request.arrayBuffer();
    if (raw.byteLength > 250000) return out({ error: "Record too large" }, 413);
    let s;
    try {
      s = JSON.parse(new TextDecoder().decode(raw));
    } catch {
      return out({ error: "Invalid JSON" }, 400);
    }
    if (!valid(s)) return out({ error: "Invalid record" }, 400);
    const response = await env.ASSETS.fetch(
      new URL("/lessons/" + date + ".json", request.url),
    );
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("application/json")
    )
      return out({ error: "Lesson unavailable" }, 404);
    const lesson = await response.json();
    const answers = { ...s.answers };
    for (const [id, index] of Object.entries(s.quiz)) {
      if (typeof lesson.quiz[id]?.options?.[index] !== "string")
        return out({ error: "Invalid choice" }, 400);
      answers["quiz" + id] = String(index);
    }
    // Commit the summary, individual answers and exact restore point together.
    await env.DB.batch([
      sql(
        "INSERT INTO daily_lessons(lesson_date,topic,level,content_json) VALUES(?,?,?,?) ON CONFLICT(lesson_date) DO UPDATE SET topic=excluded.topic, level=excluded.level, content_json=excluded.content_json",
        date,
        lesson.topic,
        lesson.level,
        JSON.stringify(lesson),
      ),
      sql(
        "INSERT INTO learning_records(lesson_date,minutes,completed_json,submitted_at) VALUES(?,?,?,?) ON CONFLICT(lesson_date) DO UPDATE SET minutes=excluded.minutes,completed_json=excluded.completed_json,submitted_at=excluded.submitted_at,updated_at=CURRENT_TIMESTAMP",
        date,
        s.minutes,
        JSON.stringify(s.done),
        s.submittedAt ?? null,
      ),
      sql(
        "DELETE FROM exercise_answers WHERE lesson_date=? AND exercise_id NOT IN (SELECT key FROM json_each(?))",
        date,
        JSON.stringify(answers),
      ),
      sql(
        "INSERT INTO exercise_answers(lesson_date,exercise_id,answer) SELECT ?,key,value FROM json_each(?) WHERE true ON CONFLICT(lesson_date,exercise_id) DO UPDATE SET answer=excluded.answer,feedback=NULL,score=NULL,updated_at=CURRENT_TIMESTAMP WHERE answer<>excluded.answer",
        date,
        JSON.stringify(answers),
      ),
      sql(
        "INSERT INTO studio_snapshots(lesson_date,state_json) VALUES(?,?) ON CONFLICT(lesson_date) DO UPDATE SET state_json=excluded.state_json,updated_at=CURRENT_TIMESTAMP",
        date,
        JSON.stringify(s),
      ),
    ]);
    return out({ ok: true });
  } catch {
    return out({ error: "Database operation failed" }, 500);
  }
}
