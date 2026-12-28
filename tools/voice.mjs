// 產生 voice.json：問路句的中文語音（文字 → base64 音檔）。改了問路句就重跑：node tools/voice.mjs（要在 Mac 上）
// 只檢查有沒有漏句：node tools/voice.mjs --check
// 車次、車廂來自私人車票，不能錄成固定音檔放上公開網站：車次用單字拼，車廂 1–12 全錄。
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname.replace(/%20/g, ' ');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const fixed = [...html.matchAll(/zh: ?'([^']*(?:你好|謝謝)[^']*)'/g)].map(m => m[1]);
const cars = Array.from({ length: 12 }, (_, i) => `你好，不好意思，請問第 ${i + 1} 車廂的位置在哪裡呢？謝謝！`);
const train = ['你好，不好意思，請問', ...'0123456789', '次自強號要在哪個月台搭車呢？謝謝！'];
const want = [...new Set([...fixed, ...cars, ...train])];
const out = join(root, 'voice.json');

if (process.argv.includes('--check')) {
  const have = JSON.parse(readFileSync(out, 'utf8'));
  const miss = want.filter(t => !have[t]);
  console.log(miss.length ? `缺 ${miss.length} 句：\n${miss.join('\n')}` : `${want.length} 句都有音檔`);
  process.exit(miss.length ? 1 : 0);
}
const dir = mkdtempSync(join(tmpdir(), 'voice-')), map = {};
for (const t of want) {
  execFileSync('say', ['-v', 'Meijia', '-r', '165', '-o', join(dir, 'a.aiff'), t]);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '32000', join(dir, 'a.aiff'), join(dir, 'a.m4a')]);
  map[t] = readFileSync(join(dir, 'a.m4a')).toString('base64');
}
rmSync(dir, { recursive: true });
writeFileSync(out, JSON.stringify(map));
console.log(`${want.length} 句，${Math.round(JSON.stringify(map).length / 1024)} KB`);
