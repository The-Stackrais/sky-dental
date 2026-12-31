// All behaviour of the page in one file, without React, so the WordPress theme can load it unchanged.
// 1 helpers  2 menu, links, finder, drag, map  3 the stars  4 the lift  5 quiet scroll moves  6 the frame loop
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import STARS from './data/stars.json';

window.skyReady = true;
gsap.registerPlugin(ScrollTrigger);

/* ---------- 1. Helpers ---------- */

const root = document.documentElement;
const $ = (selector, from = document) => from.querySelector(selector);
const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const motion = root.classList.contains('has-motion');
const rtl = root.dir === 'rtl';
const wide = matchMedia('(min-width: 900px) and (min-height: 560px)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');

const header = $('.sky-header');
const hero = $('.sky-hero');
const lift = $('.sky-lift');
const ending = $('.sky-ending');
const footer = $('.sky-footer');
const floors = $$('.sky-floor');
const sections = $$('main > section');
const dimmers = $$('[data-dim]'); // texts that make the stars behind them step back

const TOWER = 1.1; // screens the tower stays before floor 6
const STEP = 0.9; // screens per floor
const pinnedLift = () => motion && lift && wide.matches;

const lenis = motion ? new Lenis({ lerp: 0.11, anchors: false }) : null;
let vh = innerHeight;
let top = {}; // document positions, filled by measure()

const docTop = (el) => el.getBoundingClientRect().top + scrollY;
function measure() {
  vh = root.clientHeight || innerHeight;
  top = {};
  for (const section of sections) top[section.id || 'soon'] = docTop(section);
  top.footer = docTop(footer);
  if (motion && lift && !wide.matches) floors.forEach((f) => f.style.setProperty('--stick', `${Math.min(0, vh - f.offsetHeight)}px`));
}

/* ---------- 2. Menu, links, finder, drag, map ---------- */

function placeOf(id) {
  const floor = /^floor-(\d+)$/.exec(id);
  if (pinnedLift()) {
    if (floor) return top.floors + vh * (TOWER + STEP * (floor[1] - 6) + 0.35);
    if (id === 'floors') return top.floors + vh * (TOWER + 0.35);
  }
  if (floor && motion) {
    // Stacked cards on a phone: a card's own place is the sum of the heights before it.
    let y = top.floors + $('.sky-lift__tower').offsetHeight;
    for (const f of floors) { if (f.id === id) return y + 2; y += f.offsetHeight; }
  }
  const el = document.getElementById(id);
  return el ? docTop(el) : null;
}
function goTo(id, instant = false) {
  const y = placeOf(id);
  if (y === null) return false;
  if (lenis) lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: clamp(Math.abs(y - scrollY) / 2600, 1.1, 2.6), easing: (t) => 1 - (1 - t) ** 4 });
  else scrollTo(0, y);
  return true;
}

const menu = $('.sky-menu');
$('.sky-header__menu').addEventListener('click', () => { menu.showModal(); lenis?.stop(); });
$('.sky-menu__close').addEventListener('click', () => menu.close());
menu.addEventListener('close', () => lenis?.start());

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href*="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const target = new URL(link.href);
  if (target.pathname !== location.pathname || target.origin !== location.origin) return;
  const id = target.hash.slice(1);
  if (id === 'main' || !document.getElementById(id)) return;
  event.preventDefault();
  if (menu.open) { menu.close(); lenis?.start(); }
  if (link.matches('.sky-need')) chooseNeed(link);
  goTo(id);
  history.replaceState(null, '', `#${id}`);
});

// The finder: the display rolls to the floor, and the need travels into the WhatsApp message.
const strip = $('.sky-finder__strip');
const caption = $('.sky-finder__caption');
function rollFinder(floor) {
  const at = floor ? floor - 5 : 0;
  gsap.to(strip, { yPercent: (-100 / 6) * at, duration: motion ? 0.9 : 0, ease: 'power3.inOut', overwrite: true });
  caption.textContent = floor ? $(`.sky-finder__display [data-floor="${floor}"]`).textContent : caption.dataset.idle;
}
let chosen = null;
function chooseNeed(link) {
  chosen = link;
  $$('.sky-need').forEach((n) => n.classList.toggle('is-chosen', n === link));
  const { need, floor } = link.dataset;
  for (const card of floors) {
    const button = $('.sky-floor__book .sky-btn', card);
    const note = $('.sky-floor__need', card);
    button.dataset.plain ??= button.href;
    const match = card.id === `floor-${floor}`;
    const text = lift.dataset.needMessage.replace('{need}', need).replace('{floor}', floor);
    button.href = match ? `https://wa.me/96522085666?text=${encodeURIComponent(text)}` : button.dataset.plain;
    note.hidden = !match;
    $('b', note).textContent = match ? need : '';
  }
}
if (strip) {
  for (const need of $$('.sky-need')) {
    need.addEventListener('pointerenter', () => rollFinder(+need.dataset.floor));
    need.addEventListener('focus', () => rollFinder(+need.dataset.floor));
  }
  $('.sky-finder__needs').addEventListener('pointerleave', () => rollFinder(chosen ? +chosen.dataset.floor : 0));
}

// Equipment: the photo follows the scroll, the pointer or a click.
const items = $$('.sky-equipment__item');
let item = 0;
function showItem(i) {
  if (i === item || !items[i]) return;
  item = i;
  items.forEach((el, k) => el.classList.toggle('is-active', k === i));
  const digits = $('.sky-equipment__counter b');
  digits.textContent = `0${i + 1}`;
  if (motion) {
    gsap.fromTo(digits, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
    draw($('.sky-drawing', items[i]));
  }
}
items.forEach((el, i) => {
  el.addEventListener('pointerenter', () => mouse.matches && showItem(i));
  el.addEventListener('click', () => showItem(i));
});

// The row of 12 doctors: drag with the mouse, swipe with a finger.
const row = $('.sky-doctors__row');
if (row) {
  const tag = Object.assign(document.createElement('div'), { className: 'sky-drag', textContent: row.dataset.drag });
  tag.setAttribute('aria-hidden', 'true');
  document.body.append(tag);
  const [tagX, tagY] = ['x', 'y'].map((axis) => gsap.quickTo(tag, axis, { duration: 0.35, ease: 'power3' }));
  let from = null;
  let speed = 0;
  let last = 0;
  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    gsap.killTweensOf(row);
    from = { x: e.clientX, left: row.scrollLeft, moved: false };
    last = e.clientX;
    speed = 0;
  });
  addEventListener('pointermove', (e) => {
    if (mouse.matches) {
      const over = row.contains(e.target) && !e.target.closest('a');
      tag.classList.toggle('is-on', over || !!from?.moved);
      tagX(e.clientX);
      tagY(e.clientY);
    }
    if (!from) return;
    if (Math.abs(e.clientX - from.x) > 6 && !from.moved) { from.moved = true; row.classList.add('is-dragging'); }
    row.scrollLeft = from.left - (e.clientX - from.x);
    speed = mix(speed, e.clientX - last, 0.4);
    last = e.clientX;
  });
  addEventListener('pointerup', () => {
    if (from?.moved && motion) gsap.to(row, { scrollLeft: row.scrollLeft - speed * 16, duration: 1.1, ease: 'power3.out' });
    from = null;
    row.classList.remove('is-dragging');
  });
  row.addEventListener('dragstart', (e) => e.preventDefault());
}

// The map loads only when it comes near the screen.
const map = $('.sky-visit__map iframe');
if (map) {
  const near = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { map.src = map.dataset.src; near.disconnect(); }
  }, { rootMargin: '600px' });
  near.observe(map);
}

// Header: hides on the way down, returns on the way up, and takes the colour of what is under it.
const NIGHT = rgb('#1A1B38');
const lang = $('.sky-header__lang');
const langHome = lang.getAttribute('href');
let lastY = scrollY;
let floorNow = -1;
let headerState = '';
function updateHeader(y) {
  if (Math.abs(y - lastY) > 3) {
    header.classList.toggle('is-hidden', y > lastY && y > 90);
    lastY = y;
  }
  const middle = y + vh * 0.5;
  let id = '';
  for (const section of sections) if (section.id && top[section.id] <= middle) id = section.id;
  if (id === 'floors' && floorNow >= 0) id = `floor-${floorNow + 6}`;
  let tone = 'dark';
  if (y + 40 < top.footer) {
    for (const section of sections) if (top[section.id || 'soon'] <= y + 40) tone = section.dataset.tone;
    if (pinnedLift() && y + 40 >= top.floors && y + 40 < top.equipment) tone = floorNow > 2 ? 'light' : 'dark';
    else if (lift && y + 40 >= top.floors && y + 40 < top.equipment) for (const f of floors) if (f.getBoundingClientRect().top <= 40) tone = f.dataset.tone;
  }
  // Only a scene that stands still may show through the header, everywhere else text moves under it.
  const still = (hero && y <= top.story - vh + 4) || (pinnedLift() && y >= top.floors - 4 && y <= top.equipment - vh + 4) || (!hero && y < 40);
  const state = [id, tone, still].join();
  if (state === headerState) return;
  headerState = state;
  root.dataset.tone = tone;
  header.classList.toggle('is-solid', !still);
  lang.setAttribute('href', id && id !== 'top' ? `${langHome}#${id}` : langHome);
  $('.sky-bar').classList.toggle('is-away', id === 'book' && y + vh * 0.6 < top.footer);
}

/* ---------- 3. The stars ---------- */

const canvas = $('.sky-stars');
const pen = canvas.getContext('2d');
const N = STARS.length;
const LAST = N - 1;
let W = 0;
let H = 0;
let dpr = 1;

// Halton numbers spread points evenly without looking like a grid.
const halton = (i, base) => { let f = 1; let r = 0; while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); } return r; };
const seeds = STARS.map((_, i) => ({ x: halton(i + 21, 2), y: halton(i + 21, 3), size: halton(i + 5, 5), depth: halton(i + 3, 7), beat: i * 2.4, dim: 1, curl: (halton(i + 9, 2) - 0.5) * 2 }));
const dust = Array.from({ length: 120 }, (_, i) => ({ x: halton(i + 400, 2), y: halton(i + 400, 3), r: 0.5 + halton(i + 2, 5) * 1.1, a: 0.25 + halton(i + 7, 7) * 0.5 }));

const shape = new Path2D();
shape.moveTo(1, 0);
for (let k = 0; k < 4; k++) {
  const [c, t] = [((k * 90 + 45) * Math.PI) / 180, ((k + 1) * Math.PI) / 2];
  shape.quadraticCurveTo(Math.cos(c) * 0.2, Math.sin(c) * 0.2, Math.cos(t), Math.sin(t));
}

const now = { y: scrollY, time: 0, box: null, flight: 0 };
const boxOf = (selector) => { const el = $(selector); return () => el.getBoundingClientRect(); };
const rowsEl = $$('.sky-lift__track');
const glow = [0, 0, 0, 0, 0]; // brightness of the five lines
let car = 4; // where the lift star is, counted from floor 10 down

function toothAt(i, o, box) {
  const k = box.height / 580;
  const [x, y, size, angle] = STARS[i];
  o.x = box.left + box.width / 2 + x * k;
  o.y = box.top + box.height / 2 + y * k + Math.sin(now.time * 0.7 + x * 0.012) * 2.4;
  o.r = size * 0.62 * k;
  o.a = 1;
  o.turn = angle;
}
function looseAt(i, o, dive) {
  const s = seeds[i];
  o.x = s.x * W;
  o.y = (s.y * 1.12 - 0.06) * H - dive * (0.1 + s.depth * 0.32);
  o.r = (3 + s.size ** 2.2 * 22) * clamp(W / 1300, 0.6, 1.15);
  o.a = 0.5 + s.size * 0.5;
  o.turn = i * 31;
}
const FORMS = {
  loose: { box: () => null, at: (i, o) => looseAt(i, o, now.y * 0.25) },
  tooth: { box: hero ? boxOf('.sky-hero__tooth') : null, at: toothAt },
  drift: { box: () => null, at(i, o) { looseAt((i * 37 + 11) % N, o, clamp(now.y - top.story, -H, 3 * H) * 0.5); o.a *= 0.6; o.r *= 0.55; } },
  lines: {
    box: () => rowsEl.map((el) => el.getBoundingClientRect()),
    at(i, o, boxes) {
      const r = Math.floor(i / 17);
      if (i === LAST) {
        const [a, b] = [boxes[Math.floor(car)], boxes[Math.ceil(car)]];
        o.x = rtl ? a.left - 14 : a.right + 14;
        o.y = mix(a.top, b.top, car % 1) + a.height / 2;
        Object.assign(o, { r: 13, a: 1, turn: car * 90 });
        return;
      }
      const box = boxes[r];
      const k = (i % 17 + 0.5) / 17;
      o.x = rtl ? box.right - k * box.width : box.left + k * box.width;
      o.y = box.top + box.height / 2 + Math.sin(now.time * 2.1 + (i % 17) * 0.55) * 5 * glow[r];
      o.r = mix(2.8, 5.4, glow[r]);
      o.a = mix(0.45, 1, glow[r]);
      o.turn = 0;
    },
  },
  gone: { box: () => null, at(i, o) { looseAt(i, o, 0); if (i < 5) o.y = -60 - i * 30; o.a = 0; } },
  rating: {
    box: () => $$('.sky-reviews__stars .sky-star').map((el) => el.getBoundingClientRect()),
    at(i, o, boxes) {
      if (i > 4) { FORMS.gone.at(i, o); return; }
      const b = boxes[i];
      Object.assign(o, { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, a: 1, turn: 0 });
    },
  },
  smile: {
    box: ending ? boxOf('.sky-ending__smile') : null,
    at(i, o, box) {
      const w = Math.min(box.width, 860);
      const k = Math.min(1, w / 760);
      const cx = box.left + box.width / 2;
      if (i === LAST) { Object.assign(o, { x: cx, y: box.top + box.height * 0.12, r: 20 * Math.max(k, 0.7), a: 1, turn: 0 }); return; }
      const line = i < 29 ? 0 : i < 57 ? 1 : 2;
      const count = line ? 28 : 29;
      const u = ((i - [0, 29, 57][line]) / (count - 1)) * 2 - 1;
      o.x = cx + u * (w / 2 - 12 - line * 14 * k);
      o.y = box.top + box.height * (0.12 + (0.46 + line * 0.16) * (1 - Math.abs(u) ** 2.2)) + Math.sin(now.time * 1.3 + u * 3) * 1.6;
      o.r = Math.max(2.4, mix(17, 5, Math.abs(u) ** 1.5) * (w / 860)); // never wider than the gap between two stars
      o.a = 1;
      o.turn = i * 31;
    },
  },
  soon: {
    box: hero ? null : boxOf('.sky-soon__tooth'),
    // Most stars already stand in the tooth. Every moment one more finds its place.
    at(i, o, box) {
      toothAt(i, o, box);
      if (i % 3) return;
      const home = smooth(clamp((now.time - 2 - i * 0.55) / 2.6));
      if (home < 1) blend(o, looseAt, home, i);
    },
  },
};
const spare = { x: 0, y: 0, r: 0, a: 0, turn: 0 };
function blend(o, from, t, i) {
  from(i, spare, now.y * 0.4);
  for (const key in spare) o[key] = mix(spare[key], o[key], t);
}

// The scroll track: at which scroll position which shape is complete.
let track = [];
function buildTrack() {
  if (!motion) return;
  if (!hero) { track = [[0, 'soon']]; return; }
  const heroLen = hero.offsetHeight - vh;
  const endLen = ending.offsetHeight - vh;
  const rating = docTop($('.sky-reviews__stars'));
  const lineUp = pinnedLift() ? [[top.floors - vh * 0.2, 'drift'], [top.floors + vh * 0.95, 'lines'], [top.equipment - vh * 0.95, 'lines'], [top.equipment - vh * 0.45, 'gone']]
    : [[top.floors, 'drift'], [top.floors + vh * 0.7, 'gone']];
  track = [
    [0, 'loose'], [heroLen * 0.05, 'loose'], [heroLen * 0.86, 'tooth'], [heroLen + vh * 0.1, 'tooth'], [heroLen + vh * 0.85, 'drift'],
    ...lineUp,
    [rating - vh * 1.02, 'gone'], [rating - vh * 0.5, 'rating'], [rating + vh * 0.1, 'rating'], [rating + vh * 0.2, 'gone'],
    [top.book - vh * 0.75, 'gone'], [top.book + endLen * 0.42, 'smile'], [Infinity, 'smile'],
  ];
}
const CALM = { rating: 1, gone: 1 };

const sky = { colour: NIGHT.slice(), goal: NIGHT, light: 0 };
const bgEl = $('.sky-bg');
const glowEl = $('.sky-bg__glow');
const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, goal: 0 };
const intro = { k: hero && scrollY < 40 ? 1 : 0, show: 0 };
let dims = [];
let alive = false;
let frameNo = 0;
let drawnY = -1;

function resize() {
  const width = root.clientWidth;
  const height = canvas.clientHeight || innerHeight;
  if (width === W && height === H) return;
  W = width;
  H = height;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
}

const o = { x: 0, y: 0, r: 0, a: 0, turn: 0 };
const p = { x: 0, y: 0, r: 0, a: 0, turn: 0 };
const shown = [];

function drawStars(moving) {
  frameNo++;
  const busy = moving || intro.k > 0 || intro.show < 1 || pointer.on > 0.01;
  if (!busy && (!alive || frameNo % 2)) return;

  let seg = 0;
  while (seg < track.length - 1 && now.y >= track[seg + 1][0]) seg++;
  const [y0, nameA] = track[seg];
  const [y1, nameB] = track[seg + 1] ?? track[seg];
  const t = nameA === nameB ? 0 : clamp((now.y - y0) / (y1 - y0));
  const [A, B] = [FORMS[nameA], FORMS[nameB]];
  const boxA = A.box();
  const boxB = t > 0 ? B.box() : null;
  // The first show gives way as soon as the visitor scrolls.
  const introK = hero ? intro.k * clamp(1 - now.y / (vh * 0.5)) : 0;
  const introBox = introK > 0 ? FORMS.tooth.box() : null;
  alive = !(CALM[nameA] && (t === 0 || CALM[nameB]));

  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  const c = [255, 255, 255].map((v, j) => Math.round(mix(v, [44, 45, 84][j], sky.light)));
  pen.fillStyle = `rgb(${c})`;

  const night = clamp(1 - (Math.abs(sky.colour[0] - NIGHT[0]) + Math.abs(sky.colour[2] - NIGHT[2])) / 40);
  if (night > 0 && nameA !== 'lines') {
    for (const d of dust) {
      pen.globalAlpha = d.a * night * intro.show;
      pen.setTransform(dpr * d.r, 0, 0, dpr * d.r, d.x * W * dpr, d.y * H * dpr);
      pen.fillRect(-0.7, -0.7, 1.4, 1.4);
    }
  }
  if (!alive && nameA !== 'rating') { drawnY = now.y; return; }

  if (frameNo % 6 === 0 || moving) dims = dimmers.map((el) => el.getBoundingClientRect()).filter((b) => b.bottom > 0 && b.top < H);
  shown.length = 0;
  for (let i = 0; i < N; i++) {
    A.at(i, o, boxA);
    if (t > 0) {
      const order = i / LAST;
      const ti = smooth(clamp(t * 1.55 - order * 0.55));
      if (ti > 0) {
        B.at(i, p, boxB);
        const bend = Math.sin(ti * Math.PI) * seeds[i].curl * 70;
        const [dx, dy] = [p.x - o.x, p.y - o.y];
        const len = Math.hypot(dx, dy) || 1;
        o.x = mix(o.x, p.x, ti) - (dy / len) * bend;
        o.y = mix(o.y, p.y, ti) + (dx / len) * bend;
        o.r = mix(o.r, p.r, ti);
        o.a = mix(o.a, p.a, ti);
        o.turn = mix(o.turn, p.turn, ti);
      }
    }
    if (introBox) {
      const k = smooth(clamp(introK * 1.5 - (1 - i / LAST) * 0.5));
      if (k > 0) { toothAt(i, p, introBox); for (const key in o) o[key] = mix(o[key], p[key], k); }
    }
    if (i === LAST && now.flight > 0) {
      const b = now.box;
      const f = smooth(now.flight);
      o.x = mix(o.x, b.left + b.width / 2, f) + Math.sin(f * Math.PI) * (rtl ? -1 : 1) * Math.min(220, W * 0.28);
      o.y = mix(o.y, b.top + b.height / 2, f);
      o.r = mix(o.r, 11, f);
      o.turn = f * 360;
      if (now.flight >= 1) o.a = 0;
    }
    const s = seeds[i];
    if (alive) {
      let hidden = false;
      for (const b of dims) if (o.x > b.left - 14 && o.x < b.right + 14 && o.y > b.top - 8 && o.y < b.bottom + 8) { hidden = true; break; }
      s.dim += ((hidden ? 0.3 : 1) - s.dim) * 0.14;
      o.a *= s.dim;
      if (nameA !== 'lines') { const beat = nameA === 'tooth' || nameA === 'smile' ? 0.05 : 0.14; o.a *= 1 - beat + beat * Math.sin(now.time * 1.5 + s.beat); }
    }
    o.a *= clamp(intro.show * 2 - i / LAST);
    if (o.a < 0.01 || o.y < -60 || o.y > H + 60) continue;
    if (pointer.on > 0.01 && i !== LAST) {
      const [dx, dy] = [o.x - pointer.x, o.y - pointer.y];
      const d = Math.hypot(dx, dy) || 1;
      if (d < 170) {
        const push = (1 - d / 170) ** 2 * pointer.on;
        o.x += (dx / d) * push * 30;
        o.y += (dy / d) * push * 30;
        o.r *= 1 + push * 0.5;
        o.turn += push * 60;
      }
      if (d < 230 && sky.light < 0.5 && s.dim > 0.8) shown.push([o.x, o.y, d]);
    }
    const a = (o.turn * Math.PI) / 180;
    const [cos, sin] = [Math.cos(a) * o.r * dpr, Math.sin(a) * o.r * dpr];
    pen.globalAlpha = o.a;
    pen.setTransform(cos, sin, -sin, cos, o.x * dpr, o.y * dpr);
    pen.fill(shape);
  }
  // Near the pointer the stars join into a small constellation.
  if (shown.length > 1 && (nameA === 'loose' || nameA === 'drift' || nameA === 'soon')) {
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.strokeStyle = '#8FA0C5';
    pen.lineWidth = 0.8;
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
      const d = Math.hypot(shown[i][0] - shown[j][0], shown[i][1] - shown[j][1]);
      if (d > 150) continue;
      pen.globalAlpha = (1 - d / 150) * (1 - Math.max(shown[i][2], shown[j][2]) / 230) * pointer.on * 3;
      pen.beginPath();
      pen.moveTo(shown[i][0], shown[i][1]);
      pen.lineTo(shown[j][0], shown[j][1]);
      pen.stroke();
    }
  }
  pen.globalAlpha = 1;
  drawnY = now.y;
}

/* ---------- 4. The lift ---------- */

const linesOf = (svg) => $$('.sky-drawing__line', svg);
// A drawing appears like a hand draws it: the lines first, then the stars.
function draw(svg, delay = 0) {
  if (!svg) return;
  const lines = linesOf(svg);
  gsap.fromTo(lines, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.95, delay, ease: 'power2.inOut', stagger: 0.35 / lines.length, overwrite: true, onComplete: () => gsap.set(lines, { clearProps: 'strokeDasharray,strokeDashoffset' }) });
  gsap.fromTo($$('.sky-drawing__stars path', svg), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, delay: delay + 0.12, ease: 'back.out(2.4)', stagger: { amount: 0.6 }, overwrite: true });
}

function setupLift() {
  const mm = gsap.matchMedia();
  const tower = $('.sky-lift__tower');
  const inner = $('.sky-lift__tower-in');
  const title = $('.sky-lift__title');
  const lit = $$('.sky-tower__lit');
  const away = () => (rtl ? 1 : -1) * W * 0.85;

  mm.add('(min-width: 900px) and (min-height: 560px)', () => {
    const stage = $('.sky-lift__stage');
    const reel = $('.sky-lift__strip');
    const rows = $$('.sky-lift__row');
    let move = null;
    // While the tower is still a small card, the floors behind it stay out of sight.
    const arrive = ({ progress }) => stage.classList.toggle('is-arriving', progress < 0.82);

    // One unit is one screen: the card grows (0 to 1), the floors light up, then we fly in at floor 6.
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: lift, start: 'top bottom', end: () => `top+=${vh * TOWER} top`, scrub: true, invalidateOnRefresh: true, onUpdate: arrive, onRefresh: arrive } })
      .fromTo(inner, { clipPath: 'inset(20% 34% 34% 34% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.82, ease: 'power2.inOut' }, 0.18)
      .fromTo(title, { x: away }, { x: 0, duration: 0.95, ease: 'power1.out' }, 0.3)
      .fromTo(lit, { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.13 }, 0.62)
      .to(title, { autoAlpha: 0, yPercent: -30, duration: 0.25 }, 1.45)
      .fromTo(inner, { scale: 1 }, { scale: 3.1, transformOrigin: '50% 57.7%', duration: 0.62, ease: 'power2.in' }, 1.48)
      .to(tower, { autoAlpha: 0, duration: 0.26 }, 1.84)
      .fromTo(['.sky-lift__reel', '.sky-lift__panel'], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 1.7);

    const show = (i) => {
      if (i === floorNow) return;
      const before = floors[floorNow];
      const card = floors[i];
      const dir = i > floorNow ? 1 : -1; // going up, everything comes from above
      floorNow = i;
      move?.progress(1);
      floors.forEach((f) => f !== card && f !== before && f.classList.remove('is-current'));
      card.classList.add('is-current');
      rows.forEach((r) => (+r.dataset.floor === i + 6 ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current')));
      const text = $$('.sky-floor__text > :not(.sky-floor__number)', card);
      const pane = $('.sky-floor__window', card);
      move = gsap.timeline();
      move.to(reel, { yPercent: -20 * (4 - i), duration: 1.1, ease: 'power3.inOut' }, 0);
      if (before) {
        const oldPane = $('.sky-floor__window', before);
        gsap.set(oldPane, { zIndex: 0 });
        move.to($$('.sky-floor__text > :not(.sky-floor__number)', before), { autoAlpha: 0, y: dir * 22, duration: 0.22, ease: 'power1.in' }, 0)
          .to(oldPane, { yPercent: dir * 16, autoAlpha: 0, duration: 0.85, ease: 'power3.inOut' }, 0)
          .call(() => before.classList.remove('is-current'), null, 0.86);
      }
      gsap.set(pane, { zIndex: 1 });
      move.call(() => { stage.dataset.tone = card.dataset.tone; stage.style.setProperty('--floor-now', card.dataset.floorBg); }, null, 0.18)
        .fromTo(pane, { autoAlpha: 1, yPercent: -dir * 10, clipPath: dir > 0 ? 'inset(0% 0% 100% 0% round 28px)' : 'inset(100% 0% 0% 0% round 28px)' }, { yPercent: 0, clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1, ease: 'power3.inOut' }, 0)
        .fromTo(text, { autoAlpha: 0, y: -dir * 26 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.42);
      draw($('.sky-drawing', pane), 0.12);
    };
    const step = () => show(clamp(Math.floor((scrollY - top.floors - vh * TOWER) / (vh * STEP)), 0, 4));
    gsap.set(reel, { yPercent: -80 });
    ScrollTrigger.create({ trigger: lift, start: 'top bottom', end: 'bottom top', onUpdate: step, onRefresh: () => { measure(); step(); } });
    return () => { move?.kill(); floorNow = -1; floors.forEach((f) => f.classList.remove('is-current')); gsap.set($$('.sky-floor__window, .sky-floor__text > *', lift), { clearProps: 'all' }); };
  });

  mm.add('(max-width: 899px), (max-height: 559px)', () => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: tower, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } })
      .fromTo(inner, { clipPath: 'inset(8% 18% 8% 18% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.7 }, 0.1)
      .fromTo(title, { x: away }, { x: 0, duration: 0.6 }, 0.15)
      .fromTo(lit, { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.09 }, 0.35);
    floors.forEach((f) => ScrollTrigger.create({ trigger: f, start: 'top 55%', once: true, onEnter: () => draw($('.sky-drawing', f)) }));
  });
}

/* ---------- 5. Quiet moves: each one happens once ---------- */

function setupMoves() {
  const once = (trigger, start, run) => ScrollTrigger.create({ trigger, start, once: true, onEnter: run });

  // Opening: the words leave before the next part arrives.
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'bottom bottom', end: 'bottom 45%', scrub: true } })
    .to('.sky-hero__text', { autoAlpha: 0, y: -70, ease: 'none' })
    .to('.sky-hero__hint', { autoAlpha: 0, duration: 0.1 }, 0);

  gsap.to('.sky-story__word', { color: '#fff', ease: 'none', stagger: 0.12, duration: 0.3, scrollTrigger: { trigger: '.sky-story__text', start: 'top 78%', end: 'bottom 48%', scrub: true } });

  for (const heading of $$('.sky-lines:not(.sky-h1)')) {
    const lines = $$('.sky-line > span', heading);
    gsap.set(lines, { autoAlpha: 0, y: 70 });
    once(heading, 'top 86%', () => gsap.to(lines, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'power4.out', stagger: 0.12 }));
  }
  for (const group of ['.sky-need', '.sky-proof__facts b', '.sky-reviews__list li', '.sky-visit__text > :not(h2)', '.sky-doctor']) {
    const all = $$(group);
    if (!all.length) continue;
    gsap.set(all, { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch(all, { start: 'top 94%', once: true, onEnter: (some) => gsap.to(some, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07 }) });
  }
  for (const svg of $$('.sky-visit .sky-drawing, .sky-equipment__item.is-active .sky-drawing')) once(svg, 'top 80%', () => draw(svg));
  $$('.sky-visit__window').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(18% 12% 18% 12% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 82%', once: true } }));

  if (wide.matches) ScrollTrigger.create({ trigger: '.sky-equipment__grid', start: 'top 62%', end: 'bottom 62%', onUpdate: ({ progress }) => showItem(Math.min(2, Math.floor(progress * 3))) });

  // Doctors: the huge words slide in behind the portraits, and the portraits rise at three speeds.
  const start = (rtl ? 1 : -1) * 34;
  const words = $$('.sky-doctors__words span');
  const stage = { trigger: '.sky-doctors__stage', start: 'top bottom', end: 'center 45%', scrub: true };
  gsap.fromTo(words[0], { xPercent: start }, { xPercent: 0, ease: 'power1.out', scrollTrigger: stage });
  gsap.fromTo(words[1], { xPercent: -start }, { xPercent: 0, ease: 'power1.out', scrollTrigger: stage });
  // They reach their place before the text below them comes into view, so nothing ever covers it.
  $$('.sky-doctors__portrait').forEach((el, i) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.sky-doctors__stage', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
    .fromTo(el, { y: () => W * [0.13, 0.07, 0.2][i] }, { y: 0, duration: () => 1 }, 0)
    .to(el, { y: () => -W * [0.03, 0.015, 0.05][i], duration: () => 1.6 }));

  gsap.fromTo('.sky-proof__seal', { rotate: -50 }, { rotate: 40, ease: 'none', scrollTrigger: { trigger: '.sky-proof__badge', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Reviews: the stars fall first (see the track), then the number comes.
  gsap.set('.sky-reviews__big b', { autoAlpha: 0, y: 60 });
  once('.sky-reviews__stars', 'top 56%', () => gsap.to('.sky-reviews__big b', { autoAlpha: 1, y: 0, duration: 1.3, ease: 'power4.out' }));
}

/* ---------- 6. The frame loop ---------- */

const coloured = sections.map((el) => [el, rgb(el.dataset.bg)]);
const floorColours = floors.map((f) => rgb(f.dataset.floorBg));

function updateSky(dt, instant) {
  const line = now.y + vh * 0.62;
  let goal = NIGHT;
  for (const [el, colour] of coloured) if (top[el.id || 'soon'] <= line) goal = colour;
  if (lift && line >= top.floors && line < top.equipment) goal = pinnedLift() ? floorColours[Math.max(0, floorNow)] : now.y > top.equipment - vh * 1.4 ? floorColours[4] : NIGHT;
  const far = goal.reduce((sum, v, i) => sum + Math.abs(v - sky.colour[i]), 0);
  if (far < 0.5 && !instant) return false;
  const k = instant ? 1 : 1 - Math.exp(-dt * 6);
  sky.colour = sky.colour.map((v, i) => mix(v, goal[i], k));
  const c = sky.colour.map(Math.round);
  sky.light = smooth(clamp((sky.colour[0] - 90) / 90));
  bgEl.style.backgroundColor = `rgb(${c})`;
  return true;
}
function updateHeaderColour() {
  const c = now.y + 40 >= top.footer ? NIGHT : sky.colour.map(Math.round);
  header.style.setProperty('--header-bg', `rgb(${c})`);
}

const goalButton = $('.sky-ending__button');
function updateEnding() {
  if (!goalButton) return;
  const len = ending.offsetHeight - vh;
  const at = (now.y - top.book) / len;
  now.flight = clamp((at - 0.5) / 0.38);
  if (now.flight > 0) now.box = $('.sky-star', goalButton).getBoundingClientRect();
  goalButton.classList.toggle('is-lit', now.flight >= 1);
}

let settled = false;
function frame(time, delta) {
  lenis?.raf(time * 1000);
  const dt = Math.min(delta / 1000, 0.05);
  const y = Math.max(0, scrollY);
  const moved = Math.abs(y - drawnY) > 0.4;
  now.y = y;
  now.time = time;
  const recolour = updateSky(Math.min(delta / 1000, 0.25), !settled); // full steps, so slow phones do not lag behind
  settled = true;
  if (moved || recolour) {
    updateHeaderColour();
    glowEl.style.opacity = hero ? clamp(1 - (y - (hero.offsetHeight - vh)) / vh) : 1;
    updateEnding();
  }
  let riding = false;
  if (floorNow >= 0) {
    glow.forEach((v, r) => { glow[r] += ((r === 4 - floorNow ? 1 : 0) - v) * (1 - Math.exp(-dt * 6)); });
    const next = car + (4 - floorNow - car) * (1 - Math.exp(-dt * 5));
    riding = Math.abs(next - car) > 0.001;
    car = next;
  }
  pointer.on += (pointer.goal - pointer.on) * 0.08;
  pointer.x += (pointer.tx - pointer.x) * 0.16;
  pointer.y += (pointer.ty - pointer.y) * 0.16;
  drawStars(moved || recolour || riding);
}

function refresh() {
  measure();
  resize();
  buildTrack();
  headerState = '';
  updateHeader(scrollY);
  drawnY = -1;
}

measure();
addEventListener('scroll', () => updateHeader(scrollY), { passive: true });

if (motion) {
  resize();
  if (hero) { setupLift(); setupMoves(); }
  ScrollTrigger.addEventListener('refresh', refresh);
  refresh();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(frame);
  gsap.to(intro, { show: 1, duration: 1.1, ease: 'none', delay: 0.15 });
  if (intro.k) gsap.to(intro, { k: 0, duration: 2.3, delay: 1.5, ease: 'power1.inOut' });
  if (mouse.matches) {
    addEventListener('pointermove', (e) => {
      if (pointer.on < 0.02) { pointer.x = e.clientX; pointer.y = e.clientY; }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.goal = 1;
    }, { passive: true });
    root.addEventListener('pointerleave', () => { pointer.goal = 0; });
  }
} else {
  updateHeader(scrollY);
  addEventListener('resize', () => { measure(); headerState = ''; updateHeader(scrollY); });
}

document.fonts.ready.then(() => {
  if (motion) ScrollTrigger.refresh(); else measure();
  const id = location.hash.slice(1);
  if (id && document.getElementById(id)) { goTo(id, true); intro.k = 0; settled = false; }
});
