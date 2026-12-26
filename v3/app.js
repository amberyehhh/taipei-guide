  const $ = id => document.getElementById(id);
  const minutes = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`;
  const q = new URLSearchParams(location.search);
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } }; // 手機不給存也照常能用

  /* ---------- 以下三段原封不動取自線上版：行程內容與字卡、車票解析、觸覺 ---------- */
/*LIVE*/
  /* ---------- 線上版內容結束 ---------- */

  const J = JOURNEY_DATA, demo = TRIP.demo;
  let st = { lang: 'vi', mode: 'tra', dir: 'out', i: null, done: {}, picked: {}, resetAt: {}, board: {}, notify: false };
  try { st = { ...st, ...JSON.parse(store.get('taipei_quest_ink')) }; } catch {}
  for (const k of ['done', 'picked', 'resetAt', 'board']) if (!st[k] || typeof st[k] !== 'object') st[k] = {};
  if (q.get('k') === '1') store.set('taipei_quest_kid', '1');
  const kid = store.get('taipei_quest_kid') === '1'; // 弟弟的手機：不顯示通知設定
  const isRoom = r => /^\d{6}$/.test(r || '');
  let room = demo ? TRIP.room : isRoom(q.get('room')) ? q.get('room') : isRoom(store.get('taipei_quest_room')) ? store.get('taipei_quest_room') : TRIP.room;
  if (!demo) { store.set('taipei_quest_room', room); if (isRoom(q.get('room'))) st.notify = !kid; }
  const askDir = q.get('dir') || '';
  if (isRouteKey(J, askDir)) { const d = askDir.startsWith('out') ? 'out' : 'back', m = askDir.endsWith('_tra') ? 'tra' : 'hsr'; if (d !== st.dir || m !== st.mode) st.i = null; st.dir = d; st.mode = m; }
  if (q.has('step')) { st.mode = q.get('mode'); st.dir = askDir; st.i = +q.get('step') || 0; } // 只給預覽檢查用
  if (['vi', 'zh'].includes(q.get('lang'))) st.lang = q.get('lang');
  if (st.mode !== 'hsr') st.mode = 'tra';
  if (st.dir !== 'back') st.dir = 'out';
  if (st.lang !== 'zh') st.lang = 'vi';

  const _ = (vi, zh) => st.lang === 'vi' ? vi : zh;
  const VN = { 永康: 'Vĩnh Khang', 沙崙: 'Sa Luân', 高鐵台南: 'Đài Nam', 臺南: 'Đài Nam', 台南: 'Đài Nam', 臺北: 'Đài Bắc', 台北: 'Đài Bắc' };
  const vn = z => VN[z] || z;
  const route = () => (st.dir === 'out' ? 'outbound' : 'inbound') + (st.mode === 'tra' ? '_tra' : '');
  const low = s => s[0].toLowerCase() + s.slice(1);

  /* 把線上版的每一段路，換成墨熊版的一頁：上面一行、最大的字、下面說明、熊的姿勢。
     路牌上的站名和方向一律留中文，因為要拿來跟現場的牌子對照 */
  function steps(k = route()) {
    const slot = k.startsWith('out') ? 0 : 1, list = [];
    if (k.endsWith('_tra')) list.push({ tab: _('Lấy vé', '取票'), bear: 'ticket', slot, say: PICKUP.phrases, how: 'ibon', isDone: () => st.picked[TICKETS[slot].code] });
    for (const s of J[k].steps) {
      const [from, to] = s.title.replace(/（.*/, '').split(' ➔ ');
      const base = { s, say: s.phrases || [], isDone: () => st.done[s.title], from, to, fromSub: vn(from), toSub: _(vn(to), '') };
      if (st.lang === 'zh') base.fromSub = '';
      if (s.type === 'tra') {
        const way = /南下|北上/.exec(s.platformBadgeZh);
        list.push({ ...base, tab: _('Tàu TRA', '區間車'), bear: 'walk', link: s.timetableUrl, when: /25m/.test(s.tagLeft) ? _('25 phút', '25 分鐘') : '',
          big: _(s.platformBadgeVi + (way ? `<br><span lang="zh-Hant">${way[0]}</span>` : ''), s.platformBadgeZh + (way ? '月台' : '')),
          line: _('Quẹt thẻ EasyCard', '刷悠遊卡進站') + (from === '沙崙' ? _(', đi hướng Bắc 北上', '，往北上') : '') });
      }
      if (s.type === 'walk') list.push({ ...base, tab: _('Đi bộ', '走路'), bear: 'walk', when: _('3 phút', '3 分鐘'), big: to === '沙崙' ? _('Ga Sa Luân', '沙崙站') : _('Ga cao tốc', '高鐵站'), line: _(s.walkGuideVi, s.walkGuideZh) });
      if (s.type === 'thsr') {
        const n = /第 (\d)/.exec(s.platformChipZh)[1], north = to === '台北';
        list.push({ ...base, tab: _('Cao tốc', '高鐵'), bear: 'stand', how: 'seat', say: [s.ticketPhrase, s.platformPhrase, s.freeSeatPhrase], link: thsrUrl(s),
          big: _(`Sân ga ${n}`, `第 ${n} 月台`),
          way: north ? '北上' : '南下', n, line: _('Ghế tự do, toa 10–12', '自由座 10–12 車') });
        list.push({ ...base, ride: k, long: 100, tab: _('Trên tàu', '車上'), bear: 'sleep', line: _('Ghế tự do, toa 10–12', '自由座 10–12 車'), isDone: () => false,
          prev: north ? '板橋' : '', prevEn: 'Banqiao', toEn: north ? 'Taipei' : 'Tainan', tip: north ? '' : _('Tàu nhanh: sau 台中 là tới 台南', '直達車過了台中，下一站就是台南'),
          say: [{ labelVi: `Đây là ga ${vn(to)} phải không?`, labelZh: `這站是${to}嗎`, zh: `你好，不好意思，請問這站是${to}嗎？我要在${to}下車，謝謝！`, vi: `Xin chào, xin lỗi cho hỏi đây có phải ga ${vn(to)} không ạ? Tôi muốn xuống ở ${vn(to)}. Cảm ơn!` }] });
      }
      if (s.type === 'express') {
        const t = TICKETS[s.ticketSlot], no = trainNo(t), seat = _(t.seatVi, t.seatZh);
        list.push({ ...base, from: t.fromZh, to: t.toZh, fromSub: `${_(t.fromVi + ' ', '')}${t.departTime}`, toSub: `${_(t.toVi + ' ', '')}${t.arriveTime}`, tab: _('Tze‑Chiang', '自強號'), bear: 'stand', c: 'c',
          when: t.arriveTime, big: t.departTime,
          // 日期只有不是今天才寫，當天看到日期沒有用
          line: [isToday(t) ? '' : _(t.dateVi, t.dateZh), no ? _(`Tàu ${no}`, `${no} 次`) : _(t.trainVi, t.trainZh), seat].filter(Boolean).join(_(' · ', '，')) });
        list.push({ ...base, ride: k, t, from: t.fromZh, to: t.toZh, tab: _('Trên tàu', '車上'), bear: 'sleep', isDone: () => false, line: seat || _(t.trainVi, t.trainZh),
          prev: t.prevZh || '', prevEn: t.prevEn || t.prevZh, toEn: t.toEn || t.toVi, tip: '',
          say: [{ labelVi: `Đây là ga ${t.toVi} phải không?`, labelZh: `這站是${t.toZh}嗎`, zh: `你好，不好意思，請問這站是${t.toZh}嗎？我要在${t.toZh}下車，謝謝！`, vi: `Xin chào, xin lỗi cho hỏi đây có phải ga ${t.toVi} không ạ? Tôi muốn xuống ở ${t.toVi}. Cảm ơn!` }] });
      }
      if (s.type === 'destination') {
        const west = s.signMain === '西出口';
        list.push({ ...base, from: '', to: '', last: true, tab: _('Lối ra', '出口'), bear: 'exit', big: _(west ? 'Cửa Tây<br>' : 'Lối ra<br>', '') + `<span lang="zh-Hant">${s.signMain}</span>`,
          line: s.exitNotes.map((n, i) => { const x = _(n.vi, n.zh); return i ? low(x) : x; }).join(_(', ', '，')) });
      }
    }
    list.forEach(x => { if (x.s && !x.ride) x.todo = _(x.s.btnTodoVi, x.s.btnTodoZh); });
    return list;
  }
  const cur = () => steps()[st.i];
  const first = () => { const l = steps(), i = l.findIndex(s => !s.ride && !s.isDone()); return i < 0 ? l.length - 1 : i; }; // 從還沒做完的那一步開始
  const save = () => store.set('taipei_quest_ink', JSON.stringify(st));

  /* ---------- 時間：一律用台灣時間 ---------- */
  let skew = 0; // 只給檢查用，平常是 0
  const real = () => Date.now() + skew * 6e4, opened = Date.now();
  const taipei = () => new Date(real()).toLocaleString('sv-SE', { timeZone: 'Asia/Taipei' }); // 2026-12-31 11:42:05
  // 範例票沒有真的日期，用假時間示範；真車票一定用真的時間
  const fixed = demo && /^([01]?\d|2[0-3]):[0-5]\d$/.test(q.get('now'));
  let base = minutes(fixed ? q.get('now') : '11:42');
  const now = () => { if (demo) return base + (real() - opened) / 6e4; const [h, m, s] = taipei().slice(11).split(':').map(Number); return h * 60 + m + s / 60; };
  const isToday = t => { if (demo) return true; const m = /(\d+)\/(\d+)/.exec(t.dateZh), d = taipei().slice(5, 10).split('-').map(Number); return !!m && +m[1] === d[0] && +m[2] === d[1]; };
  function thsrUrl(s) { const t = taipei(); return `https://traintime.jsy.tw/THSR/search?s=${s.thsrFromCode}&e=${s.thsrToCode}&d=${t.slice(0, 10)}&t=${t.slice(11, 16).replace(':', '')}`; }

  // live：車真的在開才倒數；還沒開、不是當天，就只寫幾點下車
  function trip(s) {
    if (s.long) { const b = st.board[s.ride]; if (!b) return { live: false, total: s.long }; const left = s.long - (real() - b) / 6e4; return { live: true, total: s.long, left, end: now() + left }; }
    const a = minutes(s.t.departTime), end = minutes(s.t.arriveTime); // ponytail: 不處理跨午夜的車，兩張票都是白天
    return { live: isToday(s.t) && now() >= a, total: end - a, left: end - now(), end };
  }
  const phase = s => { const r = trip(s); return !r.live ? 'wait' : r.left <= 0 ? 'late' : r.left <= 10 ? 'soon' : 'ride'; };
  const board = s => { if (demo && !fixed && s.t && !armed) base += trip(s).left - 48; }; // 範例固定從剩 48 分鐘開始，才看得到整個過程

  /* ---------- 畫面 ---------- */
  let armed = null, ring = null, audio = null, lock = null, ticketNo = null, shown = '', busyUntil = 0;
  const pill = (id, text, o = {}) => `<button class="pill${o.main ? ' main' : ''}" data-do="${id}"${o.on === undefined ? '' : ` aria-pressed="${o.on}"`}>${o.on && o.tick ? '✓ ' : ''}${text}</button>`;
  const put = (id, html) => { if ($(id)._h !== html) { $(id).innerHTML = $(id)._h = html; } };

  function paint(fresh) {
    const s = cur(), ph = s.ride ? phase(s) : '', over = s.last && s.isDone();
    let { big, line, when, bear, c = '' } = s, at = 0, r;
    if (s.how === 'ibon') {
      ticketNo ??= s.slot;
      const t = TICKETS[ticketNo], got = st.picked[t.code];
      big = got ? _('Đã lấy vé', '已取票') : `<button class="code" data-do="copy" aria-label="${_('Chép mã', '複製代碼')} ${t.code}">${t.code}<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2.500"/><path d="M13 4.500V4a1.500 1.500 0 0 0-1.500-1.500H4.500A2 2 0 0 0 2.500 4.500v7A1.500 1.500 0 0 0 4 13h.5"/></svg></button>`;
      c = got ? '' : 'c';
      line = `${_(t.dateVi, t.dateZh)}${_(', ', '，')}${_(t.fromVi, t.fromZh)} → ${_(t.toVi, t.toZh)}`; // 車次、時間、座位放在「怎麼取票」的核對那一步
    }
    if (s.ride) {
      r = trip(s);
      if (r.live) at = Math.min(.95, Math.max(0, 1 - r.left / r.total)); // 估的位置，永遠不走到底，免得看起來像已經到站
      const pack = s.prev ? _(`Thấy ${s.prev} (${s.prevEn}) thì thu dọn đồ`, `看到${s.prev}，就收東西`) : s.tip;
      // 火車可能誤點，過了表定時間也不說已經抵達，只請人看車上螢幕
      if (ph === 'late') { big = _('Nhìn màn hình trên tàu', '看車上螢幕'); line = _(`Thấy <b lang="zh-Hant">${s.to}</b> (${s.toEn}) rồi hãy xuống`, `寫「${s.to}」再下車`); bear = 'up'; }
      else {
                big = ph === 'wait' && s.t ? s.t.arriveTime : `<small>${_('còn', '約')}</small>${Math.ceil(r.live ? r.left : r.total)}<small>${_('phút', '分鐘')}</small>`;
        c = ph === 'wait' && s.t ? 'c' : 'n';
        // 在哪下車、幾點，寫在圓盤終點；這一行平常是座位，快到了才換成「看到板橋就收東西」
        if (ph === 'soon' && pack) line = pack;
        if (r.live) when = clock(r.end);
        bear = ph === 'soon' ? 'pack' : armed === s.ride ? 'guard' : 'sleep';
      }
    }
    if (over) { big = _('Hoàn thành!', '全部完成！'); line = getOutbox().length ? _(`${getOutbox().length} tin chưa gửi`, `${getOutbox().length} 則通知未送出`) : ''; bear = 'stand'; }
    const more = over ? '' : s.how ? pill('how', s.how === 'ibon' ? _('Cách lấy vé', '怎麼取票') : _('Mua vé trước', '先買票')) : s.link ? `<a class="pill" href="${s.link}" target="_blank" rel="noopener noreferrer">${_('Giờ tàu', '下一班幾點')}</a>` : s.long && ph !== 'wait' ? pill('timer', _('Đếm lại', '重新倒數')) : '';
    put('big', big); $('big').className = c; put('line', line);
    const end = (z, w) => z ? `<b>${_(vn(z) + ' ', '')}<span lang="zh-Hant">${z}</span></b>${w || ''}` : '';
    put('from', end(s.from)); put('to', end(s.to, when));
    $('route').style.display = s.from ? '' : 'none';
    // 金線直接畫到圓點的位置，兩者才會接在一起
    const w = Math.PI * (1 - at), x = 180 + 150 * Math.cos(w), y = 188 + 38 * Math.sin(w);
    $('dot').setAttribute('cx', x); $('dot').setAttribute('cy', y);
    $('arc').setAttribute('d', `M30 188A150 38 0 0 0 ${x} ${y}`); $('arc').style.opacity = at ? 1 : 0;

    const img = $('bear').firstElementChild;
    if (img.getAttribute('href') !== BEAR[bear] || fresh) { const n = img.cloneNode(); n.setAttribute('href', BEAR[bear]); img.replaceWith(n); } // 換新節點，走進來的動作才會重播
    $('bear').setAttribute('class', `bear ${bear}${ring ? ' ring' : ''}`);

    const key = [st.lang, route(), st.i, ph, s.t && isToday(s.t), armed, ticketNo, JSON.stringify([st.done, st.picked, st.board])].join();
    if (key === shown) return;
    shown = key;
    const f = document.activeElement?.dataset?.do, wake10 = r?.end && clock(r.end - 10);
    document.documentElement.lang = _('vi', 'zh-Hant');
    put('extra', more);
    // 問路固定在左下角，每一頁同一個位置
    $('pills').innerHTML = [
      `<button class="pill ask" data-do="ask"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C7 4 3.500 7 3.500 11c0 2.200 1.100 4.100 2.900 5.400L6 20l3.800-2.200c.700.1 1.400.2 2.200.2 5 0 8.500-3 8.500-7S17 4 12 4Z"/></svg>${_('Hỏi đường', '問路')}</button>`,
      s.how === 'ibon' && pill('pick', st.picked[TICKETS[ticketNo].code] ? _('Đã lấy vé', '已取票') : _('Đánh dấu đã lấy vé', '這張取好了'), { main: 1, tick: 1, on: !!st.picked[TICKETS[ticketNo].code] }),
      s.todo && !over && pill('done', s.isDone() ? _(s.s.btnDoneVi, '已完成') : s.todo, { main: 1, tick: 1, on: !!s.isDone() }),
      over && st.dir === 'out' && pill('back', _('Xem chiều về', '看回程'), { main: 1 }),
      // 還沒開車也能先開提醒；不是當天就不給，免得以為會響
      s.t && (ph === 'ride' || ph === 'wait' && isToday(s.t)) && alarmPill(s, wake10), s.long && ph === 'ride' && alarmPill(s, wake10),
      s.long && ph === 'wait' && pill('timer', _('Bắt đầu đếm giờ', '開始倒數'), { main: 1 }),
    ].filter(Boolean).join('');
    if (f) document.querySelector(`main [data-do=${f}]`)?.focus();
    $('steps').innerHTML = steps().map((x, i) => `<li><button data-i="${i}"${i === st.i ? ' aria-current="step"' : ''}><img src="${BEAR[x.bear]}" alt="">${x.isDone() ? `<i role="img" aria-label="${_('Đã xong', '已完成')}">✓</i>` : ''}<span>${x.tab}</span></button></li>`).join('');
    slide(steps().length);
    $('where').textContent = st.dir === 'out' ? _('Chiều đi', '去臺北') : _('Chiều về', '回永康'); $('steps').parentElement.setAttribute('aria-label', _('Các bước', '每一步'));
    document.querySelectorAll('[data-shut]').forEach(b => b.textContent = _('Đóng', '關閉'));
  }
  const alarmPill = (s, t) => pill('alarm', armed === s.ride ? _(`Sẽ gọi lúc ${t}, đừng tắt màn hình`, `${t} 會叫你，螢幕別關`) : _(`Gọi tôi lúc ${t}`, `${t} 叫我`), { main: 1, on: armed === s.ride });

  /* ---------- 三個小動作。都只是疊在上面的動畫，狀態早就改好了，動畫跑不動也不影響操作 ---------- */
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const move = (el, frames, o) => calm.matches || !el.animate ? null : el.animate(frames, { easing: 'cubic-bezier(.3,.9,.3,1)', ...o });
  // 鏡片滑到現在這隻熊，路上像水滴一樣拉長
  function slide(n) {
    const l = $('lens'), was = l._i; l._i = st.i;
    l.style.setProperty('--n', n); l.style.setProperty('--i', st.i);
    if (was !== undefined && was !== st.i) move(l.firstElementChild, [{ transform: 'none' }, { transform: 'scale(1.28,.86)', offset: .35 }, { transform: 'scale(.95,1.04)', offset: .75 }, { transform: 'none' }], { duration: 480 });
  }
  // from＝按下去時金鈕的位置，要在換頁前先量；i＝剛完成的那一步
  function flyTick(from, i) {
    const badge = $('steps').children[i]?.querySelector('i');
    if (!from || !badge || calm.matches || !badge.animate) return;
    const f = document.createElement('div'), h = from.height, x = from.left + (from.width - h) / 2, b = badge.getBoundingClientRect();
    f.className = 'fly'; f.textContent = '✓'; f.setAttribute('aria-hidden', 'true');
    Object.assign(f.style, { left: x + 'px', top: from.top + 'px', width: h + 'px', height: h + 'px' }); document.body.append(f);
    const wide = { left: from.left + 'px', width: from.width + 'px' }, dot = { left: x + 'px', width: h + 'px' };
    const to = `translate(${b.x + b.width / 2 - x - h / 2}px,${b.y + b.height / 2 - from.top - h / 2}px) scale(${b.width / h})`;
    f.animate([{ ...wide, transform: 'none' }, { ...wide, transform: 'none', offset: .25 }, { ...dot, transform: 'none', offset: .6 }, { ...dot, transform: to }], { duration: 850, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => f.remove();
    document.querySelector('.pill.main')?.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], { duration: 850 }); // 新按鈕等 ✓ 飛走才浮出來，兩邊的字才不會疊在一起
    badge.animate([{ opacity: 0 }, { opacity: 0, offset: .95 }, { opacity: 1 }], { duration: 850 });
  }
  // 點的那一句直接長成泡泡，不用重新找字在哪
  function grow(el, from) {
    const t = el.getBoundingClientRect(); if (!from || !t.width) return;
    move(el, [{ transformOrigin: '0 0', transform: `translate(${from.left - t.left}px,${from.top - t.top}px) scale(${from.width / t.width},${from.height / t.height})`, opacity: .3 }, { opacity: 1, offset: .4 }, { transformOrigin: '0 0', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.1,.3,1)' });
  }

  function go(change = {}) {
    st = { ...st, i: null, ...change }; ticketNo = null; st.i ??= first();
    if (cur().ride) board(cur());
    save(); syncUrl(); paint(true); scrollTo(0, 0); $('big').focus({ preventScroll: true });
  }

  /* ---------- 打卡：按了就通知家人並跳到下一步 ---------- */
  function mark(s, on) {
    const k = route();
    if (on) st.done[s.s.title] = true; else delete st.done[s.s.title];
    if (s.s.type === 'thsr') { if (on) st.board[k] = real(); else { delete st.board[k]; if (armed === k) disarm(); } } // 高鐵沒有固定班次，從按「已搭上」那刻起算 100 分鐘
    publish(on ? `✅ ${s.s.title} (${s.s.btnDoneZh})` : `↩ 取消：${s.s.title}`);
  }
  function check() {
    const s = cur(), i = st.i, on = !s.isDone(), at = document.querySelector('.pill.main')?.getBoundingClientRect();
    mark(s, on); haptic('success');
    if (!on) { save(); paint(); return toast(_('Đã hủy', '已取消')); }
    busyUntil = performance.now() + 1000; // 換頁後同一個位置是別的按鈕，1 秒內多半是連按，不收
    go({ i: s.last ? i : i + 1 }); flyTick(at, i);
    toast(demo ? _('Đã xong (vé mẫu, không gửi tin)', '已打卡（範例不會通知）') : _('Đã báo cho người nhà', '已通知家人'), _('Hoàn tác', '復原'), () => { mark(s, false); go({ i }); });
  }
  function pick() {
    const at = document.querySelector('.pill.main')?.getBoundingClientRect(), i = st.i, code = TICKETS[ticketNo].code, on = !st.picked[code];
    st.picked[code] = on; haptic('success'); save();
    if (on && TICKETS.every(t => st.picked[t.code])) { busyUntil = performance.now() + 1000; go(); flyTick(at, i); toast(_('Đã lấy đủ 2 vé', '兩張票都取好了')); }
    else { const n = ticketNo; if (on) ticketNo = 1 - n; paint(); on ? toast(_('Đã đánh dấu. Còn vé này.', '記好了，還有這一張'), _('Hoàn tác', '復原'), () => { st.picked[code] = false; ticketNo = n; save(); paint(); }) : toast(_('Đã bỏ đánh dấu', '已改回未取票')); }
  }
  function restart() {
    const k = route(), was = J[k].steps.filter(s => st.done[s.title]), keep = { resetAt: { ...st.resetAt }, board: { ...st.board }, i: st.i };
    $('menu').close();
    if (!was.length) return toast(_('Chưa có tiến độ', '目前沒有進度'));
    was.forEach(s => { delete st.done[s.title]; st.resetAt[s.title] = Date.now(); publish(`↩ 取消：${s.title}`); }); // 家人的手機也要跟著歸零
    delete st.board[k]; if (armed === k) disarm();
    go(); toast(_('Đã làm lại từ đầu', '已重新開始'), _('Hoàn tác', '復原'), () => { was.forEach(s => { st.done[s.title] = true; publish(`✅ ${s.title} (${s.btnDoneZh})`); }); go(keep); });
  }

  let toastT;
  function toast(msg, act, fn) {
    const t = $('toast'); clearTimeout(toastT);
    $('toastText').textContent = msg; $('undo').hidden = !act; $('undo').textContent = act || ''; $('undo').onclick = () => { shush(); fn(); };
    shush(); t.hidden = false;
    t.style.top = document.querySelector('dialog[open]') ? '' : `${Math.max(64, document.querySelector('.info').getBoundingClientRect().bottom + 6)}px`; // 放在說明下方，只會遮到熊，不遮字
    t.showPopover?.(); // popover 才會浮在說明視窗上面
    toastT = setTimeout(shush, act ? 8000 : 2800);
  }
  function shush() { const t = $('toast'); try { t.hidePopover?.(); } catch {} t.hidden = true; }

  /* ---------- 下車提醒。網頁在鎖屏後不能發聲，所以守著的時候請手機別關螢幕 ---------- */
  const wake = async () => { try { lock = await navigator.wakeLock.request('screen'); if (!armed) lock.release(); } catch {} };
  const sound = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
  function arm(k) { armed = k; sound(); wake(); }
  function disarm() { armed = null; hush(); try { lock?.release(); } catch {} lock = null; }
  function hush() { clearInterval(ring); ring = null; $('bear').classList.remove('ring'); }
  function beep() {
    try { navigator.vibrate?.([300, 150, 300]); } catch {}
    try {
      [587, 880, 587, 880].forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .22;
        o.frequency.value = f; g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .2);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .21);
      });
    } catch {}
  }
  function tick() {
    if (armed) {
      const k = armed, l = steps(k), i = l.findIndex(s => s.ride);
      if (['soon', 'late'].includes(phase(l[i]))) { // 翻到別頁也要叫，叫的時候帶回車上那頁
        let n = 0; beep(); ring = setInterval(() => ++n < 30 ? beep() : hush(), 2000); // 響一分鐘，碰一下螢幕就停
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        if (route() !== k || st.i !== i) go({ dir: k.startsWith('out') ? 'out' : 'back', mode: k.endsWith('_tra') ? 'tra' : 'hsr', i });
        armed = null; paint(); // 換完頁才關，範例的假時間才不會被重設
      }
    }
    if (cur().ride) paint();
  }
  setInterval(tick, 1000);
  addEventListener('pointerdown', hush, true);

  /* ---------- 通知家人：頻道、訊息格式都和線上版相同，兩版可以互通 ---------- */
/*NET*/
  const transport = demo ? offlineTransport : ntfyTransport; // 範例模式不連網
  let sync = 'connecting', stream = null, flushing = false, lastSent = { text: '', time: 0 };
  const seen = new Set();
  function getOutbox() { try { return JSON.parse(store.get('taipei_quest_outbox')) || []; } catch { return []; } }
  const setOutbox = l => { store.set('taipei_quest_outbox', JSON.stringify(l)); paintSync(); };
  const setSync = v => { sync = v; paintSync(); };
  const down = () => navigator.onLine === false ? 'offline' : 'connecting';
  function publish(text) {
    if (demo) return;
    lastSent = { text, time: Date.now() };
    setOutbox([...getOutbox(), { room, text, ts: Date.now() }]); flush();
  }
  async function flush() {
    if (flushing || demo) return;
    flushing = true;
    try {
      setOutbox(getOutbox().filter(m => Date.now() - m.ts < 864e5)); // 超過一天的不補送
      while (getOutbox().length) { // 每圈重讀，送的途中又有新訊息也不會漏
        const m = getOutbox()[0];
        try { await transport.post(m.room, m.text); } catch { return setSync(down()); }
        setOutbox(getOutbox().slice(1));
      }
      setSync('online');
    } finally { flushing = false; if (cur().last) paint(); }
  }
  function apply(msg, time) {
    const undo = msg.startsWith('↩');
    if (!undo && !msg.startsWith('✅')) return;
    let hit = null;
    Object.keys(J).forEach(k => J[k].steps.forEach(s => {
      if (!msg.includes(s.title) || time && st.resetAt[s.title] && time * 1000 < st.resetAt[s.title] || !!st.done[s.title] === !undo) return;
      if (undo) delete st.done[s.title]; else st.done[s.title] = true;
      if (s.type === 'thsr') { if (undo) delete st.board[k]; else st.board[k] = time ? time * 1000 : Date.now(); }
      hit = k;
    }));
    if (hit) { save(); if (hit === route()) go({ i: hit === route() && !undo && cur().ride ? st.i : null }); else paint(); }
  }
  function receive(p, old) {
    if (!p?.message || p.id && seen.has(p.id)) return;
    if (p.id) seen.add(p.id);
    if (p.message === lastSent.text && Date.now() - lastSent.time < 4500) return; // 自己剛送出的
    apply(p.message, p.time);
    if (!kid && (st.notify || p.message.startsWith('🆘'))) old ? toast(`🔔 ${p.message}`) : alertMe(p.message);
  }
  function alertMe(msg) {
    beep(); toast(`🔔 ${msg}`);
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('台灣搭車進度通知', { body: msg, tag: 'taipei-quest-alert' }); } catch {}
  }
  function catchUp() {
    if (demo) return;
    const r = room;
    transport.poll(r).then(text => {
      if (r !== room) return; // 換房間後才回來的舊回應不套用
      text.trim().split('\n').filter(Boolean).forEach((l, i, a) => { try { const p = JSON.parse(l); if (p.event === 'message') receive(p, i < a.length - 1); } catch {} });
    }).catch(() => {});
  }
  function listen() {
    stream?.close(); stream = null;
    if (demo) return paintSync();
    setSync(down());
    try { stream = transport.open(room, { onopen: () => { setSync('online'); flush(); }, onerror: () => setSync(down()), onmessage: d => { try { receive(JSON.parse(d)); } catch {} } }); } catch { setSync('offline'); }
  }
  function paintSync() {
    const n = getOutbox().length;
    $('more').dataset.sync = demo ? '' : n ? 'wait' : sync;
    $('syncText').textContent = demo ? _('Dữ liệu mẫu, không gửi tin', '範例資料，不會通知家人')
      : [{ online: _('Đã kết nối', '已連線'), connecting: _('Đang kết nối lại', '重新連線中'), offline: _('Mất mạng', '離線') }[sync], n && _(`${n} tin chưa gửi`, `${n} 則未送出`)].filter(Boolean).join(_(', ', '，'));
  }
  function syncUrl() {
    if (q.has('step')) return;
    try { const u = new URL(location.href); if (!demo) { u.searchParams.set('room', room); u.hash = '#d=' + TRIP.hash; } u.searchParams.set('dir', route()); history.replaceState({}, '', u); } catch {} // 加到主畫面時行程才帶得走
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const el = document.createElement('textarea'); el.value = text; (document.querySelector('dialog[open]') || document.body).append(el); el.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {} el.remove(); return ok;
  }
  const copied = ok => toast(ok ? _('Đã chép', '已複製') : _('Không chép được, hãy chép tay', '複製失敗，請手動複製'));

  /* ---------- 給路人看的泡泡 ---------- */
  let lines = [], at = 0;
  const speak = zh => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(zh); u.lang = 'zh-TW'; u.rate = .9; speechSynthesis.speak(u); } catch {} };
  function say() {
    const p = lines[at], sos = p === SOS_PHRASE;
    // 泡泡只放真正要問的那句，路人一眼就懂；招呼和謝謝用唸的
    const hi = /^你好，(不好意思(打擾了)?[，！])?/.exec(p.zh)?.[0] || '', bye = /(非常)?謝謝你?！$/.exec(p.zh)?.[0] || '';
    const core = p.zh.slice(hi.length, bye ? -bye.length : undefined).replace(/，$/, '');
    $('say').innerHTML = sos ? `我迷路了，<br>請幫我聯絡家人<small>${p.zh}</small>` : core;
    $('say').className = core.length > 26 && !sos ? 'long' : '';
    $('means').textContent = sos ? p.vi : ''; // 問路句是照越南文標題點進來的，不用再翻一次；SOS 是直接按的，才需要
    $('talk').scrollTop = 0; speak(p.zh);
  }
  function talk(l, i = 0, from) {
    lines = l; at = i;
    $('speak').textContent = _('Nghe lại', '再唸一次'); if (!('speechSynthesis' in window)) $('speak').hidden = true;
    $('talk').showModal(); say(); grow($('talk').querySelector('.bubble'), from);
  }
  $('talker').src = BEAR.stand;
  $('sos').onclick = () => { publish('🆘 弟弟按下了 SOS 求助字卡！'); talk([SOS_PHRASE], 0, $('sos').getBoundingClientRect()); };
  $('speak').onclick = () => speak(lines[at].zh);
  $('talk').onclose = () => window.speechSynthesis?.cancel();

  /* ---------- 問路：現在這一步用得到的放最上面，其他的分四類 ---------- */
  let scene = 0;
  const sceneOf = zh => /取|買一張|機器/.test(zh) ? 0 : /月台/.test(zh) ? 1 : /出口|要往哪邊走/.test(zh) ? 3 : 2;
  function allLines() {
    const m = new Map(), add = p => m.has(p.zh) || m.set(p.zh, p);
    [route(), ...Object.keys(J)].forEach(k => { PICKUP.phrases.forEach(add); J[k].steps.forEach(s => [...s.phrases || [], s.ticketPhrase, s.platformPhrase, s.freeSeatPhrase].filter(Boolean).forEach(add)); });
    return [...m.values()];
  }
  function fill(id, l) {
    $(id).innerHTML = l.map((p, i) => `<li><button data-card="${i}">${_(p.labelVi, p.labelZh)}</button></li>`).join('');
    $(id).onclick = e => { const b = e.target.closest('[data-card]'); if (b) talk(l, +b.dataset.card, b.getBoundingClientRect()); };
  }
  function paintCards() {
    $('cardsT').textContent = _('Hỏi đường', '問路');
    $('scenes').innerHTML = [_('Vé', '車票'), _('Sân ga', '月台'), _('Trên tàu', '車上'), _('Tìm đường', '找路')].map((g, i) => `<button data-scene="${i}" aria-pressed="${i === scene}">${g}</button>`).join('');
    fill('nowList', cur().say); fill('cardList', allLines().filter(p => sceneOf(p.zh) === scene));
  }
  const cards = () => { paintCards(); $('cards').showModal(); $('cards').scrollTop = 0; };
  $('scenes').onclick = e => { const b = e.target.closest('[data-scene]'); if (b) { scene = +b.dataset.scene; paintCards(); $('scenes').children[scene].focus(); } };

  /* ---------- 說明 ---------- */
  function how(kind) {
    const ibon = kind === 'ibon', c = cur(), s = c.s, t = TICKETS[ticketNo ?? 0];
    $('howT').textContent = ibon ? _('Lấy vé ở 7-ELEVEN', '在 7-ELEVEN 取票') : _('Mua vé tàu cao tốc', '買高鐵票');
    const items = ibon ? PICKUP.steps.map((x, i) => [_(x.vi, x.zh) + (i === 3 ? `<br><b>${[_(t.trainVi, t.trainZh), `${t.departTime} → ${t.arriveTime}`, _(t.seatVi, t.seatZh)].filter(Boolean).join('<br>')}</b>` : ''), x.mark]) : [[_('Mua vé ở quầy hoặc máy bán vé', '在櫃台或售票機買票')], [_(s.gateNoteVi + ', không quẹt EasyCard', '插紙票進站，不刷悠遊卡')], [_(`Ra sân ga ${c.n} <b lang="zh-Hant">${c.way}</b>`, `到第 ${c.n} 月台（${c.way}）`)], ...s.seatRules.map(r => [`<b>${_(r.badgeVi, r.badgeZh)}</b> <span lang="zh-Hant">${_(r.badgeZh, '')}</span><br>${_(r.descVi, r.descZh)}`, 0, 1])];
    $('howL').innerHTML = items.map(([t, m, d]) => `<li${m ? ' class="warn"' : d ? ' class="dot"' : ''}><span>${t}</span></li>`).join('');
    $('ibon').hidden = !ibon; $('timeLink').hidden = ibon; if (!ibon) { $('timeLink').href = c.link; $('timeLink').textContent = _('Giờ tàu', '下一班幾點'); }
    $('how').showModal();
  }
  $('how').onclose = () => $('how').querySelector('video').pause();

  /* ---------- 更多：語言、車種、家人連線 ---------- */
  const seg = (name, label, cur, opts) => `<div class="seg" role="group" aria-label="${label}" data-seg="${name}">${opts.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
  const askable = () => 'Notification' in window && Notification.permission === 'default';
  function paintMenu() {
    $('menu').setAttribute('aria-label', _('Cài đặt', '設定'));
    $('rows').innerHTML = `
      <li>${seg('dir', _('Đi đâu', '去哪裡'), st.dir, [['out', _('Chiều đi', '去臺北')], ['back', _('Chiều về', '回永康')]])}</li>
      <li>${seg('mode', _('Đi bằng', '搭什麼車'), st.mode, [['tra', _('Tàu TRA', '台鐵')], ['hsr', _('Cao tốc', '高鐵')]])}</li>
      <li>${seg('lang', 'Tiếng / 語言', st.lang, [['vi', 'Tiếng Việt'], ['zh', '中文']])}</li>
      <li><button data-m="restart">${_('Làm lại chiều này từ đầu', '這個方向重新開始')}</button></li>
      <li class="fam">${demo ? '' : `<b>${_('Kết nối gia đình', '家人連線')}</b>`}<span id="syncText" role="status"></span></li>
      ${demo ? '' : `<li><form id="roomForm" novalidate><label for="room">${_('Mã phòng', '房號')}</label><input id="room" value="${room}" maxlength="6" inputmode="numeric" autocomplete="off" aria-describedby="roomErr"><button class="pill">${_('Lưu', '儲存')}</button><p id="roomErr" role="alert"></p></form></li>`}
      ${demo || kid ? '' : `<li><button data-m="share">${_('Chép link gửi cho em', '複製連結給弟弟')}</button></li>
      <li><button data-m="notify" role="switch" aria-checked="${st.notify && !askable()}">${st.notify && askable() ? _('Cho phép thông báo', '允許通知') : _('Báo khi điểm danh', '打卡時通知我')}<i></i></button></li>
      <li><button data-m="test">${_('Thử thông báo', '測試通知')}</button></li>`}`;
    paintSync();
    if (!demo) $('roomForm').onsubmit = e => {
      e.preventDefault(); const v = $('room').value.trim();
      if (!isRoom(v)) { $('roomErr').textContent = _('Nhập đủ 6 chữ số', '請輸入 6 位數字'); $('room').setAttribute('aria-invalid', true); return $('room').focus(); }
      room = v; seen.clear(); store.set('taipei_quest_room', v); syncUrl(); listen(); catchUp(); $('menu').close(); toast(_(`Đã đổi sang phòng ${v}`, `已換到房號 ${v}`));
    };
  }
  $('more').onclick = () => { paintMenu(); $('menu').showModal(); };
  $('rows').onclick = async e => {
    const v = e.target.closest('[data-v]')?.dataset.v, m = e.target.closest('[data-m]')?.dataset.m;
    if (v) { const n = e.target.closest('[data-seg]').dataset.seg; if (st[n] !== v) { go(n === 'lang' ? { lang: v, i: st.i } : { [n]: v }); paintMenu(); } $('rows').querySelector(`[data-seg=${n}] [data-v=${v}]`).focus(); }
    if (m === 'restart') restart();
    if (m === 'share') { const u = new URL(location.href); u.search = ''; u.searchParams.set('room', room); u.searchParams.set('dir', route()); u.searchParams.set('k', '1'); u.hash = '#d=' + TRIP.hash; copied(await copy(u.href)); }
    if (m === 'notify') { sound(); if (!(st.notify && askable())) st.notify = !st.notify; if (st.notify && askable()) try { await Notification.requestPermission(); } catch {} save(); if (st.notify) { beep(); catchUp(); } paintMenu(); $('rows').querySelector('[data-m=notify]').focus(); }
    if (m === 'test') { sound(); if (askable()) try { await Notification.requestPermission(); } catch {} publish(`🔔 測試通知成功！房間 #${room} 已連線`); alertMe(_('Thông báo hoạt động', '測試通知成功')); }
  };

  /* ---------- 點擊 ---------- */
  document.addEventListener('click', e => { if (e.target.closest('button,a[href]')) haptic('tap'); });
  document.querySelectorAll('[data-shut]').forEach(b => b.onclick = () => b.closest('dialog').close());
  document.querySelectorAll('.sheet').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); })); // 後面的頁面看得到，點它就該回得去
  document.querySelector('main').addEventListener('click', e => {
    const d = e.target.closest('[data-do]')?.dataset.do, s = cur();
    if (!d || performance.now() < busyUntil) return;
    if (d === 'ask') cards();
    if (d === 'how') how(s.how);
    if (d === 'done') check();
    if (d === 'pick') pick();
    if (d === 'copy') copy(TICKETS[ticketNo].code).then(copied);
    if (d === 'alarm') { armed === s.ride ? disarm() : arm(s.ride); paint(); }
    if (d === 'timer') { st.board[s.ride] = real(); if (armed === s.ride) disarm(); save(); paint(); }
    if (d === 'back') go({ dir: 'back' });
  });
  $('steps').onclick = e => { const b = e.target.closest('[data-i]'); if (b && +b.dataset.i !== st.i) go({ i: +b.dataset.i }); };
  $('bear').onclick = () => { const b = $('bear'); b.classList.remove('hop'); void b.getBoundingClientRect(); b.classList.add('hop'); };

  if (!Number.isInteger(st.i) || !cur()) st.i = first();
  if (cur().ride) board(cur());
  syncUrl(); paint(); paintMenu(); listen(); catchUp(); flush();
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; tick(); if (armed) wake(); listen(); catchUp(); });
  addEventListener('online', () => { listen(); catchUp(); flush(); });
  addEventListener('offline', () => setSync('offline'));
  // 上線後存一份在手機，沒網路也打得開；直接開檔案時不支援，略過
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
