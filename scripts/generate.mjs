#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const [, , slugArg] = process.argv;
if (!slugArg) {
  console.error('Usage: npm run generate -- <slug>');
  process.exit(1);
}
const root = process.cwd();
const promptPath = path.join(root, 'artifacts', slugArg, 'audit_prompt.txt');
if (!fs.existsSync(promptPath)) {
  const result = spawnSync(process.execPath, ['scripts/prompt.mjs', slugArg], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}
const prompt = fs.readFileSync(promptPath, 'utf8');
const outPath = path.join(root, 'sample_output', `${slugArg}_audit.md`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

if (!process.env.GEMINI_API_KEY) {
  console.log(`No GEMINI_API_KEY found. Manual generation path ready: ${path.relative(root, promptPath)}`);
  console.log(`Paste that prompt into Codex/Claude/Gemini and save the response to ${path.relative(root, outPath)}.`);
  process.exit(0);
}

const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
const response = await fetch(endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
});
if (!response.ok) {
  const text = await response.text();
  throw new Error(`Gemini generation failed: HTTP ${response.status} ${text.slice(0, 500)}`);
}
const json = await response.json();
const text = json.candidates?.[0]?.content?.parts?.map(part => part.text).join('\n') || '';
if (!text.trim()) throw new Error('Gemini returned an empty response.');
fs.writeFileSync(outPath, text.trim() + '\n');
console.log(`Wrote ${path.relative(root, outPath)}`);
