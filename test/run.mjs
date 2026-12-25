// 執行：node test/run.mjs（不需要安裝任何套件）
import assert from 'node:assert/strict';
import { pure as p } from './load-pure.mjs';

const ticket = (over = {}) => ({
  code: '1234567', dateZh: '6/15（二）', dateVi: '15/6 · Thứ 3',
  trainZh: '自強號 123 次', trainVi: 'Tàu Tze-Chiang số 123',
  fromZh: '臺南', fromVi: 'Đài Nam', toZh: '臺北', toVi: 'Đài Bắc',
  departTime: '09:00', arriveTime: '12:30', seatZh: '5 車 10 號', seatVi: 'Toa 5 · Ghế 10', ...over
});
const trip = (over = {}) => ({ room: '123456', tickets: [ticket(), ticket({ code: '7654321' })], ...over });

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

test('行程：來回編碼再解碼，內容不變', () => {
  const back = p.decodeTrip(p.encodeTrip(trip()));
  assert.equal(back.room, '123456');
  assert.equal(back.tickets.length, 2);
  assert.equal(back.tickets[0].trainVi, 'Tàu Tze-Chiang số 123'); // 越南文重音要保留
  assert.equal(back.demo, false);
});
test('行程：票數不是 2、房號不是 6 碼、代碼不是 7 碼，一律拒絕', () => {
  assert.equal(p.cleanTrip(trip({ tickets: [ticket()] })), null);
  assert.equal(p.cleanTrip(trip({ room: '12345' })), null);
  assert.equal(p.cleanTrip(trip({ tickets: [ticket({ code: 'abc' }), ticket()] })), null);
  assert.equal(p.cleanTrip(trip({ tickets: [ticket({ departTime: '9:00' }), ticket()] })), null);
});
test('行程：垃圾輸入回傳 null，不拋錯', () => {
  for (const bad of ['', '!!!', 'e30', null, undefined, 'eyJ2IjoxfQ']) assert.equal(p.decodeTrip(bad), null);
});
test('行程：連結裡的標籤會被跳脫（防止被塞入惡意內容）', () => {
  const evil = trip({ tickets: [ticket({ dateZh: '<img src=x onerror=alert(1)>' }), ticket()] });
  const back = p.decodeTrip(p.encodeTrip(evil));
  assert.ok(!back.tickets[0].dateZh.includes('<'));
  assert.ok(back.tickets[0].dateZh.includes('&lt;img'));
});
test('問路卡：車次與車廂從車票來，句子格式不變', () => {
  const [a, b] = p.expressPhrases(ticket());
  assert.equal(a.labelZh, '123 次月台');
  assert.equal(a.zh, '你好，不好意思，請問 123 次自強號要在哪個月台搭車呢？謝謝！');
  assert.equal(b.labelVi, 'Toa số 5 ở đâu?');
});
test('問路卡：沒有座位就只有月台那一句', () => {
  assert.equal(p.expressPhrases(ticket({ seatZh: undefined, seatVi: undefined })).length, 1);
});
test('路線：套入行程後，快車步驟拿到票號與問路卡', () => {
  const journey = { outbound_tra: { steps: [{ id: 1 }, { id: 2, ticketSlot: 0 }] }, inbound_tra: { steps: [{ id: 1, ticketSlot: 1 }] } };
  p.applyTripToJourney(journey, [ticket({ code: '1111111' }), ticket({ code: '2222222', trainZh: '自強號 456 次' })]);
  assert.equal(journey.outbound_tra.steps[1].ticketCode, '1111111');
  assert.equal(journey.inbound_tra.steps[0].phrases[0].labelZh, '456 次月台');
  assert.equal(journey.outbound_tra.steps[0].ticketCode, undefined);
});
test('路線鍵：constructor、__proto__ 之類不算合法方向', () => {
  const j = { outbound: {}, inbound: {} };
  assert.equal(p.isRouteKey(j, 'outbound'), true);
  for (const bad of ['constructor', '__proto__', 'toString', '', null, undefined, 5]) assert.equal(p.isRouteKey(j, bad), false);
});
test('存檔：型別壞掉的欄位被丟掉，不讓頁面壞', () => {
  const keys = ['outbound', 'inbound'];
  const c = p.cleanSaved({ completed: { outbound: null, inbound: [1, 'x', 2, 2, -1, 1.5] }, picked: [], lang: 'fr', direction: 'constructor', timers: { outbound: { seconds: 'x', running: 1, endAt: 5 } }, resetAt: 7 }, keys);
  assert.deepEqual(c.completed, { outbound: [], inbound: [1, 2] });
  assert.equal(c.picked, undefined);
  assert.equal(c.lang, undefined);
  assert.equal(c.direction, undefined);
  assert.deepEqual(c.timers.outbound, { endAt: 5 });
  assert.deepEqual(p.cleanSaved('字串', keys), {});
  assert.deepEqual(p.cleanSaved(null, keys), {});
});
test('存檔：正常資料原樣保留', () => {
  const c = p.cleanSaved({ completed: { outbound: [2, 1] }, picked: { '1234567': true, bad: true }, lang: 'zh', direction: 'inbound', resetAt: { inbound: 100 } }, ['outbound', 'inbound']);
  assert.deepEqual(c.completed.outbound, [1, 2]);
  assert.deepEqual(c.picked, { '1234567': true });
  assert.equal(c.lang, 'zh');
  assert.equal(c.direction, 'inbound');
  assert.deepEqual(c.resetAt, { inbound: 100 });
});
test('進度：算出目前步驟、已完成最大編號、總 XP', () => {
  const journey = { a: { steps: [{ id: 1, xp: 100 }, { id: 2, xp: 200 }] }, b: { steps: [{ id: 1, xp: 50 }] } };
  assert.deepEqual(p.computeProgress(journey, { a: [], b: [] }, 'a'), { totalXp: 0, activeStepId: 1, maxDone: 0 });
  assert.deepEqual(p.computeProgress(journey, { a: [1], b: [1] }, 'a'), { totalXp: 150, activeStepId: 2, maxDone: 1 });
  assert.deepEqual(p.computeProgress(journey, { a: [1, 2], b: [] }, 'a'), { totalXp: 300, activeStepId: 2, maxDone: 2 }); // 全部完成時停在最後一步
});

test('票：前一站與英文站名是選填，會被保留並跳脫', () => {
  const t = trip();
  t.tickets[0].prevEn = '<b>Xinying</b>';
  const back = p.decodeTrip(p.encodeTrip(t));
  assert.equal(back.tickets[0].prevEn, '&lt;b&gt;Xinying&lt;/b&gt;');
});

console.log(`\n${n} 項全過`);
