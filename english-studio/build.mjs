import {
  cpSync,
  readFileSync,
  readdirSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
} from "node:fs";
import assert from "node:assert/strict";
const dates = [];
const strings = (a) =>
  Array.isArray(a) &&
  a.length > 0 &&
  a.every((x) => typeof x === "string" && x.trim());
for (const name of readdirSync("lessons").sort()) {
  if (!name.endsWith(".json")) continue;
  const date = name.slice(0, -5);
  const l = JSON.parse(readFileSync("lessons/" + name));
  assert(
    /^\d{4}-\d\d-\d\d$/.test(date) &&
      new Date(date).toISOString().startsWith(date),
    name,
  );
  assert(
    Number.isInteger(l.day) &&
      l.day > 0 &&
      strings([
        l.topic,
        l.level,
        l.brief.text,
        l.brief.zh,
        l.brief.question,
        l.brief.source,
        l.listening.title,
        l.speaking.task,
        l.reading.title,
        l.reading.range,
        l.writing,
        l.quote,
      ]),
    name,
  );
  for (const link of [
    l.reading.url,
    l.listening.url,
    ...(l.brief.url ? [l.brief.url] : []),
  ])
    assert(new URL(link).protocol === "https:", name);
  for (const list of [
    l.phrases,
    l.listening.questions,
    l.speaking.questions,
    l.speaking.patterns,
    l.reading.questions,
  ])
    assert(strings(list), name);
  assert(
    l.words.length && l.words.every((w) => strings(w) && w.length >= 5),
    name,
  );
  assert(
    l.quiz.length &&
      l.quiz.every(
        (q) =>
          strings([q.q, q.explanation]) &&
          strings(q.options) &&
          Number.isInteger(q.answer) &&
          q.answer >= 0 &&
          q.answer < q.options.length,
      ),
    name,
  );
  dates.push(date);
}
assert(dates.length);
mkdirSync("dist/lessons", { recursive: true });
copyFileSync("index.html", "dist/index.html");
cpSync("icons", "dist/icons", { recursive: true });
copyFileSync("site.webmanifest", "dist/site.webmanifest");
for (const date of dates)
  copyFileSync("lessons/" + date + ".json", "dist/lessons/" + date + ".json");
writeFileSync("dist/dates.json", JSON.stringify(dates));
console.log("Built lessons:", dates);
