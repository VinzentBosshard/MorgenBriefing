// Entschlüsselt frühere Ausgaben, z. B. um Quizfragen zu wiederholen oder Doppelungen zu vermeiden.
// Aufruf: MB_PASSWORD=... node tools/read.mjs            -> Liste aller Daten
//         MB_PASSWORD=... node tools/read.mjs 2026-12-07 -> ganze Ausgabe als JSON
//         MB_PASSWORD=... node tools/read.mjs --recent 14 -> Datum, Ökonomie-Titel und Quiz der letzten 14 Ausgaben
import { readFileSync, existsSync } from 'node:fs';
import { pbkdf2Sync, createDecipheriv } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const pass = process.env.MB_PASSWORD;
if (!pass) { console.error('MB_PASSWORD fehlt'); process.exit(1); }
const idxPath = join(dataDir, 'index.json');
const dates = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')).dates : [];

function open(date) {
  const o = JSON.parse(readFileSync(join(dataDir, date + '.json'), 'utf8'));
  const key = pbkdf2Sync(pass, Buffer.from(o.salt, 'base64'), o.iter, 32, 'sha256');
  const buf = Buffer.from(o.ct, 'base64');
  const d = createDecipheriv('aes-256-gcm', key, Buffer.from(o.iv, 'base64'));
  d.setAuthTag(buf.subarray(buf.length - 16));
  return JSON.parse(Buffer.concat([d.update(buf.subarray(0, buf.length - 16)), d.final()]).toString('utf8'));
}

const arg = process.argv[2];
if (!arg) console.log(JSON.stringify(dates));
else if (arg === '--recent') {
  const n = Number(process.argv[3] || 14);
  console.log(JSON.stringify(dates.slice(0, n).map(dt => { const i = open(dt); return { date: dt, economics: i.economics && i.economics.title, quiz: i.quiz }; }), null, 1));
} else console.log(JSON.stringify(open(arg), null, 1));
