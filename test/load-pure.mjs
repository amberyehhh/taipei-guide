// 從 index.html 取出 <pure> 區塊（不碰畫面與網路的函式），讓測試與工具不必開瀏覽器
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const m = /\/\/ <pure>([\s\S]*?)\/\/ <\/pure>/.exec(html);
if (!m) throw new Error('index.html 找不到 <pure> 區塊');

export const pure = new Function(
  `${m[1]}; return { esc, cleanTicket, cleanTrip, encodeTrip, decodeTrip, trainNo, carNo, expressPhrases, applyTripToJourney, isRouteKey, cleanIdList, cleanSaved, computeProgress };`
)();
