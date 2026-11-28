{
/* ================= utilities ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid = (n = 12) => { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; for (const x of crypto.getRandomValues(new Uint8Array(n))) s += a[x % a.length]; return s; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const params = new URLSearchParams(location.search);
const NS = params.get('ns') || '';
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(NS + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(NS + k); } catch (e) {} } };
const LOCAL = params.has('local');
const fmt = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let toastT;
function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => el.style.display = 'none', 2600); }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

/* ================= roles ================= */
const ROLES = {
  poseidon:  { n: 'Poseidon', team: 'good', g: 'first', d: 'Learns the exact number of evil pairs currently in the game.' },
  bookkeeper:{ n: 'Book Keeper', team: 'good', g: 'first', d: 'ST points to two players; exactly one of them is evil.' },
  watcher:   { n: 'The Watcher', team: 'good', g: 'town', d: 'Receives one piece of information from the ST every night.' },
  alchemist: { n: 'Alchemist', team: 'good', g: 'town', d: 'Chooses 2 players nightly; ST nods if the Poisoner is there.' },
  detective: { n: 'Detective', team: 'good', g: 'town', d: 'Investigates 1 player nightly. If they find Mafia, that Mafia dies next day.' },
  craftsman: { n: 'Craftsman', team: 'good', g: 'town', d: 'Once per game during the day: ask the ST a Yes/No question.' },
  seeker:    { n: 'Seeker', team: 'good', g: 'town', d: 'Once per game at night: learns the identity of two players.' },
  sailor:    { n: 'Sailor', team: 'good', g: 'town', d: "Learns the number of evil players among last day's nominations." },
  doctor:    { n: 'The Doctor', team: 'good', g: 'town', d: 'Protects 1 player nightly (not self). Protects 2 if the Nurse is alive.' },
  nurse:     { n: 'Nurse', team: 'good', g: 'town', d: 'Becomes the Doctor instantly if the original Doctor dies.' },
  sniper:    { n: 'Sniper', team: 'good', g: 'town', d: 'Names a role nightly. Correct = Live. Incorrect = Die.' },
  whistle:   { n: 'Whistle Blower', team: 'good', g: 'town', d: 'Daytime: can execute anyone. If Evil, they die. If Good, the Whistle Blower dies instead.' },
  sister:    { n: 'Sister', team: 'good', g: 'town', pair: true, d: 'Sister 1 & 2 know each other. If one dies, the other dies instantly.' },
  villager:  { n: 'Villager', team: 'good', g: 'town', multi: 40, d: 'Vanilla good characters. They know who each other are.' },
  slut:      { n: 'Slut', team: 'good', g: 'town', d: 'Deactivates 1 player nightly. Dies if that player is attacked.' },
  poisoner:  { n: 'Poisoner', team: 'evil', g: 'evil', d: 'Poisons 1 player nightly (target loses power or gets fake info). On death: picks a Mafia to inherit the Poisoner role. If all Mafia die: stops poisoning and kills nightly instead.' },
  spy:       { n: 'Spy', team: 'evil', g: 'evil', d: 'Targets 1 player nightly to learn their exact character. If the Spy is the only evil player left alive, Good wins.' },
  bandit:    { n: 'Bandit', team: 'evil', g: 'evil', d: 'Once per game: steals a good role. Target becomes Drunk (loses power / gets fake info).' },
  bomber:    { n: 'Suicide Bomber', team: 'evil', g: 'evil', d: 'If publicly executed by the village, all but 4 players die immediately, leaving 2 good and 2 evil players for a tie breaker.' },
  mafia:     { n: 'Mafia', team: 'evil', g: 'evil', multi: 5, d: 'Must reach a consensus nightly to kill exactly 2 players.' },
  godfather: { n: 'Godfather', team: 'evil', g: 'evil', d: 'Leads the Mafia and wakes with them to kill. Appears innocent to the Detective.' },
  framer:    { n: 'Framer', team: 'evil', g: 'evil', d: 'Frames 1 player nightly. If the Detective investigates that player the same night, they appear to be Mafia.' },
  silencer:  { n: 'Silencer', team: 'evil', g: 'evil', d: 'Silences 1 player nightly. That player cannot speak during the next day.' },
  bodyguard: { n: 'Bodyguard', team: 'good', g: 'town', d: 'Guards 1 player nightly. If that player is attacked, the Bodyguard dies in their place.' },
  vigilante: { n: 'Vigilante', team: 'good', g: 'town', d: 'Once per game at night: shoots a player of their choice.' },
  mayor:     { n: 'Mayor', team: 'good', g: 'town', d: 'Can reveal themselves during the day. Once revealed, their vote counts double.' },
  hunter:    { n: 'Hunter', team: 'good', g: 'town', d: 'When the Hunter dies, they immediately take one player down with them.' },
  jester:    { n: 'Jester', team: 'neutral', g: 'neutral', d: 'Wins alone if the village executes them by vote. Act suspicious, but not too suspicious.' },
  serialkiller: { n: 'Serial Killer', team: 'neutral', g: 'neutral', d: 'Kills 1 player nightly. Wins alone if they are one of the last two players alive.' },
};
const TEAM = { good: 'Good', evil: 'Evil', neutral: 'Neutral' };
const FAMILY = ['mafia', 'godfather', 'poisoner', 'framer', 'silencer'];
const WIN = { good: 'Good', evil: 'Evil', jester: 'The Jester', serialkiller: 'The Serial Killer' };
const GOAL = { good: 'GOOD TEAM · eliminate all Mafia & the Poisoner', evil: 'EVIL TEAM · outnumber the villagers', jester: 'NEUTRAL · get yourself executed by the village', serialkiller: 'NEUTRAL · be one of the last two alive' };
const GROUPS = [['first', 'First night only'], ['town', 'Villager roles'], ['evil', 'Evil roles'], ['neutral', 'Neutral roles']];
const NIGHT_ORDER = ['poseidon', 'bookkeeper', 'bandit', 'slut', 'poisoner', 'framer', 'mafia', 'silencer', 'serialkiller', 'vigilante', 'doctor', 'bodyguard', 'sniper', 'spy', 'detective', 'alchemist', 'seeker', 'sailor', 'watcher'];
const teamOf = k => ROLES[k]?.team || 'good';

/* ================= network (public MQTT relays, all used at once for redundancy) ================= */
const PREFIX = 'devilshour-v1-q7x';
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
function Net(onMsg, onStatus) {
  const seen = new Map(), subs = new Set();
  const handle = (topic, raw) => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m._i) { if (seen.has(m._i)) return; seen.set(m._i, Date.now()); if (seen.size > 3000) { const cut = Date.now() - 300000; for (const [k, t] of seen) if (t < cut) seen.delete(k); } }
    onMsg(topic, m);
  };
  if (LOCAL) {
    const bc = new BroadcastChannel(PREFIX);
    setTimeout(() => onStatus(1), 30);
    const ret = {};
    bc.onmessage = e => { if (e.data.req) { if (ret[e.data.req]) bc.postMessage({ topic: e.data.req, raw: ret[e.data.req] }); return; } if (e.data.retain) { if (e.data.raw) ret[e.data.topic] = e.data.raw; else delete ret[e.data.topic]; } if (subs.has(e.data.topic) && e.data.raw) handle(e.data.topic, e.data.raw); };
    return { sub(t) { subs.add(t); bc.postMessage({ req: t }); }, pub(t, o, r) { o._i = rid(10); const raw = JSON.stringify(o); if (r) ret[t] = raw; bc.postMessage({ topic: t, raw, retain: !!r }); }, clear(t) { delete ret[t]; bc.postMessage({ topic: t, raw: '', retain: true }); }, end() { bc.close(); } };
  }
  const cl = [], up = [];
  const stat = () => onStatus(up.filter(Boolean).length);
  BROKERS.forEach((u, i) => {
    let c; try { c = mqtt.connect(u, { clientId: 'dh_' + rid(10), reconnectPeriod: 3000, connectTimeout: 10000, clean: true, keepalive: 30 }); } catch (e) { return; }
    c.on('connect', () => { up[i] = 1; for (const t of subs) c.subscribe(t, { qos: 1 }); stat(); });
    c.on('close', () => { up[i] = 0; stat(); });
    c.on('error', () => {});
    c.on('message', (t, p) => handle(t, p.toString()));
    cl.push(c);
  });
  return {
    sub(t) { subs.add(t); cl.forEach(c => c.connected && c.subscribe(t, { qos: 1 })); },
    pub(t, o, retain) { o._i = rid(10); const raw = JSON.stringify(o); cl.forEach(c => { if (c.connected) c.publish(t, raw, { qos: 1, retain: !!retain }); }); },
    clear(t) { cl.forEach(c => { if (c.connected) c.publish(t, '', { qos: 1, retain: true }); }); },
    end() { cl.forEach(c => { try { c.end(true); } catch (e) {} }); },
  };
}
const topics = code => { const b = PREFIX + '/' + code.toUpperCase(); return { pub: b + '/pub', up: b + '/up', priv: pid => b + '/p/' + pid, xfer: tk => b + '/x/' + tk }; };

/* ================= shared render helpers ================= */
const app = $('#app');
function keepInputs(fn) {
  const vals = {}; let focus = null, sel = null;
  document.querySelectorAll('input[id],textarea[id],select[id]').forEach(e => { vals[e.id] = e.type === 'checkbox' ? e.checked : e.value; });
  const a = document.activeElement; if (a && a.id) { focus = a.id; try { sel = [a.selectionStart, a.selectionEnd]; } catch (e) {} }
  const y = window.scrollY;
  fn();
  for (const id in vals) { const e = document.getElementById(id); if (e && !e.dataset.fresh) { if (e.type === 'checkbox') e.checked = vals[id]; else e.value = vals[id]; } }
  if (focus) { const e = document.getElementById(focus); if (e) { e.focus({ preventScroll: true }); try { sel && e.setSelectionRange(sel[0], sel[1]); } catch (x) {} } }
  window.scrollTo(0, y);
}
const roleGuide = keys => keys.map(k => `<div class="rl"><span class="chip ${ROLES[k].team}">${TEAM[ROLES[k].team]}</span><div><b>${esc(ROLES[k].n)}</b><div class="d">${esc(ROLES[k].d)}</div></div></div>`).join('');

/* ================= HOME ================= */
function home() {
  document.body.className = '';
  const lastG = LS.get('dh_last_god'), lastP = LS.get('dh_last_player');
  const pre = (params.get('r') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  app.innerHTML = `<div class="wrap">
    <div style="height:18px"></div><h1>The Devil's Hour</h1>
    <p class="center mute">Trust carefully. Lie convincingly. Survive.</p>
    <div class="card"><h2>Join a game</h2>
      <label for="jc">Room code</label><input id="jc" class="code" maxlength="5" autocomplete="off" value="${esc(pre)}" placeholder="CODE">
      <label for="jn">Your name</label><input id="jn" maxlength="18" autocomplete="nickname" value="${esc(LS.get('dh_name') || '')}" placeholder="Name">
      <div style="height:12px"></div><button class="big" id="joinB">Join</button>
      ${lastP && lastP.code !== pre ? `<p class="small center">Rejoin <a href="#" id="rejoinP">${esc(lastP.code)} as ${esc(lastP.name)}</a></p>` : ''}
    </div>
    <div class="card"><h2>Host as God</h2><p class="mute small">Create a room, let players join with the code, assign roles and run the night.</p>
      <button class="big red" id="hostB">Create a room</button>
      ${lastG ? `<p class="small center">Resume <a href="#" id="resumeG">room ${esc(lastG)}</a> as God</p>` : ''}
    </div>
    <div class="card"><details id="tkD"><summary>Take over as God</summary><p class="small mute">The current God creates a handover code in their Log tab.</p>
      <label for="tc">Room code</label><input id="tc" class="code" maxlength="5" autocomplete="off" placeholder="CODE">
      <label for="tk">Handover code</label><input id="tk" class="code" maxlength="6" autocomplete="off" placeholder="CODE">
      <div style="height:12px"></div><button class="big navy" id="tkB">Take over</button></details></div></div>`;
  $('#joinB').onclick = () => {
    const code = $('#jc').value.trim().toUpperCase(), name = $('#jn').value.trim();
    if (code.length < 4) return toast('Enter the room code'); if (!name) return toast('Enter your name');
    LS.set('dh_name', name); startPlayer(code, name);
  };
  $('#hostB').onclick = () => { const code = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); startGod(code, true); };
  $('#tkB').onclick = () => {
    const code = $('#tc').value.trim().toUpperCase(), tk = $('#tk').value.trim().toUpperCase();
    if (code.length < 4 || tk.length < 6) return toast('Enter both codes');
    const T = topics(code); $('#tkB').disabled = true; $('#tkB').textContent = 'Connecting…';
    let done = false;
    const net = Net((topic, m) => {
      if (done || topic !== T.xfer(tk) || m.k !== 'xfer' || !m.state) return;
      done = true; const S = m.state; S.v = (S.v || 0) + 1000; S.xfer = null;
      S.log.unshift({ t: 'God role handed over to this phone', at: Date.now(), ph: S.day ? 'Day ' + S.day : 'Setup' });
      LS.set('dh_god_' + code, S);
      let n = 0; const iv = setInterval(() => { net.pub(T.up, { t: 'takeover', tk }); if (++n > 4) { clearInterval(iv); net.end(); } }, 800);
      net.pub(T.up, { t: 'takeover', tk });
      startGod(code, false); toast('You are now God');
    }, () => {});
    net.sub(T.xfer(tk));
    setTimeout(() => { if (!done) { $('#tkB').disabled = false; $('#tkB').textContent = 'Take over'; toast('No handover found — check both codes and that the old God phone is open'); } }, 15000);
  };
  const rg = $('#resumeG'); if (rg) rg.onclick = e => { e.preventDefault(); startGod(lastG, false); };
  const rp = $('#rejoinP'); if (rp) rp.onclick = e => { e.preventDefault(); startPlayer(lastP.code, lastP.name); };
  if (pre && LS.get('dh_name')) $('#joinB').focus();
}

/* ======================================================================
   GOD
   ====================================================================== */
function startGod(code, fresh) {
  const T = topics(code), KEY = 'dh_god_' + code;
  let S = !fresh && LS.get(KEY);
  if (!S) S = { code, v: 1, phase: 'lobby', players: [], counts: { villager: 0, mafia: 2 }, cfg: { voteMode: 'phone', nomMode: 'god', mk: 2, disc: 5, showCounts: false }, night: 0, day: 0, act: {}, step: 0, res: null, pending: [], prompts: [], timer: null, ann: [], vote: null, noms: {}, used: {}, log: [], winPending: null, winner: null, chats: [], poisoned: [] };
  LS.set('dh_last_god', code);
  let tab = 'game', conn = 0, pubCache = {}, pubT = null, sel = {};
  const P = id => S.players.find(p => p.id === id);
  const alive = () => S.players.filter(p => p.alive);
  const nm = id => P(id)?.name || '?';
  const label = p => p.role ? ROLES[p.role].n + (p.ri ? ' ' + p.ri : '') + (p.stolen ? ' (stole ' + ROLES[p.stolen].n + ')' : '') : '—';
  const log = t => { S.log.unshift({ t, at: Date.now(), ph: S.phase === 'night' || S.phase === 'dawn' ? 'Night ' + S.night : S.day ? 'Day ' + S.day : 'Setup' }); if (S.log.length > 300) S.log.length = 300; };
  const announce = t => { S.ann.unshift({ t, at: Date.now() }); if (S.ann.length > 30) S.ann.length = 30; };
  const notify = (p, kind, text) => { p.notes = p.notes || []; p.notes.push({ id: rid(8), kind, text }); if (p.notes.length > 12) p.notes.shift(); };

  /* ---- publishing ---- */
  function publicSnap() {
    const inPlay = S.phase === 'lobby' || S.phase === 'setup' ? [] : Object.keys(ROLES).filter(k => S.counts[k] > 0 || S.players.some(p => p.role === k || p.stolen === k));
    return { k: 'pub', v: S.v, now: Date.now(), code, phase: S.phase, night: S.night, day: S.day,
      players: S.players.map(p => ({ id: p.id, name: p.name, alive: p.alive, sil: (S.silenced || []).includes(p.id) || undefined, mayor: S.mayorRevealed === p.id || undefined })),
      inPlay, counts: S.cfg.showCounts ? Object.fromEntries(inPlay.map(k => [k, S.players.filter(p => p.role === k).length])) : null,
      timer: S.timer, ann: S.ann.slice(0, 12), nom: S.nom ? { by: S.nom.by, key: S.nom.key } : null,
      vote: S.vote && { c: S.vote.c, order: S.vote.order, idx: S.vote.idx, votes: S.vote.votes, mode: S.vote.mode, label: S.vote.label, done: S.vote.done, res: S.vote.res, key: S.vote.key, closed: !!S.vote.closed, nomBy: S.vote.nomBy || null },
      winner: S.winner };
  }
  function privSnap(p) {
    let mates = [];
    if (p.role) {
      const r = p.role;
      if (FAMILY.includes(r)) mates = S.players.filter(q => q.id !== p.id && FAMILY.includes(q.role));
      else if (['villager', 'sister', 'detective'].includes(r)) mates = S.players.filter(q => q.id !== p.id && q.role === r);
    }
    return { k: 'priv', v: S.v, id: p.id, name: p.name, role: p.role || null, ri: p.ri || null, stolen: p.stolen || null, alive: p.alive,
      mates: mates.map(q => ({ name: q.name, role: label(q), alive: q.alive })), notes: p.notes || [], deal: S.deal || 0 };
  }
  let retired = false;
  function publish(force) {
    if (retired) return;
    clearTimeout(pubT);
    pubT = setTimeout(() => {
      S.v++; LS.set(KEY, S);
      const ps = publicSnap(), pj = JSON.stringify({ ...ps, v: 0, now: 0 });
      if (force || pubCache.pub !== pj) { net.pub(T.pub, ps, true); pubCache.pub = pj; }
      for (const p of S.players) { const s = privSnap(p), j = JSON.stringify({ ...s, v: 0 }); if (force || pubCache[p.id] !== j) { net.pub(T.priv(p.id), s, true); pubCache[p.id] = j; } }
      if (S.xfer) net.pub(T.xfer(S.xfer), { k: 'xfer', state: S }, true);
    }, force ? 0 : 120);
  }
  const commit = () => { if (retired) return; LS.set(KEY, S); publish(); render(); };

  /* ---- incoming ---- */
  function onMsg(topic, m) {
    if (topic !== T.up || retired) return;
    if (m.t === 'takeover' && S.xfer && m.tk === S.xfer) { retire(); return; }
    const p = P(m.pid);
    if (m.t === 'join') {
      if (p) { if (m.name && p.name !== m.name && (S.phase === 'lobby' || S.phase === 'setup')) { p.name = uniqueName(m.name, p.id); commit(); } else publish(true); return; }
      if (S.phase !== 'lobby' && S.phase !== 'setup') return;
      if (S.kicked && S.kicked.includes(m.pid)) return;
      S.players.push({ id: m.pid, name: uniqueName(String(m.name || 'Player').slice(0, 18)), alive: true, notes: [] });
      log(m.name + ' joined'); commit();
    } else if (m.t === 'vote' && p) { castVote(p.id, m.target, m.key); }
    else if (m.t === 'nom' && p) { castNom(p.id, m.target, m.key); }
    else if (m.t === 'chat' && p) { if (!S.chats.find(c => c.id === p.id)) { S.chats.push({ id: p.id, at: Date.now() }); buzz(80); commit(); } }
    else if (m.t === 'sync' && p) { delete pubCache[p.id]; publish(); }
  }
  const uniqueName = (n, self) => { let b = n.trim() || 'Player', x = b, i = 2; while (S.players.some(p => p.id !== self && p.name.toLowerCase() === x.toLowerCase())) x = b + ' ' + i++; return x; };
  const net = Net(onMsg, n => { conn = n; const d = $('#cdot'); if (d) d.className = 'dot' + (n ? ' on' : ''); if (n) publish(true); });
  net.sub(T.up);
  setInterval(() => publish(true), 6000);
  setInterval(tick, 500);

  function retire() {
    retired = true; net.clear(T.xfer(S.xfer)); LS.del(KEY); if (LS.get('dh_last_god') === code) LS.del('dh_last_god');
    setTimeout(() => net.end(), 1500);
    document.body.className = '';
    app.innerHTML = `<div class="wrap"><div style="height:30px"></div><div class="card center"><h2>God role handed over</h2><p class="mute">The new God is now running room ${esc(code)}. This phone no longer controls the game.</p><button class="big" onclick="location.href=location.pathname">Home</button></div></div>`;
  }
  /* ---- setup ---- */
  const totalRoles = () => Object.keys(ROLES).reduce((a, k) => a + (ROLES[k].pair ? (S.counts[k] ? 2 : 0) : (S.counts[k] || 0)), 0);
  function deal() {
    const list = [];
    for (const k in ROLES) { const c = S.counts[k] || 0; if (!c) continue; if (ROLES[k].pair) list.push({ k, ri: 1 }, { k, ri: 2 }); else for (let i = 0; i < c; i++) list.push(ROLES[k].num && c > 1 ? { k, ri: i + 1 } : { k }); }
    if (list.length !== S.players.length) return toast('Roles (' + list.length + ') must equal players (' + S.players.length + ')');
    if (!S.counts.mafia) return toast('Add at least 1 Mafia');
    const sh = shuffle(list);
    S.players.forEach((p, i) => { p.role = sh[i].k; p.ri = sh[i].ri || null; p.alive = true; p.drunk = false; p.stolen = null; p.notes = []; });
    Object.assign(S, { mayorRevealed: null, silenced: [], phase: 'roles', night: 0, day: 0, act: {}, step: 0, res: null, pending: [], prompts: [], timer: null, ann: [], vote: null, noms: {}, used: {}, winPending: null, winner: null, chats: [], poisoned: [], deal: (S.deal || 0) + 1 });
    log('Roles dealt'); announce('Roles have been dealt. Check your role in private.'); tab = 'game'; commit();
  }

  /* ---- night ---- */
  const holders = k => S.players.filter(p => (p.role === k || (k === 'mafia' && p.role === 'godfather')) && p.alive);
  const mafiaAlive = () => holders('mafia').length;
  const blockedSet = () => new Set(S.act.slut?.t || []);
  const poisonSet = () => { const ps = holders('poisoner'); if (!ps.length || mafiaAlive() === 0) return new Set(); const ok = ps.some(p => !p.drunk && !blockedSet().has(p.id)); return new Set(ok ? (S.act.poisoner?.t || []) : []); };
  const impaired = p => p.drunk || blockedSet().has(p.id) || poisonSet().has(p.id);
  const effective = k => holders(k).some(p => !impaired(p));
  function steps() {
    const out = [];
    for (const k of NIGHT_ORDER) {
      if (!S.players.some(p => p.role === k || (k === 'mafia' && p.role === 'godfather'))) continue;
      if (ROLES[k].g === 'first' && S.night !== 1) continue;
      if (k === 'sailor' && S.night === 1) continue;
      if ((k === 'bandit' || k === 'seeker' || k === 'vigilante') && S.used[k]) continue;
      out.push(k);
    }
    return out;
  }
  function stepSpec(k) {
    const killer = k === 'poisoner' && mafiaAlive() === 0;
    const n = { bookkeeper: 2, bandit: 1, slut: 1, poisoner: 1, mafia: S.cfg.mk, doctor: holders('nurse').length ? 2 : 1, sniper: 1, spy: 1, detective: 1, alchemist: 2, seeker: 2, framer: 1, silencer: 1, serialkiller: 1, vigilante: 1, bodyguard: 1 }[k] || 0;
    const verb = { bookkeeper: 'Point to two players (exactly one evil)', bandit: 'Steal the role of', slut: 'Deactivate', poisoner: killer ? 'Kill (all Mafia are dead)' : 'Poison', mafia: 'Kill', doctor: 'Protect', sniper: 'Shoot at', spy: 'Learn the character of', detective: 'Investigate', alchemist: 'Check two players', seeker: 'Learn the identity of', framer: 'Frame', silencer: 'Silence', serialkiller: 'Kill', vigilante: 'Shoot (optional, once per game)', bodyguard: 'Guard' }[k] || '';
    return { n, verb, killer };
  }
  function helper(k) {
    const t = S.act[k]?.t || [], r = [], hs = holders(k);
    const evilAlive = alive().filter(p => teamOf(p.role) === 'evil');
    if (hs.some(impaired)) r.push('⚠ ' + hs.filter(impaired).map(p => p.name + (p.drunk ? ' is Drunk' : blockedSet().has(p.id) ? ' is deactivated' : ' is poisoned')).join(', ') + ' — their power fails / give false info.');
    if (k === 'poseidon') r.push('Evil alive: ' + evilAlive.length + ' (' + evilAlive.map(p => p.name).join(', ') + ').');
    if (k === 'bookkeeper' && t.length === 2) { const e = t.filter(id => teamOf(P(id).role) === 'evil').length; r.push(e === 1 ? '✓ Exactly one of these is evil.' : '✗ ' + e + ' of these are evil — pick a different pair (unless giving false info).'); }
    if (k === 'bandit' && t[0]) r.push(teamOf(P(t[0]).role) === 'good' ? nm(t[0]) + ' (' + label(P(t[0])) + ') becomes Drunk; Bandit gains ' + ROLES[P(t[0]).role].n + '.' : 'That player is not good.');
    if (k === 'doctor' && t.some(id => hs.some(h => h.id === id))) r.push('⚠ The Doctor cannot protect themselves.');
    if (k === 'spy' && t[0]) r.push(nm(t[0]) + ' is ' + label(P(t[0])) + '.');
    if (k === 'detective' && t[0]) { const fr = framedNow().has(t[0]), gf = P(t[0]).role === 'godfather'; r.push(looksMafia(t[0]) ? '✓ ' + nm(t[0]) + ' appears to be Mafia' + (fr && P(t[0]).role !== 'mafia' ? ' (framed!)' : '') + ' — dies at the day reveal.' : nm(t[0]) + ' is not Mafia' + (gf ? ' (Godfather hides)' : '') + '.'); }
    if (k === 'bodyguard' && t.some(id => hs.some(h => h.id === id))) r.push('⚠ The Bodyguard cannot guard themselves.');
    if (k === 'alchemist' && t.length) r.push(t.some(id => P(id).role === 'poisoner') ? '✓ Poisoner is among them — nod.' : 'Poisoner is not there — no nod.');
    if (k === 'seeker' && t.length) r.push(t.map(id => nm(id) + ' = ' + label(P(id))).join('; '));
    if (k === 'sniper' && t[0]) { const g = S.act.sniper?.g; r.push(!g ? 'Pick the role the Sniper names.' : P(t[0]).role === g ? '✓ Correct — ' + nm(t[0]) + ' is shot.' : '✗ Wrong — the Sniper dies.'); }
    if (k === 'sailor') { const nd = S.noms[S.day] || []; const e = nd.filter(id => teamOf(P(id)?.role) === 'evil').length; r.push(nd.length ? 'Nominated yesterday: ' + nd.map(nm).join(', ') + ' → ' + e + ' evil.' : 'No nominations yesterday → 0.'); }
    if (k === 'watcher') r.push('Give one piece of information. Type it below to keep a record.');
    if (k === 'mafia' && t.length && t.length < S.cfg.mk) r.push('Mafia must pick exactly ' + S.cfg.mk + '.');
    return r;
  }
  const framedNow = () => new Set(effective('framer') ? (S.act.framer?.t || []) : []);
  const looksMafia = id => P(id).role === 'mafia' || framedNow().has(id);
  function resolve() {
    const A = S.act, D = [], notes = [], add = (id, why) => { if (id && !D.some(d => d.id === id) && P(id)?.alive) D.push({ id, why, on: true }); };
    const prot = new Set(effective('doctor') ? (A.doctor?.t || []).filter(id => !holders('doctor').some(h => h.id === id)) : []);
    const atk = [];
    if (mafiaAlive() && (A.mafia?.t || []).length) { if (effective('mafia')) (A.mafia.t).forEach(id => atk.push([id, 'Killed by the Mafia'])); else notes.push('Mafia were deactivated — no kill.'); }
    if (stepSpec('poisoner').killer && effective('poisoner')) (A.poisoner?.t || []).forEach(id => atk.push([id, 'Killed by the Poisoner']));
    const sn = A.sniper; const sh = holders('sniper')[0];
    if (sh && sn?.t?.[0] && sn.g) { if (!effective('sniper')) notes.push('Sniper was impaired — shot fails.'); else if (P(sn.t[0]).role === sn.g) atk.push([sn.t[0], 'Shot by the Sniper']); else add(sh.id, 'Sniper named the wrong role'); }
    if (holders('serialkiller').length && A.serialkiller?.t?.[0]) { if (effective('serialkiller')) atk.push([A.serialkiller.t[0], 'Killed by the Serial Killer']); else notes.push('Serial Killer was impaired — no kill.'); }
    if (holders('vigilante').length && A.vigilante?.t?.[0]) { if (effective('vigilante')) atk.push([A.vigilante.t[0], 'Shot by the Vigilante']); else notes.push('Vigilante was impaired — shot fails.'); }
    const hit = new Set(atk.map(a => a[0]));
    const bg = holders('bodyguard')[0], guard = bg && effective('bodyguard') ? A.bodyguard?.t?.[0] : null;
    for (const [id, why] of atk) { if (prot.has(id)) notes.push(nm(id) + ' was attacked but saved by the Doctor.'); else if (id === guard && id !== bg.id) { notes.push(nm(id) + ' was attacked; the Bodyguard died in their place.'); add(bg.id, 'Died guarding ' + nm(id)); } else add(id, why); }
    if (holders('silencer').length && A.silencer?.t?.[0]) { if (effective('silencer')) S.res_sil = A.silencer.t[0]; else notes.push('Silencer was impaired — no one is silenced.'); }
    const sl = holders('slut')[0]; if (sl && A.slut?.t?.[0] && hit.has(A.slut.t[0])) add(sl.id, 'Slut visited an attacked player');
    if (effective('detective') && A.detective?.t?.[0] && looksMafia(A.detective.t[0])) add(A.detective.t[0], P(A.detective.t[0]).role === 'mafia' ? 'Caught by the Detective' : 'Framed, caught by the Detective');
    if (A.bandit?.t?.[0]) notes.push(effective('bandit') ? 'Bandit steals from ' + nm(A.bandit.t[0]) + '.' : 'Bandit was impaired — steal fails.');
    for (const k of ['watcher', 'poseidon', 'bookkeeper', 'sailor']) if (A[k]?.note) notes.push(ROLES[k].n + ': ' + A[k].note);
    return { deaths: D, notes };
  }
  function startNight() {
    S.night++; S.phase = 'night'; S.act = {}; S.step = 0; S.res = null; S.timer = null; S.vote = null; S.nom = null; S.poisoned = []; S.silenced = [];
    log('Night ' + S.night + ' begins'); announce('Night ' + S.night + ' falls. Everyone close your eyes.'); commit();
  }
  function finishNight() {
    S.res_sil = null; const r = resolve(); S.res = r; S.res.sil = S.res_sil; delete S.res_sil;
    const lines = steps().map(k => { const a = S.act[k]; return ROLES[k].n + ': ' + (a?.t?.length ? a.t.map(nm).join(', ') : '—') + (a?.g ? ' (named ' + ROLES[a.g].n + ')' : '') + (a?.note ? ' — ' + a.note : ''); });
    log('Night actions: ' + lines.join(' · '));
    if (S.act.bandit?.t?.[0] && effective('bandit')) S.res.bandit = S.act.bandit.t[0];
    S.poisoned = [...poisonSet()];
    if (S.res.sil) S.res.notes.push(nm(S.res.sil) + ' will be silenced today.');
    S.phase = 'dawn'; announce('Wake up! The night is over. Waiting for God to reveal what happened.'); commit();
  }
  /* ---- deaths & reveals ---- */
  function kill(list, ctx) {
    const q = list.slice(), died = [];
    const msg = { night: 'You did not survive the night.', vote: 'You were executed by the village.', god: 'God has removed you from the game.', blast: 'You were caught in the Suicide Bomber\'s blast.', chain: 'You have died.' };
    while (q.length) {
      const { id, why, c } = q.shift(); const p = P(id); if (!p || !p.alive) continue;
      p.alive = false; died.push(p); notify(p, 'death', msg[c || ctx] || msg.chain); log(p.name + ' died — ' + why);
      if (p.role === 'sister') S.players.filter(o => o.role === 'sister' && o.alive && o.id !== id).forEach(o => q.push({ id: o.id, why: 'Sister died', c: 'chain' }));
      if (p.role === 'doctor' && !holders('doctor').length) { const n = holders('nurse')[0]; if (n) { n.role = 'doctor'; notify(n, 'role', 'The Doctor has died. You are now The Doctor.'); log(n.name + ' (Nurse) became The Doctor'); } }
      if (p.role === 'poisoner' && mafiaAlive()) S.prompts.push({ t: 'inherit', id: rid(6) });
      if (p.role === 'hunter') S.prompts.push({ t: 'hunter', id: rid(6), who: p.id });
    }
    return died;
  }
  function revealNight() {
    const ds = (S.res?.deaths || []).filter(d => d.on);
    if (S.res?.bandit) { const t = P(S.res.bandit), b = holders('bandit')[0]; if (t && b && teamOf(t.role) === 'good') { t.drunk = true; b.stolen = t.role; notify(b, 'role', 'You stole the ' + ROLES[t.role].n + ' role. You now hold its power.'); log('Bandit ' + b.name + ' stole ' + ROLES[t.role].n + ' from ' + t.name + ' (now Drunk)'); } S.used.bandit = true; }
    if (S.act.seeker?.t?.length) S.used.seeker = true;
    if (S.act.vigilante?.t?.length) S.used.vigilante = true;
    const sil = S.res?.sil;
    const died = kill(ds.map(d => ({ id: d.id, why: d.why })), 'night');
    S.day = S.night; S.phase = 'day'; S.res = null; S.vote = null; S.nom = null; S.noms[S.day] = [];
    S.silenced = sil && P(sil)?.alive ? [sil] : [];
    if (S.silenced.length) { notify(P(sil), 'role', 'You have been silenced. You cannot speak today (you can still vote).'); }
    announce(died.length ? 'Day ' + S.day + ': ' + died.map(p => p.name).join(', ') + (died.length > 1 ? ' have' : ' has') + ' died.' : 'Day ' + S.day + ': Nobody died last night.');
    if (S.silenced.length) announce(nm(S.silenced[0]) + ' has been silenced and cannot speak today.');
    checkWin(); commit(); buzz(60);
  }
  function revealPending() {
    const items = S.pending.slice(); S.pending = [];
    const died = [];
    for (const it of items) died.push(...kill([{ id: it.id, why: it.why }], it.ctx));
    if (died.length) announce(died.map(p => p.name).join(', ') + (died.length > 1 ? ' have' : ' has') + ' died.');
    const bomb = items.find(it => it.ctx === 'vote' && P(it.id)?.role === 'bomber' && !impairedDay(P(it.id)));
    const jest = items.find(it => it.ctx === 'vote' && P(it.id)?.role === 'jester');
    if (bomb) { S.prompts.push({ t: 'bomb', id: rid(6), keep: suggestKeep() }); announce('💥 The executed player was the Suicide Bomber!'); }
    checkWin(); if (jest && !S.winner) { S.winPending = 'jester'; log('The Jester was executed — Jester wins (awaiting reveal)'); } commit();
  }
  const impairedDay = p => p.drunk || (S.poisoned || []).includes(p.id);
  function suggestKeep() { const a = shuffle(alive()); return [...a.filter(p => teamOf(p.role) === 'good').slice(0, 2), ...a.filter(p => teamOf(p.role) === 'evil').slice(0, 2)].map(p => p.id); }
  function checkWin() {
    const al = alive(), ev = al.filter(p => teamOf(p.role) === 'evil').length, gd = al.length - ev;
    const killers = al.filter(p => ['mafia', 'godfather', 'poisoner'].includes(p.role)).length, sk = al.some(p => p.role === 'serialkiller');
    let w = null;
    if (sk && al.length <= 2) w = 'serialkiller'; else if (killers === 0 && !sk) w = 'good'; else if (!sk && ev >= gd) w = 'evil';
    if (w && !S.winner) { S.winPending = w; log('Win condition met: ' + (w === 'good' ? 'Good' : 'Evil') + ' wins (awaiting reveal)'); }
    else if (!w) S.winPending = null;
  }
  /* ---- voting ---- */
  function castNom(by, target, key) {
    const N = S.nom; if (!N || key !== N.key || !P(by)?.alive) return;
    if (target === 'none') { if (!(by in N.by)) return; delete N.by[by]; }
    else { if (target === by || !P(target)?.alive || N.by[by] === target) return; N.by[by] = target; }
    commit();
  }
  function startVote(c, label, tie, nomBy) {
    const order = shuffle(alive().map(p => p.id));
    S.vote = { c, order, idx: 0, votes: {}, mode: S.cfg.voteMode, label, done: false, res: null, tie: tie || 0, key: rid(6), nomBy: nomBy || (S.vote && tie ? S.vote.nomBy : null) };
    S.noms[S.day] = [...new Set([...(S.noms[S.day] || []), ...c])];
    S.timer = null; log(label + ': ' + c.map(nm).join(', ') + ' — order ' + order.map(nm).join(' → ')); commit();
  }
  function castVote(voter, target, key) {
    const V = S.vote; if (!V || V.done || (key && key !== V.key)) return;
    if (V.order[V.idx] !== voter) return;
    if (target !== 'skip' && !V.c.includes(target)) return;
    V.votes[voter] = target; V.idx++;
    if (V.idx >= V.order.length) finishVote();
    commit();
  }
  function finishVote() {
    const V = S.vote, tally = {}; V.c.forEach(c => tally[c] = 0);
    Object.entries(V.votes).forEach(([v, t]) => { if (t !== 'skip') tally[t] += S.mayorRevealed === v ? 2 : 1; });
    const max = Math.max(0, ...Object.values(tally)); const top = V.c.filter(c => tally[c] === max);
    V.done = true; V.res = { tally, top: max ? top : [], max };
    log('Votes: ' + V.c.map(c => nm(c) + ' ' + tally[c]).join(', '));
  }

  /* ---- timer ---- */
  function setTimer(sec, label) { S.timer = { label, end: Date.now() + sec * 1000, run: true, rem: sec * 1000 }; commit(); }
  function tick() {
    const t = S.timer; const el = document.querySelectorAll('.tmr');
    if (!t) return; const rem = t.run ? t.end - Date.now() : t.rem;
    el.forEach(e => { e.textContent = fmt(rem); e.classList.toggle('low', rem < 30000); });
    if (t.run && rem <= 0 && !t.beeped) { t.beeped = true; t.run = false; t.rem = 0; buzz([200, 100, 200]); toast('Time is up'); commit(); }
  }

  /* ---- UI ---- */
  function render() { keepInputs(renderInner); }
  function renderInner() {
    document.body.className = '';
    const pend = S.pending.length;
    app.innerHTML = `<div class="hdr"><div class="cz">☩ God · ${esc(code)}</div><div class="row small"><span id="cdot" class="dot${conn ? ' on' : ''}"></span>${alive().length}/${S.players.length} alive</div></div>
      <div class="tabs">${['game', 'players', 'setup', 'log'].map(t => `<button class="${tab === t ? 'on' : ''}" data-tab="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
      <div class="wrap">${tab === 'game' ? gameTab() : tab === 'players' ? playersTab() : tab === 'setup' ? setupTab() : logTab()}</div>${roleDialogHTML()}`;
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    bind(); tick();
  }
  const pickHTML = (ids, chosen, max, attr) => `<div class="pick">${ids.map(id => `<button class="${chosen.includes(id) ? 'on' : ''}" ${attr}="${id}" data-max="${max}">${esc(nm(id))}${chosen.includes(id) && max > 1 ? ' ' + (chosen.indexOf(id) + 1) : ''}</button>`).join('')}</div>`;

  function alerts() {
    let h = '';
    if (S.winPending && !S.winner) h += `<div class="banner warn"><b>${WIN[S.winPending]} has met their win condition.</b><div class="row" style="margin-top:8px"><button class="red" data-a="revealWin">Reveal the winner</button><button class="ghost" data-a="ignoreWin">Keep playing</button></div></div>`;
    for (const pr of S.prompts) {
      if (pr.t === 'inherit') { const ms = holders('mafia'); h += `<div class="banner warn"><b>The Poisoner died.</b> Ask them to pick a Mafia to inherit the Poisoner role:<div class="pick" style="margin-top:8px">${ms.map(m => `<button data-inherit="${m.id}" data-pr="${pr.id}">${esc(m.name)}</button>`).join('')}<button class="ghost" data-dismiss="${pr.id}">Skip</button></div></div>`; }
      if (pr.t === 'hunter') { h += `<div class="banner warn"><b>The Hunter (${esc(nm(pr.who))}) has died.</b> Ask who they take down with them:<div class="pick" style="margin-top:8px">${alive().map(p => `<button data-hunt="${p.id}" data-pr="${pr.id}">${esc(p.name)}</button>`).join('')}<button class="ghost" data-dismiss="${pr.id}">Nobody</button></div></div>`; }
      if (pr.t === 'bomb') { h += `<div class="banner warn"><b>Suicide Bomber blast.</b> Keep 4 survivors (2 good, 2 evil). Everyone else dies.${pickHTML(alive().map(p => p.id), pr.keep, 4, 'data-keep')}<div class="small mute" style="margin:6px 0">${pr.keep.map(id => esc(nm(id)) + ' (' + (teamOf(P(id).role) === 'evil' ? 'evil' : 'good') + ')').join(', ')}</div><div class="row"><button class="red" data-bomb="${pr.id}">Detonate & reveal</button><button class="ghost" data-dismiss="${pr.id}">Cancel blast</button></div></div>`; }
    }
    if (S.pending.length) h += `<div class="banner info"><b>Waiting to reveal:</b> ${S.pending.map(d => esc(nm(d.id)) + ' <span class="small mute">(' + esc(d.why) + ')</span>').join(', ')}<div class="row" style="margin-top:8px"><button class="navy" data-a="revealPending">Reveal to everyone</button><button class="ghost" data-a="clearPending">Cancel</button></div></div>`;
    if (S.chats.length) h += `<div class="banner info"><b>Private chat requests</b> (2 min each)${S.chats.map(c => `<div class="row sp" style="margin-top:6px"><span>${esc(nm(c.id))}</span><button class="sm ghost" data-chatdone="${c.id}">Done</button></div>`).join('')}</div>`;
    return h;
  }
  function timerCard(defLabel) {
    const t = S.timer;
    return `<div class="card"><div class="row sp"><h3>${esc(t ? t.label : defLabel)}</h3>${t ? `<button class="sm ghost" data-a="tStop">Clear</button>` : ''}</div>
      ${t ? `<div class="timer tmr">${fmt(t.run ? t.end - Date.now() : t.rem)}</div><div class="row" style="justify-content:center">${t.run ? '<button class="ghost" data-a="tPause">Pause</button>' : '<button class="ghost" data-a="tResume">Resume</button>'}<button class="ghost" data-a="tAdd">+1 min</button><button class="red" data-a="tEnd">End now</button></div>`
      : `<div class="row" style="margin-top:8px"><input id="tmin" type="number" min="0.5" step="0.5" value="${S.cfg.disc}" style="width:90px"><span>minutes</span><button class="navy grow" data-a="tStart">Start discussion</button></div>`}</div>`;
  }
  function gameTab() {
    let h = alerts();
    if (S.winner) return h + `<div class="card center"><h2 class="${S.winner === 'good' ? 'good' : 'evil'}">${WIN[S.winner]} wins</h2><p class="mute">Revealed to all players.</p><button class="big" data-a="again">New game, same players</button></div>`;
    if (S.phase === 'lobby' || S.phase === 'setup') {
      const url = location.origin + location.pathname + '?r=' + code;
      return h + `<div class="card center"><div class="step">ROOM CODE</div><div class="big-code">${esc(code)}</div><div class="qr" id="qr"></div>
        <p class="small mute" style="word-break:break-all">${esc(url)}</p><button class="ghost" data-a="copy">Copy join link</button></div>
        <div class="card"><div class="row sp"><h3>Players joined (${S.players.length})</h3></div><ul class="list">${S.players.map(p => `<li><span class="grow">${esc(p.name)}</span><button class="sm ghost" data-kick="${p.id}">Remove</button></li>`).join('') || '<li class="mute">Waiting for players…</li>'}</ul>
        <div style="height:8px"></div><button class="big" data-a="toSetup" ${S.players.length < 3 ? 'disabled' : ''}>Everyone's in → choose roles</button></div>`;
    }
    if (S.phase === 'roles') return h + `<div class="card"><h2>Roles dealt</h2><p class="mute">Players tap <i>Reveal my role</i> on their phone. When everyone has seen theirs, put the village to sleep.</p><button class="big navy" data-a="night">Sleep the village · Night 1</button><div style="height:8px"></div><button class="ghost" data-a="redeal">Re-deal roles</button></div>` + roster();
    if (S.phase === 'night') {
      const st = steps(); if (S.step > st.length) S.step = st.length;
      if (S.step === st.length) return h + `<div class="card"><div class="step">NIGHT ${S.night} · ALL ROLES DONE</div><h2 style="margin:6px 0">Ready to wake the village?</h2><p class="mute small">This computes the result. Players will only learn deaths when you tap Reveal.</p><button class="big navy" data-a="finish">Wake everyone up</button><div style="height:8px"></div><button class="ghost" data-a="prev">← Back</button></div>` + nightSummary();
      const k = st[S.step], R = ROLES[k], spec = stepSpec(k), hs = holders(k), rec = S.act[k] || { t: [] }, al = alive().map(p => p.id);
      return h + `<div class="card"><div class="row sp"><span class="step">NIGHT ${S.night} · STEP ${S.step + 1} OF ${st.length}</span><span class="chip ${R.team}">${TEAM[R.team]}</span></div>
        <h2 style="margin:8px 0 4px">Wake ${esc(R.n)}${k === 'mafia' ? ' (all)' : ''}</h2>
        <p class="small">${hs.length ? hs.map(p => '<b>' + esc(p.name) + '</b>').join(', ') : '<span class="evil">No one alive holds this role — pause briefly so no one can tell.</span>'}</p>
        <p class="mute small">${esc(R.d)}</p>
        ${hs.length && spec.n ? `<label>${esc(spec.verb)} ${spec.n > 1 ? '(' + spec.n + ')' : ''}</label>${pickHTML(al, rec.t, spec.n, 'data-tgt')}` : ''}
        ${hs.length && k === 'sniper' ? `<label for="sng">Role the Sniper names</label><select id="sng" data-fresh="1"><option value="">—</option>${Object.keys(ROLES).filter(x => S.players.some(p => p.role === x)).map(x => `<option value="${x}" ${rec.g === x ? 'selected' : ''}>${esc(ROLES[x].n)}</option>`).join('')}</select>` : ''}
        ${hs.length && ['watcher', 'poseidon', 'bookkeeper', 'sailor', 'seeker', 'spy', 'alchemist', 'detective'].includes(k) ? `<label for="nt">Note (what you told them)</label><input id="nt" data-fresh="1" value="${esc(rec.note || '')}" placeholder="optional">` : ''}
        ${hs.length ? helper(k).map(x => `<div class="banner ${x.startsWith('⚠') || x.startsWith('✗') ? 'warn' : 'info'} small">${esc(x)}</div>`).join('') : ''}
        <div class="row" style="margin-top:12px"><button class="ghost" data-a="prev" ${S.step ? '' : 'disabled'}>← Back</button><button class="grow" data-a="next">Role sleeps · Next →</button></div></div>` + nightSummary();
    }
    if (S.phase === 'dawn') {
      const r = S.res || { deaths: [], notes: [] };
      return h + `<div class="card"><div class="step">NIGHT ${S.night} RESULT · ONLY YOU SEE THIS</div><h2 style="margin:6px 0">Who dies</h2>
        <ul class="list">${r.deaths.map((d, i) => `<li><input type="checkbox" style="width:22px;min-height:22px" data-dtog="${i}" ${d.on ? 'checked' : ''}><b class="grow">${esc(nm(d.id))}</b><span class="small mute">${esc(d.why)} · ${esc(label(P(d.id)))}</span></li>`).join('') || '<li class="mute">Nobody dies.</li>'}</ul>
        <div class="row" style="margin-top:6px"><select id="addD"><option value="">+ Add a death…</option>${alive().filter(p => !r.deaths.some(d => d.id === p.id)).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
        ${r.notes.length ? `<hr><b>Notes</b><ul>${r.notes.map(n => `<li class="small">${esc(n)}</li>`).join('')}</ul>` : ''}
        <div style="height:10px"></div><button class="big red" data-a="revealNight">Reveal to everyone</button><div style="height:8px"></div><button class="ghost" data-a="backNight">← Back to night</button></div>`;
    }
    if (S.phase === 'day') return h + dayTab();
    return h;
  }
  function nightSummary() {
    const st = steps();
    return `<div class="card"><details><summary>Night actions so far</summary><ul class="list small">${st.map((k, i) => `<li><span class="grow">${i === S.step ? '▶ ' : ''}${esc(ROLES[k].n)}</span><span class="mute">${(S.act[k]?.t || []).map(nm).map(esc).join(', ') || '—'}</span><button class="sm ghost" data-goto="${i}">Go</button></li>`).join('')}</ul></details></div>`;
  }
  function roster() {
    return `<div class="card"><h3>Roles</h3><ul class="list">${S.players.map(p => `<li class="${p.alive ? '' : 'dead'}"><span class="grow nm">${esc(p.name)}</span><span class="chip ${teamOf(p.role)}">${esc(label(p))}</span></li>`).join('')}</ul></div>`;
  }
  function dayTab() {
    const V = S.vote, al = alive();
    let h = `<div class="card"><div class="step">DAY ${S.day}</div><div class="row" style="margin-top:8px"><button class="navy grow" data-a="night">Sleep the village · Night ${S.night + 1}</button></div></div>`;
    if (!V || (V.done && V.closed)) h += timerCard('Discussion');
    if (S.nom) {
      const by = S.nom.by, tg = [...new Set(Object.values(by))].filter(id => P(id)?.alive);
      h += `<div class="card"><div class="row sp"><h3>Players are nominating</h3><button class="sm ghost" data-a="cancelNom">Cancel</button></div>
        <p class="small mute">Everyone sees who nominated whom. ${Object.keys(by).length} of ${al.length} have nominated.</p>
        <ul class="list small">${Object.entries(by).map(([a, b]) => `<li><span class="grow">${esc(nm(a))}</span><span>nominated <b>${esc(nm(b))}</b></span></li>`).join('') || '<li class="mute">No nominations yet…</li>'}</ul>
        ${tg.length ? `<p class="small">On the block: <b>${tg.map(nm).map(esc).join(', ')}</b></p>` : ''}
        <div class="row" style="margin-top:6px"><span class="small">Votes cast on</span><select id="vm" data-fresh="1" style="width:auto"><option value="phone" ${S.cfg.voteMode === 'phone' ? 'selected' : ''}>players' phones</option><option value="god" ${S.cfg.voteMode === 'god' ? 'selected' : ''}>God's phone</option></select></div>
        <div style="height:10px"></div><button class="big" data-a="closeNom" ${tg.length ? '' : 'disabled'}>Close nominations & start vote</button></div>`;
    } else if (!V || V.closed) {
      const pm = (S.cfg.nomMode || 'god') === 'players';
      h += `<div class="card"><h3>Nominations</h3>
        <div class="row" style="margin:6px 0 10px"><span class="small">Who nominates?</span><select id="nmode" data-fresh="1" style="width:auto"><option value="god" ${pm ? '' : 'selected'}>God picks</option><option value="players" ${pm ? 'selected' : ''}>Players nominate on phones</option></select></div>
        ${pm ? `<p class="small mute">Each alive player nominates one player on their phone. Everyone sees who nominated whom, then only the nominated players are voted on.</p><button class="big" data-a="openNom">Open nominations</button></div>` : `<p class="small mute">Pick the nominated players, then start the vote. Voting order is random.</p>${pickHTML(al.map(p => p.id), sel.nom || [], 99, 'data-nom')}
        <div class="row" style="margin-top:10px"><span class="small">Votes cast on</span><select id="vm" data-fresh="1" style="width:auto"><option value="phone" ${S.cfg.voteMode === 'phone' ? 'selected' : ''}>players' phones</option><option value="god" ${S.cfg.voteMode === 'god' ? 'selected' : ''}>God's phone</option></select></div>
        <div style="height:10px"></div><button class="big" data-a="startVote" ${(sel.nom || []).length ? '' : 'disabled'}>Start vote</button></div>`}`;
    } else {
      const cur = V.order[V.idx];
      h += `<div class="card"><div class="row sp"><h3>${esc(V.label)}</h3><button class="sm ghost" data-a="cancelVote">Cancel</button></div>
        ${V.nomBy ? `<p class="small">${Object.entries(V.nomBy).map(([a, b]) => esc(nm(a)) + ' → ' + esc(nm(b))).join(' · ')}</p>` : ''}
        <p class="small mute">Candidates: ${V.c.map(nm).map(esc).join(', ')} · ${V.mode === 'phone' ? 'players vote on their phones' : 'you record each vote'}</p>
        ${!V.done ? `<div class="banner info"><b>Now voting: ${esc(nm(cur))}</b> (${V.idx + 1}/${V.order.length})${V.mode === 'god' ? `<div class="pick" style="margin-top:8px">${V.c.map(c => `<button data-gv="${c}">${esc(nm(c))}</button>`).join('')}<button class="ghost" data-gv="skip">No vote</button></div>` : `<div class="row" style="margin-top:8px"><button class="sm ghost" data-gv="skip">Skip this voter</button></div>`}</div>` : ''}
        <ul class="list small">${V.order.map((id, i) => `<li class="voter ${i === V.idx && !V.done ? 'cur' : ''}"><span class="grow">${i + 1}. ${esc(nm(id))}</span><span>${V.votes[id] ? (V.votes[id] === 'skip' ? '<span class="mute">no vote</span>' : '→ ' + esc(nm(V.votes[id]))) : ''}</span></li>`).join('')}</ul>
        ${V.idx && !V.done ? '<button class="sm ghost" data-a="undoVote">Undo last vote</button>' : ''}
        ${V.done ? voteResult(V) : ''}</div>`;
    }
    h += `<div class="card"><h3>God's tools</h3>
      <div class="row" style="margin-top:8px"><button class="ghost" data-a="mafiaLeft">Reveal Mafia left</button><button class="ghost" data-a="evilLeft">Reveal evil left</button></div>
      <label for="annT">Announcement to all phones</label><div class="row"><input id="annT" class="grow" style="width:auto" placeholder="Type a message"><button data-a="ann">Send</button></div>
      ${holders('whistle').length ? `<hr><b>Whistle Blower</b> <span class="small mute">(${esc(holders('whistle').map(p => p.name).join(', '))})</span>${impairedDay(holders('whistle')[0]) ? '<div class="small evil">⚠ Drunk/poisoned — power fails.</div>' : ''}<div class="row" style="margin-top:6px"><select id="wbT" class="grow" style="width:auto"><option value="">Choose a target…</option>${al.filter(p => p.role !== 'whistle').map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><button class="red" data-a="whistle">Execute</button></div>` : ''}
      ${holders('mayor').length && !S.mayorRevealed ? `<hr><b>Mayor</b> <span class="small mute">(${esc(holders('mayor')[0].name)})</span> <button class="sm ghost" data-a="mayor">Mayor reveals</button>` : S.mayorRevealed ? `<hr><b>Mayor</b> <span class="small mute">${esc(nm(S.mayorRevealed))} revealed · vote counts double</span>` : ''}
      ${S.silenced && S.silenced.length ? `<hr><b>Silenced today:</b> ${S.silenced.map(nm).map(esc).join(', ')}` : ''}
      ${S.players.some(p => p.role === 'craftsman') ? `<hr><b>Craftsman</b> <span class="small mute">${S.used.craftsman ? 'question used' : 'question available'}</span> ${S.used.craftsman ? '' : '<button class="sm ghost" data-a="craft">Mark used</button>'}` : ''}
      </div>`;
    return h;
  }
  function voteResult(V) {
    const r = V.res, top = r.top;
    let h = `<hr><b>Result</b><ul class="list small">${V.c.map(c => `<li><span class="grow">${esc(nm(c))}</span><b>${r.tally[c]}</b></li>`).join('')}</ul>`;
    if (!top.length) return h + `<p>No votes cast.</p><button class="ghost" data-a="closeVote">No execution</button>`;
    if (top.length === 1) return h + `<div class="row"><button class="red grow" data-exec="${top[0]}">Execute ${esc(nm(top[0]))}</button><button class="ghost" data-a="closeVote">Spare</button></div>`;
    if (V.tie < 3) return h + `<div class="banner warn">Tie between ${top.map(nm).map(esc).join(' & ')}. ${V.tie ? 'Tie revote ' + V.tie + ' of 3 also tied.' : ''}</div>
      <div class="row"><input id="tieMin" type="number" min="0.5" step="0.5" value="1" style="width:80px"><button class="ghost grow" data-a="tieTalk">Tied players discuss</button></div><div style="height:8px"></div><button class="big" data-a="tieVote">Revote on tied players (${V.tie + 1}/3)</button>`;
    return h + `<div class="banner warn">Still tied after 3 revotes. God decides who dies.</div><div class="pick">${top.map(c => `<button class="red" data-exec="${c}">Kill ${esc(nm(c))}</button>`).join('')}<button class="ghost" data-a="closeVote">Nobody</button></div>`;
  }
  function playersTab() {
    const roleOpts = cur => Object.keys(ROLES).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(ROLES[k].n)}</option>`).join('');
    return alerts() + `<div class="card"><h3>All players</h3><p class="small mute">Only you can see this. Kill anyone at any time.</p><ul class="list">${S.players.map(p => `<li class="${p.alive ? '' : 'dead'}">
      <div class="grow"><b class="nm">${esc(p.name)}</b> ${p.role ? `<span class="chip ${teamOf(p.role)}">${esc(label(p))}</span>` : ''} ${p.drunk ? '<span class="chip">Drunk</span>' : ''} ${(S.poisoned || []).includes(p.id) ? '<span class="chip">Poisoned</span>' : ''} ${p.alive ? '' : '<span class="chip">Dead</span>'}</div>
      <div class="row">${p.alive ? `<button class="sm red" data-kill="${p.id}">Kill</button>` : `<button class="sm ghost" data-revive="${p.id}">Revive</button>`}
      ${p.role ? `<button class="sm ghost" data-drunk="${p.id}">${p.drunk ? 'Sober' : 'Drunk'}</button><button class="sm navy" data-rd="${p.id}">Change role</button>` : ''}</div></li>`).join('')}</ul></div>
      ${killDialog ? `<div class="ov"><div class="box"><h2>Kill ${esc(nm(killDialog))}?</h2><p>Reveal it to everyone now, or hold it until you tap Reveal.</p><div class="row" style="justify-content:center"><button data-kd="now">Kill & reveal now</button><button data-kd="later">Hold for reveal</button><button data-kd="cancel" style="background:transparent;color:#f2ead9">Cancel</button></div></div></div>` : ''}`;
  }
  let killDialog = null, roleDialog = null;
  function roleDialogHTML() {
    if (!roleDialog) return '';
    const p = P(roleDialog);
    const opts = GROUPS.map(([g, t]) => `<optgroup label="${t}">${Object.keys(ROLES).filter(k => ROLES[k].g === g).map(k => `<option value="${k}" ${k === p.role ? 'selected' : ''}>${esc(ROLES[k].n)}${S.players.some(q => q.role === k && q.id !== p.id) ? ' (in play)' : ''}</option>`).join('')}</optgroup>`).join('');
    return `<div class="ov"><div class="box" style="text-align:left"><h2 style="font-size:26px">Change ${esc(p.name)}'s role</h2><p style="opacity:.8">Now: ${esc(label(p))}</p>
      <label for="rdSel" style="color:#cfc4b2">New role</label><select id="rdSel" data-fresh="1">${opts}</select>
      <label style="color:#f2ead9;font-size:16px;margin:14px 0"><input type="checkbox" id="rdNote" data-fresh="1" checked style="width:22px;min-height:22px;vertical-align:middle"> Alert ${esc(p.name)} that their role changed</label>
      <p class="small" style="opacity:.7">Either way, their role card shows the new role the next time they tap Show my role. Teammates and the night order update by themselves.</p>
      <div class="row"><button class="grow" data-rdsave="1">Save</button><button data-rdcancel="1" style="background:transparent;color:#f2ead9">Cancel</button></div></div></div>`;
  }
  function setRole(p, k, tell) {
    const old = label(p); p.role = k; p.ri = null;
    if (ROLES[k].num) { const hs = S.players.filter(q => q.role === k); hs.forEach((q, i) => q.ri = hs.length > 1 ? i + 1 : null); }
    if (tell) notify(p, 'role', 'God has changed your role. Tap “Show my role” when no one is looking.');
    log(p.name + ': ' + old + ' → ' + label(p) + (tell ? '' : ' (silently)'));
    checkWin(); commit();
  }
  function setupTab() {
    if (!['lobby', 'setup', 'roles'].includes(S.phase) && !S.winner) return `<div class="card"><h2>Change roles mid-game</h2><p class="small mute">Give any player a new role. Players' “Roles in play” list, teammates and your night steps update to match.</p><ul class="list">${S.players.map(p => `<li class="${p.alive ? '' : 'dead'}"><span class="grow nm">${esc(p.name)}</span><span class="chip ${teamOf(p.role)}">${esc(label(p))}</span><button class="sm navy" data-rd="${p.id}">Change</button></li>`).join('')}</ul></div><div class="card"><button class="ghost" data-a="endGame">End this game & return to setup</button></div>`;
    const tot = totalRoles(), n = S.players.length, ev = Object.keys(ROLES).filter(k => ROLES[k].team === 'evil').reduce((a, k) => a + (S.counts[k] || 0), 0), nu = Object.keys(ROLES).filter(k => ROLES[k].team === 'neutral').reduce((a, k) => a + (S.counts[k] || 0), 0);
    const ctl = k => { const R = ROLES[k], c = S.counts[k] || 0; return R.multi ? `<div class="cnt"><button class="ghost" data-cnt="${k}" data-d="-1">−</button><b>${c}</b><button class="ghost" data-cnt="${k}" data-d="1">+</button></div>` : `<input type="checkbox" style="width:24px;min-height:24px" data-tog="${k}" ${c ? 'checked' : ''}>`; };
    return `<div class="card"><h2>Choose roles</h2><p class="small">Players <b>${n}</b> · Roles <b class="${tot === n ? 'good' : 'evil'}">${tot}</b> · Good ${tot - ev - nu} · Evil ${ev}${nu ? ' · Neutral ' + nu : ''}</p>
      <div class="row"><button class="ghost" data-a="autofill">Fill the rest with Villagers</button></div></div>
      ${GROUPS.map(([g, t]) => `<div class="card"><h3>${t}</h3>${Object.keys(ROLES).filter(k => ROLES[k].g === g).map(k => `<div class="rl"><div class="grow"><b class="${ROLES[k].team}">${esc(ROLES[k].n)}${ROLES[k].pair ? ' (pair · 2 players)' : ''}</b><div class="d">${esc(ROLES[k].d)}</div></div>${ctl(k)}</div>`).join('')}</div>`).join('')}
      <div class="card"><h3>Game settings</h3>
      <label for="cfgMk">Mafia kills per night</label><select id="cfgMk" data-fresh="1">${[1, 2, 3].map(x => `<option ${S.cfg.mk === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <label for="cfgDisc">Default discussion time (minutes)</label><input id="cfgDisc" data-fresh="1" type="number" min="0.5" step="0.5" value="${S.cfg.disc}">
      <label for="cfgNm">Nominations</label><select id="cfgNm" data-fresh="1"><option value="god" ${(S.cfg.nomMode || 'god') === 'god' ? 'selected' : ''}>God picks the nominees</option><option value="players" ${S.cfg.nomMode === 'players' ? 'selected' : ''}>Players nominate on their phones</option></select>
      <label for="cfgVm">Votes are cast on</label><select id="cfgVm" data-fresh="1"><option value="phone" ${S.cfg.voteMode === 'phone' ? 'selected' : ''}>Each player's phone</option><option value="god" ${S.cfg.voteMode === 'god' ? 'selected' : ''}>God's phone (God counts)</option></select>
      <label><input type="checkbox" id="cfgSc" data-fresh="1" style="width:20px;min-height:20px;vertical-align:middle" ${S.cfg.showCounts ? 'checked' : ''}> Show players how many of each role are in play</label></div>
      <button class="big red" data-a="deal" ${tot === n && n ? '' : 'disabled'}>${S.phase === 'roles' ? 'Re-deal' : 'Deal roles randomly'}</button><div style="height:30px"></div>`;
  }
  function logTab() {
    return `<div class="card"><h3>Game log</h3><ul class="list small">${S.log.map(l => `<li><span class="mute" style="width:64px">${esc(l.ph)}</span><span class="grow">${esc(l.t)}</span></li>`).join('') || '<li class="mute">Nothing yet</li>'}</ul></div>
      <div class="card"><h3>Hand over the God role</h3>${S.xfer ? `<p class="small">On the new God's phone, open this site, tap <b>Take over as God</b> and enter:</p><div class="row" style="justify-content:center;gap:24px"><div class="center"><div class="step">ROOM</div><div class="big-code" style="font-size:30px">${esc(code)}</div></div><div class="center"><div class="step">HANDOVER CODE</div><div class="big-code" style="font-size:30px">${esc(S.xfer)}</div></div></div><p class="small mute center">This phone stops being God as soon as they take over. Keep it open until then.</p><button class="ghost" data-a="xferCancel">Cancel handover</button>` : `<p class="small mute">Pass hosting to another phone mid-game. Everything carries over: roles, deaths, votes, the log.</p><button class="navy" data-a="xfer">Create handover code</button>`}</div>
      <div class="card"><button class="ghost" data-a="endGame">End game & return to setup</button> <button class="ghost" data-a="leave">Leave (home)</button></div>`;
  }

  function bind() {
    const q = (s, f) => app.querySelectorAll(s).forEach(e => e.onclick = () => f(e));
    q('[data-a]', e => act(e.dataset.a, e));
    q('[data-kick]', e => { S.kicked = [...(S.kicked || []), e.dataset.kick]; S.players = S.players.filter(p => p.id !== e.dataset.kick); commit(); });
    q('[data-tgt]', e => { const k = steps()[S.step], max = +e.dataset.max, id = e.dataset.tgt; const r = S.act[k] = S.act[k] || { t: [] }; if (r.t.includes(id)) r.t = r.t.filter(x => x !== id); else { r.t.push(id); if (r.t.length > max) r.t.shift(); } commit(); });
    q('[data-nom]', e => { const id = e.dataset.nom; sel.nom = sel.nom || []; sel.nom = sel.nom.includes(id) ? sel.nom.filter(x => x !== id) : [...sel.nom, id]; render(); });
    q('[data-goto]', e => { S.step = +e.dataset.goto; commit(); });
    q('[data-gv]', e => castVote(S.vote.order[S.vote.idx], e.dataset.gv));
    q('[data-exec]', e => { S.pending.push({ id: e.dataset.exec, why: 'Executed by the village', ctx: 'vote' }); S.vote.closed = true; log(nm(e.dataset.exec) + ' sentenced by the village'); commit(); });
    q('[data-kill]', e => { killDialog = e.dataset.kill; render(); });
    q('[data-rd]', e => { roleDialog = e.dataset.rd; render(); });
    q('[data-rdcancel]', () => { roleDialog = null; render(); });
    q('[data-rdsave]', () => { const p = P(roleDialog), k = $('#rdSel').value, tell = $('#rdNote').checked; roleDialog = null; if (p && k && k !== p.role) setRole(p, k, tell); else render(); });
    q('[data-kd]', e => { const id = killDialog; killDialog = null; if (e.dataset.kd === 'cancel') return render(); S.pending.push({ id, why: 'Killed by God', ctx: 'god' }); if (e.dataset.kd === 'now') revealPending(); else commit(); });
    q('[data-revive]', e => { const p = P(e.dataset.revive); p.alive = true; notify(p, 'role', 'God has brought you back into the game.'); log(p.name + ' revived by God'); announce(p.name + ' is back in the game.'); checkWin(); commit(); });
    q('[data-drunk]', e => { const p = P(e.dataset.drunk); p.drunk = !p.drunk; log(p.name + (p.drunk ? ' marked Drunk' : ' sobered')); commit(); });
    q('[data-dtog]', e => { S.res.deaths[+e.dataset.dtog].on = e.checked; commit(); });
    q('[data-tog]', e => { S.counts[e.dataset.tog] = e.checked ? 1 : 0; S.phase = S.phase === 'roles' ? 'roles' : 'setup'; commit(); });
    q('[data-cnt]', e => { const k = e.dataset.cnt; S.counts[k] = Math.max(k === 'mafia' ? 1 : 0, Math.min(ROLES[k].multi, (S.counts[k] || 0) + +e.dataset.d)); commit(); });
    q('[data-inherit]', e => { const p = P(e.dataset.inherit); p.role = 'poisoner'; notify(p, 'role', 'The Poisoner died and chose you. You are now the Poisoner.'); log(p.name + ' inherited the Poisoner role'); S.prompts = S.prompts.filter(x => x.id !== e.dataset.pr); checkWin(); commit(); });
    q('[data-hunt]', e => { S.prompts = S.prompts.filter(x => x.id !== e.dataset.pr); const d = kill([{ id: e.dataset.hunt, why: 'Shot by the Hunter' }], 'chain'); if (d.length) announce('The Hunter took ' + d.map(p => p.name).join(', ') + ' down with them.'); checkWin(); commit(); });
    q('[data-dismiss]', e => { S.prompts = S.prompts.filter(x => x.id !== e.dataset.dismiss); commit(); });
    q('[data-keep]', e => { const pr = S.prompts.find(x => x.t === 'bomb'); const id = e.dataset.keep; if (pr.keep.includes(id)) pr.keep = pr.keep.filter(x => x !== id); else { pr.keep.push(id); if (pr.keep.length > 4) pr.keep.shift(); } commit(); });
    q('[data-bomb]', e => { const pr = S.prompts.find(x => x.id === e.dataset.bomb); S.prompts = S.prompts.filter(x => x !== pr); const died = kill(alive().filter(p => !pr.keep.includes(p.id)).map(p => ({ id: p.id, why: 'Suicide Bomber blast' })), 'blast'); announce('💥 The blast killed ' + (died.map(p => p.name).join(', ') || 'no one') + '.'); checkWin(); commit(); });
    q('[data-chatdone]', e => { S.chats = S.chats.filter(c => c.id !== e.dataset.chatdone); commit(); });
    const ad = $('#addD'); if (ad) ad.onchange = () => { if (ad.value) { S.res.deaths.push({ id: ad.value, why: 'Added by God', on: true }); commit(); } };
    const sg = $('#sng'); if (sg) sg.onchange = () => { const k = 'sniper'; S.act[k] = S.act[k] || { t: [] }; S.act[k].g = sg.value; commit(); };
    const nt = $('#nt'); if (nt) nt.oninput = () => { const k = steps()[S.step]; S.act[k] = S.act[k] || { t: [] }; S.act[k].note = nt.value; LS.set(KEY, S); };
    const nmo = $('#nmode'); if (nmo) nmo.onchange = () => { S.cfg.nomMode = nmo.value; commit(); };
    const vm = $('#vm'); if (vm) vm.onchange = () => { S.cfg.voteMode = vm.value; commit(); };
    const c1 = $('#cfgMk'); if (c1) c1.onchange = () => { S.cfg.mk = +c1.value; commit(); };
    const c2 = $('#cfgDisc'); if (c2) c2.onchange = () => { S.cfg.disc = Math.max(0.5, +c2.value || 5); commit(); };
    const c3 = $('#cfgVm'); if (c3) c3.onchange = () => { S.cfg.voteMode = c3.value; commit(); };
    const c5 = $('#cfgNm'); if (c5) c5.onchange = () => { S.cfg.nomMode = c5.value; commit(); };
    const c4 = $('#cfgSc'); if (c4) c4.onchange = () => { S.cfg.showCounts = c4.checked; commit(); };
    const qr = $('#qr'); if (qr && window.qrcode) { try { const g = qrcode(0, 'M'); g.addData(location.origin + location.pathname + '?r=' + code); g.make(); qr.innerHTML = g.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) {} }
  }
  function act(a) {
    const V = S.vote;
    switch (a) {
      case 'copy': { const u = location.origin + location.pathname + '?r=' + code; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Link copied'), () => toast(u)); break; }
      case 'toSetup': S.phase = 'setup'; tab = 'setup'; commit(); break;
      case 'autofill': { const others = totalRoles() - (S.counts.villager || 0); S.counts.villager = Math.max(0, S.players.length - others); commit(); break; }
      case 'deal': case 'redeal': deal(); break;
      case 'night': if (S.pending.length && !confirmFlag('night')) return; startNight(); break;
      case 'next': S.step++; commit(); break;
      case 'prev': S.step = Math.max(0, S.step - 1); commit(); break;
      case 'finish': finishNight(); break;
      case 'backNight': S.phase = 'night'; S.res = null; commit(); break;
      case 'revealNight': revealNight(); break;
      case 'revealPending': revealPending(); break;
      case 'clearPending': S.pending = []; commit(); break;
      case 'revealWin': S.winner = S.winPending; S.winPending = null; S.phase = 'over'; S.timer = null; S.vote = null; log(WIN[S.winner] + ' wins — revealed'); commit(); break;
      case 'ignoreWin': S.winPending = null; commit(); break;
      case 'again': S.phase = 'setup'; S.winner = null; S.players.forEach(p => { p.role = null; p.alive = true; p.notes = []; p.drunk = false; p.stolen = null; }); S.ann = []; tab = 'setup'; commit(); break;
      case 'endGame': S.phase = 'setup'; S.winner = null; S.winPending = null; S.vote = null; S.timer = null; S.pending = []; S.prompts = []; S.players.forEach(p => { p.role = null; p.alive = true; p.notes = []; p.drunk = false; p.stolen = null; }); S.ann = []; announce('God ended the game.'); tab = 'setup'; commit(); break;
      case 'leave': location.href = location.pathname; break;
      case 'tStart': setTimer(Math.round((+$('#tmin').value || S.cfg.disc) * 60), 'Discussion'); break;
      case 'tPause': S.timer.rem = S.timer.end - Date.now(); S.timer.run = false; commit(); break;
      case 'tResume': S.timer.end = Date.now() + S.timer.rem; S.timer.run = true; S.timer.beeped = false; commit(); break;
      case 'tAdd': if (S.timer.run) S.timer.end += 60000; else S.timer.rem += 60000; S.timer.beeped = false; commit(); break;
      case 'tEnd': S.timer = { ...S.timer, run: false, rem: 0, beeped: true }; announce('Discussion is over.'); commit(); break;
      case 'tStop': S.timer = null; commit(); break;
      case 'startVote': { const c = (sel.nom || []).filter(id => P(id)?.alive); if (!c.length) return; sel.nom = []; startVote(c, 'Vote · Day ' + S.day); break; }
      case 'openNom': S.nom = { by: {}, key: rid(6) }; S.vote = null; S.timer = null; announce('Nominations are open — nominate a player on your phone.'); log('Player nominations opened'); commit(); break;
      case 'cancelNom': S.nom = null; commit(); break;
      case 'closeNom': { const by = S.nom.by, c = [...new Set(Object.values(by))].filter(id => P(id)?.alive); if (!c.length) return; S.nom = null; log('Nominations: ' + Object.entries(by).map(([a, b]) => nm(a) + ' → ' + nm(b)).join(', ')); startVote(c, 'Vote · Day ' + S.day, 0, by); break; }
      case 'cancelVote': S.vote = null; commit(); break;
      case 'undoVote': if (V && V.idx) { V.idx--; delete V.votes[V.order[V.idx]]; V.done = false; V.res = null; commit(); } break;
      case 'closeVote': V.closed = true; log('No execution'); commit(); break;
      case 'tieTalk': setTimer(Math.round((+$('#tieMin').value || 1) * 60), 'Tie defence: ' + V.res.top.map(nm).join(' vs ')); break;
      case 'tieVote': startVote(V.res.top, 'Tie revote ' + (V.tie + 1) + ' of 3', V.tie + 1); break;
      case 'mafiaLeft': announce('God reveals: ' + holders('mafia').length + ' Mafia remain.'); commit(); break;
      case 'evilLeft': announce('God reveals: ' + alive().filter(p => teamOf(p.role) === 'evil').length + ' evil players remain.'); commit(); break;
      case 'ann': { const t = $('#annT').value.trim(); if (!t) return; announce(t); $('#annT').value = ''; commit(); toast('Sent'); break; }
      case 'whistle': { const t = P($('#wbT').value), w = holders('whistle')[0]; if (!t || !w) return toast('Choose a target'); if (impairedDay(w)) { log('Whistle Blower power failed (impaired) on ' + t.name); toast('Impaired — nothing happens'); return; } const evil = teamOf(t.role) === 'evil'; S.pending.push(evil ? { id: t.id, why: 'Whistle Blower exposed them', ctx: 'god' } : { id: w.id, why: 'Whistle Blower accused a good player', ctx: 'god' }); log('Whistle Blower ' + w.name + ' accused ' + t.name + (evil ? ' (evil)' : ' (good)')); announce('The Whistle Blower has accused ' + t.name + '!'); commit(); break; }
      case 'xfer': S.xfer = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); log('Handover code created'); commit(); break;
      case 'xferCancel': net.clear(T.xfer(S.xfer)); S.xfer = null; commit(); break;
      case 'mayor': { const m = holders('mayor')[0]; if (!m) return; S.mayorRevealed = m.id; announce(m.name + ' is the Mayor! Their vote now counts double.'); log(m.name + ' revealed as Mayor'); commit(); break; }
      case 'craft': S.used.craftsman = true; commit(); break;
    }
  }
  const confirmFlag = () => { toast('Reveal or cancel the pending deaths first'); return false; };
  render(); publish(true);
}

/* ======================================================================
   PLAYER
   ====================================================================== */
function startPlayer(code, name) {
  code = code.toUpperCase();
  const T = topics(code);
  let pid = LS.get('dh_pid_' + code); if (!pid) { pid = rid(16); LS.set('dh_pid_' + code, pid); }
  LS.set('dh_last_player', { code, name });
  let pub = null, me = null, conn = 0, lastHeard = 0, offset = 0, showRole = false, hideT = null, tab = 'main', pickV = null, pickKey = null, pickN = null, pickNKey = null;
  const seenN = new Set(LS.get('dh_seen_' + code) || []), queue = [];
  let winSeen = LS.get('dh_win_' + code) || null;
  const net = Net((topic, m) => {
    const sig = o => JSON.stringify({ ...o, v: 0, now: 0, _i: 0 });
    if (topic === T.pub && m.k === 'pub') { if (pub && m.v <= pub.v) return; const same = pub && sig(pub) === sig(m); pub = m; offset = Date.now() - m.now; lastHeard = Date.now(); const w = $('#lost'); if (w) w.style.display = 'none'; if (!same) render(); }
    else if (topic === T.priv(pid) && m.k === 'priv') { if (me && m.v <= me.v) return; lastHeard = Date.now(); if (me && sig(me) === sig(m)) { me = m; return; } const prevDeal = me?.deal; me = m; if (prevDeal !== undefined && prevDeal !== m.deal) { LS.del('dh_rs_' + code); } checkNotes(); render(); }
  }, n => { conn = n; const d = $('#cdot'); if (d) d.className = 'dot' + (n ? ' on' : ''); if (n) send({ t: 'join', name }); });
  net.sub(T.pub); net.sub(T.priv(pid));
  const send = o => net.pub(T.up, { ...o, pid });
  setInterval(() => { if (!me || !pub || !pub.players.some(p => p.id === pid)) send({ t: 'join', name }); }, 4000);
  setInterval(() => { tick(); if (Date.now() - lastHeard > 15000) { const w = $('#lost'); if (w) w.style.display = 'block'; } }, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden && showRole) { showRole = false; render(); } });

  function checkNotes() {
    for (const n of me.notes || []) if (!seenN.has(n.id) && !queue.some(x => x.id === n.id)) { queue.push(n); buzz(n.kind === 'death' ? [300, 100, 300] : 100); }
  }
  const ackNote = () => { const n = queue.shift(); if (n) { seenN.add(n.id); LS.set('dh_seen_' + code, [...seenN].slice(-60)); } render(); };
  const roleName = () => me?.role ? ROLES[me.role].n + (me.ri ? ' ' + me.ri : '') : '';
  const revealedOnce = () => LS.get('dh_rs_' + code) === me?.deal;
  function render() { keepInputs(inner); }
  function inner() {
    const night = pub && (pub.phase === 'night');
    document.body.className = night ? 'night' : '';
    const meP = pub?.players.find(p => p.id === pid);
    let h = `<div class="hdr"><div class="cz">${esc(name)} · ${esc(code)}</div><div class="row small"><span id="cdot" class="dot${conn ? ' on' : ''}"></span><button class="sm ghost" id="leave">Leave</button></div></div>
      <div id="lost" class="banner warn small" style="display:none;margin:8px 16px">Can't hear God's phone. Keep this page open — it reconnects automatically.</div>`;
    if (!pub || !meP) {
      app.innerHTML = h + `<div class="wrap"><div class="card center"><h2>Joining ${esc(code)}…</h2><p class="mute">${pub && !['lobby', 'setup'].includes(pub.phase) ? 'This game has already started. Ask God to start a new one.' : 'Connecting to the room. Make sure the code is right and God has the room open.'}</p></div></div>`;
      $('#leave').onclick = leave; return;
    }
    if (me?.role) h += `<div class="tabs"><button class="${tab === 'main' ? 'on' : ''}" data-t="main">Game</button><button class="${tab === 'roles' ? 'on' : ''}" data-t="roles">Roles in play</button><button class="${tab === 'people' ? 'on' : ''}" data-t="people">Players</button></div>`;
    h += '<div class="wrap">';
    if (tab === 'roles' && me?.role) h += `<div class="card"><h3>Roles in this game</h3>${pub.counts ? '<p class="small mute">' + pub.inPlay.map(k => esc(ROLES[k].n) + ' ×' + pub.counts[k]).join(' · ') + '</p>' : ''}${roleGuide(pub.inPlay)}</div>`;
    else if (tab === 'people' && me?.role) h += peopleCard();
    else h += mainView();
    h += '</div>';
    if (queue.length) { const n = queue[0]; h += `<div class="ov"><div class="box"><h2>${n.kind === 'death' ? 'You have died' : 'A message from God'}</h2><p style="font-size:19px">${esc(n.text)}</p>${n.kind === 'death' ? '<p class="small" style="opacity:.75">Stay quiet — the dead tell no tales. You can keep watching the game.</p>' : ''}<button class="big" id="ack">OK</button></div></div>`; }
    else if (pub.winner && winSeen !== pub.winner + me?.deal) { const won = me?.role ? (pub.winner === 'good' || pub.winner === 'evil' ? teamOf(me.role) === pub.winner : me.role === pub.winner) : null; h += `<div class="ov"><div class="box"><div class="step" style="color:#cfc4b2">THE DEVIL'S HOUR IS OVER</div><h2>${esc(WIN[pub.winner] || pub.winner)} wins</h2>${won !== null ? `<p style="font-size:22px">${won ? 'You won.' : 'You lost.'}</p>` : ''}<button class="big" id="winOk">Close</button></div></div>`; }
    app.innerHTML = h;
    bindP(); tick();
  }
  function roleCard() {
    if (!me?.role) return '';
    const R = ROLES[me.role], team = teamOf(me.role);
    if (!revealedOnce()) return `<div class="card center"><h2>Your role is ready</h2><p class="mute">Make sure nobody can see your screen.</p><button class="big red" id="first">Reveal my role</button></div>`;
    if (!showRole) return `<div class="card"><div class="row sp"><div><div class="step">YOUR ROLE IS HIDDEN</div><div class="small mute">Tap to peek — it hides again by itself.</div></div><button class="navy" id="show">Show my role</button></div></div>`;
    return `<div class="rolecard ${team}" style="margin:12px 0"><div class="step ${team}">${team === 'neutral' ? GOAL[me.role] : GOAL[team]}</div><div class="rn ${team}">${esc(roleName())}</div>
      ${me.stolen ? `<p><b>Stolen power:</b> ${esc(ROLES[me.stolen].n)} — ${esc(ROLES[me.stolen].d)}</p>` : ''}<p>${esc(R.d)}</p>
      ${me.mates?.length ? `<hr><div class="small"><b>You know:</b> ${me.mates.map(m => esc(m.name) + ' (' + esc(m.role) + ')' + (m.alive ? '' : ' †')).join(', ')}</div>` : ''}
      <div style="height:10px"></div><button class="ghost" id="hide">Hide role <span id="hcount"></span></button></div>`;
  }
  function mainView() {
    const ph = pub.phase, meP = pub.players.find(p => p.id === pid);
    let h = '';
    if (me && !me.alive) h += `<div class="banner warn"><b>You are dead.</b> Keep quiet and watch.</div>`;
    if (ph === 'lobby' || ph === 'setup') return h + `<div class="card center"><h2>You're in</h2><p class="mute">Waiting for God to deal the roles.</p></div>` + `<div class="card"><h3>Players (${pub.players.length})</h3><ul class="list">${pub.players.map(p => `<li>${esc(p.name)}${p.id === pid ? ' <span class="mute small">(you)</span>' : ''}</li>`).join('')}</ul></div>`;
    h += roleCard();
    if (ph === 'night') h += `<div class="card center" style="padding:36px 16px"><div class="step">NIGHT ${pub.night}</div><h2 style="font-size:30px;margin:10px 0">Close your eyes</h2><p class="mute">Open them only when God wakes your role.</p></div>`;
    if (ph === 'dawn') h += `<div class="card center"><div class="step">DAWN</div><h2 style="margin:8px 0">Wake up</h2><p class="mute">God is about to reveal what happened in the night.</p></div>`;
    if (pub.timer) h += `<div class="card"><div class="step center">${esc(pub.timer.label.toUpperCase())}</div><div class="timer tmr">${fmt(pub.timer.run ? pub.timer.end + offset - Date.now() : pub.timer.rem)}</div>${pub.timer.run ? '' : '<p class="center small mute">Paused</p>'}</div>`;
    if (pub.nom) h += nomCard(pub.nom);
    else if (pub.vote && !pub.vote.closed) h += voteCard(pub.vote);
    if (pub.ann.length) h += `<div class="card"><h3>From God</h3><ul class="list">${pub.ann.slice(0, 5).map((a, i) => `<li class="${i ? 'mute small' : ''}">${esc(a.t)}</li>`).join('')}</ul></div>`;
    if (ph !== 'night') h += `<div class="card"><div class="row sp"><span class="small">Need a private 2-minute word with God?</span><button class="sm ghost" id="chat">Request chat</button></div></div>`;
    return h;
  }
  function nomCard(N) {
    const nmv = id => pub.players.find(p => p.id === id)?.name || '?';
    if (pickNKey !== N.key) { pickNKey = N.key; pickN = null; }
    const mine = N.by[pid], meAlive = me?.alive, tg = [...new Set(Object.values(N.by))];
    let h = `<div class="card"><h3>Nominations are open</h3>`;
    if (meAlive) {
      h += mine ? `<div class="banner info">You nominated <b>${esc(nmv(mine))}</b>. Tap another player to change it.</div>` : `<p class="small">Tap a player you want to put on trial.</p>`;
      h += `<div class="pick">${pub.players.filter(p => p.alive && p.id !== pid).map(p => `<button class="${(pickN || mine) === p.id ? 'on' : ''}" data-pn="${p.id}">${esc(p.name)}</button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="red grow" id="sendN" ${pickN && pickN !== mine ? '' : 'disabled'}>Nominate</button>${mine ? '<button class="ghost" id="wdN">Withdraw</button>' : ''}</div>`;
    } else h += `<p class="small mute">The dead cannot nominate.</p>`;
    h += `<hr><ul class="list small">${Object.entries(N.by).map(([a, b]) => `<li><span class="grow">${esc(nmv(a))}${a === pid ? ' (you)' : ''}</span><span>nominated <b>${esc(nmv(b))}</b></span></li>`).join('') || '<li class="mute">No nominations yet</li>'}</ul>`;
    if (tg.length) h += `<p class="small">On the block: <b>${tg.map(nmv).map(esc).join(', ')}</b></p>`;
    return h + '</div>';
  }
  function voteCard(V) {
    const nmv = id => pub.players.find(p => p.id === id)?.name || '?';
    if (pickKey !== V.key + V.idx) { pickKey = V.key + V.idx; pickV = null; }
    const cur = V.order[V.idx], mine = !V.done && cur === pid && V.mode === 'phone';
    let h = `<div class="card"><div class="row sp"><h3>${esc(V.label)}</h3><span class="small mute">${V.mode === 'phone' ? 'vote on your phone' : 'God records votes'}</span></div><p class="small">On trial: <b>${V.c.map(nmv).map(esc).join(', ')}</b></p>${V.nomBy ? `<p class="small mute">${Object.entries(V.nomBy).map(([a, b]) => esc(nmv(a)) + ' → ' + esc(nmv(b))).join(' · ')}</p>` : ''}`;
    if (mine) h += `<div class="banner info"><b>Your turn to vote.</b> Who should be voted out?<div class="pick" style="margin-top:8px">${V.c.map(c => `<button class="${pickV === c ? 'on' : ''}" data-pv="${c}">${esc(nmv(c))}</button>`).join('')}<button class="${pickV === 'skip' ? 'on' : ''}" data-pv="skip">No vote</button></div><div style="height:8px"></div><button class="big red" id="castV" ${pickV ? '' : 'disabled'}>Cast vote</button></div>`;
    else if (!V.done) h += `<div class="banner info small">Now voting: <b>${esc(nmv(cur))}</b></div>`;
    h += `<ul class="list small">${V.order.map((id, i) => `<li class="voter ${i === V.idx && !V.done ? 'cur' : ''}"><span class="grow">${i + 1}. ${esc(nmv(id))}${id === pid ? ' (you)' : ''}</span><span>${V.votes[id] ? (V.votes[id] === 'skip' ? '<span class="mute">no vote</span>' : '→ ' + esc(nmv(V.votes[id]))) : ''}</span></li>`).join('')}</ul>`;
    if (V.done && V.res) h += `<hr><b>Tally</b> ${V.c.map(c => esc(nmv(c)) + ' ' + V.res.tally[c]).join(' · ')}${V.res.top.length > 1 ? '<div class="small evil">Tie!</div>' : ''}`;
    return h + '</div>';
  }
  function peopleCard() {
    return `<div class="card"><h3>Players</h3><ul class="list">${pub.players.map(p => `<li class="${p.alive ? '' : 'dead'}"><span class="grow nm">${esc(p.name)}${p.id === pid ? ' <span class="mute small">(you)</span>' : ''}</span><span class="small">${p.mayor ? '<b>Mayor</b> · ' : ''}${p.sil && p.alive ? '<span class="evil">Silenced</span> · ' : ''}${p.alive ? 'Alive' : 'Dead'}</span></li>`).join('')}</ul></div>`;
  }
  function tick() {
    const t = pub?.timer; if (!t) return;
    const rem = t.run ? t.end + offset - Date.now() : t.rem;
    document.querySelectorAll('.tmr').forEach(e => { e.textContent = fmt(rem); e.classList.toggle('low', rem < 30000); });
    const hc = $('#hcount'); if (hc && hideT) hc.textContent = '(' + Math.max(0, Math.ceil((hideT.at - Date.now()) / 1000)) + ')';
  }
  function show() { showRole = true; clearTimeout(hideT?.t); hideT = { at: Date.now() + 12000, t: setTimeout(() => { showRole = false; hideT = null; render(); }, 12000) }; render(); }
  function leave() { LS.del('dh_last_player'); location.href = location.pathname; }
  function bindP() {
    const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
    on('#leave', leave);
    on('#first', () => { LS.set('dh_rs_' + code, me.deal); show(); });
    on('#show', show);
    on('#hide', () => { showRole = false; clearTimeout(hideT?.t); hideT = null; render(); });
    on('#ack', ackNote);
    on('#winOk', () => { winSeen = pub.winner + me?.deal; LS.set('dh_win_' + code, winSeen); render(); });
    on('#chat', () => { send({ t: 'chat' }); toast('God has been asked for a private chat'); });
    on('#castV', () => { if (!pickV) return; const V = pub.vote, tgt = pickV; pickV = null; send({ t: 'vote', target: tgt, key: V.key }); toast('Vote sent');
      let tries = 0; const iv = setInterval(() => { if (!pub.vote || pub.vote.key !== V.key || pub.vote.votes[pid] || ++tries > 6) return clearInterval(iv); send({ t: 'vote', target: tgt, key: V.key }); }, 2500); render(); });
    const sendNom = tgt => { const N = pub.nom; if (!N) return; send({ t: 'nom', target: tgt, key: N.key }); let tries = 0; const iv = setInterval(() => { const n = pub.nom; if (!n || n.key !== N.key || (tgt === 'none' ? !(pid in n.by) : n.by[pid] === tgt) || ++tries > 6) return clearInterval(iv); send({ t: 'nom', target: tgt, key: N.key }); }, 2500); };
    on('#sendN', () => { if (!pickN) return; sendNom(pickN); toast('Nomination sent'); });
    on('#wdN', () => { pickN = null; sendNom('none'); toast('Nomination withdrawn'); });
    app.querySelectorAll('[data-pn]').forEach(b => b.onclick = () => { pickN = b.dataset.pn; render(); });
    app.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { pickV = b.dataset.pv; render(); });
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
  }
  render();
}

/* ================= boot ================= */
if (!LOCAL && typeof mqtt === 'undefined') app.innerHTML = '<div class="wrap"><div class="card">Could not load. Check your connection and refresh.</div></div>';
else home();
}
