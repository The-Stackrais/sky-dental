// All behaviour of the page in one file, without React, so the WordPress theme can load it unchanged.
// 1 helpers  2 menu, links, finder, map, hours  3 the treatment films  4 the lift  5 scroll moves  6 start
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

window.skyReady = true;
gsap.registerPlugin(ScrollTrigger);

/* ---------- 1. Helpers ---------- */

const root = document.documentElement;
const $ = (selector, from = document) => from.querySelector(selector);
const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

const motion = root.classList.contains('has-motion');
const side = root.dir === 'rtl' ? -1 : 1; // 1 when the page reads to the right
const WIDE = '(min-width: 900px) and (min-height: 560px)';
const SMALL = '(max-width: 899px), (max-height: 559px)';
const wide = matchMedia(WIDE);

const header = $('.sky-header');
const hero = $('.sky-hero');
const lift = $('.sky-lift');
const footer = $('.sky-footer');
const floors = $$('.sky-floor');
const sections = $$('main > section');

const TOWER = 1.5; // screens the tower stays before floor 6
const STEP = 0.9; // screens per floor
const pinnedLift = () => motion && lift && wide.matches;

const lenis = motion ? new Lenis({ lerp: 0.12, anchors: false }) : null;
let vh = innerHeight;
let top = {}; // document positions, filled by measure()
let floorNow = -1;

const docTop = (el) => el.getBoundingClientRect().top + scrollY;
function measure() {
  vh = root.clientHeight || innerHeight;
  top = {};
  for (const section of sections) top[section.id || 'soon'] = docTop(section);
  top.footer = docTop(footer);
  if (lift) top.liftEnd = top.floors + lift.offsetHeight;
  if (motion && lift && !wide.matches) floors.forEach((f) => f.style.setProperty('--stick', `${Math.min(0, vh - f.offsetHeight)}px`));
}

/* ---------- 2. Menu, links, finder, map, hours ---------- */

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
  if (lenis) lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: clamp(Math.abs(y - scrollY) / 2600, 1.1, 2.2), easing: (t) => 1 - (1 - t) ** 4 });
  else scrollTo(0, y);
  return true;
}

const menu = $('.sky-menu');
const menuButton = $('.sky-header__menu');
$$('a:not(.sky-logo)', menu).forEach((a, i) => a.style.setProperty('--n', i));
menuButton.addEventListener('click', () => {
  const b = menuButton.getBoundingClientRect();
  menu.style.setProperty('--ox', `${b.left + b.width / 2}px`);
  menu.style.setProperty('--oy', `${b.top + b.height / 2}px`);
  menu.showModal();
  lenis?.stop();
});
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

// The colour of a button spreads from where the pointer enters.
const mark = (e) => {
  const button = e.target.closest?.('.sky-btn');
  if (!button) return;
  const b = button.getBoundingClientRect();
  button.style.setProperty('--mx', `${e.clientX - b.left}px`);
  button.style.setProperty('--my', `${e.clientY - b.top}px`);
};
document.addEventListener('pointerover', mark);
document.addEventListener('pointerout', mark);

// The finder: the display rolls to the floor with its photo, and the need travels into the WhatsApp message.
const strip = $('.sky-finder__strip');
const caption = $('.sky-finder__caption');
const display = $('.sky-finder__display');
function rollFinder(floor) {
  gsap.to(strip, { yPercent: (-100 / 6) * (floor ? floor - 5 : 0), duration: motion ? 0.8 : 0, ease: 'power3.inOut', overwrite: true });
  caption.textContent = floor ? $(`[data-floor="${floor}"]`, display).textContent : caption.dataset.idle;
  display.classList.toggle('is-floor', !!floor);
  $$('[data-photo]', display).forEach((img) => img.classList.toggle('is-on', +img.dataset.photo === floor));
}

// Until the visitor points at a need, the finder shows them one by one: the button fills, the lift
// rides to its floor, and the teeth it is about light up in the chart.
const LIVE = 3.2; // seconds per need
const needs = $$('.sky-need');
const chart = $$('.sky-finder__chart g');
let chosen = null;
let paused = false; // by the pause button, for everything that plays by itself
let live = null;
let liveAt = -1;
let finderInView = false;
let pointing = false;
function showNeed(need) {
  rollFinder(need ? +need.dataset.floor : 0);
  const teeth = need ? need.dataset.teeth.split(' ') : [];
  chart.forEach((g) => g.classList.toggle('is-lit', teeth.includes(g.dataset.no)));
}
function stopLive() {
  live?.kill();
  live = null;
  needs.forEach((n) => n.classList.remove('is-live'));
}
function playLive() {
  if (!motion || !strip || chosen || pointing) return;
  if (paused || !finderInView) { live?.pause(); return; }
  if (live) { live.play(); return; }
  liveAt = (liveAt + 1) % needs.length;
  const need = needs[liveAt];
  need.classList.add('is-live');
  showNeed(need);
  live = gsap.fromTo(need, { '--live': 0 }, { '--live': 1, duration: LIVE, ease: 'none', onComplete: () => { stopLive(); playLive(); } });
}
function pointAt(need) {
  pointing = !!need;
  if (need) { stopLive(); liveAt = needs.indexOf(need); showNeed(need); return; }
  if (chosen) showNeed(chosen);
  else if (paused || !motion) showNeed(null);
  else gsap.delayedCall(0.8, playLive);
}
const pauseButtons = $$('.sky-pause');
for (const button of pauseButtons) {
  button.hidden = !motion;
  button.addEventListener('click', () => {
    paused = !paused;
    pauseButtons.forEach((b) => b.setAttribute('aria-pressed', paused));
    playLive();
    playFilm();
  });
}

function chooseNeed(link) {
  chosen = link;
  stopLive();
  showNeed(link);
  needs.forEach((n) => n.classList.toggle('is-chosen', n === link));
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
  for (const need of needs) {
    need.addEventListener('pointerenter', () => pointAt(need));
    need.addEventListener('focus', () => pointAt(need));
    need.addEventListener('blur', () => pointAt(null));
  }
  $('.sky-finder__needs').addEventListener('pointerleave', () => pointAt(null));
  new IntersectionObserver(([entry]) => { finderInView = entry.isIntersecting; playLive(); }, { threshold: 0.4 }).observe($('.sky-finder__needs'));
}

// The map loads only when it comes near the screen.
const map = $('.sky-visit__map iframe');
if (map) {
  const near = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { map.src = map.dataset.src; near.disconnect(); }
  }, { rootMargin: '600px' });
  near.observe(map);
}

// Today's hours, by the clock in Kuwait. Without this script the hours of most days are shown.
const today = $('[data-week]');
if (today) {
  const day = new Date(Date.now() + 3 * 36e5).getUTCDay(); // Kuwait is always three hours ahead of UTC
  $('small', today).textContent = day === 5 ? today.dataset.closed : today.dataset.today;
  $('b', today).textContent = JSON.parse(today.dataset.week)[day];
}

// Header: hides on the way down, returns on the way up. The language link keeps the place in the page.
const langMenu = $('.sky-lang');
const lang = $('a', langMenu);
const langHome = lang.getAttribute('href');
addEventListener('click', (event) => { if (!langMenu.contains(event.target)) langMenu.open = false; });
addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !langMenu.open) return;
  langMenu.open = false;
  $('summary', langMenu).focus();
});
const dark = $$('section[data-tone="dark"]');
let lastY = scrollY;
let headerState = '';
function updateHeader(y) {
  if (Math.abs(y - lastY) > 3) {
    header.classList.toggle('is-hidden', y > lastY && y > 90);
    if (y > lastY) langMenu.open = false;
    lastY = y;
  }
  const middle = y + vh * 0.5;
  let id = '';
  for (const section of sections) if (section.id && top[section.id] <= middle) id = section.id;
  if (id === 'floors' && floorNow >= 0) id = `floor-${floorNow + 6}`;
  // Only a scene that stands still may show through the header, everywhere else text moves under it.
  const still = y < 40 || (motion && hero && y < vh * 0.4) || (pinnedLift() && y >= top.floors + vh * TOWER && y <= top.liftEnd - vh + 4);
  const onDark = dark.some((s) => y + 40 >= top[s.id] && y + 40 < top[s.id] + s.offsetHeight) || y + 40 >= top.footer;
  const away = id === 'book' && y + vh * 0.6 < top.footer;
  const state = [id, still, onDark, away].join();
  if (state === headerState) return;
  headerState = state;
  header.classList.toggle('is-solid', !still);
  header.dataset.tone = onDark ? 'dark' : '';
  lang.setAttribute('href', id && id !== 'top' ? `${langHome}#${id}` : langHome);
  $('.sky-bar').classList.toggle('is-away', away);
}

/* ---------- 3. The treatment films ---------- */

const seen = (el, start = 'top 82%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => el.classList.add('is-seen') });

// Each floor plays its treatment in three steps. b and c are the times where step two and three begin,
// part() gives the groups of the drawing in Treatment.jsx by name.
const ACT = 2.7; // seconds per step
const landCap = (tl, part, b, c) => tl
  .fromTo(part('cap'), { y: -96, opacity: 0 }, { y: -66, opacity: 1, duration: 0.8, ease: 'power2.out' }, b)
  .to(part('cap'), { y: -60, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, b + 0.8)
  .to(part('cap'), { y: 0, duration: 0.9, ease: 'power3.inOut' }, c)
  .fromTo(part('ring'), { scale: 0.8, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 0.9, duration: 0.2 }, c + 0.8)
  .to(part('ring'), { scale: 1.5, opacity: 0, duration: 0.8, ease: 'power2.out' }, c + 1);
const ACTS = {
  6: (tl, part, b, c) => {
    tl.fromTo(part('tooth'), { opacity: 1 }, { opacity: 0, duration: 0.7 }, 1.3)
      .fromTo(part('decay'), { opacity: 1 }, { opacity: 0.45, duration: 0.3, yoyo: true, repeat: 3 }, 0.2)
      .fromTo(part('stump'), { opacity: 0 }, { opacity: 1, duration: 0.7 }, 1.3)
      .fromTo(part('faint'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.3)
      .to(part('faint'), { opacity: 0, duration: 0.4 }, c);
    landCap(tl, part, b, c);
  },
  7: (tl, part, b, c) => {
    const files = part('file');
    const [low, high] = [{ y: 290, height: 0 }, { y: 100, height: 190 }];
    tl.fromTo(part('nerve'), { opacity: 1 }, { opacity: 0.6, duration: 0.35, yoyo: true, repeat: 5 }, 0.2)
      .fromTo(part('ring'), { scale: 0.5, opacity: 0.9, transformOrigin: '50% 50%' }, { scale: 1.9, opacity: 0, duration: 1.2, ease: 'power1.out', stagger: 0.5, repeat: 1 }, 0.2)
      .fromTo(part('door'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, b)
      .fromTo(part('nerve-clip'), { attr: high }, { attr: low, duration: 1.7, ease: 'none' }, b + 0.6);
    files.forEach((file, i) => {
      const out = { x: (i ? 1 : -1) * -30, y: -200 };
      tl.fromTo(file, { ...out, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.6 }, b + 0.2 + i * 1.15)
        .to(file, { y: -16, duration: 0.14, yoyo: true, repeat: 1 }, b + 0.8 + i * 1.15)
        .to(file, { ...out, opacity: 0, duration: 0.4, ease: 'power2.in' }, b + 1.1 + i * 1.15);
    });
    tl.fromTo(part('fill-clip'), { attr: low }, { attr: high, duration: 1.4, ease: 'power1.inOut' }, c + 0.1)
      .fromTo(part('lid'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, c + 1.4);
  },
  8: (tl, part, b, c) => {
    tl.fromTo(part('faint'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.1)
      .to(part('faint'), { opacity: 0, duration: 0.3 }, 2.2)
      .fromTo(part('implant'), { y: -140, opacity: 0 }, { y: -120, opacity: 1, duration: 0.4 }, 0.3)
      .to(part('implant'), { y: 0, duration: 1.6, ease: 'sine.inOut' }, 0.7)
      .fromTo(part('threads'), { y: 0 }, { y: -12, duration: 0.32, ease: 'none', repeat: 5 }, 0.4)
      .fromTo($$('circle', part('dots')[0]), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2)', stagger: 0.12 }, b + 0.1);
    landCap(tl, part, b + 1.6, c + 0.5);
  },
  9: (tl, part, b, c) => {
    const shells = part('shell');
    tl.fromTo(part('pick'), { x: -84 }, { x: -42, duration: 0.4 }, 0.6).to(part('pick'), { x: 42, duration: 0.5 }, 1.2).to(part('pick'), { x: 0, duration: 0.4 }, 1.9)
      .fromTo(shells, { scale: 1.5, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1.12, opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.28 }, b)
      .fromTo(shells, { fill: '#DDF3F5', stroke: '#14808F' }, { fill: '#fff', stroke: '#50619B', duration: 0.6 }, c + 0.4)
      .to(shells, { scale: 1, duration: 0.5, ease: 'power3.inOut', stagger: 0.06 }, c)
      .fromTo(part('shine'), { x: 0 }, { x: 460, duration: 1.1, ease: 'power1.inOut' }, c + 0.9);
  },
  10: (tl, part, b, c) => {
    tl.fromTo(part('scan'), { x: -10, opacity: 1 }, { x: 420, duration: 2.1, ease: 'sine.inOut' }, 0.3)
      .fromTo(part('tray'), { y: 130, opacity: 0 }, { y: 0, opacity: 0.42, duration: 1.2, ease: 'power3.out' }, b + 0.1);
    part('crooked').forEach((tooth, i) => tl.fromTo(tooth, { rotation: +tooth.dataset.turn, y: +tooth.dataset.push, transformOrigin: '50% 50%' }, { rotation: 0, y: 0, duration: 1.6, ease: 'power1.inOut' }, c + i * 0.06));
  },
};
const films = {};
let film = null; // the one that belongs to the floor on the screen
let filmSeen = false;
function makeFilm(floor) {
  const card = $(`[data-film="${floor}"]`);
  const part = (name) => $$(`[data-part="${name}"]`, card);
  const stage = $('svg', card);
  const steps = $$('li', card);
  const end = ACT * 3 + 0.5;
  const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'power2.inOut' } });
  ACTS[floor](tl, part, ACT, ACT * 2);
  $$('.sky-film__bars i', card).forEach((bar, k) => tl.fromTo(bar, { '--fill': 0 }, { '--fill': 1, duration: k === 2 ? ACT + 0.5 : ACT, ease: 'none' }, k * ACT));
  steps.forEach((step, k) => tl.fromTo(step, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, k * ACT + (k ? 0.1 : 0)).to(step, { opacity: 0, duration: 0.2 }, k === 2 ? end - 0.2 : (k + 1) * ACT - 0.1));
  tl.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0).to(stage, { opacity: 0, duration: 0.3 }, end - 0.3);
  return tl;
}
// Without a floor it only follows the pause button and the place of the lift on the screen.
function playFilm(floor) {
  if (floor) {
    film?.pause();
    film = films[floor] ??= makeFilm(floor);
    film.time(paused ? ACT * 3 : 0);
  }
  film?.paused(paused || !filmSeen);
}

/* ---------- 4. The lift ---------- */

const bg = $('.sky-bg');
function setupLift() {
  const mm = gsap.matchMedia();
  const tower = $('.sky-lift__tower');
  const frame = $('.sky-tower');
  const words = $$('.sky-lift__title span');
  const marks = $$('.sky-tower__marks li').reverse();
  const away = (i) => (i ? 1 : -1) * side * 60;

  mm.add(WIDE, () => {
    const stage = $('.sky-lift__stage');
    const reel = $('.sky-lift__strip');
    const rows = $$('.sky-lift__row');
    const panel = $('.sky-lift__panel');
    let move = null;
    // Until the tower has gone, the floors behind it stay out of sight.
    const total = 1 + TOWER;
    const arrive = ({ progress }) => {
      const hide = progress * total < 2.2;
      if (hide === stage.classList.contains('is-arriving')) return;
      stage.classList.toggle('is-arriving', hide);
      filmSeen = !hide;
      playFilm(floorNow < 0 ? 0 : floorNow + 6);
    };

    // One unit is one screen: the tower comes up (0 to 1), its floors light up, then it makes room for floor 6.
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: lift, start: 'top bottom', end: () => `top+=${vh * TOWER} top`, scrub: true, invalidateOnRefresh: true, onUpdate: arrive, onRefresh: arrive } })
      .fromTo(frame, { scale: 0.86 }, { scale: 1, duration: 1, ease: 'power1.out' }, 0)
      .fromTo(words[0], { x: away(0), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0.6)
      .fromTo(words[1], { x: away(1), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0.7)
      .fromTo(marks, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, stagger: 0.12 }, 0.95)
      .to(frame, { scale: 1.08, duration: 0.4, ease: 'power1.in' }, 1.86)
      .to(tower, { autoAlpha: 0, duration: 0.3 }, 1.96)
      .fromTo(['.sky-lift__reel', '.sky-lift__panel'], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 2.24)
      .set({}, {}, total);

    const show = (i) => {
      if (i === floorNow) return;
      const before = floors[floorNow];
      const card = floors[i];
      const dir = i > floorNow ? 1 : -1; // going up, everything comes from above
      floorNow = i;
      bg.style.backgroundColor = card.dataset.floorBg;
      bg.style.setProperty('--at', i);
      panel.style.setProperty('--at', 4 - i);
      move?.progress(1);
      floors.forEach((f) => f !== card && f !== before && f.classList.remove('is-current'));
      card.classList.add('is-current');
      rows.forEach((r) => (+r.dataset.floor === i + 6 ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current')));
      const text = $$('.sky-floor__text > :not(.sky-floor__number)', card);
      const pane = $('.sky-floor__window', card);
      move = gsap.timeline();
      move.to(reel, { yPercent: -20 * (4 - i), duration: 0.9, ease: 'power3.inOut' }, 0);
      if (before) {
        const oldPane = $('.sky-floor__window', before);
        gsap.set(oldPane, { zIndex: 0 });
        move.to($$('.sky-floor__text > :not(.sky-floor__number)', before), { autoAlpha: 0, duration: 0.2 }, 0)
          .to(oldPane, { autoAlpha: 0, duration: 0.3 }, 0.6)
          .call(() => before.classList.remove('is-current'), null, 0.92);
      }
      gsap.set(pane, { zIndex: 1 });
      move.fromTo(pane, { autoAlpha: 1, clipPath: dir > 0 ? 'inset(0% 0% 100% 0% round 28px)' : 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 0.9, ease: 'power3.inOut' }, 0)
        .fromTo($('.sky-floor__card', pane), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.6)
        .fromTo(text, { autoAlpha: 0, y: -dir * 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.05 }, 0.35)
        .set(pane, { clearProps: 'clipPath' });
      playFilm(i + 6);
    };
    const step = () => {
      const at = clamp((scrollY - top.floors - vh * TOWER) / (vh * STEP), 0, 4.999);
      panel.style.setProperty('--fill', (at % 1).toFixed(3));
      show(Math.floor(at));
    };
    gsap.set(reel, { yPercent: -80 });
    ScrollTrigger.create({ trigger: lift, start: 'top bottom', end: 'bottom top', onUpdate: step, onRefresh: () => { measure(); step(); }, onToggle: ({ isActive }) => { filmSeen = isActive && !stage.classList.contains('is-arriving'); playFilm(); } });
    return () => { move?.kill(); film?.pause(); floorNow = -1; floors.forEach((f) => f.classList.remove('is-current')); gsap.set($$('.sky-floor__window, .sky-floor__card, .sky-floor__text > *', lift), { clearProps: 'all' }); };
  });

  mm.add(SMALL, () => {
    gsap.fromTo(marks, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', stagger: 0.5, scrollTrigger: { trigger: frame, start: 'top 60%', end: 'top 10%', scrub: true } });
    // The cards lie on each other, so only the upper one plays.
    floors.forEach((f, i) => ScrollTrigger.create({ trigger: f, start: 'top 55%', end: () => `+=${f.offsetHeight}`, onToggle: ({ isActive }) => { if (isActive) { filmSeen = true; playFilm(i + 6); } } }));
    ScrollTrigger.create({ trigger: lift, start: 'top bottom', end: 'bottom top', onToggle: ({ isActive }) => { filmSeen = isActive; playFilm(); } });
    return () => film?.pause();
  });
}

/* ---------- 5. Scroll moves ---------- */

// The small team photo in the opening grows out of its place until it fills the screen.
function setupHero() {
  const stage = $('.sky-hero__stage');
  const room = $('.sky-hero__room');
  const photo = $('img', room);
  const spot = $('.sky-hero__spot');
  const grow = { k: 0 };
  let from = null;
  const measureSpot = () => {
    const [s, b] = [stage.getBoundingClientRect(), spot.getBoundingClientRect()];
    from = { l: b.left - s.left, t: b.top - s.top, w: b.width, h: b.height, W: s.width, H: s.height };
  };
  const paint = () => {
    const { k } = grow;
    room.style.visibility = k > 0.001 ? 'visible' : 'hidden';
    spot.style.visibility = k > 0.001 ? 'hidden' : '';
    if (k <= 0.001 || !from) return;
    const { l, t, w, h, W: SW, H: SH } = from;
    const q = 1 - k;
    room.style.clipPath = k > 0.999 ? 'none' : `inset(${t * q}px ${(SW - l - w) * q}px ${(SH - t - h) * q}px ${l * q}px round ${22 * q}px)`;
    const small = Math.max(w / SW, h / SH);
    photo.style.transform = `translate(${(l + w / 2 - SW / 2) * q}px, ${(t + h / 2 - SH / 2) * q}px) scale(${mix(small, 1, k)})`;
    room.style.setProperty('--shade', clamp(k * 2 - 1));
  };
  measureSpot();
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true, onRefreshInit: measureSpot, onRefresh: paint } })
    .to('.sky-hero__hint', { autoAlpha: 0, duration: 0.05 }, 0)
    .to('.sky-hero__text', { y: -40, autoAlpha: 0, duration: 0.3 }, 0.04)
    .to('.sky-hero__name', { autoAlpha: 0, duration: 0.16 }, 0.04)
    .to(grow, { k: 1, duration: 0.66, ease: 'power1.inOut', onUpdate: paint }, 0.08)
    .fromTo('.sky-hero__slogan', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16 }, 0.66)
    .fromTo('.sky-hero__slogan span', { y: 30 }, { y: 0, duration: 0.2, ease: 'power2.out' }, 0.66)
    .to({}, { duration: 0.14 }, 0.86);
}

// Numbers that roll once like a counter: every digit is its own little wheel.
function setupRoll(b) {
  const text = b.textContent;
  b.innerHTML = `<span class="sky-sr">${text}</span><span class="sky-roll" aria-hidden="true">${[...text].map((d) => `<i>${Array.from({ length: 11 + +d }, (_, k) => `<i>${k % 10}</i>`).join('')}</i>`).join('')}</span>`;
  const wheels = $$('.sky-roll > i', b);
  gsap.set(wheels, { yPercent: 0 });
  ScrollTrigger.create({ trigger: b, start: 'top 92%', once: true, onEnter: () => wheels.map((w) => [w, w.lastElementChild.offsetWidth]).forEach(([w, width], i) => gsap.set(w, { width }) && gsap.to(w, { yPercent: (-100 * (w.children.length - 1)) / w.children.length, duration: 1.2 + i * 0.2, ease: 'power4.out' })) });
}

// Everything else only rises a little and becomes visible, once.
const RISE = ['.sky-finder__lead', '.sky-need', '.sky-doctors__head p', '.sky-person', '.sky-doctors__sub', '.sky-doctors__more li', '.sky-inside__photo', '.sky-equipment__item', '.sky-proof__badge p', '.sky-reviews__big', '.sky-reviews__photo', '.sky-reviews__list li', '.sky-visit__text > :not(h2)', '.sky-visit__map'];
function setupMoves() {
  setupHero();
  for (const heading of $$('.sky-lines:not(.sky-h1)')) {
    const lines = $$('.sky-line > span', heading);
    gsap.set(lines, { autoAlpha: 0, y: 34 });
    ScrollTrigger.create({ trigger: heading, start: 'top 88%', once: true, onEnter: () => gsap.to(lines, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }) });
  }
  for (const group of RISE) {
    const all = $$(group);
    if (!all.length) continue;
    gsap.set(all, { autoAlpha: 0, y: 26 });
    ScrollTrigger.batch(all, { start: 'top 92%', once: true, onEnter: (some) => gsap.to(some, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.07, clearProps: 'transform' }) });
  }
  $$('.sky-proof__facts b').forEach(setupRoll);
  $$('[data-draw]').forEach((el) => seen(el, 'top 78%'));
  $$('.sky-equipment__window').forEach((el) => seen(el));
}

/* ---------- 6. Start ---------- */

function refresh() {
  measure();
  headerState = '';
  updateHeader(scrollY);
}

measure();
addEventListener('scroll', () => updateHeader(scrollY), { passive: true });

if (motion) {
  if (hero) { setupLift(); setupMoves(); }
  ScrollTrigger.addEventListener('refresh', refresh);
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
} else {
  refresh();
  addEventListener('resize', refresh);
}

document.fonts.ready.then(() => {
  if (motion) ScrollTrigger.refresh(); else measure();
  const id = location.hash.slice(1);
  if (id && document.getElementById(id)) goTo(id, true);
});
