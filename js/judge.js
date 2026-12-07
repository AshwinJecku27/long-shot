// Second opinion from an AI model, only for answers the word bank didn't know.
// Calls are rare (bank misses only), cached, time-limited and capped per
// session, and every failure just falls back to "not on our list".
import { JUDGE_URL } from './config.js';
import { keyOf } from './normalize.js';
import { tierInfo, titleCase } from './engine.js';

const TIMEOUT_MS = 4500;
const MAX_CALLS = 60; // per page load
const AI_TIER = 4;    // valid answers the bank didn't have are rare finds

const memo = new Map();
let calls = 0;
let offline = false; // endpoint missing or not configured: stop asking

const url = () => {
  if (!JUDGE_URL || offline || typeof fetch !== 'function') return '';
  if (typeof location !== 'undefined' && /^file:/.test(location.protocol)) return '';
  return JUDGE_URL;
};

/** Ask the judge. Resolves { valid, name } or null when it can't say. */
export async function askJudge(prompt, answer) {
  const target = url();
  const text = String(answer || '').trim().slice(0, 60);
  if (!target || text.length < 2 || !/\p{L}/u.test(text)) return null;
  const k = `${prompt}|${keyOf(text)}`;
  if (memo.has(k)) return memo.get(k);
  if (calls >= MAX_CALLS) return null;
  calls++;
  const job = (async () => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(target, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, answer: text }), signal: ctl.signal,
      });
      if (res.status === 404 || res.status === 405 || res.status === 503) { offline = true; return null; }
      if (!res.ok) return null;
      const v = await res.json();
      return typeof v?.valid === 'boolean' ? { valid: v.valid, name: String(v.name || '').slice(0, 60) } : null;
    } catch { return null; } finally { clearTimeout(timer); }
  })();
  memo.set(k, job);
  const out = await job;
  if (out === null) memo.delete(k); // don't remember failures
  return out;
}

/** Whether a bank verdict is worth a second opinion. */
export const wantsJudge = (bank, promptId, r) => !r.ok && r.reason === 'unknown' && bank.prompt(promptId)?.type === 'cat' && !!url();

/**
 * Bank check, then the AI judge for category answers the bank didn't know.
 * If the judge names something the bank does know (a nickname, another
 * language…), that bank answer counts with its usual tier.
 */
export async function checkWithJudge(bank, promptId, text) {
  const r = bank.check(promptId, text);
  if (!wantsJudge(bank, promptId, r)) return r;
  const v = await askJudge(bank.prompt(promptId).prompt, text);
  if (!v) return r;
  if (!v.valid) return { ...r, judged: true };
  if (v.name) {
    const again = bank.check(promptId, v.name);
    if (again.ok && !again.corrected) return { ...again, corrected: false, via: 'ai' };
  }
  const display = titleCase(v.name || text);
  const entry = { display, tier: AI_TIER, key: keyOf(display), ai: true };
  return { ok: true, entry, corrected: false, via: 'ai', points: tierInfo(AI_TIER).points };
}

/** For tests. */
export function _resetJudge() { memo.clear(); calls = 0; offline = false; }
