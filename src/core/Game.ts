import { Component, h } from 'preact';
import { BUILDS } from '../../config/buildings';
import { FOOD_LEVEL, FREE_PEOPLE, START_COINS } from '../../config/economy';
import { NAMES, SHAPES } from '../../config/islands';
import { LANDS, LEVELS } from '../../config/levels';
import { PAL } from '../../config/palette';
import { RULES } from '../../config/rules';
import { ROUNDS, TIMERS } from '../../config/timers';
import { ART, drawRock } from '../art/buildings';
import { GF, drawGem, drawShard } from '../art/generator';
import { Px } from '../art/pixels';
import { freeFor, runOf, stageRank, tally } from '../buildings/economy';
import { checkPlacement } from '../construction/placement';
import { hash } from './noise';
import { many } from './text';
import { factoryCoins, secondsLeft } from '../generator/timer';
import { GH, GW, HH, HW, N, OX, OY, geo, nearGem, onLand } from '../islands/geography';
import { drawGround, seaTile } from '../islands/ground';
import { mini } from '../islands/minimap';
import { makeCity } from '../islands/sampleCity';
import { wild } from '../islands/wild';
import { ICONS, icPath } from '../ui/icons';
import { Screen } from '../ui/Screen';

export class Game extends Component<any, any> {
  [key: string]: any;
  declare state: any;
  constructor(p) {
    super(p);
    this.ic = {};
    for (const k in ICONS) this.ic[k] = icPath(ICONS[k]);
    this.to = null;
    this.ptr = new Map();
    this.fx = [];
    this.measure();
    const s = this.props.saved ? { ...this.props.saved } : null;
    if (s) Object.assign(s, s.isles[s.cur]);
    this.state = Object.assign(this.fresh(), s || {}, {
      panel: null,
      mode: null,
      ghost: null,
      sel: null,
      tab: 'city',
      sure: '',
      pick: 'crescent',
      toast: s ? '' : 'Welcome! Tap Build to place your first hut',
    });
    this.cam = this.home();
    this.cv = (el) => {
      if (el && el !== this.el) {
        this.el = el;
        this.ctx = el.getContext('2d');
      }
    };
  }
  // The screen is laid out 412 units wide on every phone. Height and sharpness follow the device.
  measure() {
    this.scale = window.innerWidth / 412;
    this.vh = Math.round(window.innerHeight / this.scale);
    this.cy = Math.round(this.vh * 0.459);
    this.dpr = Math.max(1, (window.devicePixelRatio || 1) * this.scale);
  }
  setState(o) {
    Object.assign(this.state, typeof o === 'function' ? o(this.state) : o);
    this.forceUpdate();
  } // applied at once, drawn on the next frame
  back() {
    const s = this.state;
    if (s.mode) this.setState({ mode: null, ghost: null });
    else if (s.panel === 'shape') this.setState({ panel: 'map' });
    else if (s.panel) this.setState({ panel: null, sel: null });
    else return false;
    return true;
  }
  snap(z) {
    return Math.max(1, Math.min(8, Math.round(z * this.dpr))) / this.dpr;
  }
  G() {
    return geo(this.state.shape, this.state.ex);
  }
  home() {
    const [x0, y0, x1, y1] = this.G().box,
      z = Math.min(1.55, 404 / (x1 - x0), (this.vh - 355) / (y1 - y0)),
      q = Math.floor(z * this.dpr + 0.02) / this.dpr;
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 10 / z, z: q * this.dpr >= 1 ? q : z };
  }
  settle(shape, n) {
    return { name: NAMES[n] || 'Island ' + (n + 1), shape, ex: 0, lv: 0, free: FREE_PEOPLE, items: wild(geo(shape, 0), null, []) };
  }
  fresh() {
    const a = this.settle('round', 0);
    return {
      coins: START_COINS,
      mins: 0,
      day: this.day(),
      isles: [a],
      cur: 0,
      ...a,
      fast: false,
      plan: 1,
      round: 1,
      phase: 'focus',
      left: TIMERS[1].focus * 60,
      at: null,
    };
  }
  isles() {
    const { isles, cur, name, shape, ex, lv, free, items } = this.state;
    return isles.map((q, k) => (k === cur ? { name, shape, ex, lv, free, items } : q));
  }
  visit(k) {
    const isles = this.isles();
    Object.assign(this.state, { isles, cur: k, ...isles[k] });
    this.setState({ panel: null, sel: null, mode: null, ghost: null });
    this.cam = this.home();
    this.cam.z *= 0.8;
    this.to = this.home();
    this.say(isles[k].name);
  }
  newIsle(shape) {
    const isles = this.isles();
    if (!this.canSettle()) return;
    isles.push(this.settle(shape, isles.length));
    this.state.isles = isles;
    Object.assign(this.state, isles[this.state.cur]);
    this.visit(isles.length - 1);
    this.say('Welcome to your ' + isles[isles.length - 1].name.toLowerCase() + '!');
  }
  canSettle() {
    const a = this.isles();
    return a.length < 1 + a.filter((q) => q.lv >= LEVELS.length - 1).length;
  }
  // ---- The two ways to grow ----
  goals() {
    const s = this.state;
    if (this.gFor === s.items && this.gKey === s.lv + '/' + s.ex + '/' + s.coins) return this.gVal;
    this.gFor = s.items;
    this.gKey = s.lv + '/' + s.ex + '/' + s.coins;
    const n = (this.tally = tally(s)),
      row = (name, have, need) => ({ name, have, need, ok: have >= need }),
      wrap = (rows) => ({
        rows,
        ok: rows.every((r) => r.ok),
        pct: Math.round((rows.reduce((a, r) => a + Math.min(1, r.have / Math.max(1, r.need)), 0) / rows.length) * 100),
      });
    const L = LEVELS[s.lv + 1],
      E = LANDS[s.ex + 1],
      words = { people: 'People', shop: 'Shops', farm: 'Farms', workshop: 'Workshops' };
    const level = L && { ...wrap(Object.keys(L.need).map((k) => row(words[k], n[k] || 0, L.need[k]))), name: L.name, gives: L.gives };
    const land = E && {
      ...wrap([
        row('Buildings', n.builds, E.builds),
        row('Coins', s.coins, E.coins),
        ...(E.level ? [{ name: 'Level', have: LEVELS[s.lv].name, need: LEVELS[E.level].name, ok: s.lv >= E.level, level: true }] : []),
      ]),
      squares: E.squares,
      coins: E.coins,
    };
    if (land)
      land.pct = Math.round(
        (land.rows.reduce((a, r) => a + (r.level ? (r.ok ? 1 : 0) : Math.min(1, r.have / r.need)), 0) / land.rows.length) * 100,
      );
    return (this.gVal = { level, land });
  }
  levelUp() {
    const g = this.goals().level;
    if (!g || !g.ok) return;
    const lv = this.state.lv + 1;
    this.setState({ lv, panel: null, ...(lv === FOOD_LEVEL ? { free: freeFor(this.state.items) } : {}) });
    this.party();
    this.say(
      lv === LEVELS.length - 1
        ? 'You reached Sky City! Open the map to settle a new island'
        : 'You are now a ' + g.name + '! Unlocked: ' + g.gives.toLowerCase(),
    );
  }
  expand() {
    const s = this.state,
      g = this.goals().land;
    if (!g || !g.ok) return;
    const a = geo(s.shape, s.ex),
      b = geo(s.shape, s.ex + 1);
    const items = wild(b, a, s.items);
    Object.assign(s, { ex: s.ex + 1 });
    this.setState({ items, coins: s.coins - g.coins, panel: null });
    this.to = this.home();
    let k = 0;
    for (let n = 0; n < 4000 && k < 26; n++) {
      const i = Math.floor(hash(n, 1) * N),
        j = Math.floor(hash(n, 2) * N);
      if (onLand(b, i, j) && !onLand(a, i, j)) {
        this.puff(i, j, 1);
        k++;
      }
    }
    this.say('Your island grew to ' + b.n + ' squares');
  }
  party() {
    const g = this.G().gem;
    for (let k = 0; k < 10; k++)
      this.fx.push({ x: (g.i - g.j) * HW + (hash(k, 3) - 0.5) * 180, y: (g.i + g.j) * HH + (hash(k, 4) - 0.5) * 110, r: 1.4, t: -k * 70 });
  }
  hint(g) {
    const r = g.rows.find((q) => !q.ok),
      w = runOf(this.state);
    if (r.name === 'People' && w.short) return 'Add a farm or shop';
    return r.level
      ? 'Reach ' + r.need
      : r.need -
          r.have +
          ' more ' +
          (r.need - r.have === 1
            ? { People: 'person', Shops: 'shop', Farms: 'farm', Workshops: 'workshop', Buildings: 'building', Coins: 'coin' }[r.name]
            : r.name.toLowerCase());
  }
  idleSet() {
    const s = this.state;
    if (this.iFor !== s.items || this.iLv !== s.lv) {
      this.iFor = s.items;
      this.iLv = s.lv;
      this.iVal = runOf(s).idle;
    }
    return this.iVal;
  }
  tip(w) {
    return w.short
      ? 'Add a farm or shop. ' + w.short + ' more ' + (w.short === 1 ? 'person' : 'people') + ' can move in.'
      : w.idle.size
        ? 'Add homes to wake up ' + (w.idle.size === 1 ? 'a paused workplace.' : w.idle.size + ' paused workplaces.')
        : '';
  }
  does(t, l) {
    const b = BUILDS[t];
    return b.people
      ? 'Homes for ' + b.people[l]
      : b.holds
        ? (t === 'farm' ? 'Feeds ' : 'Serves ') + b.holds[l]
        : b.workers
          ? b.workers[l] + ' workers, +' + b.bonus[l]
          : '';
  }
  day() {
    const d = new Date();
    return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  }
  componentDidMount() {
    this.spr = {};
    this.url = {};
    this.sea = [0, 1, 2].map((f) => {
      const g = seaTile(f);
      return g.canvas();
    });
    this.tiles();
    for (const t in ART)
      ART[t].forEach((f, l) => {
        const one = BUILDS[t].size === 1;
        for (let v = 0; v < 4; v++) {
          if (!one && v) {
            this.spr[t + l + v] = this.spr[t + l + 0];
            continue;
          }
          const g = one ? new Px(40, 124) : new Px(72, 160, 32);
          f(g, v);
          this.spr[t + l + v] = { c: g.canvas(), g };
        }
        this.url[t + l] = this.thumb(t, l);
      });
    for (let v = 0; v < 4; v++) {
      const g = drawRock(v);
      this.spr['rock0' + v] = { c: g.canvas(), g };
    }
    this.gem = Array.from({ length: GF }, (_, k) => drawGem(k));
    this.shard = drawShard();
    this.url.gem = this.gem[2].toDataURL();
    this.seaUrl = this.sea[0].toDataURL();
    this.world = document.createElement('canvas');
    this.world.width = GW;
    this.world.height = GH;
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.last = this.tick = 0;
    const loop = (t) => {
      this.raf = requestAnimationFrame(loop);
      const busy = this.ptr.size || this.to || this.fx.length;
      if (t - this.last < (busy ? 15 : 60)) return;
      const dt = Math.min(100, t - this.last);
      this.last = t;
      this.draw(t, dt);
      if (this.state.at && t - this.tick > 200) {
        this.tick = t;
        if (this.left() <= 0) this.finish();
        else this.forceUpdate();
      }
    };
    this.onSize = () => {
      this.measure();
      this.cam = this.home();
      this.forceUpdate();
    };
    window.addEventListener('resize', this.onSize);
    this.raf = requestAnimationFrame(loop);
    this.forceUpdate();
    if (this.state.toast) this.toastT = setTimeout(() => this.setState({ toast: '' }), 7000);
  }
  componentWillUnmount() {
    window.removeEventListener('resize', this.onSize);
    cancelAnimationFrame(this.raf);
    clearTimeout(this.toastT);
  }
  componentDidUpdate() {
    const { coins, mins, day, cur, fast, plan, round, phase, left, at } = this.state;
    this.props.save({ coins, mins, day, cur, fast, plan, round, phase, left, at, isles: this.isles() });
  }
  say(m) {
    clearTimeout(this.toastT);
    this.setState({ toast: m });
    this.toastT = setTimeout(() => this.setState({ toast: '' }), 3200);
  }
  // ---- Pomodoro timer: always worked out from the saved start time ----
  total(ph = this.state.phase) {
    const p = TIMERS[this.state.plan];
    return (ph === 'focus' ? p.focus : ph === 'short' ? p.rest : p.long) * 60;
  }
  left() {
    return secondsLeft(this.state, Date.now());
  }
  toggle() {
    const s = this.state;
    this.setState(s.at ? { at: null, left: this.left() } : { at: Date.now() });
  }
  secsOf(ph) {
    return this.total(ph);
  }
  finish(early = false) {
    const s = this.state;
    if (s.phase !== 'focus') {
      this.setState({
        phase: 'focus',
        round: s.phase === 'long' ? 1 : s.round + 1,
        left: this.secsOf('focus'),
        at: null,
        panel: s.mode ? s.panel : 'gen',
      });
      return this.say(early ? 'Break skipped' : 'Break over, ready to focus?');
    }
    const m = early ? Math.floor((this.total() - this.left()) / 60) : TIMERS[s.plan].focus,
      next = early ? 'focus' : s.round >= ROUNDS ? 'long' : 'short',
      x = factoryCoins(runOf(s).bonus, m);
    this.got = m;
    this.extra = x;
    this.full = !early;
    this.setState({
      coins: s.coins + m + x,
      mins: (s.day === this.day() ? s.mins : 0) + m,
      day: this.day(),
      phase: next,
      left: this.secsOf(next),
      at: null,
      panel: s.mode ? s.panel : 'done',
      toast: s.mode ? '+' + (m + x) + ' coins from your focus session' : '',
    });
  }
  // ---- Building rules ----
  occ() {
    if (this.occFor !== this.state.items) {
      this.occFor = this.state.items;
      const o = (this.occMap = new Int32Array(N * N));
      this.byId = new Map();
      this.state.items.forEach((q) => {
        this.byId.set(q.id, q);
        const s = q.t === 'rock' ? 2 : BUILDS[q.t].size;
        for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) o[(q.i + a) * N + q.j + b] = q.id;
      });
    }
    return this.occMap;
  }
  at(i, j) {
    return i >= 0 && j >= 0 && i < N && j < N ? this.occ()[i * N + j] : 0;
  }
  check(t, i, j, id = 0) {
    this.occ();
    return checkPlacement(
      this.G(),
      (x, y) => this.at(x, y),
      (o) => this.byId.get(o),
      t,
      i,
      j,
      id,
    );
  }
  spot(t, near) {
    // nearest open ground first, then any legal square
    this.occ();
    const G = this.G(),
      s = BUILDS[t].size,
      roomy = (i, j) => {
        for (let a = -1; a <= s; a++)
          for (let b = -1; b <= s; b++) {
            const o = this.at(i + a, j + b);
            if (!onLand(G, i + a, j + b) || (o && this.byId.get(o).t !== t)) return false;
          }
        return true;
      };
    for (const need of [true, false]) {
      let best = null,
        bd = 1e9;
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          const d = Math.hypot(i - near.i, j - near.j);
          if (d < bd && !this.check(t, i, j) && (!need || roomy(i, j))) {
            bd = d;
            best = { i, j };
          }
        }
      if (best) return best;
    }
    return null;
  }
  // ---- Camera and touch ----
  tileAt(x, y) {
    return { i: Math.floor((x / HW + y / HH) / 2), j: Math.floor((y / HH - x / HW) / 2) };
  }
  look(i, j, s = 1) {
    const z = Math.max(this.snap(1.15), this.cam.z);
    this.to = { x: (i - j) * HW, y: (i + j + s) * HH + 130 / z, z };
  }
  world_(e) {
    const r = this.el.getBoundingClientRect(),
      k = 412 / r.width,
      x = (e.clientX - r.left) * k,
      y = (e.clientY - r.top) * k;
    return { x, y, wx: (x - 206) / this.cam.z + this.cam.x, wy: (y - this.cy) / this.cam.z + this.cam.y };
  }
  zoom(f, at) {
    const z = Math.max(0.264, Math.min(8 / this.dpr, this.cam.z * f));
    this.cam.x = at.wx - (at.x - 206) / z;
    this.cam.y = at.wy - (at.y - this.cy) / z;
    this.cam.z = z;
    this.to = null;
    this.clamp();
  }
  step(d) {
    const c = this.to || this.cam;
    this.to = { x: c.x, y: c.y, z: this.snap(c.z + d / this.dpr) };
  }
  clamp() {
    const [a, b, x, y] = this.G().box;
    this.cam.x = Math.max(a - 40, Math.min(x + 40, this.cam.x));
    this.cam.y = Math.max(b - 60, Math.min(y + 60, this.cam.y));
  }
  onDown(e) {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
    const p = this.world_(e);
    this.ptr.set(e.pointerId, p);
    this.start = this.ptr.size === 1 ? p : null;
    this.to = null;
  }
  onMove(e) {
    if (!this.ptr.has(e.pointerId)) return;
    const a = this.ptr.get(e.pointerId),
      p = this.world_(e);
    if (this.ptr.size === 1) {
      if (this.start && Math.hypot(p.x - this.start.x, p.y - this.start.y) > 8) this.start = null;
      if (!this.start) {
        this.cam.x -= (p.x - a.x) / this.cam.z;
        this.cam.y -= (p.y - a.y) / this.cam.z;
        this.clamp();
        this.ptr.set(e.pointerId, p);
      }
    } else if (this.ptr.size === 2) {
      this.pinched = true;
      const o = [...this.ptr].find((q) => q[0] !== e.pointerId)[1],
        d0 = Math.hypot(a.x - o.x, a.y - o.y),
        d1 = Math.hypot(p.x - o.x, p.y - o.y),
        mx = (p.x + o.x) / 2,
        my = (p.y + o.y) / 2;
      if (d0 > 5)
        this.zoom(d1 / d0, { x: mx, y: my, wx: (mx - 206) / this.cam.z + this.cam.x, wy: (my - this.cy) / this.cam.z + this.cam.y });
      this.ptr.set(e.pointerId, p);
    }
  }
  onUp(e) {
    const s = this.start;
    this.ptr.delete(e.pointerId);
    this.start = null;
    if (!this.ptr.size && this.pinched) {
      this.pinched = false;
      this.to = { x: this.cam.x, y: this.cam.y, z: this.snap(this.cam.z) };
    }
    this.tapped = s;
  }
  key(o) {
    return o.t + o.l + (o.id & 3);
  }
  pos(o) {
    const g = this.spr[this.key(o)].g,
      s = o.t === 'rock' ? 2 : BUILDS[o.t].size;
    return [(o.i - o.j) * HW - g.w / 2, (o.i + o.j + 2 * s) * HH + 1 - g.h];
  }
  hit(p) {
    const gm = this.G().gem,
      gx = (gm.i - gm.j) * HW,
      gy = (gm.i + gm.j + 1) * HH;
    if (Math.abs(p.wx - gx) < 30 && p.wy > gy - 118 && p.wy < gy + 20) return 'gem';
    const L = this.sorted;
    for (let k = L.length - 1; k >= 0; k--) {
      const o = L[k];
      if (o.t === 'lake' || o.t === 'road') continue;
      const [x, y] = this.pos(o),
        g = this.spr[this.key(o)].g,
        X = Math.floor(p.wx - x),
        Y = Math.floor(p.wy - y);
      if (X < 0 || Y < 0 || X >= g.w || Y >= g.h) continue;
      if (g.get(X, Y) || g.get(X + 1, Y + 1) || g.get(X - 1, Y - 1)) return o;
    }
    const q = this.tileAt(p.wx, p.wy);
    return this.byId.get(this.at(q.i, q.j)) || null;
  }
  tap(p) {
    const s = this.state;
    if (s.mode) {
      const q = this.tileAt(p.wx, p.wy);
      if (s.mode.size === 2) {
        q.i--;
        q.j--;
        q.i += 0;
      }
      if (q.i >= -1 && q.j >= -1 && q.i < N && q.j < N) this.setState({ ghost: q });
      return;
    }
    const o = this.hit(p);
    if (o === 'gem') return this.openGen();
    if (!o) return;
    if (o.t === 'rock') return this.say('Mountains are part of the island');
    this.look(o.i, o.j, BUILDS[o.t].size);
    this.setState({ panel: 'item', sel: o.id, toast: '' });
  }
  openGen() {
    const g = this.G().gem;
    this.look(g.i, g.j, -5);
    this.setState({ panel: 'gen', toast: '', sel: null });
  }
  grow(items, extra = {}) {
    const a = this.goals(),
      was = [a.level && a.level.ok, a.land && a.land.ok];
    this.setState({ items, ...extra });
    this.state.items = items;
    Object.assign(this.state, extra);
    const b = this.goals();
    if (b.level && b.level.ok && !was[0]) this.say('Ready to become a ' + b.level.name + '. Tap your goals');
    else if (b.land && b.land.ok && !was[1]) this.say('Your island is ready to grow. Tap your goals');
  }
  puff(i, j, s) {
    this.fx.push({ x: (i - j) * HW, y: (i + j + s) * HH, r: s, t: 0 });
  }
  // ---- Drawing ----
  tiles() {
    // roads and lakes join up with their neighbours: 16 shapes each
    this.road = [];
    this.shore = [];
    this.hole = [];
    for (let m = 0; m < 16; m++) {
      const r = new Px(32, 16),
        a = new Px(32, 16),
        h = new Px(32, 16);
      for (let y = 0; y < 16; y++)
        for (let x = -16; x < 16; x++) {
          const u = ((x + 0.5) / 16 + (y + 0.5) / 8) / 2,
            v = ((y + 0.5) / 8 - (x + 0.5) / 16) / 2;
          if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
          const X = x + 16,
            D = [m & 1 ? 9 : u, m & 2 ? 9 : 1 - u, m & 4 ? 9 : v, m & 8 ? 9 : 1 - v];
          let e = Math.min(...D);
          if (e > 1) e = 9;
          const cu = Math.min(u, 1 - u),
            cv = Math.min(v, 1 - v);
          if (e > 0.2 && cu < 0.2 && cv < 0.2) e = Math.max(cu, cv);
          let c = e < 0.09 ? 1 : e < 0.2 ? 4 : 1;
          if (
            e > 0.3 &&
            ((m === 3 && Math.abs(v - 0.5) < 0.045 && ((u * 4) | 0) & 1) || (m === 12 && Math.abs(u - 0.5) < 0.045 && ((v * 4) | 0) & 1))
          )
            c = 3;
          r.d[y * 32 + X] = c;
          let s = Math.min(
            D[0] - 0.1 - 0.05 * Math.sin(v * 12.566),
            D[1] - 0.1 - 0.05 * Math.sin(v * 12.566 + 2),
            D[2] - 0.1 - 0.05 * Math.sin(u * 12.566),
            D[3] - 0.1 - 0.05 * Math.sin(u * 12.566 + 2),
          );
          const co = (p, q) => {
            if (p < 0.45 && q < 0.45) s = Math.min(s, 0.38 - Math.hypot(0.45 - p, 0.45 - q));
          };
          co(D[0], D[2]);
          co(D[0], D[3]);
          co(D[1], D[2]);
          co(D[1], D[3]);
          if (s > 0.05) h.d[y * 32 + X] = 1;
          else a.d[y * 32 + X] = s > -0.01 ? 1 : s > -0.13 && (X + y) & 1 ? 3 : 0;
        }
      this.road.push(r.canvas());
      this.shore.push(a.canvas());
      this.hole.push(h.canvas());
    }
  }
  thumb(t, l) {
    const s = this.spr[t + l + 0];
    if (t !== 'lake' && t !== 'road') return this.crop(s.c);
    const c = document.createElement('canvas');
    c.width = 40;
    c.height = 124;
    const x = c.getContext('2d');
    if (t === 'road') x.drawImage(this.road[3], 4, 107);
    else {
      x.drawImage(this.hole[0], 4, 107);
      x.globalCompositeOperation = 'source-in';
      x.drawImage(this.sea[0], 0, 0);
      x.globalCompositeOperation = 'source-over';
      x.drawImage(this.shore[0], 4, 107);
      x.drawImage(s.c, 0, 0);
    }
    return this.crop(c);
  }
  crop(c) {
    const x = c.getContext('2d'),
      d = x.getImageData(0, 0, c.width, c.height).data;
    let a = c.width,
      b = c.height,
      e = 0,
      f = 0;
    for (let i = 0; i < c.width; i++)
      for (let j = 0; j < c.height; j++)
        if (d[(j * c.width + i) * 4 + 3]) {
          a = Math.min(a, i);
          b = Math.min(b, j);
          e = Math.max(e, i);
          f = Math.max(f, j);
        }
    const w = e - a + 1,
      h = f - b + 1,
      o = document.createElement('canvas');
    o.width = w;
    o.height = h;
    o.getContext('2d').drawImage(c, -a, -b);
    return { src: o.toDataURL(), w, h };
  }
  bake() {
    const s = this.state,
      G = this.G(),
      gk = s.shape + s.ex,
      k = gk + (s.mode ? 'm' + s.mode.t + (s.mode.id || 0) : '');
    if (this.groundKey !== gk) {
      this.groundKey = gk;
      this.ground = drawGround(G, s.ex + 1 < LANDS.length ? geo(s.shape, s.ex + 1) : null).canvas();
    }
    if (this.bakedItems === s.items && this.bakedMode === k) return;
    this.bakedItems = s.items;
    this.bakedMode = k;
    this.occ();
    const c = this.world.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, GW, GH);
    c.drawImage(this.ground, 0, 0);
    c.translate(OX, OY);
    const hide = s.mode && s.mode.id,
      L = (this.sorted = s.items
        .map((o) => ({ ...o, d: o.i + o.j + (o.t === 'rock' || BUILDS[o.t].size === 2 ? 1 : 0) }))
        .sort((a, b) => a.d - b.d));
    const mask = (o, t) =>
      [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ].reduce((m, [a, b], n) => {
        const q = this.byId.get(this.at(o.i + a, o.j + b));
        return q && q.t === t && q.id !== hide ? m | (1 << n) : m;
      }, 0);
    L.forEach((o) => {
      if (o.id === hide || (o.t !== 'lake' && o.t !== 'road')) return;
      const x = (o.i - o.j) * HW - 16,
        y = (o.i + o.j) * HH,
        m = mask(o, o.t);
      if (o.t === 'road') c.drawImage(this.road[m], x, y);
      else {
        c.globalCompositeOperation = 'destination-out';
        c.drawImage(this.hole[m], x, y);
        c.globalCompositeOperation = 'source-over';
        c.drawImage(this.shore[m], x, y);
      }
    });
    if (s.mode) {
      c.fillStyle = 'rgba(58,58,58,.42)';
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          if (!onLand(G, i, j)) continue;
          const o = this.at(i, j),
            bad = s.mode.size === 1 ? this.check(s.mode.t, i, j, hide || 0) : (o && o !== hide) || nearGem(G, i, j, 1);
          if (bad) this.dia(c, i, j, 1, true);
        }
      c.globalAlpha = 0.55;
    }
    L.forEach((o) => {
      if (o.id === hide || o.t === 'road') return;
      const [x, y] = this.pos(o);
      c.drawImage(this.spr[this.key(o)].c, x, y);
    });
    c.globalAlpha = 1;
    this.idleSet().forEach((id) => {
      const o = this.byId.get(id);
      if (!o || id === hide) return;
      const g = this.spr[this.key(o)].g;
      if (g.top === undefined) {
        let t = 0;
        while (t < g.h && ![...Array(g.w).keys()].some((q) => g.get(q, t))) t++;
        g.top = t;
      }
      const [, y] = this.pos(o),
        X = (o.i - o.j) * HW,
        Y = y + g.top - 15;
      c.fillStyle = PAL[1];
      c.fillRect(X - 8, Y, 16, 13);
      c.fillStyle = PAL[4];
      c.fillRect(X - 6, Y + 2, 12, 9);
      c.fillStyle = PAL[1];
      c.fillRect(X - 3, Y + 4, 2, 5);
      c.fillRect(X + 1, Y + 4, 2, 5);
    });
  }
  dia(c, i, j, s, fill = false) {
    const x = (i - j) * HW,
      y = (i + j) * HH;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + HW * s, y + HH * s);
    c.lineTo(x, y + 2 * HH * s);
    c.lineTo(x - HW * s, y + HH * s);
    c.closePath();
    fill ? c.fill() : c.stroke();
  }
  draw(t, dt) {
    const c = this.ctx,
      el = this.el;
    if (!c || !this.world) return;
    const s = this.state,
      still = this.mq.matches,
      D = this.dpr,
      W = Math.round(412 * D),
      H = Math.round(this.vh * D);
    if (el.width !== W || el.height !== H) {
      el.width = W;
      el.height = H;
    }
    if (this.to) {
      const k = still ? 1 : 1 - Math.pow(0.004, dt / 420),
        a = this.cam,
        b = this.to;
      a.x += (b.x - a.x) * k;
      a.y += (b.y - a.y) * k;
      a.z += (b.z - a.z) * k;
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.5 && Math.abs(a.z - b.z) < 0.004) {
        Object.assign(a, b);
        this.to = null;
      }
    }
    this.bake();
    const cam = this.cam,
      z = D * cam.z,
      T = still ? 0 : t;
    c.setTransform(z, 0, 0, z, Math.round(D * (206 - cam.x * cam.z)), Math.round(D * (this.cy - cam.y * cam.z)));
    c.imageSmoothingEnabled = z < 0.95;
    c.fillStyle = c.createPattern(this.sea[Math.floor(T / 700) % 3], 'repeat');
    c.fillRect(cam.x - 210 / cam.z, cam.y - (this.cy + 4) / cam.z, 420 / cam.z, (this.vh + 9) / cam.z);
    c.drawImage(this.world, -OX, -OY);
    const sel = s.panel === 'item' && this.byId.get(s.sel);
    if (sel) {
      c.strokeStyle = PAL[1];
      c.lineWidth = 2;
      this.dia(c, sel.i, sel.j, BUILDS[sel.t].size);
      if (sel.t !== 'road') {
        const [x, y] = this.pos(sel);
        c.drawImage(this.spr[this.key(sel)].c, x, y);
      }
    }
    this.drawGenerator(c, T, !!s.at && s.phase === 'focus');
    if (!still && !s.mode)
      this.sorted.forEach((o) => {
        if (o.t !== 'workshop' || o.l !== 2) return;
        const x = (o.i - o.j) * HW,
          y = (o.i + o.j + 4) * HH;
        if (Math.abs(x - cam.x) > 260 / cam.z || Math.abs(y - cam.y) > 560 / cam.z) return;
        for (let k = 0; k < 8; k++) {
          const q = (t / 3200 + (k >> 1) / 4 + o.i * 0.3) % 1,
            b = k & 1,
            r = Math.round(2 + q * 4);
          c.globalAlpha = 1 - q;
          c.fillStyle = k & 2 ? PAL[3] : PAL[4];
          c.strokeStyle = PAL[2];
          c.lineWidth = 0.5;
          const X = Math.round(x + (b ? 11 : -1) + q * 9),
            Y = Math.round(y - (b ? 86 : 100) - q * 22);
          c.fillRect(X, Y, r, r);
          c.strokeRect(X, Y, r, r);
        }
        c.globalAlpha = 1;
      });
    if (s.mode && s.ghost) {
      const g = s.ghost,
        m = s.mode,
        ok = !this.check(m.t, g.i, g.j, m.id || 0);
      c.fillStyle = ok ? PAL[4] : 'rgba(58,58,58,.8)';
      this.dia(c, g.i, g.j, m.size, true);
      c.strokeStyle = PAL[1];
      c.lineWidth = 2;
      this.dia(c, g.i, g.j, m.size);
      c.globalAlpha = ok ? 1 : 0.55;
      const o = { t: m.t, l: m.l, id: m.id || 0, i: g.i, j: g.j },
        [x, y] = this.pos(o);
      if (m.t === 'road') c.drawImage(this.road[0], (g.i - g.j) * HW - 16, (g.i + g.j) * HH);
      else if (m.t === 'lake') {
        c.save();
        this.dia(c, g.i, g.j, 0.9, true);
        c.clip();
        c.drawImage(this.sea[0], (g.i - g.j) * HW - 60, (g.i + g.j) * HH - 40);
        c.restore();
      }
      c.drawImage(this.spr[this.key(o)].c, x, y);
      c.globalAlpha = 1;
      const ax = (g.i - g.j) * HW,
        ay = Math.min(y + 80, (g.i + g.j) * HH - 26) + Math.round(Math.sin(T / 160) * 2);
      for (let k = 0; k < 7; k++) {
        c.fillStyle = PAL[1];
        c.fillRect(ax - 8 + k, ay - 8 + k, 17 - 2 * k, 3);
      }
      for (let k = 0; k < 5; k++) {
        c.fillStyle = PAL[4];
        c.fillRect(ax - 5 + k, ay - 6 + k, 11 - 2 * k, 1);
      }
    }
    this.fx = this.fx.filter((f) => {
      f.t += dt;
      const q = f.t / 600;
      if (q >= 1 || still) return false;
      if (q < 0) return true;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * 6.28,
          r = (8 + q * 18) * f.r,
          w = Math.round(5 * (1 - q)) + 1,
          X = Math.round(f.x + Math.cos(a) * r),
          Y = Math.round(f.y + Math.sin(a) * r * 0.5 - q * 8);
        c.fillStyle = PAL[1];
        c.fillRect(X - 1, Y - 1, w + 2, w + 2);
        c.fillStyle = k % 2 ? PAL[4] : PAL[3];
        c.fillRect(X, Y, w, w);
      }
      return true;
    });
  }
  drawGenerator(c, t, on) {
    const gm = this.G().gem,
      x = (gm.i - gm.j) * HW,
      y = (gm.i + gm.j + 1) * HH,
      sp = on ? 2.2 : 1,
      bob = Math.round(Math.sin(t / 900) * 4),
      top = y - 112 + bob,
      mid = top + 44;
    const orbit = (front) => {
      for (let k = 0; k < 72; k++) {
        const a = (k / 72) * 6.283 + (t / 5200) * sp,
          q = Math.sin(a);
        if (q > 0 !== front || k % 4 === 3) continue;
        c.fillStyle = front ? PAL[1] : PAL[3];
        c.fillRect(Math.round(x + Math.cos(a) * 42), Math.round(mid + q * 11), 2, 2);
      }
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * 6.283 + (t / 2600) * sp,
          q = Math.sin(a);
        if (q > 0 === front)
          c.drawImage(this.shard, Math.round(x + Math.cos(a) * 47 - 4), Math.round(mid - 8 + q * 14 + Math.sin(t / 700 + k) * 2));
      }
    };
    c.fillStyle = PAL[4];
    for (let k = 0; k < (on ? 22 : 9); k++) {
      const q = (t / (on ? 1300 : 3000) + hash(k, 4)) % 1,
        a = hash(k, 7) * 6.283,
        r = 11 * (1 - q * 0.7);
      c.fillStyle = k & 1 ? PAL[4] : PAL[2];
      c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.45 - q * 34), 2, 2);
    }
    orbit(false);
    c.drawImage(this.gem[Math.floor((t / 150) * sp) % GF], x - 36, top);
    orbit(true);
    for (let k = 0; k < 3; k++) {
      const q = (t / 1700 + k / 3) % 1,
        w = Math.sin(q * 3.14);
      if (w < 0.35) continue;
      const X = Math.round(x + [-29, 24, 9][k]),
        Y = Math.round(top + [8, 16, 58][k]),
        r = w > 0.75 ? 3 : 2;
      c.fillStyle = PAL[1];
      c.fillRect(X - r - 1, Y - 1, 2 * r + 3, 3);
      c.fillRect(X - 1, Y - r - 1, 3, 2 * r + 3);
      c.fillStyle = PAL[4];
      c.fillRect(X - r, Y, 2 * r + 1, 1);
      c.fillRect(X, Y - r, 1, 2 * r + 1);
    }
  }
  // ---- Values for the screens ----
  render() {
    return h(Screen, { v: this.values() });
  }
  values() {
    const s = this.state,
      set = (o) => this.setState(o),
      url = this.url || {},
      P = s.panel,
      m = s.mode,
      gh = s.ghost,
      pad = (n) => String(n).padStart(2, '0');
    const g = this.goals(),
      w = runOf(s),
      rk = s.lv,
      R = LEVELS[rk],
      people = this.tally.people,
      pic = (k, z, mh) => {
        const u = url[k];
        if (!u) return { src: '', w: '1px', h: '1px' };
        const q = Math.min(z, mh / u.h);
        return { src: u.src, w: Math.round(u.w * q) + 'px', h: Math.round(u.h * q) + 'px' };
      };
    const left = this.left(),
      sec = Math.ceil(left),
      tot = this.total(),
      pct = Math.min(100, (1 - left / tot) * 100),
      clock = pad(Math.floor(sec / 60)) + ':' + pad(sec % 60),
      focus = s.phase === 'focus',
      run = !!s.at,
      plan = TIMERS[s.plan],
      started = run || left < tot,
      phaseName = focus ? 'Focus' : s.phase === 'short' ? 'Short break' : 'Long break',
      earned = Math.floor((tot - left) / 60);
    const it = (P === 'item' && this.byId && this.byId.get(s.sel)) || s.items.find((o) => o.id === s.sel),
      def = it && BUILDS[it.t],
      nx = it && it.l + 1 < def.stages.length ? it.l + 1 : 0,
      cost = nx ? def.cost[nx] : 0,
      lock = nx ? stageRank(it.t, nx) > rk : false,
      short = nx && !lock && cost > s.coins;
    const why = m && gh && this.world ? this.check(m.t, gh.i, gh.j, m.id || 0) : '',
      poor = m && !m.id && m.cost > s.coins,
      bad = !!why || poor;
    const mins = s.day === this.day() ? s.mins : 0,
      today = mins >= 60 ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : mins + 'm';
    const titles = {
      goals: ['Next goals', 'Do them in any order'],
      map: ['Your islands', 'Coins are shared between them'],
      shape: ['Choose a shape', 'It starts small and grows into this'],
      gen: ['The gemstone', 'Focus to charge it and earn coins'],
      done: [this.full ? 'Focus complete' : 'Session ended early', many(this.got || 0, 'minute') + ' of focus, ' + today + ' today'],
      build: ['Build', R.name + ', ' + many(s.coins, 'coin') + ' to spend'],
      item: [
        it ? def.stages[it.l] : '',
        it ? (def.stages.length > 1 ? def.name + ', stage ' + (it.l + 1) + ' of ' + def.stages.length : def.note) : '',
      ],
      guide: ['Game guide', ''],
    };
    const again = (k, f) => () => {
      if (s.sure !== k) return set({ sure: k });
      f();
      this.to = this.home();
    };
    const T = s.tab,
      seg = (on) => (on ? 'ink' : 'px');
    return {
      cv: this.cv,
      down: (e) => this.onDown(e),
      move: (e) => this.onMove(e),
      up: (e) => this.onUp(e),
      click: () => {
        const p = this.tapped;
        this.tapped = null;
        if (p) this.tap(p);
      },
      cancel: (e) => {
        this.ptr.delete(e.pointerId);
        this.start = null;
      },
      wheel: (e) => this.zoom(e.deltaY < 0 ? 1.12 : 0.89, this.world_(e)),
      ic: this.ic,
      gemImg: url.gem,
      coinDigits: String(s.coins)
        .padStart(4, '0')
        .split('')
        .map((c) => ({ c })),
      clockDigits: clock.split('').map((c) => ({
        c,
        bg: c === ':' ? 'transparent' : '#3a3a3a',
        fg: c === ':' ? '#3a3a3a' : '#dcdcdc',
        w: c === ':' ? '8px' : '19px',
      })),
      vh: this.vh + 'px',
      scale: this.scale,
      rankName: R.name,
      peopleLine: people + (people === 1 ? ' person' : ' people'),
      toast: s.toast,
      showToast: !!s.toast && P !== 'done',
      isHome: !P && !m,
      hasPanel: !!P,
      isPlacing: !!m,
      showGoals: !m && P !== 'guide',
      gLevel: g.level ? g.level.name : 'Top level',
      gLevelSub: !g.level ? 'Sky City' : g.level.ok ? 'Ready!' : this.hint(g.level),
      gLevelPct: (g.level ? g.level.pct : 100) + '%',
      gLand: g.land ? 'More land' : 'Full size',
      gLandSub: !g.land ? LANDS[s.ex].squares + ' squares' : g.land.ok ? 'Ready!' : this.hint(g.land),
      gLandPct: (g.land ? g.land.pct : 100) + '%',
      hot1: g.level && g.level.ok ? '#3a3a3a' : 'transparent',
      hotT1: g.level && g.level.ok ? '#dcdcdc' : '#3a3a3a',
      hot2: g.land && g.land.ok ? '#3a3a3a' : 'transparent',
      hotT2: g.land && g.land.ok ? '#dcdcdc' : '#3a3a3a',
      status: !it
        ? ''
        : def.workers && w.works
          ? w.idle.has(it.id)
            ? 'Paused. Needs ' + many(def.workers[it.l] - w.spare, 'more worker')
            : nx && !lock && def.workers[nx] - def.workers[it.l] > w.spare
              ? 'Working. The upgrade needs ' + many(def.workers[nx] - def.workers[it.l] - w.spare, 'more worker')
              : 'Working well'
          : def.people && w.short
            ? 'Add a farm or shop to fill every home'
            : '',
      hasStatus: !!it && !!((def.workers && w.works) || (def.people && w.short)),
      tip: this.tip(w),
      hasTip: !!this.tip(w),
      hasRun: w.fed,
      running: [
        ['People', w.people],
        ['Room in homes', w.homes],
        ['Farms and shops support', w.holds],
        ...(w.works
          ? [
              ['Working in factories', w.people - w.spare],
              ['Factory coins per 25 minutes', '+' + w.bonus + (w.full ? ', the most' : '')],
            ]
          : []),
      ].map(([name, val]) => ({ name, val })),
      isGoals: P === 'goals',
      openGoals: () => set({ panel: 'goals', toast: '', sel: null }),
      paths: [
        g.level && {
          title: 'Become a ' + g.level.name,
          sub: 'Unlocks: ' + g.level.gives,
          rows: g.level.rows,
          ok: g.level.ok,
          cta: g.level.ok ? 'Level up' : 'Not ready yet',
          act: () => this.levelUp(),
        },
        g.land && {
          title: 'Grow your island',
          sub: 'From ' + LANDS[s.ex].squares + ' to ' + g.land.squares + ' squares',
          rows: g.land.rows,
          ok: g.land.ok,
          cta: g.land.ok ? 'Expand for ' + g.land.coins : 'Not ready yet',
          act: () => this.expand(),
        },
      ]
        .filter(Boolean)
        .map((p) => ({
          ...p,
          cls: p.ok ? 'ink' : 'off',
          off: !p.ok,
          rows: p.rows.map((r) => ({
            name: r.name,
            val: r.level ? r.need : Math.min(r.have, r.need) + ' of ' + r.need,
            tick: r.ok ? '#3a3a3a' : 'transparent',
          })),
        })),
      allDone: !g.level && !g.land,
      isMap: P === 'map',
      openMap: () => set({ panel: 'map', toast: '', sel: null }),
      isShape: P === 'shape',
      seaBg: this.seaUrl ? 'url(' + this.seaUrl + ')' : 'none',
      islands:
        P === 'map'
          ? this.isles().map((q, k) => {
              const u = mini(q.shape, q.ex, q.items);
              return {
                name: q.name,
                line: LEVELS[q.lv].name + ', ' + runOf(q).people + ' people',
                src: u.src,
                w: u.w,
                h: u.h,
                tag: k === s.cur ? 'You are here' : 'Visit',
                go: () => (k === s.cur ? set({ panel: null }) : this.visit(k)),
              };
            })
          : [],
      newLine: this.canSettle() ? 'Ready to settle' : 'Reach Sky City on your newest island',
      newCls: this.canSettle() ? 'px' : 'off',
      newOff: !this.canSettle(),
      openShape: () => (this.canSettle() ? set({ panel: 'shape' }) : this.say('Reach Sky City first. Guide, then Options, can jump there')),
      shapes:
        P === 'shape'
          ? Object.keys(SHAPES).map((k) => {
              const u = mini(k, LANDS.length - 1);
              return {
                name: SHAPES[k].name,
                line: SHAPES[k].line,
                src: u.src,
                w: u.w,
                h: u.h,
                on: s.pick === k,
                ring: s.pick === k ? '4px solid #dcdcdc' : '4px solid transparent',
                pick: () => set({ pick: k }),
              };
            })
          : [],
      settleLabel: 'Settle ' + (SHAPES[s.pick] || SHAPES.round).name.toLowerCase() + ' island',
      settle: () => this.newIsle(s.pick),
      zoomIn: () => this.step(1),
      zoomOut: () => this.step(-1),
      fit: () => {
        this.to = this.home();
      },
      openBuild: () => set({ panel: 'build', toast: '', sel: null }),
      openGuide: () => set({ panel: 'guide', toast: '', sel: null, sure: '' }),
      openCity: () => set({ panel: 'guide', tab: 'city', toast: '', sel: null }),
      openGen: () => this.openGen(),
      close: () => set({ panel: null, sel: null, sure: '' }),
      panelTitle: P ? titles[P][0] : '',
      panelSub: P ? titles[P][1] : '',
      isGen: P === 'gen',
      isDone: P === 'done',
      isBuild: P === 'build',
      isItem: P === 'item' && !!it,
      isGuide: P === 'guide',
      sheetTop: P === 'guide' ? 'calc(var(--top) + 68px)' : P === 'map' || P === 'shape' ? 'calc(var(--top) + 146px)' : 'auto',
      // timer
      phaseName,
      clock,
      timerPct: pct + '%',
      gemClip: 'inset(' + (focus ? 100 - pct : pct) + '% 0 0 0)',
      roundLine: focus ? 'Round ' + s.round + ' of ' + ROUNDS : 'Rest your eyes',
      pips: Array.from({ length: ROUNDS }, (_, k) => ({
        bg: k + 1 < s.round || (!focus && k + 1 === s.round) ? '#dcdcdc' : 'transparent',
      })),
      toggle: () => this.toggle(),
      playIcon: run ? this.ic.pause : this.ic.play,
      playLabel: run ? 'Pause' : 'Start',
      bigLabel: run ? 'Pause' : started ? 'Carry on' : focus ? 'Start focus' : 'Start break',
      earnLine: focus
        ? run || started
          ? many(earned, 'coin') + ' charged so far'
          : many(plan.focus, 'coin') + ' when it ends'
        : 'Next: ' + plan.focus + ' minutes of focus',
      canEnd: started || !focus,
      endLabel: focus ? 'End early and keep ' + many(earned, 'coin') : 'Skip the break',
      endNow: () => this.finish(true),
      canPlan: !started && focus,
      plans: TIMERS.map((p, k) => ({
        name: p.name,
        line: p.focus + ' + ' + p.rest + ' min',
        cls: seg(k === s.plan),
        on: k === s.plan,
        pick: () => set({ plan: k, left: p.focus * 60 }),
      })),
      fast: s.fast,
      fastBg: s.fast ? '#3a3a3a' : 'transparent',
      toggleFast: () => set({ fast: !s.fast, left: this.left(), at: s.at ? Date.now() : null }),
      earned: '+' + ((this.got || 0) + (this.extra || 0)),
      hasExtra: !!this.extra,
      extraLine: (this.got || 0) + ' from focus, ' + (this.extra || 0) + ' from factories',
      startBreak: () => set({ at: Date.now(), panel: null }),
      breakLabel: focus ? 'Focus again' : 'Start ' + tot / 60 + ' min break',
      // build menu
      seeds: Object.keys(BUILDS).map((t) => {
        const b = BUILDS[t],
          lk = b.rank > rk,
          c = b.cost[0];
        return {
          name: b.name,
          cost: lk ? LEVELS[b.rank].name : c,
          coin: !lk,
          ...pic(t + 0, b.size === 1 ? 2 : 1.1, 62),
          op: lk ? 0.4 : 1,
          aria: b.name + (lk ? ', needs ' + LEVELS[b.rank].name : ', ' + many(c, 'coin')),
          pick: () => {
            if (lk) return this.say(b.name + ' unlocks at ' + LEVELS[b.rank].name);
            if (c > s.coins) return this.say('You need ' + many(c - s.coins, 'more coin'));
            const gm = this.G().gem,
              at = this.tileAt(this.cam.x, this.cam.y),
              g = this.spot(t, Math.hypot(at.i - gm.i, at.j - gm.j) < 6 ? { i: gm.i + 3, j: gm.j + 3 } : at);
            if (!g) return this.say('No free space for this');
            this.look(g.i, g.j, b.size);
            set({ panel: null, toast: '', mode: { t, l: 0, cost: c, size: b.size }, ghost: g });
          },
        };
      }),
      // building panel
      now: it ? { ...pic(it.t + it.l, def.size === 1 ? 2 : 1.6, 190), name: def.stages[it.l], line: this.does(it.t, it.l) || 'Now' } : {},
      next:
        it && nx
          ? {
              ...pic(it.t + nx, def.size === 1 ? 2 : 1.6, 190),
              name: def.stages[nx],
              line: this.does(it.t, nx) || 'Next',
              op: lock ? 0.45 : 1,
            }
          : {},
      hasNext: !!nx,
      onlyNow: !nx && it && it.t !== 'road',
      canClear: !!it && !def.solid,
      clear: () => {
        this.puff(it.i, it.j, 1);
        this.grow(
          s.items.filter((o) => o.id !== it.id),
          { panel: null, sel: null },
        );
      },
      upLabel: !nx
        ? 'Fully grown'
        : lock
          ? 'Needs ' + LEVELS[stageRank(it.t, nx)].name
          : short
            ? 'Need ' + many(cost - s.coins, 'more coin')
            : 'Upgrade for ' + cost,
      upCls: !nx || lock || short ? 'off' : 'ink',
      upOff: !nx || lock || !!short,
      upgrade: () => {
        if (!nx || lock || short) return;
        this.puff(it.i, it.j, def.size);
        this.grow(
          s.items.map((o) => (o.id === it.id ? { ...o, l: nx } : o)),
          { coins: s.coins - cost },
        );
      },
      startMove: () => set({ panel: null, sel: null, mode: { t: it.t, l: it.l, id: it.id, size: def.size }, ghost: { i: it.i, j: it.j } }),
      placeTitle: m ? (m.id ? 'Move ' : 'Place ') + BUILDS[m.t].stages[m.l].toLowerCase() : '',
      placeHint: why || (poor ? 'You need more coins, so focus for a bit' : 'Tap a light square, then confirm'),
      placeCls: bad ? 'off' : 'ink',
      placeBad: bad,
      placeCta: m ? (m.id ? 'Move here' : 'Place for ' + m.cost) : '',
      leaveLabel: m && !m.id && m.n ? 'Done' : 'Cancel',
      cancelPlace: () => set({ mode: null, ghost: null }),
      confirmPlace: () => {
        if (bad) return;
        this.puff(gh.i, gh.j, m.size);
        if (m.id)
          return this.grow(
            s.items.map((o) => (o.id === m.id ? { ...o, i: gh.i, j: gh.j } : o)),
            { mode: null, ghost: null },
          );
        this.grow([...s.items, { id: s.items.reduce((a, o) => Math.max(a, o.id), 0) + 1, t: m.t, i: gh.i, j: gh.j, l: 0 }], {
          coins: s.coins - m.cost,
          mode: { ...m, n: (m.n || 0) + 1 },
        });
        setTimeout(() => {
          if (!this.state.mode) return;
          const g = this.spot(m.t, gh);
          if (g) {
            this.setState({ ghost: g });
            if (Math.hypot(g.i - gh.i, g.j - gh.j) > 7) this.look(g.i, g.j, m.size);
          }
        }, 60);
      },
      // guide
      tabs: [
        ['city', 'Levels'],
        ['build', 'Build'],
        ['rules', 'Rules'],
        ['opts', 'Options'],
      ].map(([k, name]) => ({ name, cls: seg(T === k), on: T === k, pick: () => set({ tab: k, sure: '' }) })),
      tCity: T === 'city',
      tBuild: T === 'build',
      tRules: T === 'rules',
      tOpts: T === 'opts',
      ranks: LEVELS.map((r, k) => ({
        name: r.name,
        gives: r.gives,
        need: k
          ? 'Needs ' +
            Object.keys(r.need)
              .map((q) => (q === 'people' ? r.need[q] + ' people' : many(r.need[q], q)))
              .join(', ')
          : '',
        tag: k < rk ? 'Reached' : k === rk ? 'You are here' : '',
        bg: k === rk ? '#3a3a3a' : 'transparent',
        fg: k === rk ? '#dcdcdc' : '#3a3a3a',
      })),
      lands: LANDS.map((q, k) => ({
        sq: q.squares + ' squares',
        line: k ? q.builds + ' buildings, ' + q.coins + ' coins' + (q.level ? ', ' + LEVELS[q.level].name : '') : 'Where you start',
        tag: k < s.ex ? 'Done' : k === s.ex ? 'Now' : '',
      })),
      book:
        P === 'guide' && T === 'build'
          ? Object.keys(BUILDS).map((t) => {
              const b = BUILDS[t];
              return {
                name: b.name,
                note: b.note,
                info: (b.size === 1 ? '1 square' : '2 by 2 squares') + (b.rank ? ', from ' + LEVELS[b.rank].name : ''),
                st: b.stages.map((n, l) => ({
                  name: n,
                  ...pic(t + l, b.size === 1 ? 1.5 : 1.2, 160),
                  cost: b.cost[l],
                  from: stageRank(t, l) > rk ? LEVELS[stageRank(t, l)].name : this.does(t, l),
                })),
              };
            })
          : [],
      rules: RULES.map(([name, line]) => ({ name, line })),
      options: [
        {
          name: 'Fast timer',
          val: s.fast ? '1 second = 1 minute' : 'Off',
          act: () => set({ fast: !s.fast, left: this.left(), at: s.at ? Date.now() : null }),
        },
        {
          name: 'Add 200 coins',
          val: 'Test',
          act: () => {
            set({ coins: s.coins + 200 });
            this.say('200 test coins added');
          },
        },
        {
          name: s.sure === 'c' ? 'Replace this island with a finished one?' : 'Jump to Sky City',
          val: s.sure === 'c' ? 'Tap again' : 'Test',
          act: again('c', () => {
            const items = makeCity(s.shape);
            Object.assign(this.state, { ex: LANDS.length - 1, lv: LEVELS.length - 1, free: freeFor(items), items });
            set({ panel: null, sure: '' });
            this.say('Open the map to settle a new island');
          }),
        },
        {
          name: s.sure === 'e' ? 'Erase every island?' : 'Start over from nothing',
          val: s.sure === 'e' ? 'Tap again' : 'Reset',
          act: again('e', () => {
            Object.assign(this.state, this.fresh());
            set({ panel: null, sure: '' });
          }),
        },
      ],
    };
  }
}
