import { course, dates } from "../../courses.js";

export async function onRequestGet({ env, request }) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  if (date === null) return Response.json(await dates(env, url));
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return new Response(null, {status:400});
  const data = await course(env, url, date);
  return data ? Response.json(data) : new Response(null, {status:404});
}
