import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { onRequest } from "./functions/api/records.js";

const date = "2026-12-16";
const state = {
  minutes: 32,
  submittedAt: "2026-12-16T09:00:00Z",
  answers: { essay: "Test" },
  quiz: { 0: 1 },
  words: { 0: true },
  done: { 1: true },
};
function fixture() {
  const db = new DatabaseSync(":memory:");
  const schema = readFileSync("database/schema.sql", "utf8");
  db.exec(schema);
  db.exec(schema);
  const env = {
    ENGLISH_STUDIO_KEY: "test-only",
    ASSETS: {
      fetch(url) {
        return url.pathname === "/lessons/" + date + ".json"
          ? Response.json(JSON.parse(readFileSync("lessons/" + date + ".json")))
          : new Response(null, { status: 404 });
      },
    },
    DB: {
      prepare(sql) {
        const stmt = db.prepare(sql);
        return {
          bind(...args) {
            return {
              first: () => stmt.get(...args),
              run: () => stmt.run(...args),
            };
          },
        };
      },
      batch(statements) {
        db.exec("BEGIN");
        try {
          for (const statement of statements) statement.run();
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      },
    },
  };
  const request = (body, d = date, key = env.ENGLISH_STUDIO_KEY) =>
    onRequest({
      env,
      request: new Request("https://example.org/api/records?date=" + d, {
        method: body ? "PUT" : "GET",
        headers: { authorization: "Bearer " + key },
        body: JSON.stringify(body),
      }),
    });
  return { db, request };
}
test("Reject invalid records and unauthorized requests", async () => {
  const { request } = fixture();
  assert.equal((await request(undefined, date, "wrong")).status, 401);
  assert.equal((await request(state, "2026-02-30")).status, 400);
  assert.equal((await request(state, "2026-12-15")).status, 404);
  for (const invalid of [
    { minutes: -1 },
    { minutes: 1441 },
    { quiz: { 0: 100 } },
    { answers: { essay: 123 } },
  ])
    assert.equal((await request({ ...state, ...invalid })).status, 400);
  assert.equal(
    (await request({ ...state, answers: { essay: "a".repeat(250001) } }))
      .status,
    413,
  );
  assert.equal((await (await request()).json()).state, null);
});
test("Save, restore and resubmit without duplicates or stale answers", async () => {
  const { db, request } = fixture();
  assert.equal((await request(state)).status, 200);
  assert.deepEqual((await (await request()).json()).state, state);
  assert.equal(
    db.prepare("select minutes from learning_records").get().minutes,
    32,
  );
  assert.equal((await request({ ...state, answers: {} })).status, 200);
  assert.deepEqual(
    db
      .prepare("select exercise_id from exercise_answers")
      .all()
      .map((x) => x.exercise_id),
    ["quiz0"],
  );
  db.exec(
    "CREATE TRIGGER fail BEFORE INSERT ON studio_snapshots BEGIN SELECT RAISE(ABORT,'test'); END",
  );
  assert.equal((await request({ ...state, minutes: 45 })).status, 500);
  assert.equal(
    db.prepare("select minutes from learning_records").get().minutes,
    32,
  );
});

test("New lessons remain available during a directory rate limit", async (t) => {
  const { course, dates } = await import("./courses.js");
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("database/schema.sql","utf8"));
  const env = {
    PUBLIC_LESSONS: "1",
    ASSETS: {fetch: async url => url.pathname === "/dates.json" ? Response.json([]) : new Response(null,{status:404})},
    DB: {prepare(sql) {
      const query = db.prepare(sql);
      return {
        all: async () => ({results:query.all()}),
        bind: (...args) => ({first: async () => query.get(...args), run: async () => query.run(...args)})
      };
    }}
  };
  const origin = "https://example.com";
  const lesson = JSON.parse(readFileSync("lessons/2026-12-16.json"));
  const remote = t.mock.method(globalThis, "fetch", async () => Response.json(lesson));
  assert.deepEqual(await course(env, origin, date), lesson);
  remote.mock.mockImplementation(async () => new Response(null,{status:403}));
  assert.deepEqual(await dates(env, origin), [date]);
  assert.deepEqual(await course(env, origin, date), lesson);
  db.close();
});
