// Système de particules animées (ORIGINAL - BLEU)
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const particles = [];
const particleCount = 100;

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
        const modeSoleil = document.body.classList.contains('dark-theme');
        ctx.fillStyle = modeSoleil ? 'rgba(255, 140, 0, 0.6)' : 'rgba(99, 102, 241, 0.5)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    // Connexions entre particules
    particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach(p2 => {
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                const modeSoleil = document.body.classList.contains('dark-theme');
                ctx.strokeStyle = modeSoleil
                    ? `rgba(255, 140, 0, ${0.25 * (1 - distance / 100)})`
                    : `rgba(99, 102, 241, ${0.2 * (1 - distance / 100)})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        });
    });

    requestAnimationFrame(animateParticles);
}

animateParticles();

// Redimensionnement canvas
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Navigation scrollée
const navbar = document.getElementById('navbar');
const navScrollProgress = document.getElementById('navScrollProgress');
const navMenuToggle = document.getElementById('navMenuToggle');
const primaryNavigation = document.getElementById('primaryNavigation');

function closeNavigationMenu() {
    if (!navbar || !navMenuToggle) return;
    navbar.classList.remove('is-menu-open');
    navMenuToggle.setAttribute('aria-expanded', 'false');
    navMenuToggle.setAttribute('aria-label', 'Ouvrir le menu de navigation');
    navMenuToggle.querySelector('i')?.classList.replace('fa-xmark', 'fa-bars');
}

if (navbar && navMenuToggle) {
    navMenuToggle.addEventListener('click', () => {
        const isOpen = navbar.classList.toggle('is-menu-open');
        navMenuToggle.setAttribute('aria-expanded', String(isOpen));
        navMenuToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
        navMenuToggle.querySelector('i')?.classList.toggle('fa-bars', !isOpen);
        navMenuToggle.querySelector('i')?.classList.toggle('fa-xmark', isOpen);
    });

    document.addEventListener('click', (event) => {
        if (!navbar.contains(event.target)) closeNavigationMenu();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navbar.classList.contains('is-menu-open')) {
            closeNavigationMenu();
            navMenuToggle.focus();
        }
    });
}

let scrollUpdatePending = false;
function updateNavbarScrollState() {
    if (scrollUpdatePending) return;
    scrollUpdatePending = true;
    requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        if (navScrollProgress) {
            navScrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        }
        navbar?.classList.toggle('scrolled', window.scrollY > 40);
        scrollUpdatePending = false;
    });
}

window.addEventListener('scroll', updateNavbarScrollState, { passive: true });
window.addEventListener('resize', updateNavbarScrollState);
updateNavbarScrollState();

// Menu flottant des actions secondaires
const supportMenu = document.querySelector('.support-menu');
const supportMenuToggle = document.getElementById('supportMenuToggle');
const supportMenuActions = document.getElementById('supportMenuActions');

function closeSupportMenu() {
    if (!supportMenu || !supportMenuToggle || !supportMenuActions) return;
    supportMenu.classList.remove('is-open');
    supportMenuToggle.setAttribute('aria-expanded', 'false');
    supportMenuActions.setAttribute('aria-hidden', 'true');
}

if (supportMenu && supportMenuToggle && supportMenuActions) {
    supportMenuToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = supportMenu.classList.toggle('is-open');
        supportMenuToggle.setAttribute('aria-expanded', String(isOpen));
        supportMenuActions.setAttribute('aria-hidden', String(!isOpen));
    });

    supportMenuActions.addEventListener('click', (event) => {
        event.stopPropagation();
    });

    document.addEventListener('click', closeSupportMenu);
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeSupportMenu();
    });
}

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
            closeNavigationMenu();
        }
    });
});

const navigationLinks = [...document.querySelectorAll('#primaryNavigation a[href^="#"]')];
const navigationSections = navigationLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

if ('IntersectionObserver' in window && navigationSections.length) {
    const navigationObserver = new IntersectionObserver((entries) => {
        const activeEntry = entries
            .filter(entry => entry.isIntersecting)
            .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
        if (!activeEntry) return;

        navigationLinks.forEach(link => {
            const isActive = link.hash === `#${activeEntry.target.id}`;
            link.classList.toggle('is-active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: [0, 0.15, 0.4, 0.7] });

    navigationSections.forEach(section => navigationObserver.observe(section));
}

// Animation timeline au scroll
const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.timeline-item').forEach(item => {
    observer.observe(item);
});

// Animation barres de compétences
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const progress = entry.target.querySelector('.skill-progress');
            const value = progress.dataset.progress;
            setTimeout(() => {
                progress.style.width = value + '%';
            }, 200);
        }
    });
}, observerOptions);

document.querySelectorAll('.skill-category').forEach(category => {
    skillObserver.observe(category);
});

// Animation cartes projet au survol
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02) rotateZ(1deg)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1) rotateZ(0deg)';
    });
});

document.querySelectorAll('.about-wrapper').forEach(block => {
    block.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
        this.style.transition = 'transform 0.3s ease';
    });
    
    block.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1) rotateZ(0deg)';
    });
});

// Sélectionne l'image dans la zone photo
const photo = document.querySelector('.about-photo img');

if (photo) {
  photo.addEventListener('mouseenter', function() {
    this.style.transform = 'scale(1.05)'; // zoom léger
    this.style.boxShadow = '0 8px 20px rgba(0,0,0,0.4)'; // ombre plus forte
    this.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
  });

  photo.addEventListener('mouseleave', function() {
    this.style.transform = 'scale(1)'; // retour normal
    this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)'; // ombre normale
  });
}

// Effet parallaxe sur hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-content');
    if (hero && scrolled < window.innerHeight) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        hero.style.opacity = 1 - (scrolled / window.innerHeight);
    }
});

// Form validation et animation
const form = document.querySelector('.contact-form');
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const btn = form.querySelector('.btn-primary');
    btn.textContent = 'Envoi en cours...';
    btn.style.background = 'var(--secondary)';
    
    setTimeout(() => {
        btn.textContent = 'Message envoyé ✓';
        btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        
        setTimeout(() => {
            form.reset();
            btn.textContent = 'Envoyer';
            btn.style.background = 'var(--gradient)';
        }, 2000);
    }, 1500);
});

// Effet de typing pour le titre
const heroTitle = document.querySelector('.hero h1');
if (heroTitle) {
    const textNodes = Array.from(heroTitle.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE);
    const originalTexts = textNodes.map(node => node.textContent);

    textNodes.forEach(node => {
        node.textContent = '';
    });

    function typeTextNode(nodeIndex, characterIndex = 0) {
        if (nodeIndex >= textNodes.length) return;

        const text = originalTexts[nodeIndex];
        textNodes[nodeIndex].textContent = text.slice(0, characterIndex + 1);

        if (characterIndex < text.length - 1) {
            setTimeout(() => typeTextNode(nodeIndex, characterIndex + 1), 100);
        } else {
            typeTextNode(nodeIndex + 1);
        }
    }

    setTimeout(() => typeTextNode(0), 500);
}

// EFFET HOVER SUR LE TITRE
function addHoverEffect() {
    const heroTitle = document.querySelector('.hero h1, .hero-title, h1.text-4xl');
    
    if (!heroTitle) {
        console.log("Titre non trouvé pour hover effect");
        setTimeout(addHoverEffect, 500);
        return;
    }
    
    // Effet au survol
    heroTitle.addEventListener('mouseenter', function() {
        this.style.color = '#00ffff';
        this.style.textShadow = '0 0 15px #00ffff, 0 0 30px #00ffff';
        this.style.transform = 'scale(1.05)';
        this.style.transition = 'all 0.3s ease';
    });
    
    // Effet quand la souris quitte
    heroTitle.addEventListener('mouseleave', function() {
        this.style.color = ''; // Retour à la couleur originale
        this.style.textShadow = '';
        this.style.transform = '';
    });
    
    console.log("✅ Effet hover ajouté au titre");
}

// EFFET HOVER SUR LE PARAGRAPHE - GLOW
function addParagraphHoverEffect() {
    const heroParagraph = document.querySelector('.hero p');
    
    if (!heroParagraph) {
        setTimeout(addParagraphHoverEffect, 500);
        return;
    }
    
    heroParagraph.addEventListener('mouseenter', function() {
        this.style.color = '#0ea5e9';
        this.style.textShadow = '0 0 10px #0ea5e9, 0 0 20px #0ea5e9';
        this.style.transform = 'scale(1.05)';
        this.style.transition = 'all 0.3s ease';
        this.style.letterSpacing = '1px';
    });
    
    heroParagraph.addEventListener('mouseleave', function() {
        this.style.color = '';
        this.style.textShadow = '';
        this.style.transform = '';
        this.style.letterSpacing = '';
    });
}

setTimeout(addParagraphHoverEffect, 1000);
setTimeout(addHoverEffect, 1000);

// Simple splash close logic (minimal JS)
(() => {
    const simpleSplash = document.getElementById('simple-splash');
    const simpleEnter = document.getElementById('simpleEnter');
    if (!simpleSplash || !simpleEnter) return;

    // Active le bouton "Entrer" une fois la barre de progression terminée
    setTimeout(() => {
        if (simpleEnter) {
            simpleEnter.disabled = false;
        }
    }, 3500);

    // prevent scrolling while splash visible
    document.body.style.overflow = 'hidden';

    // cacher le bouton LinkedIn tant que le splash est visible
    const linkedinBtnStatic = document.getElementById('linkedin-btn');
    if (linkedinBtnStatic) linkedinBtnStatic.style.display = 'none';

    simpleEnter.addEventListener('click', () => {
        simpleSplash.classList.add('hide');
        const content = simpleSplash.querySelector('.simple-splash-content');
        const onEnd = () => {
            simpleSplash.style.display = 'none';
            document.body.style.overflow = '';
            // réafficher le bouton LinkedIn une fois le splash fermé
            if (linkedinBtnStatic) linkedinBtnStatic.style.display = '';
            const hero = document.querySelector('.name-title');
            if (hero) hero.focus();
            content.removeEventListener('animationend', onEnd);
        };
        content.addEventListener('animationend', onEnd);
    });
})();



// ========================================
// MODE CLAIR / SOMBRE SIMPLE (NOIR)
// ========================================

class ThemeToggle {
  constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
    this.init();
  }

  init() {
    this.setupDarkModeStyles();
    this.createToggleButton();
    this.applyTheme(this.currentTheme);
  }

  setupDarkModeStyles() {
    const style = document.createElement('style');
    style.id = 'dark-mode-styles';
    style.textContent = `
    
      
    MODE SOMBRE NOIR 
      body.dark-theme {
        background-color: #121212 !important;
        color: #e0e0e0 !important;
      }
      
      /* Header en mode sombre */
        body.dark-theme header,
        body.dark-theme nav {
            background: linear-gradient(135deg, #006994 0%, #003f5c 100%) !important;
            border-bottom: 1px solid #00a8cc !important;
            box-shadow: 0 4px 20px rgba(0, 105, 148, 0.35) !important;
        }

      
/* Navbar uniquement en mode sombre */
body.dark-theme nav {
    background: linear-gradient(
        135deg,
        #003f5c 0%,
        #006994 50%,
        #008fb3 100%
    ) !important;

    border-bottom: 1px solid rgba(0, 200, 230, 0.5) !important;

    box-shadow:
        0 4px 20px rgba(0, 105, 148, 0.35),
        0 0 25px rgba(0, 180, 220, 0.15) !important;
}

      
/* Section Hero - MODE CLAIR ☀️ */
body.dark-theme #home,
body.dark-theme #home.hero,
body.dark-theme #home .hero-container,
body.dark-theme #home .hero-content {
    background: #ffffff !important;
    background-color: #ffffff !important;
}

body.dark-theme #home .name-title {
    color: #000000 !important;
    -webkit-text-fill-color: #000000 !important;
    text-shadow: none !important;
}

body.dark-theme #home .hero-subtitle-badges {
    color: #000000 !important;
}

body.dark-theme #home .subtitle-badge {
    color: #333333 !important;
}


            body.dark-theme #home .name-title {
            color: #000000 !important;
            text-shadow: none !important;
        }

      
     /* Titre principal en mode soleil ☀️ */
        body.dark-theme #home .name-title {
            color: #000000 !important;
            text-shadow: none !important;
        }

      body.dark-theme #home p {
        color: #cccccc !important;
      }
      
/* Boutons génériques (hors filtres et toggle thème) */
body.dark-theme .btn,
body.dark-theme button:not(#theme-toggle):not(.filter-btn):not(#linkedin-btn):not(#cv-btn):not(#languageToggle) {  background-color: #333 !important;
  border: 1px solid #555 !important;
  color: #ffffff !important;
}

body.dark-theme .btn:hover,
body.dark-theme button:not(#theme-toggle):not(.filter-btn):not(#linkedin-btn):not(#cv-btn):not(#languageToggle):hover {  background-color: #444 !important;
}

      
   /* Sections */
body.dark-theme section {
  background-color: rgba(30, 30, 30, 0.8) !important;
}

/* Exception : "À propos" en fond blanc translucide (laisse voir les particules) */
body.dark-theme #about {
  background-color: rgba(255, 255, 255, 0.5) !important;
}
/* Exception : "Formations Scolaires" en fond blanc translucide */
body.dark-theme #formations {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

/* Exception : "Expérience" en fond blanc translucide */
body.dark-theme #experience {
  background-color: rgba(255, 255, 255, 0.85) !important;
}

/* Exception : "Projets" en fond blanc translucide */
body.dark-theme #projects {
  background-color: rgba(255, 255, 255, 0.85) !important;
}

/* Exception : "Compétences" en fond blanc translucide */
body.dark-theme #skills {
  background-color: rgba(255, 255, 255, 0.85) !important;
}

/* Exception : "Certifications" en fond blanc translucide */
body.dark-theme #certifications {
  background-color: rgba(255, 255, 255, 0.85) !important;
}

/* Exception : "Centres d'intérêt" en fond blanc translucide */
body.dark-theme #interests {
  background-color: rgba(255, 255, 255, 0.85) !important;
}

/* Exception : "Contact" en fond blanc translucide */
body.dark-theme #contact {
  background-color: rgba(255, 255, 255, 0.85) !important;
}

/* Exception : carte "Projets Académiques" en orange foncé */
body.dark-theme .projects-box:not(.personal-projects-box) {
  background: linear-gradient(
    135deg,
    #a1440a 0%,
    #6b2900 100%
  ) !important;
  border: 1.5px solid #7a3300 !important;
  box-shadow:
    0 4px 28px rgba(122, 51, 0, 0.4),
    inset 0 0 60px rgba(122, 51, 0, 0.15) !important;
}


/* Exception : carte "Dashboards Interactifs" en rouge foncé */
body.dark-theme .dashboards-wrapper {
  background: linear-gradient(
    135deg,
    #7a0c0c 0%,
    #450707 100%
  ) !important;
  border: 1.5px solid #5c0a0a !important;
  box-shadow:
    0 4px 28px rgba(90, 10, 10, 0.4),
    inset 0 0 60px rgba(90, 10, 10, 0.15) !important;
}

/* Exception : cartes d'expérience (timeline) en bleu mer foncé */
body.dark-theme .timeline-content {
  background: linear-gradient(
    135deg,
    #003f5c 0%,
    #001f2e 100%
  ) !important;
  border: 1px solid #006994 !important;
  box-shadow:
    0 4px 28px rgba(0, 105, 148, 0.35),
    inset 0 0 60px rgba(0, 105, 148, 0.1) !important;
}


body.dark-theme .skill-category-v2 {
  background: linear-gradient(145deg, #3b0764 0%, #1e0836 100%) !important;
  border: 1px solid #6d28d9 !important;
  box-shadow: 0 4px 20px rgba(109, 40, 217, 0.35), inset 0 0 60px rgba(109, 40, 217, 0.08) !important;
}

body.dark-theme .skill-category-header {
  border-bottom-color: rgba(255, 255, 255, 0.08) !important;
}

body.dark-theme .skill-category-header h3 {
  color: #ffffff !important;
}

body.dark-theme .skill-tag-v2 {
  background: rgba(255, 255, 255, 0.08) !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  color: rgba(255, 255, 255, 0.9) !important;
}

body.dark-theme .skill-tag-v2 i {
  color: #c4b5fd !important;
}

body.dark-theme .skill-tag-v2:hover {
  background: rgba(124, 58, 237, 0.3) !important;
  border-color: #a78bfa !important;
  color: #ffffff !important;
}

body.dark-theme .certification-card {
  background: linear-gradient(145deg, #052e16 0%, #01190b 100%) !important;
  border: 1.5px solid #15803d !important;
  box-shadow: 0 8px 25px rgba(21, 128, 61, 0.35) !important;
}

body.dark-theme .certification-card:hover {
  border-color: #22c55e !important;
  box-shadow: 0 20px 40px rgba(21, 128, 61, 0.4) !important;
}

body.dark-theme .interest-card {
  background: linear-gradient(145deg, #fef9c3 0%, #fde047 100%) !important;
  border: 1.5px solid #eab308 !important;
  box-shadow: 0 8px 32px rgba(234, 179, 8, 0.35) !important;
}

body.dark-theme .interest-card:hover {
  border-color: #ca8a04 !important;
  box-shadow: 0 20px 50px rgba(202, 138, 4, 0.4) !important;
}

body.dark-theme .interest-card h3 {
  color: #713f12 !important;
}

body.dark-theme .interest-card h3::after {
  background: linear-gradient(90deg, #ca8a04, #eab308) !important;
}

body.dark-theme .interest-card p {
  color: rgba(113, 63, 18, 0.85) !important;
}

/* Exception : blocs de contact en fond noir */
body.dark-theme .contact-item {
  background-color: #000000 !important;
  border: 1px solid #1a1a1a !important;
}

body.dark-theme .contact-item:hover {
  border-color: #D32F2F !important;
}

/* Exception : grand cadre "À propos" en violet */
body.dark-theme .about-wrapper {
  background: linear-gradient(135deg, #2e1065 0%, #4c1d95 100%) !important;
}

body.dark-theme .about-wrapper::before {
  background: radial-gradient(circle, rgba(167, 139, 250, 0.25) 0%, transparent 70%) !important;
}

/* Assortir la carte LinkedIn au violet */
body.dark-theme .info-card {
  border-color: rgba(124, 58, 237, 0.4) !important;
}

body.dark-theme .info-card:hover {
  box-shadow: 0 5px 15px rgba(76, 29, 149, 0.35) !important;
}
      
      /* Cartes */
      body.dark-theme .card,
      body.dark-theme .about-card,
      body.dark-theme .experience-card,
      body.dark-theme .project-card,
      body.dark-theme .skill-card {
        background-color: #1e1e1e !important;
        border: 1px solid #333 !important;
        color: #e0e0e0 !important;
      }
      
      body.dark-theme .card:hover,
      body.dark-theme .about-card:hover,
      body.dark-theme .experience-card:hover,
      body.dark-theme .project-card:hover,
      body.dark-theme .skill-card:hover {
        border-color: #555 !important;
        background-color: #252525 !important;
      }
      
      /* Titres */
      body.dark-theme h1,
      body.dark-theme h2,
      body.dark-theme h3,
      body.dark-theme h4 {
        color: #ffffff !important;
      }
      
      /* Texte */
      body.dark-theme p,
      body.dark-theme li,
      body.dark-theme span {
        color: #cccccc !important;
      }
      
      /* Liens */
      body.dark-theme a:not(nav a) {
        color: #9e9e9e !important;
      }

      body.dark-theme .personal-projects-box .projects-box-title,
      body.dark-theme .personal-projects-box .project-mini-title,
      body.dark-theme .personal-projects-box .personal-local-run h5 {
        color: #1b5e20 !important;
      }

      body.dark-theme .personal-projects-box .project-mini-desc,
      body.dark-theme .personal-projects-box .personal-local-run p {
        color: #3e5944 !important;
      }

      body.dark-theme .personal-projects-box .project-mini-techs span {
        color: #1b5e20 !important;
      }

      body.dark-theme .personal-projects-box .project-mini-links a {
        color: #1b5e20 !important;
      }

      body.dark-theme .personal-projects-box .project-mini-overlay span {
        color: #ffffff !important;
      }
      
      body.dark-theme a:not(nav a):hover {
        color: #ffffff !important;
      }
      
      /* Formulaires */
      body.dark-theme input,
      body.dark-theme textarea,
      body.dark-theme select {
        background-color: #2d2d2d !important;
        border: 1px solid #444 !important;
        color: #ffffff !important;
      }
      
      body.dark-theme input::placeholder,
      body.dark-theme textarea::placeholder {
        color: #888 !important;
      }
      
      body.dark-theme input:focus,
      body.dark-theme textarea:focus {
        border-color: #666 !important;
        outline: none;
      }
      
      /* Barres de progression */
      body.dark-theme .skill-bar {
        background-color: #333 !important;
      }
      
      body.dark-theme .skill-progress {
        background-color: #555 !important;
      }
      
      /* Tags */
      body.dark-theme .tag,
      body.dark-theme .tech-tag {
        background-color: #2d2d2d !important;
        border: 1px solid #444 !important;
        color: #cccccc !important;
      }
      
      /* Footer */
      body.dark-theme footer {
    background: linear-gradient(
        135deg,
        #061923 0%,
        #073B4C 50%,
        #006994 100%
    ) !important;

    border-top: 1px solid #00A8CC !important;

    color: #D9F7FF !important;

    box-shadow:
        0 -4px 20px rgba(0, 168, 204, 0.20) !important;
}

body.dark-theme footer .footer-bar-viz span {
    background: #00D4FF !important;
    box-shadow: 0 0 6px rgba(0, 212, 255, 0.7);
}
body.dark-theme footer p {
    color: #BFEFFF !important;
}
body.dark-theme footer a {
    
}

      
      /* Scrollbar */
      body.dark-theme::-webkit-scrollbar {
        width: 10px;
      }
      
      body.dark-theme::-webkit-scrollbar-track {
        background: #1e1e1e;
      }
      
      body.dark-theme::-webkit-scrollbar-thumb {
        background: #444;
        border-radius: 5px;
      }
      
      body.dark-theme::-webkit-scrollbar-thumb:hover {
        background: #555;
      }
      
      /* Icônes */
      body.dark-theme i,
      body.dark-theme .icon {
        color: #aaa !important;
      }
      
      /* Images */
      body.dark-theme img {
        filter: brightness(0.9);
        border: 1px solid #333 !important;
      }
      
      body.dark-theme img:hover {
        filter: brightness(1);
      }
      
      /* Bouton de thème */
      #theme-toggle {
        background-color: #333;
        color: #fff;
        border: 1px solid #555;
        transition: all 0.3s ease;
      }
      
      #theme-toggle:hover {
        background-color: #444;
      }
    
      /* ===== Graphique ORANGE en mode sombre / ☀️ ===== */
body.dark-theme .bar {
    background: linear-gradient(
        180deg,
        #ffb347 0%,
        #ff8c00 50%,
        #e67e22 100%
    ) !important;

    box-shadow:
        0 4px 15px rgba(255, 140, 0, 0.35),
        0 0 18px rgba(255, 165, 0, 0.15) !important;
}


      /* ===== Accents ORANGE uniquement en mode sombre ===== */
      body.dark-theme .cta-buttons {
        border-color: rgba(230, 126, 34, 0.6) !important;
      }

      body.dark-theme nav a:not(.all-projects-button):not(.chat-button):not(.accessibility-button)::after {
        background: linear-gradient(90deg, #f39c12, #e67e22) !important;
      }

      body.dark-theme .subtitle-badge {
        border-color: rgba(230, 126, 34, 0.35) !important;
      }

      body.dark-theme .subtitle-badge.highlight {
        background: linear-gradient(135deg, rgba(230, 126, 34, 0.25), rgba(243, 156, 18, 0.25)) !important;
        border-color: rgba(243, 156, 18, 0.5) !important;
      }
    `;
    
    document.head.appendChild(style);
  }

  createToggleButton() {
    if (document.getElementById('theme-toggle')) {
      return;
    }

    const button = document.createElement('button');
    button.id = 'theme-toggle';
    button.innerHTML = this.currentTheme === 'dark' ? '☀️' : '🌙';
    button.title = 'Changer le thème';
    button.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      z-index: 1000;
      cursor: pointer;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #333;
      color: #fff;
      border: 1px solid #555;
    `;
    
    button.addEventListener('click', () => {
      this.toggleTheme();
    });
    
    document.body.appendChild(button);
  }

  applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
      const toggleBtn = document.querySelector('#theme-toggle');
      if (toggleBtn) toggleBtn.innerHTML = '☀️';
    } else {
      document.body.classList.remove('dark-theme');
      const toggleBtn = document.querySelector('#theme-toggle');
      if (toggleBtn) toggleBtn.innerHTML = '🌙';
    }
    localStorage.setItem('theme', theme);
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.applyTheme(this.currentTheme);
  }
}

const moreInfoBtn = document.getElementById('moreInfoBtn');
const moreInfoSection = document.getElementById('moreInfoSection');

if (moreInfoBtn && moreInfoSection) {
  moreInfoBtn.addEventListener('click', () => {
    const isVisible = moreInfoSection.classList.toggle('visible');
    moreInfoBtn.textContent = isVisible ? '−' : '+';
    moreInfoBtn.title = isVisible ? 'Réduire' : 'Plus d\'informations';

    if (isVisible) {
      setTimeout(() => {
        if (window.donutChartInstance) {
          window.donutChartInstance.resize();
        }
      }, 350);
    }
  });
}

// Bouton LinkedIn
const linkedinBtn = document.getElementById('linkedin-btn');
if (linkedinBtn) {
    linkedinBtn.addEventListener('click', () => {
        window.open('https://www.linkedin.com/in/ansteve', '_blank');
    });
}

// Chatbox avec avatar, intelligence améliorée et QCM
const chatboxToggle = document.getElementById('chatboxToggle');
const chatboxClose = document.getElementById('chatboxClose');
const chatbox = document.getElementById('chatbox');
const chatInput = document.getElementById('chatInput');
const sendButton = document.getElementById('sendButton');
const chatboxMessages = document.getElementById('chatboxMessages');
const chatboxHeader = document.querySelector('.chatbox-header');

// Variables pour le déplacement
let isDragging = false;
let currentX;
let currentY;
let initialX;
let initialY;
let xOffset = 0;
let yOffset = 0;

// Base de connaissances sur le portfolio
const knowledgeBase = {
    nom: "Steve",
    profession: "Étudiant en Big Data & Intelligence Artificielle",
    site: "https://an-steve.github.io/Portefolio-de-Steve/",
    
    competences: [
        "Python", "Machine Learning", "Deep Learning",
        "Big Data", "SQL / NoSQL", "Power BI",
        "HTML5", "CSS3", "JavaScript", "Git"
    ],
    
    certifications: [
        "Introduction à l'IA moderne (Cisco Networking Academy)",
        "CACES", "PIX", "TOEIC", "KET"
    ],
    
    contact: {
        email: "antonsteve05@gmail.com",
        github: "an-Steve",
        linkedin: "www.linkedin.com/in/ansteve"
    },
    
    sections: [
        "Accueil",
        "À propos",
        "Formations",
        "Compétences",
        "Expériences",
        "Projets",
        "Certifications",
        "Contact"
    ],
    
    projets: [
        "Projets Big Data et analyse de données",
        "Modèles de Machine Learning",
        "Applications web et automatisation",
        "Intégrations d'IA"
    ],
    
    experiences: [
        "Ingénieur Data & Automatisation IA — Capgemini",
        "Développeur Web & Application — TiqTec"
    ]
};
// QCM disponibles
const qcmQuestions = {
    decouverte: {
        question: "Que souhaitez-vous découvrir en priorité ?",
        options: [
            { text: "Ses compétences techniques", response: "competences" },
            { text: "Ses projets réalisés", response: "projets" },
            { text: "Comment le contacter", response: "contact" },
            { text: "Son parcours", response: "parcours" }
        ]
    },
    aide: {
        question: "Comment puis-je vous aider ?",
        options: [
            { text: "Explorer le portfolio", response: "explorer" },
            { text: "Voir les technologies", response: "competences" },
            { text: "Informations de contact", response: "contact" },
            { text: "Discuter d'un projet", response: "projet-discussion" }
        ]
    },
    navigation: {
        question: "Où voulez-vous aller ?",
        options: [
            { text: "Accueil", response: "accueil" },
            { text: "À propos", response: "apropos" },
            { text: "Compétences", response: "competences" },
            { text: "Projets", response: "projets" }
        ]
    },
    services: {
        question: "Quel type de service recherchez-vous ?",
        options: [
            { text: "Création de site web", response: "site-web" },
            { text: "Application mobile", response: "app-mobile" },
            { text: "Design UI/UX", response: "design" },
            { text: "Maintenance/Amélioration", response: "maintenance" }
        ]
    }
};

// Réponses aux choix QCM
const qcmResponses = {
    competences: `<strong>${knowledgeBase.nom}</strong> maîtrise plusieurs technologies :<br><br><strong>Frontend :</strong> HTML5, CSS3, JavaScript, React<br><strong>Backend :</strong> Node.js, Express.js, MongoDB<br><strong>Outils :</strong> Git, Responsive Design, UI/UX<br><br>Voulez-vous en savoir plus sur une technologie spécifique ?`,
    
    projets: `Voici les types de projets réalisés par <strong>${knowledgeBase.nom}</strong> :<br><br>${knowledgeBase.projets.map(p => `• ${p}`).join('<br>')}<br><br>Consultez la section <strong>"Projets"</strong> pour voir le portfolio complet !`,
    
    contact: `Pour contacter <strong>${knowledgeBase.nom}</strong> :<br><br><strong>Email :</strong> ${knowledgeBase.contact.email}<br><strong>LinkedIn :</strong> ${knowledgeBase.contact.linkedin}<br><strong>GitHub :</strong> github.com/${knowledgeBase.contact.github}<br><br><button class="chat-link-btn" onclick="scrollToSection('contact')">Aller à la section Contact →</button>`,    
    parcours: `<strong>${knowledgeBase.nom}</strong> est un <strong>${knowledgeBase.profession}</strong> passionné par le développement web moderne.<br><br>Retrouvez son parcours complet dans la section <strong>"À propos"</strong><br>Consultez ses réalisations dans <strong>"Projets"</strong><br><br>Que voulez-vous savoir d'autre ?`,
    
    explorer: `Explorons le portfolio ensemble !<br><br>Vous pouvez :<br>• Découvrir les compétences techniques<br>• Voir les projets réalisés<br>• En apprendre plus sur le parcours<br>• Obtenir les coordonnées<br><br>Par quoi voulez-vous commencer ?`,
    
    accueil: `Pour retourner à l'<strong>accueil</strong> :<br><br>• Cliquez sur le logo en haut<br>• Ou sur <strong>"Accueil"</strong> dans le menu<br><br>C'est la page principale du portfolio !`,
    
    apropos: `La section <strong>"À propos"</strong> contient :<br><br>• Le parcours de ${knowledgeBase.nom}<br>• Ses motivations<br>• Sa vision du développement web<br><br>Cliquez sur <strong>"À propos"</strong> dans le menu pour y accéder !`,
    
    "site-web": `<strong>${knowledgeBase.nom}</strong> crée des sites web :<br><br>• Responsive et modernes<br>• Optimisés pour le SEO<br>• Performance optimale<br>• Design sur mesure<br><br>Contactez-le pour discuter de votre projet !`,
    
    "app-mobile": `Développement d'applications web progressives <strong>(PWA)</strong> qui fonctionnent comme des apps mobiles !<br><br>• Expérience mobile fluide<br>• Performances optimales<br>• Fonctionnement offline<br><br>Intéressé ? Contactez <strong>${knowledgeBase.nom}</strong> !`,
    
    design: `<strong>Design UI/UX professionnel :</strong><br><br>• Interfaces modernes et intuitives<br>• Design system cohérent<br>• Animations fluides<br>• Mobile-first approach<br><br>Discutons de votre vision !`,
    
    maintenance: `<strong>Services de maintenance et amélioration :</strong><br><br>• Corrections de bugs<br>• Optimisation des performances<br>• Nouvelles fonctionnalités<br>• Sécurité renforcée<br><br>Parlons de vos besoins !`,
    
    "projet-discussion": `Excellent ! Pour discuter de votre projet :<br><br><strong>1.</strong> Rendez-vous dans la section <strong>"Contact"</strong><br><strong>2.</strong> Remplissez le formulaire<br><strong>3.</strong> Décrivez votre projet<br><strong>4.</strong> ${knowledgeBase.nom} vous répondra rapidement !<br><br>Ou utilisez les coordonnées pour un contact direct !`
};

// Fonction pour créer un QCM
function createQCM(qcmKey) {
    const qcm = qcmQuestions[qcmKey];
    if (!qcm) return;
    
    const qcmDiv = document.createElement('div');
    qcmDiv.className = 'message bot-message qcm-message';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';
    
    const content = document.createElement('div');
    content.className = 'message-content qcm-content';
    
    const questionText = document.createElement('p');
    questionText.textContent = qcm.question;
    questionText.style.marginBottom = '10px';
    questionText.style.fontWeight = '600';
    content.appendChild(questionText);
    
    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'qcm-options';
    
    qcm.options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'qcm-option';
        button.textContent = option.text;
        button.onclick = () => handleQCMResponse(option.response, option.text);
        optionsContainer.appendChild(button);
    });
    
    content.appendChild(optionsContainer);
    qcmDiv.appendChild(avatar);
    qcmDiv.appendChild(content);
    
    chatboxMessages.appendChild(qcmDiv);
    chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
}

// Gérer la réponse au QCM
function handleQCMResponse(responseKey, selectedText) {
    addMessage(selectedText, true);
    showTypingIndicator();
    setTimeout(() => {
        removeTypingIndicator();
        const response = qcmResponses[responseKey];
        if (response) {
            addMessage(response, false);
        }
    }, 900);
}

// Fonction pour analyser et répondre intelligemment
function getBotResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    // Salutations variées
    if (message.match(/\b(bonjour|salut|hello|hey|hi|coucou|bonsoir)\b/)) {
        const salutations = [
            `<strong>Bonjour !</strong><br><br>Ravi de vous accueillir sur le portfolio de <strong>${knowledgeBase.nom}</strong>.<br><br>Comment puis-je vous aider aujourd'hui ?`,
            `<strong>Salut !</strong><br><br>Bienvenue ! Je suis là pour vous guider sur le portfolio de <strong>${knowledgeBase.nom}</strong>.<br><br>Une question ?`,
            `<strong>Hello !</strong><br><br>Enchanté de vous voir ici !<br><br>Que souhaitez-vous découvrir sur <strong>${knowledgeBase.nom}</strong> ?`
        ];
        const randomGreeting = salutations[Math.floor(Math.random() * salutations.length)];
        setTimeout(() => createQCM('decouverte'), 1000);
        return randomGreeting;
    }
    
    // Questions sur l'identité
    if (message.match(/\b(qui es-tu|qui êtes-vous|c'est quoi|qu'est-ce)\b/)) {
        return `Je suis l'<strong>assistant virtuel intelligent</strong> de ${knowledgeBase.nom} !<br><br>Je suis ici pour vous aider à :<br>• Naviguer sur son portfolio<br>• Répondre à vos questions<br>• Vous guider<br><br>N'hésitez pas à me solliciter !`;
    }
    
    // Questions sur Steve - plus détaillées
    if (message.match(/\b(qui est steve|parle.*steve|présente.*steve)\b/)) {
        setTimeout(() => createQCM('decouverte'), 1000);
        return `<strong>${knowledgeBase.nom}</strong> est un <strong>${knowledgeBase.profession}</strong> créatif et passionné !<br><br>• Il crée des expériences web modernes et performantes<br>• Spécialisé en développement frontend et backend<br>• Toujours à la pointe des nouvelles technologies<br><br>Que voulez-vous savoir de plus ?`;
    }
    
    // Compétences détaillées
    if (message.match(/\b(compétence|skill|technologie|langage|maîtrise|outil|framework)\b/)) {
        setTimeout(() => createQCM('navigation'), 1200);
        return `<strong>${knowledgeBase.nom}</strong> possède un large éventail de compétences !<br><br><strong>Frontend :</strong> HTML5, CSS3, JavaScript, React<br><strong>Backend :</strong> Node.js, Express.js, MongoDB<br><strong>Outils :</strong> Git, Responsive Design, UI/UX<br><br>Rendez-vous dans <strong>"Compétences"</strong> pour plus de détails !`;
    }
    
    // Projets
    if (message.match(/\b(projet|réalisation|travaux|portfolio|création|exemple)\b/)) {
        setTimeout(() => createQCM('navigation'), 1000);
        return `<strong>${knowledgeBase.nom}</strong> a réalisé de nombreux projets passionnants !<br><br>${knowledgeBase.projets.map(p => `• ${p}`).join('<br>')}<br><br>Découvrez son portfolio complet dans la section <strong>"Projets"</strong> !`;
    }
    
    // Contact détaillé
    if (message.match(/\b(contact|email|joindre|contacter|écrire|appeler|parler)\b/)) {
        return `Plusieurs façons de contacter <strong>${knowledgeBase.nom}</strong> !<br><br><strong>Email :</strong> ${knowledgeBase.contact.email}<br><strong>LinkedIn :</strong> ${knowledgeBase.contact.linkedin}<br><strong>GitHub :</strong> github.com/${knowledgeBase.contact.github}<br><br>Ou utilisez le formulaire dans <strong>"Contact"</strong> !`;
    }
    
    // GitHub
    if (message.match(/\b(github|code|repos|repository|git)\b/)) {
        return `Retrouvez le code source et les projets de <strong>${knowledgeBase.nom}</strong> sur GitHub !<br><br><strong>Lien :</strong> github.com/${knowledgeBase.contact.github}<br><br>Vous y trouverez ses repositories publics et contributions !`;
    }
    
    // CV / Téléchargement
    if (message.match(/\b(cv|curriculum|télécharger|download|pdf)\b/)) {
        return `Le <strong>CV</strong> de ${knowledgeBase.nom} est disponible !<br><br>Vous pouvez le télécharger dans les sections :<br>• <strong>"À propos"</strong><br>• <strong>"Contact"</strong><br><br>Format PDF prêt à l'emploi !`;
    }
    
    // Services proposés
    if (message.match(/\b(service|offre|proposer|développer|créer|faire)\b/)) {
        setTimeout(() => createQCM('services'), 800);
        return `<strong>${knowledgeBase.nom}</strong> propose plusieurs services de développement web !<br><br>Quel type de projet vous intéresse ?`;
    }
    
    // Tarifs / Prix
    if (message.match(/\b(prix|tarif|coût|combien|budget)\b/)) {
        return `Les tarifs dépendent de votre projet !<br><br><strong>Pour un devis personnalisé :</strong><br>• Contactez ${knowledgeBase.nom}<br>• Décrivez votre projet<br>• Recevez une estimation<br><br>Chaque projet est unique !`;
    }
    
    // Délais
    if (message.match(/\b(délai|temps|durée|combien de temps|rapide)\b/)) {
        return `Les délais varient selon la complexité du projet !<br><br><strong>Petits projets :</strong> 1-2 semaines<br><strong>Projets moyens :</strong> 3-6 semaines<br><strong>Grands projets :</strong> sur mesure<br><br>Contactez <strong>${knowledgeBase.nom}</strong> pour une estimation précise !`;
    }
    
    // Disponibilité
    if (message.match(/\b(disponible|dispo|libre|quand)\b/)) {
        return `<strong>${knowledgeBase.nom}</strong> est actuellement actif !<br><br><strong>Pour connaître sa disponibilité exacte :</strong><br>• Envoyez un message via le formulaire<br>• Il répond généralement sous 24-48h<br><br>N'hésitez pas à le contacter !`;
    }
    
    // Navigation - Accueil
    if (message.match(/\b(accueil|home|retour|début)\b/)) {
        return `Pour retourner à l'<strong>accueil</strong> :<br><br>• Cliquez sur le logo en haut<br>• Ou sur <strong>"Accueil"</strong> dans le menu<br><br>C'est la page principale du portfolio !`;
    }
    
    // Navigation - À propos
    if (message.match(/\b(à propos|about|parcours|bio|profil)\b/)) {
        return `La section <strong>"À propos"</strong> contient :<br><br>• Le parcours de ${knowledgeBase.nom}<br>• Sa vision du développement<br>• Ses objectifs professionnels<br>• Son CV à télécharger<br><br>Cliquez sur <strong>"À propos"</strong> dans le menu !`;
    }
    
    // Expérience
    if (message.match(/\b(expérience|emploi|travail|poste|années)\b/)) {
        return `<strong>${knowledgeBase.nom}</strong> a une solide expérience en développement web !<br><br>Retrouvez son parcours détaillé dans la section <strong>"À propos"</strong> :<br>• Formations<br>• Expériences professionnelles<br>• Projets personnels<br><br>Consultez son profil complet !`;
    }
    
    // Technologies spécifiques
    if (message.match(/\b(react|node|javascript|html|css|mongodb)\b/)) {
        return `Excellente question !<br><br><strong>${knowledgeBase.nom}</strong> travaille avec ces technologies modernes !<br><br>La section <strong>"Compétences"</strong> détaille :<br>• Niveau de maîtrise<br>• Projets utilisant chaque techno<br>• Certifications éventuelles<br><br>Allez-y pour en savoir plus !`;
    }
    
    // Navigation générale
    if (message.match(/\b(section|page|menu|naviguer|aller)\b/)) {
        setTimeout(() => createQCM('navigation'), 600);
        return `Le portfolio comporte plusieurs sections !<br><br>${knowledgeBase.sections.map(s => `• ${s}`).join('<br>')}<br><br>Où voulez-vous aller ?`;
    }
    
    // Aide générale
    if (message.match(/\b(aide|help|comment|perdu|\?)\b/)) {
        setTimeout(() => createQCM('aide'), 800);
        return `Pas de souci, je suis là pour vous aider !<br><br>Je peux vous renseigner sur tout ce qui concerne <strong>${knowledgeBase.nom}</strong> et son portfolio.<br><br>Que cherchez-vous ?`;
    }
    
    // Remerciements
    if (message.match(/\b(merci|thanks|thank you|cool|super|génial|parfait)\b/)) {
        return `<strong>Avec plaisir !</strong><br><br>C'est un plaisir de vous aider.<br><br>N'hésitez pas si vous avez d'autres questions sur le portfolio de <strong>${knowledgeBase.nom}</strong> !`;
    }
    
    // Au revoir
    if (message.match(/\b(au revoir|bye|adieu|à bientôt|ciao|salut)\b/)) {
        return `<strong>Au revoir !</strong><br><br>Merci de votre visite !<br><br>N'hésitez pas à revenir pour explorer le portfolio de <strong>${knowledgeBase.nom}</strong>.<br><br>À très bientôt !`;
    }
    
    // Question non reconnue - proposer le QCM
    setTimeout(() => createQCM('aide'), 1000);
    return `Hmm, je ne suis pas sûr de bien comprendre votre question...<br><br>Mais je peux vous aider !<br><br>Choisissez une option ci-dessous :`;
}

// Ouvrir/Fermer la chatbox
if (chatboxToggle && chatbox) {
    chatboxToggle.addEventListener('click', () => {
        chatbox.classList.toggle('hidden');
    });
}

if (chatboxClose && chatbox) {
    chatboxClose.addEventListener('click', () => {
        chatbox.classList.add('hidden');
    });
}



// Fonctions de déplacement pour la chatbox
function dragStart(e) {
    if (chatboxHeader && (e.target === chatboxHeader || e.target.closest('.chatbox-header'))) {
        if (e.target === chatboxClose || e.target.closest('.close-button')) {
            return;
        }
        
        if (e.type === "touchstart") {
            initialX = e.touches[0].clientX - xOffset;
            initialY = e.touches[0].clientY - yOffset;
        } else {
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
        }
        isDragging = true;
        chatboxHeader.style.cursor = 'grabbing';
    }
}

function drag(e) {
    if (isDragging) {
        e.preventDefault();
        
        if (e.type === "touchmove") {
            currentX = e.touches[0].clientX - initialX;
            currentY = e.touches[0].clientY - initialY;
        } else {
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
        }
        xOffset = currentX;
        yOffset = currentY;
        setTranslate(currentX, currentY, chatbox);
    }
}

function dragEnd(e) {
    if (isDragging) {
        initialX = currentX;
        initialY = currentY;
        isDragging = false;
        if (chatboxHeader) chatboxHeader.style.cursor = 'grab';
    }
}

function setTranslate(xPos, yPos, el) {
    el.style.transform = `translate(${xPos}px, ${yPos}px)`;
}

// Événements de déplacement
if (chatboxHeader) {
    chatboxHeader.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    chatboxHeader.addEventListener('touchstart', dragStart);
    document.addEventListener('touchmove', drag);
    document.addEventListener('touchend', dragEnd);

    chatboxHeader.style.cursor = 'grab';
}

// Fonction pour ajouter un message
function addMessage(text, isUser = false) {
    if (!chatboxMessages) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = isUser ? '👤' : '🤖';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    // Ajouter la date et l'heure
    const timestamp = document.createElement('div');
    timestamp.className = 'message-timestamp';
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    timestamp.textContent = `${day}/${month}/${year} - ${hours}:${minutes}`;
    
    content.appendChild(timestamp);
    
    const messageText = document.createElement('div');
    messageText.innerHTML = text;
    content.appendChild(messageText);
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    chatboxMessages.appendChild(messageDiv);
    chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
}

// Envoyer un message
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator"><span></span><span></span><span></span></div>
        </div>
    `;
    chatboxMessages.appendChild(typingDiv);
    chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
}

function removeTypingIndicator() {
    const typingDiv = document.getElementById('typingIndicator');
    if (typingDiv) typingDiv.remove();
}

function sendMessage() {
    if (!chatInput || !chatboxMessages) return;
    
    const message = chatInput.value.trim();
    if (message) {
        addMessage(message, true);
        chatInput.value = '';
        showTypingIndicator();
        
        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(message);
            addMessage(response, false);
        }, 1200);

        if (chatboxToggle && chatbox) {
    chatboxToggle.addEventListener('click', () => {
        chatbox.classList.toggle('hidden');
        if (chatNotifBadge) chatNotifBadge.classList.add('hidden');
    });
    }
    }
}

// Événements d'envoi
if (sendButton) {
    sendButton.addEventListener('click', sendMessage);
}

if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Boutons flottants GitHub et Email
const githubBtn = document.createElement("a");
githubBtn.id = "github-btn";
githubBtn.href = "https://github.com/an-steve";
githubBtn.target = "_blank";
githubBtn.setAttribute("aria-label", "GitHub");
githubBtn.innerHTML = '<i class="fab fa-github"></i>';
document.body.appendChild(githubBtn);

const mailBtn = document.createElement("a");
mailBtn.id = "mail-btn";
mailBtn.href = "mailto:antonsteve05@gmail.com";
mailBtn.setAttribute("aria-label", "Email");
mailBtn.innerHTML = '<i class="fas fa-envelope"></i>';
document.body.appendChild(mailBtn);

// Bouton rond avec changement de drapeau
const langBtn = document.getElementById('languageToggle');
const flagIcon = document.querySelector('.flag-icon');
let isFrench = true;

if (langBtn && flagIcon) {
    langBtn.addEventListener('click', function() {
        // Animation de changement
        this.classList.add('changing');
        
        // Changer le drapeau
        if (isFrench) {
            flagIcon.textContent = '🇬🇧'; // Drapeau anglais
            this.setAttribute('aria-label', 'Switch to French');
        } else {
            flagIcon.textContent = '🇫🇷'; // Drapeau français
            this.setAttribute('aria-label', 'Switch to English');
        }
        
        // Inverser l'état
        isFrench = !isFrench;
        
        // Retirer la classe d'animation
        setTimeout(() => {
            this.classList.remove('changing');
        }, 600);
    });
}

// ========================================
// SYSTÈME DE CHANGEMENT DE LANGUE
// ========================================

// Objet contenant toutes les traductions
const translations = {
    fr: {
        // Navigation
        'nav-home': 'Accueil',
        'nav-about': 'À propos',
        'nav-formations': 'Formations',
        'nav-experience': 'Expériences',
        'nav-projects': 'Projets',
        'nav-skills': 'Compétences',
        'nav-contact': 'Contact',
        'nav-interests': 'Centres d\'intérêt',
        'nav-certifications': 'Certifications',
        
        // Hero section
        'hero-title': 'Steve ANTON NELCON',
        'hero-subtitle': 'Étudiant en Big Data & IA',
        'btn-projects': 'Voir mes projets',
        'btn-contact': 'Me contacter',
        'btn-cv': 'Télécharger mon CV',
        
        // Sections
        'section-about': 'À propos',
        'section-formations': 'Formations Scolaires',
        'section-experience': 'Expériences Professionnelles',
        'section-projects': 'Projets Académiques',
        'section-skills': 'Compétences',
        'section-contact': 'Contact',
        'section-certifications': 'Certifications',
        
        // About
        'about-location': '<i class="fas fa-map-marker-alt"></i> Localisation',
        'about-location-value': 'Paris, Île-de-France',
        'about-email': '<i class="fas fa-envelope"></i> Email',
        'about-phone': '<i class="fas fa-phone"></i> Téléphone',
        'about-formation': '<i class="fas fa-graduation-cap"></i> Formation',
        'about-formation-value': 'Master en Ingénierie en Intelligence Artificielle',
        'about-github': ' Github',
        'about-linkedin': ' LinkedIn',
        'about-more-info': ' Informations supplémentaires',
        'about-interests': ' Centres d\'intérêt ',
        'about-interests-value': 'Bénévolat',
        'about-languages': ' Langues ',
        'about-languages-value': 'Français  Anglais  Espagnol  Tamoul',
        "about-languages": "→ Langues :",
        "lang-fr": "Français",
        "lang-en": "Anglais",
        "lang-es": "Espagnol",
        "lang-ta": "Tamoul",
        'about-qualities': ' Qualités ',
        'about-qualities-value': 'Ponctuel, Travail en équipe, Motivé',
        'about-certifications': ' Certifications ',
        'about-certifications-value': 'CACES, PIX, TOEIC, KET',
        
        // Formations
        'formation-dnb': 'Diplôme National du Brevet',
        'formation-dnb-school': 'Collège Paul Langevin - Drancy (93) ',
        'formation-bac': 'Baccalauréat STI2D',
        'formation-bac-school': 'Lycée Paul LeRolland - Drancy (93)',
        'formation-bts': 'BTS Systèmes Numériques',
        'formation-bts-school': 'Lycée Paul Eluard - Saint Denis',
        'formation-licence': 'Licence Informatique des systèmes embarqués et interactif',
        'formation-licence-school': 'Université Paris 8',
        'formation-master': 'Master 1 Informatique et Big Data',
        'formation-master2': 'Master 2 Ingénierie en Intelligence artificielle',
        'formation-master-school': 'Université Paris 8',
        'view-diploma': 'Voir le diplôme',
        "delegue-classe": "Délégué de Classe",
        
        // Expériences
        "tech-tools": "Outils & technologies",
        'exp-subtitle-stages': 'Expériences académiques',
        'exp-subtitle-pro': 'Parcours professionnel',
        'exp-subtitle-benevole': 'Bénévolat',
        'exp-thales-badge': 'Alternance Master 2',
        'exp-thales-title': 'Apprenti ingénieur Data et Intelligence artificielle',
        'exp-thales-date': '05 octobre 2026 au 30 septembre 2027',
        'exp-thales-location': 'Gennevilliers',
        'exp-thales-task1': 'Développement d’applications d’Intelligence Artificielle',
        'exp-thales-task2': 'Développement d’outils et d’applications basés sur l’IA',
        'exp-thales-task3': 'Exploitation et valorisation des données projet',
        'exp-thales-task4': 'Expérimentation de solutions d’IA générative (LLM, RAG, MCP)',
        'exp-thales-task5': 'Identification et intégration de cas d’usage IA dans les communications navales',
        'exp-thales-task6': 'Développement en Python et C++',
        'exp-thales-task7': 'Collaboration avec les architectes et experts techniques',
        'exp-thales-report': 'Voir le rapport de stage',
        'exp-capgemini-report': 'Voir le rapport de stage',
        'exp-capgemini-attestation': 'Voir l’attestation de stage',
        "skills-acquired": "Compétences acquises",
        "stress": "🧘 Gestion du stress",
        "caces": "🚜 CACES",
        "rigor": "⏱️ Rigueur & rapidité",
        "teamwork": "🤝 Travail en équipe",
        "night": "🌙 Travail de nuit (les samedis de 19h à 3h)",
        "leadership": "🧭 Leadership",
        "skill-animation": "🎯 Animation",
        "skill-encadrement": "👶 Encadrement enfants",
        "skill-organisation": "📅 Organisation d'événements",
        "skill-communication": "🗣️ Communication",
        "skill-creativite": "💡 Créativité",
        "skill-equipe": "🤝 Esprit d'équipe",


        //Stage Capgemini
        'exp-capgemini-badge' : 'Stage académique Master 1',
        'exp-capgemini-date': '8 juin au 8 septembre 2026',
        'exp-capgemini-title' : 'Stagiaire ingénieur Data & Automatisation IA',
        'exp-capgemini-task1': 'Conception et déploiement de flux d\'automatisation des processus métiers via la suite Microsoft Power Platform (Power Automate, Power Apps).',
        'exp-capgemini-task2': 'Intégration de solutions d\'Intelligence Artificielle pour optimiser et rendre intelligents les workflows.',
        'exp-capgemini-task3': 'Migration et centralisation des données critiques afin de réduire l\'utilisation des fichiers Excel obsolètes au profit de bases de données sécurisées.',

        // Stage TiqTec
        'exp-tiqtec-badge': 'Stage académique Licence 3',
        'exp-tiqtec-title': 'Stagiaire Développeur Web & Application',
        'exp-tiqtec-date': '12 mai au 04 juillet 2025',
        'exp-tiqtec-company': 'TiqTec',
        'exp-tiqtec-location': 'La Courneuve',
        'exp-tiqtec-task1': 'Développement site web WordPress avec Laragon',
        'exp-tiqtec-task2': 'Application Android en Kotlin',
        'exp-tiqtec-task3': 'Tests et gestion base de données MySQL',
        'exp-tiqtec-report-text': 'Voir le rapport de stage',
        'exp-streamvision-report-text': 'Voir le rapport de stage',

        // Stage StreamVision
        'exp-stream-badge': 'Stage académique BTS',
        'exp-stream-title': 'Stagiaire Développeur Informatique',
        'exp-stream-date': '29 mai au 04 juillet 2023',
        'exp-stream-company': 'StreamVision',
        'exp-stream-location': 'Paris',
        'exp-stream-task1': 'Affichage dynamique pour hôtel JO 2024',
        'exp-stream-task2': 'Interface interactive (HTML, CSS, JavaScript)',
        'exp-stream-task3': 'Compte à rebours animé en JavaScript',
        
        // Stage 3ème
        'exp-3eme-badge': 'Stage académique 3ème',
        'exp-3eme-title': 'Stagiaire d\'observation de 3ème',
        'exp-3eme-date': '17 décembre au 23 décembre 2017',
        'exp-3eme-company': 'Ecole Maternelle Paul Langevin',
        'exp-3eme-location': 'Drancy',
        
        // Carrefour
        'exp-carrefour-badge': 'Intérim',
        'exp-carrefour-title': 'Préparateur de Commandes',
        'exp-carrefour-date': 'juillet 2022 - Actuel',
        'exp-carrefour-company': 'Carrefour Supply Chain',
        'exp-carrefour-location': 'La Courneuve',
        'exp-carrefour-task1': 'Préparation commandes magasins',
        'exp-carrefour-task2': 'Construction palettes selon normes',
        'exp-carrefour-task3': 'CACES obtenu juillet 2022',
        'project-ml-video': '▶ Regarder la vidéo',
        
        // Diocèse
        'exp-diocese-badge': 'Bénévolat',
        'exp-diocese-title': 'Catéchiste pour l\'aumônerie des collèges',
        'exp-diocese-date': 'Septembre 2024 - Actuel',
        'exp-diocese-company': 'Diocèse de Saint Denis',
        'exp-diocese-location': 'Saint Denis',
        'exp-diocese-task1': 'Animation et encadrement d\'activités pour enfants',
        'exp-diocese-task2': 'Organisation d\'événements en lien avec le diocèse',
        'exp-diocese-role': 'Coordinateur pastoral des jeunes',
        'exp-diocese-since': 'Depuis septembre 2025',
        'exp-diocese-frat-role': 'Animateur FRAT',
        'exp-diocese-moocit': 'MOOCit obtenue en juin 2025',
        'exp-diocese-frat-mont': 'FRAT du Mont Saint Michel (juin 2025)',
        'exp-diocese-frat-jambville': 'FRAT de Jambville (mai 2026)',
        
        // Projets
        'filter-all': 'Tous',
        'filter-ia': 'IA',
        'filter-web': 'Web',
        'filter-data': 'Data',
        'filter-jeux': 'Jeux',

        // Projet Agent IA
        "project-agentIA-title": "Agent IA",
        "project-agentIA-desc1": "→ CapG est une interface d'agent IA avancée connectée en temps réel.",
        "project-agentIA-desc2": "→ CapG est capable de répondre à des questions complexes grâce à l'intelligence artificielle.",
        "project-agentIA-desc3": "→ Accès à des informations actualisées et interactions dynamiques.",
        "project-agentIA-desc4": "→ Interface intuitive conçue pour améliorer la productivité et l'assistance utilisateur.",
        "project-agentIA-desc5": "→ Utilisation d'API et de modèles d'IA pour fournir des réponses pertinentes et contextualisées.",
        "project-agentIA-link": "Accéder au site",

        // Projet Analyse Espérance de Vie
        "project-life-title": "Analyse Mondiale de l'Espérance de Vie et des Maladies",
        "project-life-desc1": "→ Analyse exploratoire de données sur l'espérance de vie de 193 pays (2000-2015).",
        "project-life-desc2": "→ Étude des corrélations entre facteurs socio-économiques et santé publique.",
        "project-life-desc3": "→ Visualisations interactives des tendances démographiques mondiales.",
        "project-life-desc4": "→ Identification des facteurs clés influençant la longévité.",
        "project-life-desc5": "→ Comparaison des systèmes de santé entre pays développés et en développement.",
        "project-life-link": "Accéder au Github",

        'project-ml-badge': 'Machine Learning',
        'project-ml-title': 'Prédiction des taux de natalité mondiaux par Machine Learning',
        'project-ml-desc1': '→ Collecte et prétraitement des données (fertility_rate, 187 pays, 1960–2020).',
        'project-ml-desc2': '→ Implémentation et comparaison de modèles de régression (Random Forest).',
        'project-ml-desc3': '→ Validation croisée et évaluation des performances (R², RMSE, MAE).',
        'project-ml-desc4': '→ Segmentation des pays par profils démographiques via clustering (K-Means)',
        'project-ml-desc5': '→ Génération de prédictions pour la décennie 2021–2030',
        'project-ml-link': 'Accéder au Github',
        
        'project-dl-badge': 'Deep Learning',
        'project-dl-title': 'Reconnaissance d\'émotions faciales par Deep Learning',
        'project-dl-desc1': '→ Conception et entraînement d\'un modèle CNN (Convolutional Neural Network)',
        'project-dl-desc2': '→ Réalisation de prédictions sur des émotions telles que joie, colère, tristesse etc',
        'project-dl-desc3': '→ Visualisation des prédictions et vérités dans une grille',
        'project-dl-desc4': '→ Analyse des erreurs du modèle',
        'project-dl-link': 'Accéder au Github',
        
        'project-game-badge': 'Jeux Python',
        'project-game-title': 'Jeu d\'arcade en 2D/3D',
        'project-game-desc1': '→ Jeu Mario avec obstacles à éviter, pièces à ramasser, et carapaces à lancer',
        'project-game-desc2': '→ Fonctions : mouvements, collisions, audio, double langue, mode clair/sombre',
        'project-game-link': 'Accéder au Github',
        'jeupython-report-text': 'Voir le rapport de projet',
        
        'project-web-badge': 'Site Web',
        'project-web-title': 'Site Web E-Commerce',
        'project-web-desc': '→ Site web informatif pour commerce en ligne avec interface moderne et responsive.',
        'project-web-link': 'Accéder au Github',
        
        'project-android-badge': 'Application Android',
        'project-android-title': 'Application Android de réservation de vol d\'avion',
        'project-android-desc': '→ Recherche de vols par destination, date et compagnie aérienne.',
        'project-android-link': 'Accéder au Github',

        "project-meteo-title": 'Météo - Site de Prévisions Météorologiques',
        'project-meteo-desc': '→ Un dashboard météo complet et interactif permettant de consulter les conditions actuelles, les prévisions heure par heure et sur 7 jours pour n importe quelle ville dans le monde. Heure locale automatique, boussole de vent animée et 4 graphiques dynamiques.',

        'project-auth-badge': 'Base de données',
        'project-auth-title': 'Formulaire d\'Authentification Sécurisé',
        'project-auth-desc1': '→ Création d\'un formulaire sécurisé pour la connexion et l\'inscription des utilisateurs',
        'project-auth-desc2': '→ Gestion des sessions et sécurisation des mots de passe',
        'project-auth-desc3': '→ Mode sombre et clair et changement de langue français/anglais',
        'project-auth-desc4': '→ Validation des champs côté client et côté serveur',
        'project-auth-link': 'Accéder au Github',
        'project-auth-report-text': 'Voir le site',

        // Dashboards 
        'dashboards-title':       'Dashboards Interactifs',
        'dashboard-more':         'Voir plus',
        'projects-count-label':  'réalisations',
        'project-domain-ai':     'IA',
        'project-domain-data':   'Data',
        'project-domain-web':    'Web',
        'project-domain-dev':    'Dév.',
        'project-exoplanet-title': 'Exoplanet Studio',
        'project-exoplanet-desc': 'Plateforme d’exploration et d’analyse du catalogue NASA des exoplanètes, enrichie par un assistant RAG, des agents IA et un pipeline de visualisation.',
        'project-exoplanet-expand': 'Afficher / masquer les commandes',
        'project-exoplanet-prerequisites': 'Prérequis : Git, Python 3.11 et Ollama. Démarrer `ollama serve` dans un autre terminal et configurer le modèle dans `.env` :',
        'project-exoplanet-open': 'Ouvrir http://localhost:8509',
        'dashboards-subtitle':    'Visualisations de données avec',
        'dashboards-badge':       'Visualisation de données',
        'dashboard-cta':          'Voir le dashboard ↗',
        'dashboard-emploi-title': 'Emploi Tech & IA',
        'dashboard-emploi-desc':  'Marché mondial 2024 : salaires, compétences, géographie et évolution des offres IA.',
        'dashboard-sante-title':  'Santé Mondiale',
        'dashboard-sante-desc':   'Espérance de vie, mortalité infantile et dépenses santé par pays (2023).',
        'dashboard-economie-title': 'Economie Mondiale',
        'dashboard-economie-desc':   'PIB par région, Chômage moyen , Inflation moyenne.',
        'dashboard-astro-title': 'Explorateur d Habitabilité Exoplanétaire',
        'dashboard-astro-desc': ' Comparaison Terre vs Exoplanètes · Oxygène, Eau, Gravité, Température · Indice ESI · Système Solaire.',

        'personal-projects-title': 'Projets personnels',
        'personal-project-preview': 'Voir le projet ↗',
        'personal-github-cta': 'Voir sur GitHub',
        'personal-local-run': 'Exécution en local',
        'personal-catholic-title': 'Agent IA Catholique — IA Bible',
        'personal-catholic-desc': 'Site bilingue de découverte de la Bible et de la foi catholique, avec un assistant Agentic RAG appuyé sur le Catéchisme, les lectures liturgiques et un modèle local Ollama.',
        'personal-catholic-prerequisites': 'Prérequis : Git, Python 3 et Ollama. Si Ollama ne tourne pas déjà, lancer `ollama serve` dans un autre terminal, puis exécuter :',
        'personal-catholic-open': 'Ouvrir http://127.0.0.1:8000',
        'personal-visionai-desc': 'Application web locale pour analyser et décrire des images avec Ollama et générer des images à partir de texte enrichi par l’IA.',
        'personal-visionai-prerequisites': 'Prérequis : Git, Python 3 et Ollama. Si Ollama ne tourne pas déjà, lancer `ollama serve` dans un autre terminal, puis exécuter :',
        'personal-visionai-open': 'Ouvrir http://localhost:5000',

        'github-btn': 'Accéder à mon GitHub',
        'meteosite-btn': 'Accéder au site météo',
        'project-meteo-badge' : 'API Météo',
        
        // Skills
        'skill-data': 'Visualisation de données',
        'skill-web': 'Développement Web',
        'skill-app': 'Développement d\'application',
        'skill-ai': 'Intelligence Artificielle',
        'skill-openai': 'OpenAI',
        'skill-rag': 'RAG',
        'skill-mcp': 'MCP',
        'skill-generative-ai': 'IA générative',
        'skill-llm': 'LLM',
        'skill-mistral-ai': 'Mistral AI',
        'skill-project-management': 'Gestion de Projet',
        'skill-gantt': 'GANTT',
        'skill-jira': 'JIRA',
        'skill-db': 'Bases de Données',
        'skill-network': 'Réseaux et Routage',
        'skill-system': 'Programmation Système',
        'skill-hardware': 'Matériels',
        'skill-cms': 'CMS',
        'skill-os': 'Système d\'exploitation',
        'skill-ide': 'IDE',
        "skill-personal": "Compétences personnelles",
        
        // Certifications
        'cert-agent-ia-title': 'Agent IA',
        'cert-agent-ia-issuer': 'Hugging Face',
        'cert-agent-ia-date': 'Obtenu en octobre 2026',
        'cert-agent-ia-desc': 'Découverte des agents d’intelligence artificielle et de leurs applications.',
        'cert-claude-title': 'Certificat Claude',
        'cert-claude-issuer': 'Anthropic',
        'cert-claude-date': 'Obtenu en novembre 2026',
        'cert-cisco-ai-title': 'Introduction à l’IA moderne',
        'cert-cisco-ai-issuer': 'Cisco Networking Academy',
        'cert-cisco-ai-date': 'Obtenu en avril 2026',
        'cert-cisco-ai-desc': '• Fondamentaux de l’IA<br>• Machine Learning et Deep Learning<br>• Réseaux de neurones et modèles génératifs<br>• Applications pratiques de l’IA<br>• Éthique et responsabilité en IA',
        'cert-view-link': 'Voir le certificat',

        'cert-cisco-data-title': 'Fondamentaux de l’analyse de données',
        'cert-cisco-data-issuer': 'Cisco Networking Academy',
        'cert-cisco-data-date': 'Obtenu en avril 2026',
        'cert-cisco-data-desc': '• Collecte et préparation des données<br>• Analyse et interprétation des données<br>• Visualisation et présentation des résultats<br>• Outils et techniques d’analyse de données<br>• Prise de décision basée sur les données',
        'cert-view-link': 'Voir le certificat',

        'cert-cisco-datascience-title': 'Introduction à la Data Science',
        'cert-cisco-datascience-issuer': 'Cisco Networking Academy',
        'cert-cisco-datascience-date': 'Obtenu en avril 2026',
        'cert-cisco-datascience-desc': '• Collecte et nettoyage de données<br>• Analyse exploratoire des données<br>• Visualisation et interprétation<br>• Outils et méthodologies de la Data Science<br>• Applications concrètes de la Data Science',
        'cert-view-link': 'Voir le certificat',

        'cert-cisco-python-title': 'Les bases de Python',
        'cert-cisco-python-issuer': 'Cisco Networking Academy',
        'cert-cisco-python-date': 'Obtenu en avril 2026',
        'cert-cisco-python-desc': '• Syntaxe et structures de contrôle Python<br>• Fonctions, modules et packages<br>• Programmation orientée objet (POO)<br>• Gestion des exceptions et des erreurs<br>• Manipulation des fichiers et des données',
        'cert-view-link': 'Voir le certificat',

        'cert-cisco-cybersecurity-title': 'Introduction à la cybersécurité',
        'cert-cisco-cybersecurity-issuer': 'Cisco Networking Academy',
        'cert-cisco-cybersecurity-date': 'Obtenu en septembre 2026',
        'cert-cisco-cybersecurity-desc': 'Introduction aux concepts fondamentaux de la cybersécurité',

        'cert-child-protection': 'Protéger l\'enfance',
        'cert-child-protection-issuer': 'Diocèse de Saint Denis - MOOCit',
        'cert-child-protection-date': 'Obtenu le 5 juin 2025',
        'cert-child-protection-desc': 'Formation à la prévention des abus sur mineurs pour les personnes en mission auprès des mineurs',
        'cert-view-link': 'Voir le certificat',
        
        'cert-caces': 'CACES',
        'cert-caces-issuer': 'Certificat d\'Aptitude à la Conduite en Sécurité',
        'cert-caces-date': 'Obtenu en juillet 2022',
        'cert-caces-desc': 'Catégorie R489 - Chariots de manutention automoteurs',
        
        'cert-pix': 'PIX',
        'cert-pix-issuer': 'Certification des compétences numériques',
        'cert-pix-date': 'Obtenu en 2024',
        'cert-pix-desc': 'Compétences numériques validées selon le référentiel européen DigComp',
        
        'cert-toeic': 'TOEIC',
        'cert-toeic-issuer': 'Test of English for International Communication',
        'cert-toeic-date': 'Obtenu en 2022',
        'cert-toeic-desc': 'Certification du niveau d\'anglais professionnel',
        
        'cert-ket': 'KET',
        'cert-ket-issuer': 'Key English Test - Cambridge',
        'cert-ket-date': 'Obtenu en 2018',
        'cert-ket-desc': 'Niveau A2 du CECRL - Compétences de base en anglais',

        'cert-flyers-title': 'Cambridge English Flyers',
        'cert-flyers-date': 'Obtenu en juin 2016',
        'cert-flyers-desc': 'Certification d\'anglais niveau Flyers',
        'cert-movers-title': 'Cambridge English Movers',
        'cert-movers-date': 'Obtenu en décembre 2014',
        'cert-movers-desc': 'Certification d\'anglais niveau Movers',
        'cert-starters-title': 'Cambridge English Starters',
        'cert-starters-date': 'Obtenu en juin 2013',
        'cert-starters-desc': 'Certification d\'anglais niveau Starters',
        'cert-young-learners-issuer': 'Cambridge English - Young Learners',

        'cert-excel-title': 'Maîtrise d’Excel',
        'cert-excel-issuer': 'OpenClassrooms',
        'cert-excel-date': 'Obtenu en 2026',
        'cert-excel-desc': '• Création et gestion de tableaux Excel<br>• Formules et fonctions avancées<br>• Analyse de données avec Excel<br>• Tableaux croisés dynamiques<br>• Visualisation de données et graphiques',
        'cert-view-link': 'Voir le certificat',

        'cert-sql-title': 'Requêtez une base de données avec SQL',
        'cert-sql-issuer': 'OpenClassrooms',
        'cert-sql-date': 'Obtenu en 2026',
        'cert-sql-desc': '• Introduction à SQL et aux bases de données relationnelles<br>• Création et gestion de bases de données<br>• Requêtes SQL pour l\'extraction de données<br>• Manipulation des données avec SQL<br>• Optimisation des requêtes SQL',
        'cert-view-link': 'Voir le certificat',

        'cert-powerbi-title': 'Power BI',
        'cert-powerbi-issuer': 'OpenClassrooms',
        'cert-powerbi-date': 'Obtenu en août 2026',
        'cert-powerbi-desc': 'Réalisation de dahsboard avec Power BI',

        // Centres d'intérêt
        'section-interests': 'Centres d\'intérêt',
        'interest-volunteering-title': 'Bénévolat',
        'interest-volunteering-desc': 'Animation et encadrement d\'activités pour enfants au sein du Diocèse de Saint Denis depuis septembre 2024.',
        
        'interest-videogames-title': 'Jeux vidéo',
        'interest-videogames-desc': 'Passion pour les jeux vidéo (Mario)',
        
        'interest-sports-title': 'Sport',
        'interest-sports-desc': 'Pratique du tennis en club associatif du CE2 à la 6ème, puis du badminton de la 5ème à la 3ème.',
        
        // Contact
        'contact-name': 'Nom',
        'contact-name-placeholder': 'Votre nom',
        'contact-email': 'Email',
        'contact-email-placeholder': 'votre@email.com',
        'contact-subject': 'Sujet',
        'contact-subject-placeholder': 'Sujet du message',
        'contact-message': 'Message',
        'contact-message-placeholder': 'Votre message...',
        'contact-send': 'Envoyer',
        'contact-form-btn': 'Ouvrir le formulaire',
        'contact-info-email': 'Email',
        'contact-info-phone': 'Téléphone',
        'contact-info-location': 'Localisation',
        'contact-info-linkedin': 'LinkedIn',
        
        // Footer
        'footer-text': '© 2026 Steve ANTON NELCON.',
    },
    
    en: {
        // Navigation
        'nav-home': 'Home',
        'nav-about': 'About',
        'nav-formations': 'Education',
        'nav-experience': 'Experience',
        'nav-projects': 'Projects',
        'nav-skills': 'Skills',
        'nav-contact': 'Contact',
        'nav-interests': 'Interests',
        'nav-certifications': 'Certifications',
        
        // Hero section
        'hero-title': 'Steve ANTON NELCON',
        'hero-subtitle': 'Big Data & AI Student',
        'btn-projects': 'View my projects',
        'btn-contact': 'Contact me',
        'btn-cv': 'Download my CV',
        
        // Sections
        'section-about': 'About',
        'section-formations': 'Education',
        'section-experience': 'Professional Experience',
        'section-projects': 'Academic Projects',
        'section-skills': 'Skills',
        'section-contact': 'Contact',
        'section-certifications': 'Certifications',
        
        // About
        'about-location': '<i class="fas fa-map-marker-alt"></i> Location',
        'about-location-value': 'Paris, Île-de-France',
        'about-email': '<i class="fas fa-envelope"></i> Email',
        'about-phone': '<i class="fas fa-phone"></i>Phone',
        'about-formation': '<i class="fas fa-graduation-cap"></i>Formation',
        'about-formation-value': "Master's in Artificial Intelligence Engineering",
        'about-github': ' Github',
        'about-linkedin': ' LinkedIn',
        'about-more-info': ' Additional Information',
        'about-interests': ' Interests',
        'about-interests-value': 'Volunteering',
        'about-languages': ' Languages',
        'about-languages-value': 'French  English  Spanish  Tamil',
        "about-languages": " Languages:",
        "lang-fr": "French",
        "lang-en": "English",
        "lang-es": "Spanish",
        "lang-ta": "Tamil",
        'about-qualities': ' Qualities',
        'about-qualities-value': 'Punctual, Teamwork, Motivated',
        'about-certifications': ' Certifications',
        'about-certifications-value': 'CACES, PIX, TOEIC, KET',
        
        // Formations
        'formation-dnb': 'National Diploma of the Brevet',
        'formation-dnb-school': 'Paul Langevin Middle School -Drancy',
        'formation-bac': 'STI2D Baccalaureate',
        'formation-bac-school': 'Paul LeRolland High School - Drancy',
        'formation-bts': 'Digital Systems BTS',
        'formation-bts-school': 'Paul Eluard High School - Saint Denis',
        'formation-licence': 'Bachelor in Embedded and Interactive Systems',
        'formation-licence-school': 'Paris 8 University',
        'formation-master': 'Master 1 in Computer Science and Big Data',
        'formation-master2': 'Master 2 in Artificial Intelligence Engineering',
        'formation-master-school': 'Paris 8 University',
        'view-diploma': 'View diploma',
        "delegue-classe": "Class Representative",
        
        // Expériences
        "tech-tools": "Tools & technologies",
        'exp-subtitle-stages': 'Academic Experiences',
        'exp-subtitle-pro': 'Professional Experience',
        'exp-subtitle-benevole': 'Volunteering',
        'exp-thales-badge': 'Master 2 Apprenticeship',
        'exp-thales-title': 'Apprentice Data and Artificial Intelligence Engineer',
        'exp-thales-date': 'October 5, 2026 to September 30, 2027',
        'exp-thales-location': 'Gennevilliers',
        'exp-thales-task1': 'Development of Artificial Intelligence applications',
        'exp-thales-task2': 'Development of AI-based tools and applications',
        'exp-thales-task3': 'Exploitation and enhancement of project data',
        'exp-thales-task4': 'Experimentation of generative AI solutions (LLM, RAG, MCP)',
        'exp-thales-task5': 'Identification and integration of AI use cases in naval communications',
        'exp-thales-task6': 'Development in Python and C++',
        'exp-thales-task7': 'Collaboration with architects and technical experts',
        'exp-thales-report': 'View internship report',
        'exp-capgemini-report': 'View project report',
        'exp-capgemini-attestation': 'View internship certificate',
        "skills-acquired": "Acquired skills",
         "leadership": "🧭 Leadership",
        "stress": "🧘 Stress management",
        "caces":"🚜 Forklift certification",
        "rigor": "⏱️ Accuracy & speed",
        "teamwork": "🤝 Teamwork",
        "night": "🌙 Night shift work (Saturdat  from 7pm to 3am)",
        "skill-animation": "🎯 Animation",
        "skill-encadrement": "👶 Child supervision",
        "skill-organisation": "📅 Event organization",
        "skill-communication": "🗣️ Communication",
        "skill-creativite": "💡 Creativity",
        "skill-equipe": "🤝 Team spirit",


        // Stage TiqTec
        'exp-tiqtec-badge': 'Bachelor 3 Academic Internship',
        'exp-tiqtec-title': 'Intern Web & Application Developer',
        'exp-tiqtec-date': 'May 12 to July 4, 2025',
        'exp-tiqtec-company': 'TiqTec',
        'exp-tiqtec-location': 'La Courneuve',
        'exp-tiqtec-task1': 'WordPress website development with Laragon',
        'exp-tiqtec-task2': 'Android application in Kotlin',
        'exp-tiqtec-task3': 'Testing and MySQL database management',
        'exp-tiqtec-report-text': 'View project report',
        'exp-streamvision-report-text': 'View project report',

        //Stage Capgemini
        'exp-capgemini-badge' : 'Master 1 Academic Intership',
        'exp-capgemini-date': 'June 8 to september 8, 2026',
        'exp-capgemini-title' : 'Intern Data & AI Automation Engineer',
        'exp-capgemini-task1': 'Design and deployment of business process automation flows using the Microsoft Power Platform suite (Power Automate, Power Apps).',
        'exp-capgemini-task2': 'Integration of AI solutions to optimize and make intelligent workflows.',
        'exp-capgemini-task3': 'Migration and centralization of critical data to reduce the use of obsolete Excel files in favor of secure databases.',

        // Stage StreamVision
        'exp-stream-badge': 'BTS Academic Internship',
        'exp-stream-title': 'Intern IT Developer',
        'exp-stream-date': 'May 29 to July 4, 2023',
        'exp-stream-company': 'StreamVision',
        'exp-stream-location': 'Paris',
        'exp-stream-task1': 'Dynamic display for 2024 Olympics hotel',
        'exp-stream-task2': 'Interactive interface (HTML, CSS, JavaScript)',
        'exp-stream-task3': 'Animated countdown in JavaScript',
        
        // Stage 3ème
        'exp-3eme-badge': '9th Grade Academic Internship',
        'exp-3eme-title': '9th Grade Observation Intern',
        'exp-3eme-date': 'december 17 to december 23, 2017',
        'exp-3eme-company': 'Paul Langevin Kindergarten',
        'exp-3eme-location': 'Drancy',
        
        // Carrefour
        'exp-carrefour-badge': 'Temporary Work',
        'exp-carrefour-title': 'Order Picker',
        'exp-carrefour-date': 'July 2022 - Present',
        'exp-carrefour-company': 'Carrefour Supply Chain',
        'exp-carrefour-location': 'La Courneuve',
        'exp-carrefour-task1': 'Store order preparation',
        'exp-carrefour-task2': 'Pallet construction according to standards',
        'exp-carrefour-task3': 'CACES obtained July 2022',
        'project-ml-video': '▶ Watch the video',
        
        // Diocèse
        'exp-diocese-badge': 'Volunteering',
        'exp-diocese-title': 'Catechist for middle school chaplaincy',
        'exp-diocese-date': 'September 2024 - Present',
        'exp-diocese-company': 'Diocese of Saint Denis',
        'exp-diocese-location': 'Saint Denis',
        'exp-diocese-task1': 'Children\'s activity facilitation and supervision',
        'exp-diocese-task2': 'Organization of events in connection with the diocese',
        'exp-diocese-role': 'Youth pastoral coordinator',
        'exp-diocese-since': 'Since September 2025',
        'exp-diocese-frat-role': 'FRAT facilitator',
        'exp-diocese-moocit': 'MOOCit obtained in June 2025',
        'exp-diocese-frat-mont': 'FRAT of Mont Saint Michel (June 2025)',
        'exp-diocese-frat-jambville': 'FRAT of Jambville (May 2026)',
        
        // Projets
        'filter-all': 'All',
        'filter-ia': 'AI',
        'filter-web': 'Web',
        'filter-data': 'Data',
        'filter-jeux': 'Games',

        // AI Agent Project
        "project-agentIA-title": "AI Agent",
        "project-agentIA-desc1": "→ CapG is an advanced AI agent interface connected in real time.",
        "project-agentIA-desc2": "→ CapG can answer complex questions using artificial intelligence.",
        "project-agentIA-desc3": "→ Access to up-to-date information and dynamic interactions.",
        "project-agentIA-desc4": "→ Intuitive interface designed to improve productivity and user assistance.",
        "project-agentIA-desc5": "→ Uses APIs and AI models to provide relevant and contextualized responses.",
        "project-agentIA-link": "Visit the website",

        "project-life-title": "Global Analysis of Life Expectancy and Diseases",
        "project-life-desc1": "→ Exploratory data analysis on life expectancy across 193 countries (2000-2015).",
        "project-life-desc2": "→ Study of correlations between socio-economic factors and public health.",
        "project-life-desc3": "→ Interactive visualizations of global demographic trends.",
        "project-life-desc4": "→ Identification of key factors influencing longevity.",
        "project-life-desc5": "→ Comparison of healthcare systems between developed and developing countries.",
        "project-life-link": "Access Github",
        
        'project-ml-badge': 'Machine Learning',
        'project-ml-title': 'Global Birth Rate Prediction by Machine Learning',
        'project-ml-desc1': '→ Data collection and preprocessing (fertility_rate, 187 countries, 1960–2020).',
        'project-ml-desc2': '→ Implementation and comparison of regression models (Random Forest).',
        'project-ml-desc3': '→ Cross-validation and performance evaluation (R², RMSE, MAE).',
        'project-ml-desc4': '→ Country segmentation by demographic profiles via clustering (K-Means)',
        'project-ml-desc5': '→ Prediction generation for the decade 2021–2030',
        'project-ml-link': 'Access Github',
        
        'project-dl-badge': 'Deep Learning',
        'project-dl-title': 'Facial Emotion Recognition by Deep Learning',
        'project-dl-desc1': '→ Design and training of a CNN model (Convolutional Neural Network)',
        'project-dl-desc2': '→ Prediction of emotions such as joy, anger, sadness, etc.',
        'project-dl-desc3': '→ Visualization of predictions and ground truth in a grid',
        'project-dl-desc4': '→ Model error analysis',
        'project-dl-link': 'Access Github',
        
        'project-game-badge': 'Python Games',
        'project-game-title': '2D/3D Arcade Game',
        'project-game-desc1': '→ Mario game with obstacles to avoid, coins to collect, and shells to throw',
        'project-game-desc2': '→ Features: movements, collisions, audio, bilingual, light/dark mode',
        'project-game-link': 'Access Github',
        'jeupython-report-text': 'View project report',
        
        'project-web-badge': 'Website',
        'project-web-title': 'E-Commerce Website',
        'project-web-desc': '→ Informative website for online commerce with modern and responsive interface.',
        'project-web-link': 'Access Github',
        
        'project-android-badge': 'Android Application',
        'project-android-title': 'Flight Booking Android Application',
        'project-android-desc': '→ Flight search by destination, date and airline.',
        'project-android-link': 'Access Github',
        
        'github-btn': 'Access my GitHub',
        'meteosite-btn': 'Access the Weather Site',

        "project-meteo-title": 'Weather - Weather Forecasting Website',
        'project-meteo-desc': '→ A complete and interactive weather dashboard that allows users to view current conditions, hourly forecasts, and a 7-day forecast for any city in the world. Features include automatic local time detection, an animated wind compass, and four dynamic charts.',
        'project-meteo-badge' : 'API Meteo',

        'project-auth-badge': 'Database',
        'project-auth-title': 'Secure Authentication Form',
        'project-auth-desc1': '→ Creation of a secure form for user login and registration',
        'project-auth-desc2': '→ Session management and password security',
        'project-auth-desc3': '→ Light/dark mode and French/English language switch',
        'project-auth-desc4': '→ Client-side and server-side field validation',
        'project-auth-link': 'Access Github',
        'project-auth-report-text': 'View website',

        // Dashboards
        'dashboards-title':       'Interactive Dashboards',
        'dashboard-more':         'See more',
        'projects-count-label':  'projects',
        'project-domain-ai':     'AI',
        'project-domain-data':   'Data',
        'project-domain-web':    'Web',
        'project-domain-dev':    'Dev',
        'project-exoplanet-title': 'Exoplanet Studio',
        'project-exoplanet-desc': 'An AI-augmented platform for exploring and analyzing the NASA exoplanet catalog, featuring a RAG assistant, AI agents, and a visualization pipeline.',
        'project-exoplanet-expand': 'Show / hide commands',
        'project-exoplanet-prerequisites': 'Prerequisites: Git, Python 3.11, and Ollama. Start `ollama serve` in another terminal and configure the model in `.env`:',
        'project-exoplanet-open': 'Open http://localhost:8509',
        'dashboards-subtitle':    'Data visualizations with',
        'dashboards-badge':       'Data Visualization',
        'dashboard-cta':          'View dashboard ↗',
        'dashboard-emploi-title': ' Tech & AI Jobs',
        'dashboard-emploi-desc':  'Global market 2024: salaries, top skills, geography and AI job trends.',
        'dashboard-sante-title':  ' Global Health',
        'dashboard-sante-desc':   'Life expectancy, infant mortality and health spending by country (2023).',
        'dashboard-economie-title': 'Global Economy',
        'dashboard-economie-desc': 'GDP by region, Average unemployment, Average inflation.', 
        'dashboard-astro-title': 'Exoplanet Habitability Explorer',
        'dashboard-astro-desc': ' Earth vs Exoplanets comparison · Oxygen, Water, Gravity, Temperature · ESI Index · Solar System data.',

        'personal-projects-title': 'Personal projects',
        'personal-project-preview': 'View project ↗',
        'personal-github-cta': 'View on GitHub',
        'personal-local-run': 'Run locally',
        'personal-catholic-title': 'Catholic AI Agent — IA Bible',
        'personal-catholic-desc': 'A bilingual website for exploring the Bible and Catholic faith, with an Agentic RAG assistant grounded in the Catechism, liturgical readings, and a local Ollama model.',
        'personal-catholic-prerequisites': 'Prerequisites: Git, Python 3, and Ollama. If Ollama is not already running, start `ollama serve` in another terminal, then run:',
        'personal-catholic-open': 'Open http://127.0.0.1:8000',
        'personal-visionai-desc': 'A local web application for analyzing and describing images with Ollama and generating images from AI-enhanced text prompts.',
        'personal-visionai-prerequisites': 'Prerequisites: Git, Python 3, and Ollama. If Ollama is not already running, start `ollama serve` in another terminal, then run:',
        'personal-visionai-open': 'Open http://localhost:5000',

        
        // Skills
        'skill-data': 'Data Visualization',
        'skill-web': 'Web Development',
        'skill-app': 'Application Development',
        'skill-ai': 'Artificial Intelligence',
        'skill-openai': 'OpenAI',
        'skill-rag': 'RAG',
        'skill-mcp': 'MCP',
        'skill-generative-ai': 'Generative AI',
        'skill-llm': 'LLM',
        'skill-mistral-ai': 'Mistral AI',
        'skill-project-management': 'Project Management',
        'skill-gantt': 'GANTT',
        'skill-jira': 'JIRA',
        'skill-db': 'Databases',
        'skill-network': 'Networks and Routing',
        'skill-system': 'System Programming',
        'skill-hardware': 'Hardware',
        'skill-cms': 'CMS',
        'skill-os': 'Operating Systems',
        'skill-ide': 'IDE',
        "skill-personal": "Personal Skills",
        
        // Certifications

        // Cisco Certification
        'cert-cisco-ai-title': 'Introduction to Modern AI',
        'cert-cisco-ai-issuer': 'Cisco Networking Academy',
        'cert-cisco-ai-date': 'Issued in April 2026',
        'cert-cisco-ai-desc': '• AI fundamentals<br>• Machine Learning and Deep Learning<br>• Neural networks and generative models<br>• Practical AI applications<br>• Ethics and responsibility in AI',
        'cert-view-link': 'View certificate',

        'cert-cisco-data-title': 'Data Analytics Essentials',
        'cert-cisco-data-issuer': 'Cisco Networking Academy',
        'cert-cisco-data-date': 'Issued in April 2026',
        'cert-cisco-data-desc': '• Data collection and preparation<br>• Data analysis and interpretation<br>• Data visualization and presentation<br>• Data analysis tools and techniques<br>• Data-driven decision making',
        'cert-view-link': 'View certificate',

        'cert-cisco-datascience-title': 'Introduction to Data Science',
        'cert-cisco-datascience-issuer': 'Cisco Networking Academy',
        'cert-cisco-datascience-date': 'Issued in April 2026',
        'cert-cisco-datascience-desc': '• Data collection and cleaning<br>• Exploratory data analysis<br>• Data visualization and interpretation<br>• Data Science tools and methodologies<br>• Practical applications of Data Science',
        'cert-view-link': 'View certificate',

        'cert-cisco-python-title': 'Python Essentials',
        'cert-cisco-python-issuer': 'Cisco Networking Academy',
        'cert-cisco-python-date': 'Issued in April 2026',
        'cert-cisco-python-desc': '• Python syntax and control structures<br>• Functions, modules, and packages<br>• Object-oriented programming (OOP)<br>• Exception and error handling<br>• File and data handling',
        'cert-view-link': 'View certificate',

        'cert-agent-ia-title': 'AI Agent',
        'cert-agent-ia-issuer': 'Hugging Face',
        'cert-agent-ia-date': 'Obtained in October 2026',
        'cert-agent-ia-desc': 'An introduction to AI agents and their applications.',
        'cert-claude-title': 'Claude Certificate',
        'cert-claude-issuer': 'Anthropic',
        'cert-claude-date': 'Obtained in November 2026',
        'cert-cisco-cybersecurity-title': 'Introduction to Cybersecurity',
        'cert-cisco-cybersecurity-issuer': 'Cisco Networking Academy',
        'cert-cisco-cybersecurity-date': 'Issued in September 2026',
        'cert-cisco-cybersecurity-desc': 'Introduction to fundamental cybersecurity concepts',

        'cert-excel-title': 'Excel Proficiency',
        'cert-excel-issuer': 'OpenClassrooms',
        'cert-excel-date': 'Issued in 2026',
        'cert-excel-desc': '• Creating and managing Excel spreadsheets<br>• Advanced formulas and functions<br>• Data analysis with Excel<br>• Pivot tables<br>• Data visualization and charts',
        'cert-view-link': 'View certificate',

        'cert-sql-title': 'Querying a Database with SQL',
        'cert-sql-issuer': 'OpenClassrooms',
        'cert-sql-date': 'Issued in 2026',
        'cert-sql-desc': '• Advanced SQL queries<br>• Database management<br>• Performance optimization<br>• Data security',

        'cert-powerbi-title': 'Power BI',
        'cert-powerbi-issuer': 'OpenClassrooms',
        'cert-powerbi-date': 'Issued in August 2026',
        'cert-powerbi-desc': 'Creating dashboards with Power BI',
        'cert-child-protection': 'Child Protection',
        'cert-child-protection-issuer': 'Diocese of Saint Denis - MOOCit',
        'cert-child-protection-date': 'Obtained on June 5, 2025',
        'cert-child-protection-desc': 'Training in the prevention of child abuse for people working with minors',
        'cert-view-link': 'View certificate',
        
        'cert-caces': 'CACES',
        'cert-caces-issuer': 'Safety Driving Aptitude Certificate',
        'cert-caces-date': 'Obtained in July 2022',
        'cert-caces-desc': 'Category R489 - Self-propelled handling trucks',
        
        'cert-pix': 'PIX',
        'cert-pix-issuer': 'Digital Skills Certification',
        'cert-pix-date': 'Obtained in 2024',
        'cert-pix-desc': 'Digital skills validated according to the European DigComp framework',
        
        'cert-toeic': 'TOEIC',
        'cert-toeic-issuer': 'Test of English for International Communication',
        'cert-toeic-date': 'Obtained in 2022',
        'cert-toeic-desc': 'Professional English level certification',
        
        'cert-ket': 'KET',
        'cert-ket-issuer': 'Key English Test - Cambridge',
        'cert-ket-date': 'Obtenu en 2018',
        'cert-ket-desc': 'CEFR Level A2 - Basic English skills',

        'cert-flyers-title': 'Cambridge English Flyers',
        'cert-flyers-date': 'Obtained in June 2016',
        'cert-flyers-desc': 'Flyers level English certification',
        'cert-movers-title': 'Cambridge English Movers',
        'cert-movers-date': 'Obtained in December 2014',
        'cert-movers-desc': 'Movers level English certification',
        'cert-starters-title': 'Cambridge English Starters',
        'cert-starters-date': 'Obtained in June 2013',
        'cert-starters-desc': 'Starters level English certification',
        'cert-young-learners-issuer': 'Cambridge English - Young Learners',

        // Centres d'intérêt
        'section-interests': 'Interests',
        'interest-volunteering-title': 'Volunteering',
        'interest-volunteering-desc': 'Animation and supervision of activities for children at the Diocese of Saint Denis since September 2024.',
        
        'interest-videogames-title': 'Video Games',
        'interest-videogames-desc': 'Passion for video games (Mario, etc.).',
        
        'interest-sports-title': 'Sports',
        'interest-sports-desc': 'Tennis practice in a club from CE2 to 6ème, then badminton from 5ème to 3ème.',
        
        // Contact
        'contact-name': 'Name',
        'contact-name-placeholder': 'Your name',
        'contact-email': 'Email',
        'contact-email-placeholder': 'your@email.com',
        'contact-subject': 'Subject',
        'contact-subject-placeholder': 'Message subject',
        'contact-message': 'Message',
        'contact-message-placeholder': 'Your message...',
        'contact-send': 'Send',
        'contact-form-btn': 'Open form',
        'contact-info-email': 'Email',
        'contact-info-phone': 'Phone',
        'contact-info-location': 'Location',
        'contact-info-linkedin': 'LinkedIn',
        
        // Footer
        'footer-text': '© 2026 Steve ANTON NELCON.',
    }
};

// Langue par défaut
let currentLang = localStorage.getItem('language') || 'fr';

// Fonction pour changer la langue
function changeLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);
    
    // Mettre à jour tous les éléments avec data-translate
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[lang][key]) {
            // Pour les inputs et textareas, changer le placeholder
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translations[lang][key];
            } else {
                element.innerHTML = translations[lang][key];
            }
        }
    });
    
    // Changer l'icône du drapeau
    const flagIcon = document.querySelector('#languageToggle .flag-icon');
    if (flagIcon) {
        flagIcon.textContent = lang === 'fr' ? '🇫🇷' : '🇬🇧';
    }
    
    // Ajouter classe d'animation
    const langToggleBtn = document.getElementById('languageToggle');
    if (langToggleBtn) {
        langToggleBtn.classList.add('changing');
        setTimeout(() => {
            langToggleBtn.classList.remove('changing');
        }, 600);
    }
}

// Initialiser la langue au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    changeLanguage(currentLang);
    
    // Event listener pour le bouton de langue
    const langBtn = document.getElementById('languageToggle');
    if (langBtn) {
        langBtn.addEventListener('click', () => {
            const newLang = currentLang === 'fr' ? 'en' : 'fr';
            changeLanguage(newLang);
            drawRadar();
        });
    }
});

// Ajouter ce script dans ton fichier JS ou avant la balise </body>
document.addEventListener('DOMContentLoaded', function() {
    // Mapping des compétences vers leurs icônes Font Awesome
    const iconMap = {
        // Développement Web
        'HTML': 'fab fa-html5',
        'CSS': 'fab fa-css3-alt',
        'JavaScript': 'fab fa-js',
        'TypeScript': 'fab fa-js',
        'React': 'fab fa-react',
        'Next.js': 'fab fa-react',
        'Node.js': 'fab fa-node-js',
        'PHP': 'fab fa-php',
        'Laravel': 'fab fa-laravel',
        'Symfony': 'fab fa-symfony',
        
        // Développement d'application
        'React Native': 'fab fa-react',
        'Flutter': 'fas fa-mobile-alt',
        'Android': 'fab fa-android',
        'Java': 'fab fa-java',
        'Kotlin': 'fab fa-android',
        'Swift': 'fab fa-swift',
        'QML': 'fas fa-cubes',
        
        // Intelligence Artificielle
        'Python': 'fab fa-python',
        'Machine Learning': 'fas fa-brain',
        'Deep Learning': 'fas fa-brain',
        'Scikit-learn': 'fab fa-python',
        'OpenCV': 'fas fa-camera',
        
        // Bases de Données
        'SQL': 'fas fa-database',
        'PostgreSQL': 'fas fa-database',
        'MongoDB': 'fas fa-database',
        'Redis': 'fas fa-database',
        'SQLite': 'fas fa-database',
        'Laragon': 'fas fa-dragon',
        'phpMyAdmin': 'fas fa-database',

        
        // Réseaux
        'Cisco': 'fas fa-network-wired',
        'IPv4': 'fas fa-network-wired',
        'IPv6': 'fas fa-network-wired',
        'OSPF': 'fas fa-network-wired',
        'BGP': 'fas fa-network-wired',
        
        // Programmation Système
        'C': 'fas fa-code',
        'C++': 'fas fa-code',
        'Bash': 'fas fa-terminal',
        'Assembly': 'fas fa-microchip',
        
        // Matériels
        'Arduino': 'fas fa-microchip',
        'Raspberry Pi': 'fab fa-raspberry-pi',
        'STM32': 'fas fa-microchip',
        'ESP32': 'fas fa-microchip',
        'Microcontrôleur': 'fas fa-microchip',

        
        // CMS
        'WordPress': 'fab fa-wordpress',
        'Joomla': 'fab fa-joomla',
        'Drupal': 'fab fa-drupal',
        
        // Système d'exploitation
        'Linux': 'fab fa-linux',
        'Ubuntu': 'fab fa-ubuntu',
        'Windows': 'fab fa-windows',
        'macOS': 'fab fa-apple',
        'Debian': 'fab fa-linux',
        
        // IDE et Outils
        'Visual Studio Code': 'fas fa-code',
        'IntelliJ': 'fas fa-code',
        'Eclipse': 'fas fa-code',
        'Git': 'fab fa-git-alt',
        'GitHub': 'fab fa-github',
        'GitLab': 'fab fa-gitlab',
        'Docker': 'fab fa-docker',
        'Kubernetes': 'fas fa-dharmachakra',
        'Android Studio': 'fab fa-android',
        'Qt Creator': 'fas fa-cubes',

    };
    
    // Parcourir tous les skill-items
    document.querySelectorAll('.skill-item').forEach(item => {
        const skillName = item.querySelector('.skill-name span');
        if (skillName) {
            const text = skillName.textContent.trim();
            
            // Chercher une correspondance dans le mapping
            if (iconMap[text]) {
                // Créer l'icône
                const icon = document.createElement('i');
                icon.className = iconMap[text] + ' skill-icon';
                
                // Ajouter l'icône dans le skill-name
                item.querySelector('.skill-name').appendChild(icon);
            }
        }
    });
});

// ===== PAGINATION PROJETS (4 par page, basée sur les cartes filtrées) =====
document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('projectsMiniGrid');
    if (!grid) return;

    const allCards = Array.from(grid.querySelectorAll('.project-mini-card'));
    const personalCards = document.querySelectorAll('.personal-projects-grid .project-mini-card');
    const perPage = 4;
    let currentPage = 0;
    let currentFilter = 'all';

    const prevBtn = document.getElementById('projectsPrevBtn');
    const nextBtn = document.getElementById('projectsNextBtn');
    const dotsContainer = document.getElementById('projectsPageDots');

    function matchesFilter(card) {
        const categories = (card.dataset.category || '').split(/\s+/);
        return currentFilter === 'all' || categories.includes(currentFilter);
    }

    function getVisibleCards() {
        return allCards.filter(matchesFilter);
    }

    function rebuildDots(totalPages) {
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('div');
            dot.className = 'page-dot';
            if (i === currentPage) dot.classList.add('active');
            dot.addEventListener('click', () => {
                currentPage = i;
                renderPage();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function renderPage() {
        const visibleCards = getVisibleCards();
        const totalPages = Math.max(1, Math.ceil(visibleCards.length / perPage));

        // Sécurité : si on change de filtre et que la page actuelle n'existe plus
        if (currentPage >= totalPages) currentPage = 0;

        const start = currentPage * perPage;
        const end = start + perPage;

        // D'abord, cacher toutes les cartes
        allCards.forEach(card => card.classList.remove('visible-page'));

        // Puis afficher uniquement celles de la page actuelle, parmi les cartes filtrées
        visibleCards.slice(start, end).forEach(card => {
            card.classList.add('visible-page');
        });

        prevBtn.classList.toggle('hidden', currentPage === 0);
        nextBtn.classList.toggle('hidden', currentPage === totalPages - 1);

        rebuildDots(totalPages);
    }

    prevBtn.addEventListener('click', () => {
        const visibleCards = getVisibleCards();
        const totalPages = Math.max(1, Math.ceil(visibleCards.length / perPage));
        if (currentPage > 0) {
            currentPage--;
            renderPage();
        }
    });

    nextBtn.addEventListener('click', () => {
        const visibleCards = getVisibleCards();
        const totalPages = Math.max(1, Math.ceil(visibleCards.length / perPage));
        if (currentPage < totalPages - 1) {
            currentPage++;
            renderPage();
        }
    });

    renderPage();

    // ===== FILTRES (Tous / IA / Web / Data / Jeux) =====
    const filterButtons = document.querySelectorAll('.filter-btn');
    const dashboardCards = document.querySelectorAll('.dashboard-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            currentFilter = btn.dataset.filter;
            currentPage = 0;

            // Filtrer aussi les dashboards (affichage simple, pas de pagination dessus)
            dashboardCards.forEach(card => {
                if (matchesFilter(card)) {
                    card.classList.remove('filtered-out');
                } else {
                    card.classList.add('filtered-out');
                }
            });

            personalCards.forEach(card => {
                card.classList.toggle('filtered-out', !matchesFilter(card));
            });

            renderPage();
        });
    });
});
// Filtres Projets / Dashboards
const filterButtons = document.querySelectorAll('.filter-btn');
const filterableCards = document.querySelectorAll('.project-card, .dashboard-card');

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        filterableCards.forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.classList.remove('filtered-out');
            } else {
                card.classList.add('filtered-out');
            }
        });
    });
});

// Fonction de zoom sur le texte
document.addEventListener('DOMContentLoaded', function() {
    const zoomButton = document.getElementById('zoomText');
    let isZoomed = false;

    if (zoomButton) {
        zoomButton.addEventListener('click', function() {
            isZoomed = !isZoomed; // Bascule l'état

            // Le zoom sur html englobe aussi les éléments fixes, absolus et injectés dynamiquement.
            document.documentElement.style.setProperty('--site-zoom', isZoomed ? '1.1' : '1');
            document.documentElement.classList.toggle('site-zoomed', isZoomed);

            // Change l'icône et l'état ARIA pour le feedback
            const icon = this.querySelector('i');
            if (isZoomed) {
                icon.classList.remove('fa-magnifying-glass-plus');
                icon.classList.add('fa-magnifying-glass-minus');
                this.setAttribute('aria-label', 'Réduire le texte du site');
                this.setAttribute('aria-pressed', 'true');
            } else {
                icon.classList.remove('fa-magnifying-glass-minus');
                icon.classList.add('fa-magnifying-glass-plus');
                this.setAttribute('aria-label', 'Agrandir le texte du site');
                this.setAttribute('aria-pressed', 'false');
            }
        });
    }
});


const data = [
  { label: 'HTML',       count: 19, color: '#378ADD' },
  { label: 'Python',     count: 12, color: '#1D9E75' },
  { label: 'Jupyter',    count: 9,  color: '#EF9F27' },
  { label: 'Kotlin',     count: 3,  color: '#A855F7' },
  { label: 'PHP',        count: 2,  color: '#7F77DD' },
  { label: 'CSS',        count: 1,  color: '#D4537E' },
  { label: 'Java',       count: 1,  color: '#F59E0B' },
  { label: 'JavaScript', count: 1,  color: '#84CC16' },
  { label: 'Dart',       count: 1,  color: '#06B6D4' },
  { label: 'C++',        count: 1,  color: '#EC4899' },
  { label: 'QML',        count: 1,  color: '#888780' },
  { label: 'Swift',      count: 1,  color: '#F97316' },
  { label: 'Hack',       count: 1,  color: '#6B7280' },
  { label: 'Scilab',     count: 1,  color: '#E24B4A' },
  { label: 'C',          count: 1,  color: '#9CA3AF' },
];

// Couleurs extraites de l'image
// Couleurs du thème rouge/dark red
const colors = [
    '#ff8a8a', '#ff6b6b', '#ff4d4d', '#e74c3c', '#e0342a', 
    '#d1281f', '#c0392b', '#b22d1f', '#a52a1a', '#941f14', 
    '#8b1a10', '#7a0000', '#6b0000', '#5c0000', '#4a0000'
];

window.donutChartInstance = new Chart(document.getElementById('donutChart'), {    type: 'doughnut',
    data: {
        labels: ['HTML','Python','Jupyter','Kotlin','PHP','CSS','Java','JavaScript','Dart','C++','QML','Swift','Hack','Scilab','C'],
        datasets: [{ 
            data: [19, 12, 9, 3, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 
            backgroundColor: colors, 
            borderWidth: 0, 
            hoverOffset: 6 
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw} projets` } }
        }
    }
});

// ========================================
// INITIALISATION
// ========================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.themeToggle = new ThemeToggle();
  });
} else {
  window.themeToggle = new ThemeToggle();
}

function drawRadar() {
    const canvas = document.getElementById("radarChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const lang = document.documentElement.lang || "fr"; // ← lu à chaque appel
    const labelsMap = {
        fr: ["Ponctualité", "Rigueur", "Travail d'équipe", "Autonomie", "Adaptabilité", "Créativité"],
        en: ["Punctuality", "Thoroughness", "Teamwork", "Autonomy", "Adaptability", "Creativity"]
    };
    const labels = labelsMap[lang] || labelsMap["fr"];
    const values = [100, 90, 85, 95, 88, 80];
    const total = labels.length;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = 100;
    const levels = 5;

    function angleOf(i) { return (Math.PI * 2 * i) / total - Math.PI / 2; }
    function point(i, r) {
        return { x: cx + r * Math.cos(angleOf(i)), y: cy + r * Math.sin(angleOf(i)) };
    }

const themeBtn = document.getElementById('theme-toggle');

themeBtn.addEventListener('click', () => {
    themeBtn.classList.add('spin');
    setTimeout(() => themeBtn.classList.remove('spin'), 600);
});

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    for (let l = 1; l <= levels; l++) {
        const r = (radius / levels) * l;
        ctx.beginPath();
        for (let i = 0; i < total; i++) {
            const p = point(i, r);
            i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    for (let i = 0; i < total; i++) {
        const p = point(i, radius);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
    }

    ctx.beginPath();
    for (let i = 0; i < total; i++) {
        const r = (values[i] / 100) * radius;
        const p = point(i, r);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    const radarGradient = ctx.createLinearGradient(0, cy - radius, 0, cy + radius);
    radarGradient.addColorStop(0, "rgba(255, 138, 138, 0.55)");
    radarGradient.addColorStop(0.52, "rgba(231, 76, 60, 0.34)");
    radarGradient.addColorStop(1, "rgba(122, 0, 0, 0.48)");
    ctx.fillStyle = radarGradient;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 107, 107, 0.95)";
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < total; i++) {
        const r = (values[i] / 100) * radius;
        const p = point(i, r);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 138, 138, 1)";
        ctx.fill();
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < total; i++) {
        const p = point(i, radius + 22);
        ctx.fillText(labels[i], p.x, p.y);
    }
}

document.addEventListener("DOMContentLoaded", drawRadar);


const chatNotifBadge = document.getElementById('chatNotifBadge');

// Affiche le badge après la première réponse du bot si le chat est fermé
function maybeShowNotifBadge() {
    if (chatbox.classList.contains('hidden') && chatNotifBadge) {
        chatNotifBadge.classList.remove('hidden');
    }
}


const chatboxReset = document.getElementById('chatboxReset');
if (chatboxReset) {
    chatboxReset.addEventListener('click', () => {
        chatboxMessages.innerHTML = `
            <div class="message bot-message">
                <div class="message-avatar">🤖</div>
                <div class="message-content">Bonjour ! Comment puis-je vous aider ?</div>
            </div>
        `;
    });
}


function scrollToSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
        chatbox.classList.add('hidden');
        el.scrollIntoView({ behavior: 'smooth' });
    }
}
window.scrollToSection = scrollToSection;

document.addEventListener("DOMContentLoaded", () => {
    const projects = document.querySelectorAll(".project-card");
    const nextBtn = document.getElementById("nextBtn");
    const prevBtn = document.getElementById("prevBtn");
    let currentIndex = 0;

    function updateProjects() {
        projects.forEach((project, index) => {
            if (index === currentIndex) {
                project.classList.add("active");
                project.style.display = "block"; // Ou géré via la classe CSS .active
            } else {
                project.classList.remove("active");
                project.style.display = "none";
            }
        });
    }

    if (nextBtn && prevBtn) {
        nextBtn.addEventListener("click", () => {
            currentIndex = (currentIndex + 1) % projects.length;
            updateProjects();
        });

        prevBtn.addEventListener("click", () => {
            currentIndex = (currentIndex - 1 + projects.length) % projects.length;
            updateProjects();
        });

        // Initialisation
        updateProjects();
    }
});