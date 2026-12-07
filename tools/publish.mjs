// Verschlüsselt eine Ausgabe des Morgenbriefings und legt sie in data/ ab.
// Aufruf: MB_PASSWORD=... node tools/publish.mjs pfad/zur/ausgabe.json
// Die JSON-Datei muss ein Feld "date" (JJJJ-MM-TT) haben.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'data');
const file = process.argv[2];
const pass = process.env.MB_PASSWORD;
if (!file || !pass) { console.error('Aufruf: MB_PASSWORD=... node tools/publish.mjs ausgabe.json'); process.exit(1); }

const issue = JSON.parse(readFileSync(file, 'utf8'));
if (!/^\d{4}-\d{2}-\d{2}$/.test(issue.date || '')) { console.error('Feld "date" fehlt oder ist ungültig'); process.exit(1); }

const ITER = 250000;
const salt = randomBytes(16), iv = randomBytes(12);
const key = pbkdf2Sync(pass, salt, ITER, 32, 'sha256');
const c = createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(issue), 'utf8'), c.final(), c.getAuthTag()]);

if (!existsSync(dataDir)) mkdirSync(dataDir);
writeFileSync(join(dataDir, issue.date + '.json'), JSON.stringify({ v: 1, iter: ITER, salt: salt.toString('base64'), iv: iv.toString('base64'), ct: ct.toString('base64') }));

const idxPath = join(dataDir, 'index.json');
const idx = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')) : { dates: [] };
idx.dates = [...new Set([...(idx.dates || []), issue.date])].sort().reverse();
writeFileSync(idxPath, JSON.stringify(idx, null, 1));
console.log('Ausgabe ' + issue.date + ' verschlüsselt. Ausgaben im Archiv: ' + idx.dates.length);
