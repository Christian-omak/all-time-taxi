'use strict';

/* ==========================================
   ALL TIME TAXI — MAIN JAVASCRIPT
   ========================================== */

// EDIT YOUR BUSINESS DETAILS HERE
const CONFIG = {
    whatsapp: '', // Example: 96170123456
    phoneDisplay: '+961 XX XXX XXX',
    email: 'info@your-domain.com',
    instagram: 'https://www.instagram.com/alltimetaxi.lb/',
    location: 'Lebanon'
};


/* ==========================================
   HELPERS
   ========================================== */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const digits = value => String(value).replace(/\D/g, '');

const reduceMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !new URLSearchParams(location.search).has('motion');

const mobile = window.innerWidth < 800;

const hasGSAP = !!window.gsap && !!window.ScrollTrigger;

let lenis = null;


/* ==========================================
   BUSINESS INFORMATION
   ========================================== */

const whatsapp = digits(CONFIG.whatsapp);

if ($('#waBtn')) {
    $('#waBtn').href = whatsapp
        ? `https://wa.me/${whatsapp}`
        : '#book';
}

if ($('#phoneLink')) {
    $('#phoneLink').textContent = CONFIG.phoneDisplay;
    $('#phoneLink').href = 'tel:+' + digits(CONFIG.phoneDisplay);
}

if ($('#mailLink')) {
    $('#mailLink').textContent = CONFIG.email;
    $('#mailLink').href = `mailto:${CONFIG.email}`;
}

if ($('#igLink')) {
    $('#igLink').href = CONFIG.instagram;
}

if ($('#loc')) {
    $('#loc').textContent = CONFIG.location;
}

if ($('#yr')) {
    $('#yr').textContent = new Date().getFullYear();
}

console.info(
    '[ALL TIME TAXI] GSAP:',
    hasGSAP ? 'Loaded' : 'Not loaded'
);


/* ==========================================
   NAVIGATION
   ========================================== */

const nav = $('#nav');
const burger = $('#burger');
const menu = $('#menu');
const topButton = $('#top');

function closeMenu() {
    if (!menu || !burger) return;

    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');

    document.body.style.overflow = '';

    if (lenis) lenis.start();
}

function toggleMenu() {
    if (!menu || !burger) return;

    const open = !menu.classList.contains('open');

    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));

    document.body.style.overflow = open ? 'hidden' : '';

    if (lenis) {
        open ? lenis.stop() : lenis.start();
    }

    if (open && hasGSAP) {
        gsap.fromTo(
            '#menu a',
            { y: 25, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power3.out'
            }
        );
    }
}

if (burger) {
    burger.addEventListener('click', toggleMenu);
}

$$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
        const target = link.getAttribute('href');

        if (!target || target === '#') return;

        const element = $(target);

        if (!element) return;

        event.preventDefault();

        closeMenu();

        if (lenis) {
            lenis.scrollTo(element, {
                offset: -75,
                duration: 1.3
            });
        } else {
            element.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth'
            });
        }
    });
});

if (topButton) {
    topButton.addEventListener('click', () => {
        if (lenis) {
            lenis.scrollTo(0);
        } else {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    });
}

window.addEventListener('scroll', () => {
    if (nav) {
        nav.classList.toggle('solid', window.scrollY > 60);
    }

    if (topButton) {
        topButton.classList.toggle('show', window.scrollY > 600);
    }
}, { passive: true });


/* ==========================================
   SMOOTH SCROLL
   ========================================== */

function initSmoothScroll() {
    if (!hasGSAP || reduceMotion || !window.Lenis) return;

    try {
        lenis = new Lenis({
            lerp: 0.09,
            smoothWheel: true,
            wheelMultiplier: 1
        });

        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add(time => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

    } catch (error) {
        console.warn('Smooth scrolling unavailable:', error);
        lenis = null;
    }
}


/* ==========================================
   SCROLL REVEALS
   ========================================== */

function initScrollAnimations() {
    if (!hasGSAP || reduceMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.config({
        ignoreMobileResize: true
    });

    // Reveal elements with the .rv class
    $$('.rv').forEach(element => {
        gsap.fromTo(
            element,
            {
                opacity: 0,
                y: 45
            },
            {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 88%',
                    once: true
                }
            }
        );
    });

    // Section headings
    $$('.sec h2').forEach(heading => {
        gsap.from(heading, {
            opacity: 0,
            y: 55,
            duration: 1.1,
            ease: 'power4.out',
            scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                once: true
            }
        });
    });

    // About section
    gsap.from('.split p, .ticks li', {
        opacity: 0,
        y: 30,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.split',
            start: 'top 75%',
            once: true
        }
    });

    // Service cards
    gsap.from('.card', {
        opacity: 0,
        y: 65,
        stagger: 0.12,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '#serviceGrid',
            start: 'top 82%',
            once: true
        }
    });

    // Fleet cards
    gsap.from('.car', {
        opacity: 0,
        y: 55,
        stagger: 0.15,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.fleet',
            start: 'top 80%',
            once: true
        }
    });

    // Why choose us
    gsap.from('.why div', {
        opacity: 0,
        y: 35,
        stagger: 0.12,
        duration: 0.9,
        scrollTrigger: {
            trigger: '.why',
            start: 'top 80%',
            once: true
        }
    });

    // Booking form
    gsap.from('form .switch, form .fields label, form .btn', {
        opacity: 0,
        y: 25,
        stagger: 0.06,
        duration: 0.8,
        scrollTrigger: {
            trigger: 'form',
            start: 'top 82%',
            once: true
        }
    });

    // Contact section
    gsap.from('.contact > *', {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        scrollTrigger: {
            trigger: '.contact',
            start: 'top 85%',
            once: true
        }
    });

    // Image reveals
    $$('.photo, .car').forEach(element => {
        gsap.from(element, {
            clipPath: 'inset(100% 0 0 0)',
            duration: 1.4,
            ease: 'power4.inOut',
            scrollTrigger: {
                trigger: element,
                start: 'top 90%',
                once: true
            }
        });
    });

    // Refresh triggers after images and fonts load
    window.addEventListener('load', () => {
        ScrollTrigger.refresh();
    });

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            ScrollTrigger.refresh();
        });
    }
}


/* ==========================================
   HERO ANIMATION
   ========================================== */

function initHero() {
    if (!hasGSAP || reduceMotion) return;

    const timeline = gsap.timeline({
        defaults: {
            ease: 'power3.out'
        }
    });

    if ($('#heroBg')) {
        timeline.from('#heroBg', {
            scale: 1.15,
            duration: 2
        }, 0);
    }

    if ($('#nav')) {
        timeline.fromTo(
            '#nav',
            { y: -60, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1
            },
            0.2
        );
    }

    timeline.from('.hero h1', {
        opacity: 0,
        y: 70,
        duration: 1.3,
        ease: 'power4.out'
    }, 0.3);

    timeline.from('.hero p', {
        opacity: 0,
        y: 30,
        duration: 1
    }, 0.8);

    timeline.from('.hero .actions', {
        opacity: 0,
        y: 25,
        duration: 1
    }, 1);

    if ($('.hero-car')) {
        timeline.from('.hero-car', {
            opacity: 0,
            x: 100,
            duration: 1.5
        }, 0.7);

        timeline.to('.hero-car', {
            y: -10,
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        }, 2);
    }

    if ($('.live')) {
        timeline.from('.live', {
            opacity: 0,
            y: 20,
            duration: 0.8
        }, 1.1);
    }
}


/* ==========================================
   THREE.JS GOLD PARTICLES
   ========================================== */

function initParticles() {
    const canvas = $('#gl');

    if (!canvas || !window.THREE || reduceMotion) {
        if (canvas && reduceMotion) canvas.remove();
        return;
    }

    try {
        const THREE = window.THREE;

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: false
        });

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, mobile ? 1 : 1.5)
        );

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            60,
            1,
            0.1,
            100
        );

        camera.position.z = 6;

        const count = mobile ? 150 : 450;

        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i++) {
            positions[i] = (Math.random() - 0.5) * 14;
        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        const material = new THREE.PointsMaterial({
            color: 0xc9a35b,
            size: 0.045,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const particles = new THREE.Points(
            geometry,
            material
        );

        scene.add(particles);

        function resize() {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;

            if (!width || !height) return;

            renderer.setSize(width, height, false);

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        }

        resize();

        window.addEventListener('resize', resize);

        let animationFrame;
        let active = true;

        function animate() {
            if (!active) return;

            particles.rotation.y += 0.0006;
            particles.rotation.x += 0.0002;

            renderer.render(scene, camera);

            animationFrame = requestAnimationFrame(animate);
        }

        const observer = new IntersectionObserver(entries => {
            active = entries[0].isIntersecting;

            if (active) {
                cancelAnimationFrame(animationFrame);
                animate();
            } else {
                cancelAnimationFrame(animationFrame);
            }
        });

        observer.observe(canvas);

        animate();

    } catch (error) {
        console.warn('Particle animation unavailable:', error);
        canvas.remove();
    }
}


/* ==========================================
   CARD HOVER EFFECTS
   ========================================== */

function initHoverEffects() {
    if (!hasGSAP || mobile || reduceMotion) return;

    $$('.tilt').forEach(card => {
        card.addEventListener('mousemove', event => {
            const rect = card.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            gsap.to(card, {
                rotationX: (0.5 - y) * 8,
                rotationY: (x - 0.5) * 8,
                duration: 0.4,
                ease: 'power2.out'
            });

            card.style.setProperty('--mx', `${x * 100}%`);
            card.style.setProperty('--my', `${y * 100}%`);
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationX: 0,
                rotationY: 0,
                duration: 0.6,
                ease: 'power3.out'
            });
        });
    });
}


/* ==========================================
   BOOKING FORM
   ========================================== */

function initBooking() {
    const form = $('#bookForm');

    if (!form) return;

    const error = $('#formErr');

    if (form.date) {
        const today = new Date();
        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split('T')[0];

        form.date.min = localDate;
    }

    // Service selection
    $$('.card button').forEach(button => {
        button.addEventListener('click', () => {
            if (form.notes) {
                form.notes.value =
                    'Service: ' + (button.dataset.service || 'Selected service');
            }

            const booking = $('#book');

            if (booking) {
                booking.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Form submission
    form.addEventListener('submit', event => {
        event.preventDefault();

        const required = [
            'name',
            'phone',
            'pickup',
            'dest',
            'date',
            'time',
            'pax'
        ];

        const missing = required.filter(name => {
            const field = form.elements.namedItem(name);
            return !field || !field.value.trim();
        });

        required.forEach(name => {
            const field = form.elements.namedItem(name);

            if (field) {
                field.classList.toggle(
                    'bad',
                    missing.includes(name)
                );
            }
        });

        if (missing.length) {
            if (error) {
                error.textContent =
                    'Please complete all required fields.';
            }

            const first = form.elements.namedItem(missing[0]);

            if (first) first.focus();

            return;
        }

        const phone = form.phone.value;

        if (digits(phone).length < 7) {
            form.phone.classList.add('bad');

            if (error) {
                error.textContent =
                    'Please enter a valid phone number.';
            }

            form.phone.focus();
            return;
        }

        if (Number(form.pax.value) < 1) {
            if (error) {
                error.textContent =
                    'At least one passenger is required.';
            }

            return;
        }

        if (!whatsapp) {
            if (error) {
                error.textContent =
                    'Booking is not activated yet. Please configure the WhatsApp number.';
            }

            return;
        }

        if (error) error.textContent = '';

        const message = [
            'NEW ALL TIME TAXI BOOKING',
            '',
            `Ride Type: ${form.type?.value || 'Standard'}`,
            `Name: ${form.name.value}`,
            `Phone: ${form.phone.value}`,
            `Pickup: ${form.pickup.value}`,
            `Destination: ${form.dest.value}`,
            `Date: ${form.date.value}`,
            `Time: ${form.time.value}`,
            `Passengers: ${form.pax.value}`,
            `Vehicle: ${form.vehicle?.value || 'Not specified'}`,
            `Notes: ${form.notes?.value || 'None'}`
        ].join('\n');

        const url =
            `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;

        window.open(url, '_blank', 'noopener,noreferrer');
    });

    form.addEventListener('input', event => {
        event.target.classList.remove('bad');
    });

    // VIP vehicle selection
    $$('input[name="type"]').forEach(radio => {
        radio.addEventListener('change', () => {
            if (
                radio.checked &&
                radio.value === 'VIP' &&
                form.vehicle
            ) {
                form.vehicle.value = 'Luxury';
            }
        });
    });
}


/* ==========================================
   LOADER
   ========================================== */

function initLoader() {
    const loader = $('#loader');

    if (!loader) {
        if (hasGSAP && !reduceMotion) {
            initHero();
        }

        return;
    }

    if (!hasGSAP || reduceMotion) {
        loader.remove();
        return;
    }

    const counter = $('#ldCount');

    const progress = { value: 0 };

    const timeline = gsap.timeline({
        onComplete: () => {
            loader.remove();

            if (lenis) lenis.start();

            initHero();
        }
    });

    timeline.from('.ld-logo', {
        opacity: 0,
        letterSpacing: '1em',
        duration: 1.2,
        ease: 'power3.out'
    });

    timeline.to(progress, {
        value: 100,
        duration: 1.7,
        ease: 'power2.inOut',
        onUpdate: () => {
            if (counter) {
                counter.textContent =
                    String(Math.round(progress.value)).padStart(3, '0');
            }
        }
    }, 0);

    if ($('#ldLine')) {
        timeline.fromTo(
            '#ldLine',
            { scaleX: 0 },
            {
                scaleX: 1,
                duration: 1.7,
                ease: 'power2.inOut'
            },
            0
        );
    }

    timeline.to('.ld-in', {
        opacity: 0,
        y: -20,
        duration: 0.4
    }, 2);

    if ($('.p1')) {
        timeline.to('.p1', {
            yPercent: -100,
            duration: 0.9,
            ease: 'power4.inOut'
        }, 2.4);
    }

    if ($('.p2')) {
        timeline.to('.p2', {
            yPercent: 100,
            duration: 0.9,
            ease: 'power4.inOut'
        }, 2.4);
    }
}


/* ==========================================
   FAILSAFE
   ========================================== */

function failsafe() {
    const loader = $('#loader');

    if (loader) loader.remove();

    if (lenis) lenis.start();

    document.body.style.overflow = '';

    if (hasGSAP) {
        gsap.set(
            [
                '.hero h1',
                '.hero p',
                '.hero .actions',
                '.hero-car',
                '#nav',
                '.live',
                '.rv'
            ],
            {
                clearProps: 'all'
            }
        );
    }
}


/* ==========================================
   START WEBSITE
   ========================================== */

function startWebsite() {
    try {
        initBooking();

        if (hasGSAP && !reduceMotion) {
            initSmoothScroll();
            initScrollAnimations();
            initLoader();
            initHoverEffects();
        } else {
            const loader = $('#loader');

            if (loader) loader.remove();

            // Keep everything visible if animations are unavailable
            $$('.rv').forEach(element => {
                element.style.opacity = '1';
                element.style.transform = 'none';
            });
        }

        initParticles();

    } catch (error) {
        console.error(
            '[ALL TIME TAXI] Website initialization error:',
            error
        );

        failsafe();
    }
}

startWebsite();

// Never leave the visitor stuck on the loader
setTimeout(() => {
    if ($('#loader')) {
        console.warn('Loader failsafe activated.');
        failsafe();
    }
}, 8000);
