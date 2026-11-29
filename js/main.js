'use strict';
// ===== EDIT THESE =====
const CONFIG = {
  whatsapp: '',                 // digits only with country code, e.g. 9617XXXXXXX
  phoneDisplay: '+961 XX XXX XXX',
  email: 'info@your-domain.com',
  instagram: 'https://www.instagram.com/alltimetaxi.lb/',
  location: 'Location: add your address or service area here'
};
// ======================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const digits = v => v.replace(/\D/g, '');
// Reduced motion is respected. To TEST animations on a device that has reduced motion
// switched on in its OS, open the page with ?motion=on (visitors never see this).
const reduceOS = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FORCE = /[?&]motion=on\b/.test(location.search);
if (FORCE && reduceOS) document.documentElement.classList.add('force-motion');
const reduce = reduceOS && !FORCE;
const canHover = matchMedia('(hover:hover)').matches;
const isSmall = innerWidth < 800;
const motion = !reduce && !!window.gsap && !!window.ScrollTrigger;
let lenis = null, introDone = false;
// Console status line: tells you instantly which libraries loaded and whether motion is on.
const missingLibs = ['gsap', 'ScrollTrigger', 'Lenis', 'THREE', 'lottie'].filter(k => !window[k]);
console.info('[ALL TIME TAXI] animations:', reduce ? 'OFF (reduced-motion is enabled in your OS/browser, add ?motion=on to test)' : motion ? 'ON' : 'OFF (GSAP/ScrollTrigger failed to load)',
  missingLibs.length ? '| missing libraries: ' + missingLibs.join(', ') : '| all libraries loaded');

/* ---------- Content from CONFIG ---------- */
const wa = digits(CONFIG.whatsapp);
$('#waBtn').href = wa ? `https://wa.me/${wa}` : '#book';
$('#phoneLink').textContent = CONFIG.phoneDisplay;
$('#phoneLink').href = 'tel:+' + digits(CONFIG.phoneDisplay);
$('#mailLink').textContent = CONFIG.email; $('#mailLink').href = 'mailto:' + CONFIG.email;
$('#igLink').href = CONFIG.instagram; $('#loc').textContent = CONFIG.location;
$('#yr').textContent = new Date().getFullYear();

/* ---------- Navigation, scrolling helpers ---------- */
const nav = $('#nav'), topBtn = $('#top'), burger = $('#burger'), menu = $('#menu');
const scrollToEl = (t, off = -70) => {
  if (t === 0 || t === '#home') return lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  lenis ? lenis.scrollTo(t, { offset: off, duration: 1.4 }) : $(t).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};
const setMenu = open => {
  menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
  lenis ? (open ? lenis.stop() : lenis.start()) : (document.body.style.overflow = open ? 'hidden' : '');
  if (open && window.gsap) gsap.set(nav, { clearProps: 'transform' });   // no transform on the header while the full-screen menu is open
  if (open && motion && getComputedStyle(burger).display !== 'none')
    gsap.fromTo('#menu a', { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .07, delay: .3, duration: .7, ease: 'power3.out', clearProps: 'all' });
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2 || !$(id)) return;
  e.preventDefault(); if (menu.classList.contains('open')) setMenu(false); scrollToEl(id);
}));
topBtn.addEventListener('click', () => scrollToEl(0));
addEventListener('scroll', () => {
  nav.classList.toggle('solid', scrollY > 60);
  topBtn.classList.toggle('show', scrollY > 600);
}, { passive: true });

/* ---------- Text splitting (no plugin needed) ---------- */
function split(el, mode) {
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(l => {
    // Words stay whole (.w never breaks mid-word); only the spaces between words can wrap.
    const words = l.trim().split(' ');
    return '<span class="ln" aria-hidden="true">' + words.map(w => mode === 'chars'
      ? '<span class="w">' + [...w].map(ch => `<span class="u">${ch}</span>`).join('') + '</span>'
      : `<span class="u">${w}</span>`).join(' ') + '</span>';
  }).join('');
  return $$('.u', el);
}

/* ---------- Three.js: drifting gold dust in the hero ---------- */
function initGL() {
  const canvas = $('#gl');
  if (reduce || !window.THREE) return canvas.remove();
  try {
    const hero = $('#home'), R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio, isSmall ? 1 : 1.5));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 50); cam.position.z = 6;
    const n = isSmall ? 220 : 650, pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - .5) * (i % 3 === 2 ? 8 : 16);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sp = document.createElement('canvas'); sp.width = sp.height = 32;            // soft round sprite
    const sx = sp.getContext('2d'), gr = sx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    sx.fillStyle = gr; sx.fillRect(0, 0, 32, 32);
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xC6A66B, size: .09, map: new THREE.CanvasTexture(sp), transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(pts);
    const size = () => { const w = hero.clientWidth, h = hero.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let mx = 0, my = 0, run = true, raf = 0;
    if (canHover) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    function loop() {
      if (!run) { raf = 0; return; }
      pts.rotation.y += .0006; pts.rotation.x += .0002;
      cam.position.x += (mx * .8 - cam.position.x) * .04; cam.position.y += (-my * .5 - cam.position.y) * .04; cam.lookAt(0, 0, 0);
      R.render(scene, cam); raf = requestAnimationFrame(loop);
    }
    // Pause when the hero is off-screen, resume when it returns
    new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run && !raf) loop(); }).observe(hero);
    loop();
  } catch (err) { canvas.remove(); }
}

/* ---------- Lottie: live pulse ---------- */
function initLottie() {
  if (!motion || !window.lottie || !window.PULSE_ANIM) return;
  try { lottie.loadAnimation({ container: $('#pulse'), renderer: 'svg', loop: true, autoplay: true, animationData: window.PULSE_ANIM }); }
  catch (err) { console.warn('[ALL TIME TAXI] Lottie failed:', err); }
}

/* ---------- Loader + intro ---------- */
function intro() {
  const route = $('#routePath'), dot = $('#routeDot'), len = route.getTotalLength(), hero = $('#home');
  route.style.strokeDasharray = len;
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('#heroBg', { scale: 1.2, duration: 2.4, ease: 'power3.out' }, 0)
    .to('#nav', { yPercent: 0, duration: 1, clearProps: 'transform' }, .2)
    .to('h1 .u', { yPercent: 0, duration: 1.3, stagger: .028 }, .1)
    .to(['.hero p', '.actions', '.live'], { autoAlpha: 1, y: 0, duration: 1, stagger: .15 }, .7)
    .to('.hero-car', { autoAlpha: .22, x: 0, duration: 1.6 }, .6)
    .fromTo(route, { strokeDashoffset: len }, {
      strokeDashoffset: 0, duration: 3, ease: 'power2.inOut',
      onUpdate() {
        const p = this.progress(), pt = route.getPointAtLength(p * len);
        gsap.set(dot, { x: pt.x / 1200 * hero.clientWidth, y: pt.y / 600 * hero.clientHeight, opacity: p < .98 ? 1 : 0 });
      }
    }, .5);
  if (!isSmall) tl.from('#menu a', { y: -14, autoAlpha: 0, stagger: .06, duration: .8, clearProps: 'all' }, .6);
  tl.add(() => gsap.to('.hero-car', { y: -10, duration: 3.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }), 1.2);
  tl.eventCallback('onComplete', () => { introDone = true; });
}
function runLoader() {
  const loader = $('#loader');
  if (!motion) { loader.remove(); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });   // stops mobile address-bar resize jumps
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  split($('h1'), 'chars');
  gsap.set('h1 .u', { yPercent: 115 });
  gsap.set(['.hero p', '.actions', '.live'], { autoAlpha: 0, y: 26 });
  gsap.set('.hero-car', { autoAlpha: 0, x: 120 });
  gsap.set('#nav', { yPercent: -100 });
  scrollAnims();   // built while the loader covers the page, so every trigger exists before scrolling unlocks
  const c = { v: 0 };
  gsap.timeline()
    .from('.ld-logo', { letterSpacing: '1em', autoAlpha: 0, duration: 1.4, ease: 'power3.out' }, 0)
    .to(c, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => $('#ldCount').textContent = String(Math.round(c.v)).padStart(3, '0') }, 0)
    .fromTo('#ldLine', { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, 0)
    .to('.ld-in', { autoAlpha: 0, y: -24, duration: .5, ease: 'power2.in' }, 2.1)
    .to('.p1', { yPercent: -100, duration: 1, ease: 'power4.inOut' }, 2.5)
    .to('.p2', { yPercent: 100, duration: 1, ease: 'power4.inOut' }, 2.5)
    .add(() => { lenis && lenis.start(); intro(); }, 3.0)
    .add(() => loader.remove(), 3.6);
}

/* ---------- Scroll animations ---------- */
function scrollAnims() {
  const st = (trigger, start = 'top 82%') => ({ trigger, start, once: true });
  // Hero parallax out
  gsap.to('#heroBg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-in', { yPercent: -14, autoAlpha: .15, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom 30%', scrub: true } });
  // Headings: word-mask rise
  $$('.sec h2').forEach(h => gsap.from(split(h, 'words'), { yPercent: 115, duration: 1.1, stagger: .09, ease: 'power4.out', scrollTrigger: st(h, 'top 88%') }));
  // Section transitions: dark sections open up as they arrive
  if (!isSmall) $$('.dark').forEach(s => gsap.fromTo(s, { clipPath: 'inset(7% 3% 0% 3% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 25%', scrub: true } }));
  // Image reveal + parallax
  $$('.photo,.car').forEach(el => {
    const bg = document.createElement('div'); bg.className = 'bg'; el.prepend(bg);
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: st(el, 'top 88%') });
    gsap.from(bg, { scale: 1.3, duration: 1.8, ease: 'power3.out', scrollTrigger: st(el, 'top 88%') });
    gsap.fromTo(bg, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Text blocks
  gsap.from('.split p,.ticks li', { autoAlpha: 0, y: 34, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: st('.split div:last-child', 'top 75%') });
  gsap.from('.card', { autoAlpha: 0, y: 70, rotateX: -16, transformOrigin: '50% 100%', stagger: { each: .1, grid: [2, 3], from: 'start' }, duration: 1.1, ease: 'power3.out', scrollTrigger: st('#serviceGrid', 'top 80%') });
  gsap.from('.why div', { autoAlpha: 0, y: 40, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: st('.why', 'top 80%') });
  gsap.from('form .switch,form .fields label,form .btn', { autoAlpha: 0, y: 28, stagger: .05, duration: .8, ease: 'power3.out', scrollTrigger: st('form', 'top 80%') });
  gsap.from('.contact>*', { autoAlpha: 0, y: 26, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: st('.contact', 'top 85%') });
  // Nav hides on scroll down, returns on scroll up
  let hidden = false;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const hide = s.direction === 1 && s.scroll() > 300 && !menu.classList.contains('open');
    if (hide !== hidden) { hidden = hide; gsap.to(nav, hide ? { yPercent: -100, duration: .5, ease: 'power3.out', overwrite: true } : { yPercent: 0, duration: .5, ease: 'power3.out', overwrite: true, clearProps: 'transform' }); }
  } });
  // Interactions (pointer devices only)
  if (canHover) {
    // Pointer effects use their own tweens created on demand, so they can never kill the entrance animations
    $$('.tilt').forEach(c => {
      let tw;
      const tilt = (rx, ry) => { tw && tw.kill(); tw = gsap.to(c, { rotationX: rx, rotationY: ry, duration: .5, ease: 'power3.out' }); };
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        tilt((.5 - y) * 10, (x - .5) * 10); c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('mouseleave', () => tilt(0, 0));
    });
    $$('.btn').forEach(b => {
      let tw;
      const pull = (x, y, ease, d) => { tw && tw.kill(); tw = gsap.to(b, { x, y, duration: d, ease }); };
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); pull((e.clientX - r.left - r.width / 2) * .25, (e.clientY - r.top - r.height / 2) * .35, 'power3.out', .4); });
      b.addEventListener('mouseleave', () => pull(0, 0, 'elastic.out(1,.5)', .8));
    });
    const car = $('.hero-car'); let ctw;
    addEventListener('pointermove', e => { if (introDone && scrollY < innerHeight) { ctw && ctw.kill(); ctw = gsap.to(car, { x: (e.clientX / innerWidth - .5) * -30, duration: 1.2, ease: 'power3.out' }); } });
  }
  ScrollTrigger.refresh();
  addEventListener('load', () => ScrollTrigger.refresh());                 // images loaded
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh()); // fonts loaded
}

/* ---------- Booking form ---------- */
const form = $('#bookForm'), err = $('#formErr');
$$('.card button').forEach(b => b.addEventListener('click', () => {
  form.notes.value = 'Service: ' + b.dataset.service;
  scrollToEl('#book'); setTimeout(() => form.name.focus({ preventScroll: true }), 900);
}));
form.date.min = new Date().toISOString().split('T')[0];
form.addEventListener('submit', e => {
  e.preventDefault();
  const req = ['name', 'phone', 'pickup', 'dest', 'date', 'time', 'pax'];
  const bad = req.filter(n => !form[n].value.trim());
  req.forEach(n => form[n].classList.toggle('bad', bad.includes(n)));
  if (bad.length) { err.textContent = 'Please complete the highlighted fields.'; form[bad[0]].focus(); return; }
  if (digits(form.phone.value).length < 7) { form.phone.classList.add('bad'); err.textContent = 'Enter a valid phone number.'; form.phone.focus(); return; }
  if (+form.pax.value < 1) { form.pax.classList.add('bad'); err.textContent = 'At least 1 passenger is required.'; return; }
  if (!wa) { err.textContent = 'Booking is not active yet: add the WhatsApp number in js/main.js (CONFIG.whatsapp).'; return; }
  err.textContent = '';
  const f = form, msg = [
    `New ${f.type.value} ride request`, `Name: ${f.name.value}`, `Phone: ${f.phone.value}`,
    `Pickup: ${f.pickup.value}`, `Destination: ${f.dest.value}`, `Date: ${f.date.value}`, `Time: ${f.time.value}`,
    `Passengers: ${f.pax.value}`, `Vehicle: ${f.vehicle.value}`, f.notes.value && `Notes: ${f.notes.value}`
  ].filter(Boolean).join('\n');
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});
form.addEventListener('input', e => e.target.classList.remove('bad'));
$$('input[name=type]').forEach(r => r.addEventListener('change', () => { if (r.checked && r.value === 'VIP') form.vehicle.value = 'Luxury'; }));

/* ---------- Start ---------- */
// If anything goes wrong, never leave the visitor staring at the loader or hidden text.
function failsafe() {
  const l = $('#loader'); l && l.remove();
  lenis && lenis.start(); document.body.style.overflow = '';
  if (window.gsap) gsap.set(['h1 .u', '.hero p', '.actions', '.live', '#nav', '.hero-car'], { clearProps: 'transform,opacity,visibility' });
  $('#routePath').style.strokeDasharray = 'none';
}
try { initLottie(); runLoader(); } catch (err) { console.error('[ALL TIME TAXI] animation start failed:', err); failsafe(); }
if (motion) initGL(); else { const g = $('#gl'); g && g.remove(); }
setTimeout(() => { if ($('#loader')) { console.warn('[ALL TIME TAXI] loader failsafe triggered'); failsafe(); } }, 9000);// ALL TIME TAXI - Main JavaScript
