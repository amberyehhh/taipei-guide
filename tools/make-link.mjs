// 產生給家人的連結。真實行程放在本機的 JSON 檔（已被 .gitignore 擋住，不會進 GitHub）。
// 用法：node tools/make-link.mjs trip.local.json https://amberyehhh.github.io/taipei-guide/
import { readFileSync } from 'node:fs';
import { pure } from '../test/load-pure.mjs';

const [file, base] = process.argv.slice(2);
if (!file || !base) { console.error('用法：node tools/make-link.mjs <行程.json> <網址>'); process.exit(1); }
const trip = JSON.parse(readFileSync(file, 'utf8'));
const hash = pure.encodeTrip(trip);
if (!pure.decodeTrip(hash)) { console.error('行程資料不合格（票數須為 2、房號 6 碼、代碼 7 碼、時間 HH:MM、必填欄位齊全）'); process.exit(1); }
const url = new URL(base);
console.log('弟弟：', `${url.origin}${url.pathname}?k=1#d=${hash}`);
console.log('自己：', `${url.origin}${url.pathname}#d=${hash}`);
