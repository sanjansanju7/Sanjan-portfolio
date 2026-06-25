/**
 * Portfolio — Enhanced JavaScript
 * Sanjan Gowda A M
 *
 * Animation map:
 *  #1  Scroll fade-in     → IntersectionObserver adds .visible to .reveal elements
 *  #2  Slide-up cards     → .reveal-card gets .visible with stagger delays
 *  #3  Project hover      → Pure CSS (handled in style.css)
 *  #4  Button scaling     → Pure CSS transform on .btn:hover / :active
 *  #5  Smooth nav scroll  → html { scroll-behavior: smooth } + JS active link highlight
 *  #6  Hero animation     → CSS keyframes @keyframes hero-fade-in with staggered opacity
 *  #7  Gradient accents   → CSS only
 *  #8  Glassmorphism      → CSS only (backdrop-filter on .project)
 *  #9  Page load          → #page-loader fades out after window.load
 * #10  Typography/spacing → CSS only
 * #11  Skill bars         → IntersectionObserver triggers .bar-animated + --pct var
 * #12  Contact slide-in   → .contact-item gets .visible via IntersectionObserver
 */

console.log("Portfolio Website Loaded Successfully");

/* ──────────────────────────────────────────────
   Effect #9 — Page loading animation
   ────────────────────────────────────────────── */
window.addEventListener("load", () => {
    const loader = document.getElementById("page-loader");
    if (loader) {
        setTimeout(() => loader.classList.add("loaded"), 300);
    }
});

/* ──────────────────────────────────────────────
   Effect #5 — Navbar: scrolled state + active links
   ────────────────────────────────────────────── */
const navbar  = document.getElementById("navbar");
const navLinks = document.querySelectorAll(".nav-links a");

function updateNavbar() {
    if (window.scrollY > 40) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }

    // Highlight active section link
    const sections = document.querySelectorAll("section[id], header[id]");
    let current = "";
    sections.forEach(sec => {
        const top = sec.offsetTop - 100;
        if (window.scrollY >= top) current = sec.id;
    });

    navLinks.forEach(a => {
        a.classList.remove("active");
        if (a.getAttribute("href") === `#${current}`) a.classList.add("active");
    });
}

window.addEventListener("scroll", updateNavbar, { passive: true });
updateNavbar();

/* ──────────────────────────────────────────────
   Mobile nav toggle
   ────────────────────────────────────────────── */
const navToggle    = document.getElementById("navToggle");
const navLinksList = document.querySelector(".nav-links");

navToggle.addEventListener("click", () => {
    navLinksList.classList.toggle("open");
    navToggle.setAttribute("aria-expanded",
        navLinksList.classList.contains("open") ? "true" : "false"
    );
});

// Close mobile nav on link click
navLinksList.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => navLinksList.classList.remove("open"));
});

/* ──────────────────────────────────────────────
   Effects #1, #2, #12 — Scroll reveal (fade-in + slide-up)
   ────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target); // fire once
        }
    });
}, {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
});

document.querySelectorAll(".reveal, .reveal-card, .contact-item").forEach(el => {
    revealObserver.observe(el);
});

/* ──────────────────────────────────────────────
   Effect #11 — Skill bars animation
   ────────────────────────────────────────────── */
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const card = entry.target;
            card.classList.add("visible");

            // Trigger bar fill after card becomes visible
            setTimeout(() => {
                card.classList.add("bar-animated");
            }, 200);

            skillObserver.unobserve(card);
        }
    });
}, {
    threshold: 0.2,
    rootMargin: "0px 0px -30px 0px"
});

document.querySelectorAll(".skill-card").forEach(el => {
    skillObserver.observe(el);
});

/* ──────────────────────────────────────────────
   Effect #6 — Hero subtle particle drift
   (lightweight canvas — no external library)
   ────────────────────────────────────────────── */
(function heroParticles() {
    const hero = document.getElementById("hero");
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0.35;";
    hero.prepend(canvas);

    const ctx  = canvas.getContext("2d");
    let W, H, particles = [], raf;

    const PARTICLE_COUNT = 36;
    const COLORS = ["rgba(79,142,247,", "rgba(167,139,250,"];

    function resize() {
        W = canvas.width  = hero.offsetWidth;
        H = canvas.height = hero.offsetHeight;
    }

    function randomParticle() {
        return {
            x:  Math.random() * W,
            y:  Math.random() * H,
            r:  Math.random() * 2 + 0.5,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            clr: COLORS[Math.floor(Math.random() * COLORS.length)],
            alpha: Math.random() * 0.5 + 0.2
        };
    }

    function init() {
        resize();
        particles = Array.from({ length: PARTICLE_COUNT }, randomParticle);
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.clr + p.alpha + ")";
            ctx.fill();

            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
        });
        raf = requestAnimationFrame(draw);
    }

    // Respect prefers-reduced-motion
    const noMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!noMotion) {
        init();
        draw();
        window.addEventListener("resize", () => { resize(); }, { passive: true });
    } else {
        canvas.remove();
    }
})();
