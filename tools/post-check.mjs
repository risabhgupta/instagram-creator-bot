#!/usr/bin/env node
// Check a caption before posting, and print a five-hashtag version in case Instagram rejects more.
import { readFileSync } from "node:fs";
import { args, fail, isMain, num } from "./lib.mjs";

const SPAM = /^#(viral\w*|fyp\w*|foryou\w*|explorepage|followforfollow|follow4follow|f4f|like4like|likeforlike|l4l|instagood)$/i;
export function checkCaption(text, { topic, tags = 15 } = {}) {
  const errors = [], warnings = [], found = text.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? [], lower = found.map(t => t.toLowerCase());
  const body = text.replace(/#[\p{L}\p{M}\p{N}_]+/gu, "").trim(), first = body.split("\n")[0];
  if (/\{\{.*?\}\}/s.test(text)) errors.push("still contains {{placeholders}}");
  if ([...text].length > 2200) errors.push(`${[...text].length} characters; Instagram allows 2,200`);
  if (found.length !== tags) errors.push(`${found.length} hashtags; the account rule is ${tags}`);
  const twice = [...new Set(lower.filter((t, i) => lower.indexOf(t) !== i))];
  if (twice.length) errors.push(`repeated: ${twice.join(" ")}`);
  const spam = found.filter(t => SPAM.test(t)); if (spam.length) errors.push(`spam tags: ${spam.join(" ")}`);
  if ((text.match(/(^|\s)@[\w.]+/g) ?? []).length > 20) errors.push("more than 20 @mentions");
  if (topic && !body.toLowerCase().includes(topic.toLowerCase())) errors.push(`the locked topic "${topic}" is not in the caption`);
  if ([...first].length > 125) warnings.push(`the first line is ${[...first].length} characters; it is cut at about 125 in the feed`);
  if (/https?:\/\//.test(body)) warnings.push("links in captions are not clickable; point to the bio link");
  if (!/\b(send|save|share|comment|follow|tell)\b/i.test(body) && !/[\u0900-\u097f]/.test(body)) warnings.push("no clear ask (send, save or comment)");
  return { errors, warnings, five: `${body}\n\n${[...new Set(found)].slice(0, 5).join(" ")}` };
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { topic: 1, tags: 1, five: "flag" });
  if (!a._[0]) fail('usage: post-check.mjs caption.txt [--topic "locked topic"] [--tags 15] [--five]');
  try {
    const r = checkCaption(readFileSync(a._[0], "utf8").trim(), { topic: a.topic, tags: num(a, "tags", 15, 0, 30) });
    if (a.five) console.log(r.five + "\n");
    r.warnings.forEach(w => console.log(`warning: ${w}`));
    if (r.errors.length) fail(r.errors.join("\nerror: "));
    console.log("ok: caption passes");
  } catch (e) { fail(e.message); }
}
