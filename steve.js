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
        const isDarkMode = document.body.classList.contains('dark-theme');
        ctx.fillStyle = isDarkMode ? 'rgba(56, 189, 248, 0.45)' : 'rgba(99, 102, 241, 0.5)';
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
                const isDarkMode = document.body.classList.contains('dark-theme');
                ctx.strokeStyle = isDarkMode
                    ? `rgba(56, 189, 248, ${0.2 * (1 - distance / 100)})`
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

// L'ouverture du menu d'aide (?) est gérée par createCommandPaletteModal('#aiHelpPalette') ci-dessous.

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

// Form validation et envoi réel via client mailto
const form = document.querySelector('.contact-form');
if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameVal = (form.querySelector('input[name="name"]')?.value || '').trim();
        const emailVal = (form.querySelector('input[name="email"]')?.value || '').trim();
        const subjectVal = (form.querySelector('input[name="subject"]')?.value || '').trim();
        const messageVal = (form.querySelector('textarea[name="message"]')?.value || '').trim();

        const btn = form.querySelector('.btn-primary');
        const originalText = btn ? btn.textContent : 'Envoyer';
        if (btn) {
            btn.textContent = currentLang === 'en' ? 'Opening email...' : 'Ouverture de la messagerie...';
            btn.style.background = 'var(--secondary)';
        }

        const mailSubject = encodeURIComponent(`[Portfolio] ${subjectVal || 'Nouveau message'}`);
        const mailBody = encodeURIComponent(
            `Nom : ${nameVal}\nEmail : ${emailVal}\n\nMessage :\n${messageVal}`
        );
        window.location.href = `mailto:antonsteve05@gmail.com?subject=${mailSubject}&body=${mailBody}`;

        setTimeout(() => {
            if (btn) {
                btn.textContent = currentLang === 'en' ? 'Ready to send ✓' : 'Prêt à envoyer ✓';
                btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            }

            setTimeout(() => {
                form.reset();
                if (btn) {
                    btn.textContent = translations[currentLang]?.['contact-send'] || originalText;
                    btn.style.background = 'var(--gradient)';
                }
            }, 2500);
        }, 600);
    });
}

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
    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem('theme') || 'light';
    } catch (e) {
      savedTheme = 'light';
    }
    this.currentTheme = savedTheme;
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
    
      
      /* MODE SOMBRE NOIR */
      html:has(body.dark-theme),
      body.dark-theme {
        background: #0f172a !important;
        background-color: #0f172a !important;
        background-image: none !important;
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

      
/* Section Hero - MODE SOMBRE */
body.dark-theme #home,
body.dark-theme #home.hero,
body.dark-theme #home .hero-container,
body.dark-theme #home .hero-content {
    background: #0f172a !important;
    background-color: #0f172a !important;
}

body.dark-theme #home .name-title {
    color: #f8fafc !important;
    -webkit-text-fill-color: #f8fafc !important;
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45) !important;
}

body.dark-theme #home .hero-subtitle-badges {
    color: #e2e8f0 !important;
}

body.dark-theme #home .subtitle-badge {
    color: #e2e8f0 !important;
}

      body.dark-theme #home p {
        color: #cbd5e1 !important;
      }
      
/* Boutons génériques (hors filtres, toggle thème et agent IA) */
body.dark-theme .btn:not(#heroRagBtn),
body.dark-theme button:not(#theme-toggle):not(.filter-btn):not(#linkedin-btn):not(#floatingSectionsBtn):not(#cv-btn):not(#languageToggle):not(.formations-filter-btn):not(.formations-nav-btn):not(.exp-filter-btn):not(.projects-reset-filter-btn):not(.local-copy-btn):not(.project-modal-close):not(.project-mini-preview):not(.projects-page-arrow):not(#ragAgentFab):not(#heroRagBtn):not(.chat-prompt-card):not(.chat-prompts-toggle):not(.chat-chip-btn):not(.send-button):not(.reset-button):not(.resize-button):not(.close-button):not(.rag-source-btn):not(.chat-link-btn):not(.chat-recruiter-btn):not(.msg-action-btn):not(.rag-mini-btn):not(.mission-acc-trigger) {  background-color: #333 !important;
  border: 1px solid #555 !important;
  color: #ffffff !important;
}

body.dark-theme .btn:not(#heroRagBtn):hover,
body.dark-theme button:not(#theme-toggle):not(.filter-btn):not(#linkedin-btn):not(#floatingSectionsBtn):not(#cv-btn):not(#languageToggle):not(.formations-filter-btn):not(.formations-nav-btn):not(.exp-filter-btn):not(.projects-reset-filter-btn):not(.local-copy-btn):not(.project-modal-close):not(.project-mini-preview):not(.projects-page-arrow):not(#ragAgentFab):not(#heroRagBtn):not(.chat-prompt-card):not(.chat-prompts-toggle):not(.chat-chip-btn):not(.send-button):not(.reset-button):not(.resize-button):not(.close-button):not(.rag-source-btn):not(.chat-link-btn):not(.chat-recruiter-btn):not(.msg-action-btn):not(.rag-mini-btn):not(.mission-acc-trigger):hover {  background-color: #444 !important;
}

      
   /* Sections : même fond sombre (#0f172a) que la section #home tout en haut */
body.dark-theme section,
body.dark-theme .projects-outer-section,
body.dark-theme #about,
body.dark-theme #formations,
body.dark-theme #experience,
body.dark-theme #projects,
body.dark-theme #skills,
body.dark-theme #certifications,
body.dark-theme #interests,
body.dark-theme #contact,
body.dark-theme .main-sections-container,
body.dark-theme .project-filters,
body.dark-theme .github-btn-container,
body.dark-theme .personal-projects-section,
body.dark-theme .dashboards-section {
  position: relative !important;
  z-index: 1 !important;
  width: 100% !important;
  max-width: 100% !important;
  background: #0f172a !important;
  background-color: #0f172a !important;
  background-image: none !important;
}

body.dark-theme .projects-outer-section {
  padding: 2rem 0 !important;
}

body.dark-theme .github-btn-container {
  padding: 28px 16px 12px !important;
  margin: 0 !important;
}

body.dark-theme .github-btn-container .github-btn {
  margin: 0 auto !important;
}

body.dark-theme .section-title:not(.neural-section-title),
body.dark-theme section .section-title:not(.neural-section-title),
body.dark-theme #about .section-title:not(.neural-section-title),
body.dark-theme #about .section-title:not(.neural-section-title)::before,
body.dark-theme .projects-main-title:not(.neural-section-title) {
  background: none !important;
  -webkit-background-clip: initial !important;
  background-clip: initial !important;
  color: #fb923c !important;
  -webkit-text-fill-color: #fb923c !important;
  text-shadow: 0 2px 14px rgba(249, 115, 22, 0.28) !important;
}

body.dark-theme .projects-main-title {
  position: relative !important;
  z-index: 1 !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 0 !important;
  padding: 2rem 1rem 1.5rem !important;
}

body.dark-theme .project-filters {
  margin: 0 !important;
  padding: 0 1rem 2.2rem !important;
}

/* Harmonisation Projets Académiques & Projets Personnels (#projects) via variables CSS */
body.dark-theme #projects,
body.dark-theme #projects .container,
body.dark-theme .projects-wrapper,
body.dark-theme .main-sections-container > #projects,
body.dark-theme .main-sections-container > #projects > .container,
body.dark-theme .main-sections-container > .personal-projects-section,
body.dark-theme .main-sections-container > .personal-projects-section > .container {
  background: #0f172a !important;
  background-color: #0f172a !important;
}

body.dark-theme .projects-box,
body.dark-theme .projects-box:not(.personal-projects-box),
body.dark-theme .main-sections-container > #projects .projects-box:not(.personal-projects-box),
body.dark-theme .personal-projects-box,
body.dark-theme .main-sections-container > .personal-projects-section .personal-projects-box {
  background: var(--card-bg) !important;
  background-image: var(--card-bg) !important;
  border: var(--card-border) !important;
  box-shadow: var(--glow) !important;
}

body.dark-theme .projects-box .projects-box-title,
body.dark-theme .projects-box .projects-box-icon,
body.dark-theme .personal-projects-box .projects-box-title,
body.dark-theme .personal-projects-box .projects-box-icon {
  color: var(--accent-orange) !important;
}

body.dark-theme .projects-box .projects-box-title::after,
body.dark-theme .personal-projects-box .projects-box-title::after {
  background: linear-gradient(90deg, var(--accent-orange), rgba(255, 140, 58, 0.18)) !important;
}

body.dark-theme .projects-box .projects-box-subtitle,
body.dark-theme .personal-projects-box .projects-box-subtitle {
  color: #e2e8f0 !important;
}

body.dark-theme .projects-box .projects-count,
body.dark-theme .personal-projects-box .projects-count {
  background: var(--badge-bg) !important;
  border-left: 2px solid var(--accent-orange) !important;
  color: var(--text-title) !important;
}

body.dark-theme .projects-box .project-mini-card,
body.dark-theme .personal-projects-box .project-mini-card {
  background: #0f172a !important;
  border: 1px solid rgba(251, 146, 60, 0.35) !important;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
}

body.dark-theme .projects-box .project-mini-card:hover,
body.dark-theme .personal-projects-box .project-mini-card:hover {
  border-color: var(--accent-orange) !important;
  box-shadow: 0 10px 26px rgba(249, 115, 22, 0.28) !important;
}

body.dark-theme .projects-box .project-mini-title,
body.dark-theme .personal-projects-box .project-mini-title,
body.dark-theme .personal-projects-box .personal-local-run h5 {
  color: var(--text-title) !important;
}

body.dark-theme .projects-box .project-mini-desc,
body.dark-theme .personal-projects-box .project-mini-desc,
body.dark-theme .personal-projects-box .personal-local-run p {
  color: #e2e8f0 !important;
}

body.dark-theme .projects-box .project-mini-techs span,
body.dark-theme .personal-projects-box .project-mini-techs span {
  background: var(--badge-bg) !important;
  color: var(--text-title) !important;
  border: var(--badge-border) !important;
}

body.dark-theme .projects-box .project-mini-links .link-github,
body.dark-theme .personal-projects-box .project-mini-links .link-github {
  background: #1f2937 !important;
  border: 1px solid #4b5563 !important;
  color: #f8fafc !important;
}

body.dark-theme .projects-box .project-mini-links .link-github:hover,
body.dark-theme .personal-projects-box .project-mini-links .link-github:hover {
  background: #374151 !important;
  border-color: #9ca3af !important;
  color: #ffffff !important;
}

body.dark-theme .projects-box .project-mini-links .link-github i,
body.dark-theme .projects-box .project-mini-links .link-github span,
body.dark-theme .personal-projects-box .project-mini-links .link-github i,
body.dark-theme .personal-projects-box .project-mini-links .link-github span {
  color: #f8fafc !important;
}

body.dark-theme .projects-box .project-mini-links .link-site,
body.dark-theme .projects-box .project-mini-links .link-demo,
body.dark-theme .personal-projects-box .project-mini-links .link-site,
body.dark-theme .personal-projects-box .project-mini-links .link-demo {
  background: linear-gradient(135deg, #c0392b, #ea580c) !important;
  border: 1px solid var(--accent-orange) !important;
  color: #ffffff !important;
}

body.dark-theme .personal-projects-box .personal-local-run {
  background: rgba(15, 23, 42, 0.75) !important;
  border: 1px solid rgba(251, 146, 60, 0.3) !important;
}

body.dark-theme .filter-btn {
  background: #1e293b !important;
  color: #fdba74 !important;
  border: 1px solid rgba(251, 146, 60, 0.45) !important;
}

body.dark-theme .filter-btn.active,
body.dark-theme .filter-btn:hover {
  background: linear-gradient(135deg, #ea580c, #c2410c) !important;
  color: #ffffff !important;
  border-color: #fb923c !important;
}


/* Carte "Dashboards Interactifs" harmonisée avec les variables CSS */
body.dark-theme .dashboards-wrapper {
  background: var(--card-bg) !important;
  border: var(--card-border) !important;
  box-shadow: var(--glow) !important;
}

/* Formations Scolaires : gérées par styles.css pour préserver les dégradés et badges */

/* Expériences Professionnelles harmonisées avec les variables CSS (y compris carte Thales :first-child) */
body.dark-theme #experience .exp-group-header h3,
body.dark-theme #experience .exp-group-header i,
body.dark-theme #experience .exp-group-title,
body.dark-theme #experience .experience-subtitle,
body.dark-theme #experience .experience-subtitle span {
  color: var(--accent-orange) !important;
}

body.dark-theme #experience .timeline-content,
body.dark-theme #experience .timeline-item > .timeline-content,
body.dark-theme #experience .timeline--stages > .timeline-item:first-child > .timeline-content {
  background: var(--card-bg) !important;
  background-image: var(--card-bg) !important;
  background-color: #0f172a !important;
  border: var(--card-border) !important;
  box-shadow: var(--glow), inset 3px 0 0 var(--accent-orange) !important;
}

body.dark-theme #experience .timeline-content h3,
body.dark-theme #experience .timeline-content .exp-title,
body.dark-theme #experience .timeline-content .entreprise {
  color: var(--text-title) !important;
}

body.dark-theme #experience .timeline-content .date,
body.dark-theme #experience .timeline-content .lieu,
body.dark-theme #experience .timeline-badge,
body.dark-theme #experience .tech-chip {
  background: var(--badge-bg) !important;
  border: var(--badge-border) !important;
  color: var(--text-title) !important;
}

body.dark-theme #experience .timeline-content li {
  color: #e2e8f0 !important;
}


body.dark-theme .skill-category-radar {
  background: var(--card-bg) !important;
  border: var(--card-border) !important;
  box-shadow: var(--glow) !important;
}

body.dark-theme .certification-card {
  background: var(--card-bg) !important;
  border: var(--card-border) !important;
  box-shadow: var(--glow) !important;
}

body.dark-theme .certification-card:hover {
  border-color: var(--accent-orange) !important;
  box-shadow: 0 14px 34px rgba(234, 88, 12, 0.32) !important;
}

body.dark-theme .certification-card h3 {
  color: var(--text-title) !important;
}

body.dark-theme .certification-card .certification-issuer,
body.dark-theme .certification-card .certification-description {
  color: #e2e8f0 !important;
}

body.dark-theme .certification-card .certification-date {
  display: inline-block !important;
  padding: 4px 10px !important;
  border-radius: 999px !important;
  background: var(--badge-bg) !important;
  border: var(--badge-border) !important;
  color: var(--text-title) !important;
}

body.dark-theme .certification-card .certification-link {
  background: linear-gradient(135deg, #c0392b, #ea580c) !important;
  border: 1px solid var(--accent-orange) !important;
  color: #ffffff !important;
}

/* Centres d'intérêt harmonisés avec les variables CSS */
body.dark-theme .interest-card {
  background: var(--card-bg) !important;
  border: var(--card-border) !important;
  box-shadow: var(--glow) !important;
}

body.dark-theme .interest-card:hover {
  border-color: var(--accent-orange) !important;
  box-shadow: 0 14px 34px rgba(234, 88, 12, 0.32) !important;
}

body.dark-theme .interest-card h3 {
  color: var(--text-title) !important;
}

body.dark-theme .interest-card h3::after {
  background: linear-gradient(90deg, var(--accent-orange), rgba(255, 140, 58, 0.18)) !important;
}

body.dark-theme .interest-card p {
  color: #e2e8f0 !important;
}

body.dark-theme .interest-card .interest-icon,
body.dark-theme .interest-card i {
  color: var(--accent-orange) !important;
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
    button.title = 'Changer le thème';
    button.setAttribute('aria-label', this.currentTheme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre');
    button.innerHTML = `
      <span class="theme-toggle-icon-wrap" aria-hidden="true">
        <svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
        <svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="4.5"></circle>
          <line x1="12" y1="2" x2="12" y2="4.5"></line>
          <line x1="12" y1="19.5" x2="12" y2="22"></line>
          <line x1="4.93" y1="4.93" x2="6.7" y2="6.7"></line>
          <line x1="17.3" y1="17.3" x2="19.07" y2="19.07"></line>
          <line x1="2" y1="12" x2="4.5" y2="12"></line>
          <line x1="19.5" y1="12" x2="22" y2="12"></line>
          <line x1="4.93" y1="19.07" x2="6.7" y2="17.3"></line>
          <line x1="17.3" y1="6.7" x2="19.07" y2="4.93"></line>
        </svg>
      </span>
    `;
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

  _isReducedMotion() {
    return document.body.classList.contains('a11y-reduced-motion') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _cleanupThemeBurst() {
    if (this._burstTimer) {
      clearTimeout(this._burstTimer);
      this._burstTimer = null;
    }
    if (Array.isArray(this._burstParticles)) {
      while (this._burstParticles.length) {
        const node = this._burstParticles.pop();
        if (node && node.parentNode) node.remove();
      }
    } else {
      this._burstParticles = [];
    }
  }

  _spawnThemeBurst(x, y, toDark) {
    this._cleanupThemeBurst();
    if (this._isReducedMotion()) return;

    if (toDark) {
      const starOffsets = [
        { tx: -26, ty: -24, delay: 0 },
        { tx: 22, ty: -28, delay: 50 },
        { tx: -34, ty: 4, delay: 90 },
        { tx: 28, ty: 12, delay: 40 },
        { tx: -18, ty: 28, delay: 110 },
        { tx: 10, ty: -36, delay: 70 }
      ];
      starOffsets.forEach((cfg, idx) => {
        const star = document.createElement('span');
        star.className = 'theme-burst-particle theme-burst-star';
        star.setAttribute('aria-hidden', 'true');
        star.style.left = `${x}px`;
        star.style.top = `${y}px`;
        star.style.setProperty('--tx', `${cfg.tx}px`);
        star.style.setProperty('--ty', `${cfg.ty}px`);
        star.style.animationDelay = `${cfg.delay}ms`;
        const fill = idx % 2 === 0 ? '#bae6fd' : '#fde047';
        star.innerHTML = `<svg viewBox="0 0 16 16" width="12" height="12" fill="${fill}"><path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z"/></svg>`;
        document.body.appendChild(star);
        this._burstParticles.push(star);
      });
    } else {
      for (let i = 0; i < 8; i++) {
        const ray = document.createElement('span');
        ray.className = 'theme-burst-particle theme-burst-ray';
        ray.setAttribute('aria-hidden', 'true');
        ray.style.left = `${x}px`;
        ray.style.top = `${y}px`;
        ray.style.setProperty('--rot', `${i * 45}deg`);
        ray.style.animationDelay = `${(i % 2) * 35}ms`;
        document.body.appendChild(ray);
        this._burstParticles.push(ray);
      }
    }

    this._burstTimer = setTimeout(() => this._cleanupThemeBurst(), 750);
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggleBtn = document.querySelector('#theme-toggle');
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
      if (toggleBtn) toggleBtn.setAttribute('aria-label', 'Passer au thème clair');
    } else {
      document.body.classList.remove('dark-theme');
      if (toggleBtn) toggleBtn.setAttribute('aria-label', 'Passer au thème sombre');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) { /* ignore storage errors */ }
  }

  toggleTheme() {
    if (this._isTransitioning) return;

    const prevTheme = this.currentTheme;
    const nextTheme = prevTheme === 'light' ? 'dark' : 'light';

    if (this._isReducedMotion()) {
      this.currentTheme = nextTheme;
      this.applyTheme(nextTheme);
      return;
    }

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const btn = document.getElementById('theme-toggle');
    const rect = btn ? btn.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 30;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight - 140;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    this._isTransitioning = true;
    if (btn) {
      btn.classList.remove('is-theme-rotating');
      void btn.offsetWidth;
      btn.classList.add('is-theme-rotating');
      setTimeout(() => btn.classList.remove('is-theme-rotating'), 720);
    }

    const finishTransition = () => {
      document.documentElement.classList.remove('theme-circle-transition');
      if (window.scrollY !== scrollY || window.scrollX !== scrollX) {
        window.scrollTo(scrollX, scrollY);
      }
      this._isTransitioning = false;
    };

    if (typeof document.startViewTransition === 'function') {
      document.documentElement.classList.add('theme-circle-transition');
      const safetyTimer = setTimeout(finishTransition, 820);

      let transition;
      try {
        transition = document.startViewTransition(() => {
          this.currentTheme = nextTheme;
          this.applyTheme(nextTheme);
        });
      } catch (err) {
        clearTimeout(safetyTimer);
        finishTransition();
        return;
      }

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`
              ]
            },
            {
              duration: 700,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          );
          this._spawnThemeBurst(x, y, nextTheme === 'dark');
        })
        .catch(() => {});

      transition.finished.finally(() => {
        clearTimeout(safetyTimer);
        finishTransition();
      });
    } else {
      const overlay = document.createElement('div');
      overlay.className = 'theme-fade-fallback-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.backgroundColor = prevTheme === 'dark' ? '#0f172a' : '#ffffff';
      document.body.appendChild(overlay);

      this.currentTheme = nextTheme;
      this.applyTheme(nextTheme);
      this._spawnThemeBurst(x, y, nextTheme === 'dark');

      requestAnimationFrame(() => {
        overlay.style.opacity = '0';
      });

      setTimeout(() => {
        if (overlay.parentNode) overlay.remove();
        finishTransition();
      }, 460);
    }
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
      if (typeof window.triggerGitHubStatsReveal === 'function') {
        setTimeout(() => window.triggerGitHubStatsReveal(), 180);
      }
      if (typeof window.triggerExtraInfoReveal === 'function') {
        setTimeout(() => window.triggerExtraInfoReveal(), 180);
      }
    }
  });
}

// Le clic et l'aperçu LinkedIn sont gérés par initSocialProfilePreviews() ci-dessous.

// Assistant virtuel intelligent bilingue (FR / EN)
const chatboxToggle = document.getElementById('chatboxToggle');
const chatboxClose = document.getElementById('chatboxClose');
const chatboxReset = document.getElementById('chatboxReset');
const chatboxResize = document.getElementById('chatboxResize');
const chatbox = document.getElementById('chatbox');
const chatInput = document.getElementById('chatInput');
const sendButton = document.getElementById('sendButton');
const chatboxMessages = document.getElementById('chatboxMessages');
const chatQuickChips = document.getElementById('chatQuickChips');
const chatboxHeader = document.querySelector('.chatbox-header');

// Variables pour le déplacement
let isDragging = false;
let currentX;
let currentY;
let initialX;
let initialY;
let xOffset = 0;
let yOffset = 0;

// Helper navigation fluide depuis le chat
window.scrollToSection = function(sectionId) {
    const target = document.getElementById(sectionId);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

function normalizeChatText(str) {
    return (str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

// Base de connaissances à jour (2026-2027)
const knowledgeBase = {
    nom: "Steve ANTON NELCON",
    profession: {
        fr: "Ingénieur Data & Intelligence Artificielle (Alternant chez Thales, Master 2 Paris 8) — Recherche un CDI dès octobre 2027",
        en: "Data & Artificial Intelligence Engineer (Apprentice at Thales, Master 2 Paris 8) — Seeking a permanent role (CDI) from October 2027"
    },
    competences: {
        iaData: ["Python", "Machine Learning", "Deep Learning (TensorFlow / PyTorch)", "IA générative (LLM, RAG, MCP, LangGraph, OpenAI, Mistral AI)", "Big Data", "Power BI / Power Automate / Power Apps", "Scikit-learn / Pandas / NumPy / Plotly"],
        webDev: ["SQL / MySQL / SQLite / ChromaDB", "C++", "FastAPI", "Streamlit", "React", "HTML5 / CSS3 / JavaScript / PHP", "Git / GitHub / Jira"]
    },
    experiences: [
        { fr: "Thales (Oct. 2026 – Sept. 2027) : Apprenti Ingénieur Data & IA", en: "Thales (Oct 2026 – Sep 2027): Data & AI Apprentice Engineer" },
        { fr: "Capgemini (Juin – Sept. 2026) : Stagiaire Ingénieur Automatisation IA", en: "Capgemini (Jun – Sep 2026): AI Automation Engineer Intern" },
        { fr: "TiqTec (Mai – Juil. 2025) : Stagiaire Développeur Web & Application", en: "TiqTec (May – Jul 2025): Web & App Developer Intern" },
        { fr: "StreamVision (Mai – Juil. 2023) : Stagiaire Développeur Informatique (JO 2024)", en: "StreamVision (May – Jul 2023): Software Developer Intern (Paris 2024 Olympics)" },
        { fr: "Carrefour Supply Chain (Juil. 2022 – Présent) : Préparateur de commandes (intérim)", en: "Carrefour Supply Chain (Jul 2022 – Present): Order Picker (temp)" },
        { fr: "Diocèse de Saint-Denis (Depuis sept. 2024) : Animateur bénévole", en: "Diocese of Saint-Denis (Since Sep 2024): Volunteer Youth Animator" }
    ],
    certifications: [
        "Agent IA & Claude (2026)",
        "Cisco Cybersecurity, Modern AI, Data Analytics, Data Science, Python Essentials (2026)",
        "Power BI, SQL & Excel (2026)",
        "PIX (2024), TOEIC, Cambridge KET, CACES"
    ],
    contact: {
        email: "antonsteve05@gmail.com",
        github: "github.com/an-Steve",
        linkedin: "linkedin.com/in/ansteve"
    }
};

const CHAT_SVG_ICONS = {
    target: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    graduation: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    briefcase: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    rocket: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
    wrench: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    award: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    file: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
    mail: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    sparkles: '<svg class="chat-prompt-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>'
};

function stripLeadingEmoji(text) {
    return String(text || '').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\s]+/u, '').trim();
}

function resolvePromptIconSvg(item) {
    if (item && item.iconKey && CHAT_SVG_ICONS[item.iconKey]) {
        return CHAT_SVG_ICONS[item.iconKey];
    }
    const text = `${item?.title || ''} ${item?.label || ''} ${item?.query || ''}`.toLowerCase();
    if (/synthese|recrut|summary|recruiter/.test(text)) return CHAT_SVG_ICONS.target;
    if (/master|parcours|education|formation|paris 8/.test(text)) return CHAT_SVG_ICONS.graduation;
    if (/thales|capgemini|experience|stage|alternance/.test(text)) return CHAT_SVG_ICONS.briefcase;
    if (/projet|project|cnn|ia|ai/.test(text)) return CHAT_SVG_ICONS.rocket;
    if (/competence|skill|stack|llm|rag/.test(text)) return CHAT_SVG_ICONS.wrench;
    if (/certif/.test(text)) return CHAT_SVG_ICONS.award;
    if (/contact|email|mail/.test(text)) return CHAT_SVG_ICONS.mail;
    if (/cv|pdf|resume/.test(text)) return CHAT_SVG_ICONS.file;
    return CHAT_SVG_ICONS.sparkles;
}

const chatQuickPrompts = {
    fr: [
        {
            iconKey: "target",
            title: "Synthèse Recruteur",
            example: "Générer un résumé ciblé selon le poste",
            label: "Synthèse Recruteur",
            query: "Synthèse Recruteur",
            fullWidth: true
        },
        {
            iconKey: "graduation",
            title: "Parcours & Master",
            example: "Quel est son Master à Paris 8 ?",
            label: "Parcours & Master",
            query: "Quel est son parcours universitaire et son Master 2 à Paris 8 ?"
        },
        {
            iconKey: "briefcase",
            title: "Expériences",
            example: "Parle-moi de Thales et Capgemini",
            label: "Expériences",
            query: "Parle-moi de ses expériences professionnelles chez Thales et Capgemini"
        },
        {
            iconKey: "rocket",
            title: "Projets IA & Data",
            example: "Quels projets IA a-t-il réalisés ?",
            label: "Projets IA & Data",
            query: "Quels projets IA, Data et Deep Learning a-t-il réalisés ?"
        },
        {
            iconKey: "wrench",
            title: "Compétences",
            example: "Quelle est sa stack Python & RAG ?",
            label: "Compétences",
            query: "Quelles sont ses compétences techniques en IA, Data et développement ?"
        },
        {
            iconKey: "award",
            title: "Certifications",
            example: "Quelles certifications a-t-il ?",
            label: "Certifications",
            query: "Quelles certifications IA, Data et langues a-t-il obtenues ?"
        },
        {
            iconKey: "file",
            title: "CV & Contact",
            example: "Télécharger son CV ou le contacter",
            label: "CV & Contact",
            query: "Comment contacter Steve et télécharger son CV en PDF ?"
        }
    ],
    en: [
        {
            iconKey: "target",
            title: "Recruiter Summary",
            example: "Generate a role-tailored profile summary",
            label: "Recruiter Summary",
            query: "Recruiter Summary",
            fullWidth: true
        },
        {
            iconKey: "graduation",
            title: "Education & Master",
            example: "What is his Master's degree at Paris 8?",
            label: "Education & Master",
            query: "What is his education background and Master's degree at Paris 8?"
        },
        {
            iconKey: "briefcase",
            title: "Experience",
            example: "Tell me about Thales & Capgemini",
            label: "Experience",
            query: "Tell me about his professional experience at Thales and Capgemini"
        },
        {
            iconKey: "rocket",
            title: "AI & Data Projects",
            example: "What AI projects has he built?",
            label: "AI & Data Projects",
            query: "What AI, Data, and Deep Learning projects has he built?"
        },
        {
            iconKey: "wrench",
            title: "Skills",
            example: "What is his Python & RAG stack?",
            label: "Skills",
            query: "What are his technical skills in AI, Data, and software engineering?"
        },
        {
            iconKey: "award",
            title: "Certifications",
            example: "What certifications does he hold?",
            label: "Certifications",
            query: "What AI, Data, and language certifications does he hold?"
        },
        {
            iconKey: "file",
            title: "CV & Contact",
            example: "Download his CV or reach out",
            label: "CV & Contact",
            query: "How can I contact Steve and download his PDF CV?"
        }
    ]
};

let hasUserInteracted = false;
let showAllInitialPrompts = false;

function renderQuickChips(customPrompts = null) {
    if (!chatQuickChips) return;
    const lang = currentLang === 'en' ? 'en' : 'fr';
    const allPrompts = customPrompts || chatQuickPrompts[lang];
    const isConversationStarted = hasUserInteracted || Boolean(chatboxMessages && chatboxMessages.querySelector('.user-message'));

    chatQuickChips.innerHTML = '';
    chatQuickChips.classList.toggle('is-stack-mode', !isConversationStarted);
    chatQuickChips.classList.toggle('is-strip-mode', isConversationStarted);

    if (!isConversationStarted) {
        // À l'ouverture : seulement "Synthèse Recruteur" et "Projets IA & Data" (sauf si "Plus de questions" est ouvert)
        const primaryKeys = new Set(['target', 'rocket']);
        const visiblePrompts = showAllInitialPrompts
            ? allPrompts
            : allPrompts.filter(item => primaryKeys.has(item.iconKey));

        visiblePrompts.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const isFeatured = Boolean(item.fullWidth || item.iconKey === 'target');
            btn.className = 'chat-prompt-card' + (isFeatured ? ' is-featured' : '');

            const iconSpan = document.createElement('span');
            iconSpan.className = 'chat-prompt-icon';
            iconSpan.setAttribute('aria-hidden', 'true');
            iconSpan.innerHTML = resolvePromptIconSvg(item);

            const titleSpan = document.createElement('span');
            titleSpan.className = 'chat-prompt-title';
            titleSpan.textContent = stripLeadingEmoji(item.title || item.label);

            btn.appendChild(iconSpan);
            btn.appendChild(titleSpan);

            btn.addEventListener('click', () => {
                if (chatInput) {
                    chatInput.value = item.query;
                    sendMessage();
                }
            });
            chatQuickChips.appendChild(btn);
        });

        if (allPrompts.length > visiblePrompts.length || showAllInitialPrompts) {
            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'chat-prompts-toggle';
            toggleBtn.setAttribute('aria-expanded', showAllInitialPrompts ? 'true' : 'false');
            toggleBtn.textContent = showAllInitialPrompts
                ? (lang === 'en' ? 'Fewer questions' : 'Moins de questions')
                : (lang === 'en' ? 'More questions' : 'Plus de questions');

            toggleBtn.addEventListener('click', () => {
                showAllInitialPrompts = !showAllInitialPrompts;
                renderQuickChips(customPrompts);
            });
            chatQuickChips.appendChild(toggleBtn);
        }
        return;
    }

    // Après le premier message : une seule ligne de puces avec défilement horizontal
    allPrompts.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-chip-btn';

        const iconSpan = document.createElement('span');
        iconSpan.className = 'chat-chip-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.innerHTML = resolvePromptIconSvg(item);

        const labelSpan = document.createElement('span');
        labelSpan.textContent = stripLeadingEmoji(item.title || item.label);

        btn.appendChild(iconSpan);
        btn.appendChild(labelSpan);

        btn.addEventListener('click', () => {
            if (chatInput) {
                chatInput.value = item.query;
                sendMessage();
            }
        });
        chatQuickChips.appendChild(btn);
    });
}

function getAssistantWelcome() {
    if (currentLang === 'en') {
        return `Hello! I'm <strong>Steve's Portfolio Assistant</strong>.<br><br>Ask me anything about his <strong>AI &amp; Data Master's</strong>, his experience at <strong>Thales &amp; Capgemini</strong>, his <strong>projects</strong>, <strong>certifications</strong>, or <strong>CV</strong> — or pick a topic below!`;
    }
    return `Bonjour ! Je suis <strong>l'assistant virtuel de Steve</strong>.<br><br>Posez-moi vos questions sur son <strong>Master 2 IA</strong>, son alternance chez <strong>Thales</strong>, son stage chez <strong>Capgemini</strong>, ses <strong>projets</strong>, <strong>certifications</strong> ou son <strong>CV</strong>, ou cliquez sur une suggestion ci-dessous !`;
}

function renderWelcomeScreen() {
    if (!chatboxMessages) return;
    const isEn = currentLang === 'en';
    const welcome = document.createElement('div');
    welcome.id = 'chatWelcomeScreen';
    welcome.className = 'chat-welcome-screen';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'chat-welcome-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = `
        <svg class="rag-robot-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
            <circle class="rag-robot-antenna-dot" cx="32" cy="6" r="3" fill="#ffffff" />
            <rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
            <rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" />
            <rect class="rag-robot-eye" x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
            <rect class="rag-robot-eye" x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
            <path d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.7" />
        </svg>`;

    const titleEl = document.createElement('h4');
    titleEl.className = 'chat-welcome-title';
    titleEl.textContent = isEn
        ? "Welcome to Steve's RAG Agent"
        : "Bienvenue dans l'agent RAG de Steve";

    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'chat-welcome-subtitle';
    subtitleEl.textContent = isEn
        ? 'Ask any question about his background here'
        : "Posez ici n'importe quelle question sur son parcours";

    welcome.appendChild(iconWrap);
    welcome.appendChild(titleEl);
    welcome.appendChild(subtitleEl);
    chatboxMessages.appendChild(welcome);
}

function resetChatbox() {
    if (!chatboxMessages) return;
    hasUserInteracted = false;
    showAllInitialPrompts = false;
    chatboxMessages.innerHTML = '';
    renderWelcomeScreen();
    renderQuickChips();
}

let lastChatTopic = null;

const chatIntents = [
    {
        id: 'recruiter_synthesis',
        patterns: [/\bsynthese\b/, /\brecruteur\b/, /\brecruiter\b/, /\bsummary\b/, /\bposte cible\b/, /\badequation\b/],
        reply: (isEn) => isEn
            ? `<strong>AI Recruiter Synthesis</strong><br>Select a target role to generate a tailored summary of Steve's profile:<div class="chat-recruiter-roles"><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('ai-engineer')">AI / LLM Engineer</button><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('data-scientist')">Data Scientist</button><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('data-analyst')">Data Analyst / BI</button><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('fullstack')">Web Developer</button></div>`
            : `<strong>Synthèse Recruteur IA</strong><br>Choisissez un poste cible pour générer un résumé adapté du profil de Steve :<div class="chat-recruiter-roles"><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('ai-engineer')">Ingénieur IA / LLM</button><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('data-scientist')">Data Scientist</button><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('data-analyst')">Data Analyst / BI</button><button type="button" class="chat-recruiter-btn" onclick="selectRecruiterRole('fullstack')">Développeur Web</button></div>`
    },
    {
        id: 'thales',
        patterns: [/\bthales\b/, /\balternance\b/, /\bapprentice/],
        reply: (isEn) => isEn
            ? `<strong>Thales — Data &amp; AI Apprenticeship</strong><br><em>Oct. 2026 – Sept. 2027</em><br><br>Steve works as a Data &amp; AI Apprentice Engineer alongside his Master 2 in AI Engineering at Université Paris 8.<br><br><button class="chat-link-btn" onclick="scrollToSection('experience')">View Experience →</button>`
            : `<strong>Thales — Alternance Data &amp; IA</strong><br><em>05 oct. 2026 – 30 sept. 2027</em><br><br>Steve y réalise son alternance d'Ingénieur Data &amp; IA en parallèle de son Master 2 Ingénierie en Intelligence Artificielle (Paris 8).<br><br><button class="chat-link-btn" onclick="scrollToSection('experience')">Voir l'expérience Thales →</button>`,
        followUp: {
            fr: [
                { label: "🎓 Master 2 IA", query: "Quel est son Master ?" },
                { label: "💼 Stage Capgemini", query: "Parle-moi de son stage chez Capgemini" },
                { label: "🛠️ Compétences", query: "Quelles sont ses compétences ?" }
            ],
            en: [
                { label: "🎓 Master 2 AI", query: "What is his Master degree?" },
                { label: "💼 Capgemini Intern", query: "Tell me about Capgemini" },
                { label: "🛠️ Skills", query: "What are his skills?" }
            ]
        }
    },
    {
        id: 'capgemini',
        patterns: [/\bcapgemini\b/],
        reply: (isEn) => isEn
            ? `<strong>Capgemini — Data &amp; AI Automation Intern</strong><br><em>June – Sept. 2026</em><br><br>Steve worked on Data Engineering and AI-driven automation workflows during his internship at Capgemini.<br><br><button class="chat-link-btn" onclick="scrollToSection('experience')">View Experience →</button>`
            : `<strong>Capgemini — Stage Ingénieur Data &amp; Automatisation IA</strong><br><em>8 juin – 8 septembre 2026</em><br><br>Steve a travaillé sur l'ingénierie de la donnée et l'automatisation par IA lors de son stage chez Capgemini.<br><br><button class="chat-link-btn" onclick="scrollToSection('experience')">Voir le stage Capgemini →</button>`,
        followUp: {
            fr: [
                { label: "🏢 Alternance Thales", query: "Parle-moi de Thales" },
                { label: "🚀 Projets IA", query: "Quels projets a-t-il réalisés ?" }
            ],
            en: [
                { label: "🏢 Thales", query: "Tell me about Thales" },
                { label: "🚀 AI Projects", query: "What projects has he built?" }
            ]
        }
    },
    {
        id: 'who_is_steve',
        patterns: [/\bqui est steve\b/, /\bpresente.*steve\b/, /\bparle.*steve\b/, /\bwho is steve\b/, /\babout steve\b/, /\ba propos\b/, /\bprofil\b/, /\blocalisation\b/, /\bparis\b/, /\bhabite\b/, /\bou\s+est\b/],
        reply: (isEn) => isEn
            ? `<strong>${knowledgeBase.nom}</strong> is based in <strong>Paris (Île-de-France)</strong>.<br><br>• <strong>Education:</strong> Master 2 in AI Engineering at Université Paris 8 (expected Sept. 2027)<br>• <strong>Current role:</strong> Data &amp; AI Apprentice at <strong>Thales</strong><br>• <strong>Past internships:</strong> <strong>Capgemini</strong> (2026), <strong>TiqTec</strong> (2025)<br><br><button class="chat-link-btn" onclick="scrollToSection('about')">About Steve →</button>`
            : `<strong>${knowledgeBase.nom}</strong> est basé à <strong>Paris (Île-de-France)</strong>.<br><br>• <strong>Formation :</strong> Master 2 Ingénierie en Intelligence Artificielle à l'Université Paris 8 (diplôme prévu sept. 2027)<br>• <strong>Poste actuel :</strong> Alternant Data &amp; IA chez <strong>Thales</strong><br>• <strong>Expériences passées :</strong> <strong>Capgemini</strong> (2026), <strong>TiqTec</strong> (2025)<br><br><button class="chat-link-btn" onclick="scrollToSection('about')">Voir À propos →</button>`
    },
    {
        id: 'education',
        patterns: [/\bmaster\b/, /\bformation\w*/, /\betude\w*/, /\bdiplome\w*/, /\bparis\s*8\b/, /\buniversite\w*/, /\bparcours\b/, /\beducation\b/, /\bdegree\w*/, /\bbts\b/, /\blicence\b/, /\bbac\b/, /\becole\w*/],
        reply: (isEn) => isEn
            ? `<strong>Education &amp; Master's Degree:</strong><br>• <strong>2026 – 2027:</strong> Master 2 in Artificial Intelligence Engineering — Université Paris 8 <em>(graduation expected Sept. 2027)</em><br>• <strong>2025 – 2026:</strong> Master 1 Computer Science &amp; Big Data — Paris 8<br>• <strong>2024 – 2025:</strong> Bachelor's degree (Licence)<br>• <strong>2022 – 2024:</strong> BTS<br><br><button class="chat-link-btn" onclick="scrollToSection('formations')">View Education →</button>`
            : `<strong>Parcours universitaire :</strong><br>• <strong>2026 – 2027 :</strong> Master 2 Ingénierie en Intelligence Artificielle — Université Paris 8 <em>(diplôme prévu en sept. 2027)</em><br>• <strong>2025 – 2026 :</strong> Master 1 Informatique &amp; Big Data — Paris 8<br>• <strong>2024 – 2025 :</strong> Licence<br>• <strong>2022 – 2024 :</strong> BTS<br><br><button class="chat-link-btn" onclick="scrollToSection('formations')">Voir les formations →</button>`
    },
    {
        id: 'experience',
        patterns: [/\bexperience\w*/, /\btiqtec\b/, /\bstreamvision\b/, /\bdiocese\b/, /\bstage\w*/, /\bemploi\w*/, /\btravail\w*/, /\bintern\w*/, /\bcareer\b/, /\bposte\w*/],
        reply: (isEn) => {
            const list = knowledgeBase.experiences.map(e => `• ${isEn ? e.en : e.fr}`).join('<br>');
            return isEn
                ? `<strong>Professional Experience:</strong><br>${list}<br><br><button class="chat-link-btn" onclick="scrollToSection('experience')">View Experience →</button>`
                : `<strong>Expériences professionnelles :</strong><br>${list}<br><br><button class="chat-link-btn" onclick="scrollToSection('experience')">Voir les expériences →</button>`;
        }
    },
    {
        id: 'skills',
        patterns: [/\bcompetence\w*/, /\bskill\w*/, /\btechno\w*/, /\blangage\w*/, /\bpython\b/, /\bsql\b/, /\bnosql\b/, /\bpower\s*bi\b/, /\bmachine\s*learning\b/, /\bdeep\s*learning\b/, /\bbig\s*data\b/, /\boutil\w*/, /\bstack\b/, /\bmaitrise\w*/, /\bframework\w*/, /\bjavascript\b/, /\bhtml\b/, /\bcss\b/, /\bgit\b/, /\bia\b/, /\bai\b/],
        reply: (isEn) => isEn
            ? `<strong>Technical Stack:</strong><br>• <strong>AI &amp; Data:</strong> ${knowledgeBase.competences.iaData.join(', ')}<br>• <strong>Web &amp; Tools:</strong> ${knowledgeBase.competences.webDev.join(', ')}<br><br><button class="chat-link-btn" onclick="scrollToSection('skills')">View Skills →</button>`
            : `<strong>Compétences techniques :</strong><br>• <strong>IA &amp; Data :</strong> ${knowledgeBase.competences.iaData.join(', ')}<br>• <strong>Web &amp; Outils :</strong> ${knowledgeBase.competences.webDev.join(', ')}<br><br><button class="chat-link-btn" onclick="scrollToSection('skills')">Voir les compétences →</button>`
    },
    {
        id: 'projects',
        patterns: [/\bprojet\w*/, /\brealisation\w*/, /\btravaux\b/, /\bcnn\b/, /\bdashboard\w*/, /\bsuperkart\b/, /\bmeteo\b/, /\bagent\b/, /\bproject\w*/, /\bportfolio\b/, /\bdemo\w*/, /\bandroid\b/, /\bjeu\b/],
        reply: (isEn) => isEn
            ? `<strong>Featured Projects:</strong><br>• <strong>AI &amp; Deep Learning:</strong> CNN image classification in Python, Catholic AI Agent, CV Analyzer<br>• <strong>Data &amp; BI:</strong> Power BI &amp; API Dashboards (Economy, Employment, Health, Astronomy, Weather)<br>• <strong>Web &amp; Apps:</strong> Android Studio app, SuperKart 3D game, E-commerce &amp; interactive sites<br><br><button class="chat-link-btn" onclick="scrollToSection('projects')">Explore Projects →</button>`
            : `<strong>Projets phares :</strong><br>• <strong>IA &amp; Deep Learning :</strong> Réseaux de Neurones Convolutifs (CNN) en Python, Agent IA, Analyseur de CV<br>• <strong>Data &amp; BI :</strong> Dashboards (Économie, Emploi, Santé, Astronomie, Météo API, Power BI)<br>• <strong>Web &amp; Apps :</strong> Application Android Studio, SuperKart 3D, sites web interactifs<br><br><button class="chat-link-btn" onclick="scrollToSection('projects')">Voir les projets →</button>`
    },
    {
        id: 'certifications',
        patterns: [/\bcertif\w*/, /\bcisco\b/, /\bpix\b/, /\btoeic\b/, /\bket\b/, /\bcaces\b/, /\bclaude\b/, /\bbadge\w*/],
        reply: (isEn) => {
            const certs = knowledgeBase.certifications.map(c => `• ${c}`).join('<br>');
            return isEn
                ? `<strong>Certifications:</strong><br>${certs}<br><br><button class="chat-link-btn" onclick="scrollToSection('certifications')">View Certifications →</button>`
                : `<strong>Certifications obtenues :</strong><br>${certs}<br><br><button class="chat-link-btn" onclick="scrollToSection('certifications')">Voir les certifications →</button>`;
        }
    },
    {
        id: 'cv',
        patterns: [/\bcv\b/, /\bresume\b/, /\bcurriculum\b/, /\btelecharg\w*/, /\bdownload\w*/, /\bpdf\b/],
        reply: (isEn) => isEn
            ? `You can download Steve's latest CV directly here:<br><br><a class="chat-link-btn" href="CV_Steve_ANTON_NELCON.pdf" download="CV_ANTONNELCON_Steve.pdf">📄 Download CV (PDF)</a>`
            : `Vous pouvez télécharger le CV de Steve directement ici :<br><br><a class="chat-link-btn" href="CV_Steve_ANTON_NELCON.pdf" download="CV_ANTONNELCON_Steve.pdf">📄 Télécharger le CV (PDF)</a>`
    },
    {
        id: 'contact',
        patterns: [/\bcontact\w*/, /\bemail\w*/, /\bmail\b/, /\bjoindre\b/, /\becrire\b/, /\bgithub\b/, /\blinkedin\b/, /\bdisponib\w*/, /\bdispo\b/, /\bhire\b/, /\btelephone\b/, /\bphone\b/],
        reply: (isEn) => isEn
            ? `<strong>Contact Steve:</strong><br>• <strong>Email:</strong> ${knowledgeBase.contact.email}<br>• <strong>LinkedIn:</strong> ${knowledgeBase.contact.linkedin}<br>• <strong>GitHub:</strong> ${knowledgeBase.contact.github}<br><br><button class="chat-link-btn" onclick="scrollToSection('contact')">Go to Contact →</button>`
            : `<strong>Contacter Steve :</strong><br>• <strong>Email :</strong> ${knowledgeBase.contact.email}<br>• <strong>LinkedIn :</strong> ${knowledgeBase.contact.linkedin}<br>• <strong>GitHub :</strong> ${knowledgeBase.contact.github}<br><br><button class="chat-link-btn" onclick="scrollToSection('contact')">Aller à Contact →</button>`
    },
    {
        id: 'how_are_you',
        patterns: [/\bcomment vas[- ]tu\b/, /\bcomment tu vas\b/, /\bca va\b/, /\btu vas bien\b/, /\bcomment allez[- ]vous\b/, /\bhow are you\b/, /\bhow'?s it going\b/, /\bwhat'?s up\b/],
        reply: (isEn) => isEn
            ? `I'm doing great, thanks for asking! I'm ready to help you explore <strong>Steve's portfolio</strong>. Would you like to see his <strong>Master 2 in AI</strong>, his <strong>Thales &amp; Capgemini experience</strong>, or his <strong>projects</strong>?`
            : `Je vais très bien, merci de demander ! Je suis prêt à vous faire découvrir le portfolio de <strong>Steve</strong>. Voulez-vous explorer son <strong>Master 2 IA</strong>, ses expériences chez <strong>Thales &amp; Capgemini</strong> ou ses <strong>projets</strong> ?`
    },
    {
        id: 'need_help',
        patterns: [/\bbesoin d'aide\b/, /\baide[- ]moi\b/, /\bpeux[- ]tu m'aider\b/, /\bpourriez[- ]vous m'aider\b/, /\bcomment ca marche\b/, /\bje suis perdu\b/, /\bque peux[- ]tu faire\b/, /\bhelp me\b/, /\bneed help\b/, /\bwhat can you do\b/, /\baide\b/, /\bhelp\b/],
        reply: (isEn) => isEn
            ? `Of course! Here is how I can help you:<br>• <strong>Education:</strong> Master 2 AI Engineering (Paris 8, expected Sept. 2027)<br>• <strong>Experience:</strong> Thales, Capgemini, TiqTec, StreamVision<br>• <strong>Projects &amp; Skills:</strong> AI, Deep Learning, Data, Power BI, Web<br>• <strong>CV &amp; Contact:</strong> Direct PDF download &amp; email/LinkedIn<br><br>Click any suggestion below or type your question!`
            : `Bien sûr, je suis là pour ça ! Je peux vous renseigner sur :<br>• <strong>Son parcours :</strong> Master 2 IA (Paris 8, diplôme prévu sept. 2027)<br>• <strong>Ses expériences :</strong> Thales, Capgemini, TiqTec, StreamVision<br>• <strong>Ses projets &amp; compétences :</strong> IA, Deep Learning, Data, Power BI, Web<br>• <strong>Son CV &amp; contact :</strong> Téléchargement PDF, email, LinkedIn, GitHub<br><br>Cliquez sur un bouton ci-dessous ou posez-moi directement votre question !`
    },
    {
        id: 'recruiter_fit',
        patterns: [/\bpourquoi\b.*\b(steve|recruter|choisir|lui)\b/, /\bqualite\w*/, /\bpoint\w* fort\w*/, /\batout\w*/, /\bmotivation\w*/, /\bwhy hire\b/, /\bstrength\w*/],
        reply: (isEn) => isEn
            ? `<strong>Why Steve?</strong><br>• <strong>Solid academic &amp; practical background:</strong> Master 2 in AI Engineering + real-world experience at <strong>Thales</strong> and <strong>Capgemini</strong><br>• <strong>Dual profile:</strong> AI/Data Science (Python, CNN, Big Data, Power BI) &amp; Web Engineering<br>• <strong>Leadership &amp; commitment:</strong> Class representative and active volunteer since 2024.`
            : `<strong>Les points forts de Steve :</strong><br>• <strong>Double compétence terrain :</strong> Master 2 IA (Paris 8) combiné à des expériences concrètes chez <strong>Thales</strong> et <strong>Capgemini</strong><br>• <strong>Profil complet :</strong> Data/IA (Python, CNN, Big Data, Power BI) + Développement Web<br>• <strong>Engagement :</strong> Délégué de classe et bénévole actif depuis 2024.`
    },
    {
        id: 'languages_spoken',
        patterns: [/\blangue\w*/, /\banglais\b/, /\bfrancais\b/, /\bbilingue\b/, /\benglish\b/, /\bfrench\b/],
        reply: (isEn) => isEn
            ? `<strong>Languages:</strong><br>• <strong>French:</strong> Native<br>• <strong>English:</strong> Technical &amp; professional proficiency (TOEIC &amp; Cambridge KET certified).`
            : `<strong>Langues parlées :</strong><br>• <strong>Français :</strong> Langue maternelle<br>• <strong>Anglais :</strong> Niveau professionnel et technique (certifié TOEIC &amp; Cambridge KET).`
    },
    {
        id: 'hobbies_interests',
        patterns: [/\bloisir\w*/, /\bpassion\w*/, /\binteret\w*/, /\bsport\w*/, /\bbenevol\w*/, /\btennis\b/, /\bbadminton\b/, /\bjeux?\b/, /\bhobb\w*/],
        reply: (isEn) => isEn
            ? `<strong>Interests &amp; Volunteering:</strong><br>• <strong>Volunteering:</strong> Youth activities &amp; supervision at the Diocese of Saint-Denis / Nanterre since Sept. 2024<br>• <strong>Sports:</strong> Tennis and Badminton<br>• <strong>Video Games:</strong> Passion for gaming &amp; 3D web games.<br><br><button class="chat-link-btn" onclick="scrollToSection('interests')">View Interests →</button>`
            : `<strong>Centres d'intérêt :</strong><br>• <strong>Bénévolat :</strong> Encadrement et animation de jeunes au Diocèse depuis septembre 2024<br>• <strong>Sports :</strong> Tennis et Badminton en club<br>• <strong>Jeux vidéo :</strong> Passion pour le gaming et la création de mini-jeux 3D.<br><br><button class="chat-link-btn" onclick="scrollToSection('interests')">Voir les centres d'intérêt →</button>`
    },
    {
        id: 'identity',
        patterns: [/\bqui es[- ]tu\b/, /\bqui etes[- ]vous\b/, /\bc'est quoi\b/, /\bwho are you\b/, /\bassistant\b/, /\bbot\b/],
        reply: (isEn) => isEn
            ? `I'm <strong>Steve's AI Portfolio Assistant</strong>. Ask me about his Master 2 in AI, Thales/Capgemini experience, skills, projects, certifications, or CV!`
            : `Je suis <strong>l'assistant virtuel du portfolio de Steve</strong>. Demandez-moi des infos sur son Master 2 IA, Thales, Capgemini, ses compétences, projets, certifications ou son CV !`
    },
    {
        id: 'greeting',
        patterns: [/^(bonjour|salut|hello|hey|hi|coucou|bonsoir)\b/, /\b(bonjour|salut|hello|hey|coucou|bonsoir)\b/],
        reply: (isEn) => isEn
            ? `Hello! Welcome to <strong>${knowledgeBase.nom}</strong>'s portfolio. How can I help you explore his profile today?`
            : `Bonjour ! Ravi de vous accueillir sur le portfolio de <strong>${knowledgeBase.nom}</strong>. Que souhaitez-vous découvrir ?`
    },
    {
        id: 'thanks',
        patterns: [/\bmerci\w*/, /\bthanks?\b/, /\bthank you\b/, /\bcool\b/, /\bsuper\b/, /\bgenial\b/, /\bparfait\b/, /\btop\b/],
        reply: (isEn) => isEn
            ? `You're welcome! Let me know if you need anything else.`
            : `Avec plaisir ! N'hésitez pas si vous avez d'autres questions sur le profil de Steve.`
    },
    {
        id: 'bye',
        patterns: [/\bau revoir\b/, /\bbye\b/, /\ba bientot\b/, /\bciao\b/, /\bgoodbye\b/],
        reply: (isEn) => isEn
            ? `Goodbye! Thanks for visiting Steve's portfolio.`
            : `Au revoir et merci pour votre visite sur le portfolio de Steve !`
    }
];

function getBotResponse(userMessage) {
    const msg = normalizeChatText(userMessage);
    const isEn = currentLang === 'en' || /\b(what|who|how|where|why|need|help|tell me|skills|projects|education|experience|download|contact him|recruiter|summary)\b/.test(msg);

    // Gérer les relances contextuelles ("plus de détails", "et ensuite", etc.)
    if (lastChatTopic && /\b(plus|detail\w*|encore|more|suite)\b/.test(msg)) {
        if (lastChatTopic === 'experience') {
            return chatIntents.find(i => i.id === 'thales').reply(isEn);
        }
        if (lastChatTopic === 'education') {
            return chatIntents.find(i => i.id === 'skills').reply(isEn);
        }
    }

    // Scoring multi-intentions
    const scored = chatIntents.map(intent => {
        let score = 0;
        for (const regex of intent.patterns) {
            if (regex.test(msg)) score += 1;
        }
        // Bonus si intention spécifique (thales, capgemini, cv, contact)
        if (score > 0 && ['thales', 'capgemini', 'who_is_steve', 'cv'].includes(intent.id)) {
            score += 0.5;
        }
        return { intent, score };
    }).filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
        const primary = scored[0].intent;
        lastChatTopic = primary.id;

        if (primary.followUp) {
            renderQuickChips(primary.followUp[isEn ? 'en' : 'fr']);
        } else {
            renderQuickChips();
        }

        // Si l'utilisateur combine explicitement CV + Contact (ex: chip "CV & Contact")
        if (scored.length >= 2 && scored.some(s => s.intent.id === 'cv') && scored.some(s => s.intent.id === 'contact')) {
            const cvReply = chatIntents.find(i => i.id === 'cv').reply(isEn);
            const contactReply = chatIntents.find(i => i.id === 'contact').reply(isEn);
            return `${contactReply}<br><br>${cvReply}`;
        }

        return primary.reply(isEn);
    }

    // Fallback intelligent
    renderQuickChips();
    return isEn
        ? `I didn't quite catch that, but I can tell you about Steve's <strong>Master 2 in AI</strong>, his experience at <strong>Thales &amp; Capgemini</strong>, his <strong>projects</strong>, <strong>skills</strong>, <strong>certifications</strong>, or <strong>CV</strong>. Try one of the quick buttons below!`
        : `Je ne suis pas sûr de comprendre cette question, mais je peux vous renseigner sur son <strong>Master 2 IA</strong>, son parcours chez <strong>Thales &amp; Capgemini</strong>, ses <strong>projets</strong>, ses <strong>compétences</strong>, ses <strong>certifications</strong> ou son <strong>CV</strong>. Cliquez sur une suggestion ci-dessous !`;
}

// Ouvrir/Fermer/Réinitialiser la chatbox
if (chatboxToggle && chatbox) {
    chatboxToggle.addEventListener('click', () => {
        chatbox.classList.toggle('hidden');
        const chatNotifBadge = document.getElementById('chatNotifBadge');
        if (chatNotifBadge) chatNotifBadge.classList.add('hidden');
    });
}

if (chatboxClose && chatbox) {
    chatboxClose.addEventListener('click', () => {
        chatbox.classList.add('hidden');
    });
}

if (chatboxReset) {
    chatboxReset.addEventListener('click', resetChatbox);
}

if (chatboxResize && chatbox) {
    chatboxResize.addEventListener('click', () => {
        const isExpanded = chatbox.classList.toggle('expanded');
        chatboxResize.textContent = isExpanded ? '⤡' : '⤢';
        chatboxResize.title = isExpanded ? 'Réduire' : 'Agrandir';
        if (isExpanded) {
            xOffset = 0;
            yOffset = 0;
            chatbox.style.transform = '';
        }
    });
}

// Fonctions de déplacement pour la chatbox
function dragStart(e) {
    if (chatboxHeader && (e.target === chatboxHeader || e.target.closest('.chatbox-header'))) {
        if (
            e.target === chatboxClose || e.target.closest('.close-button') ||
            e.target === chatboxReset || e.target.closest('.reset-button') ||
            e.target === chatboxResize || e.target.closest('.resize-button')
        ) {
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

function dragEnd() {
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

if (chatboxHeader) {
    chatboxHeader.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    chatboxHeader.addEventListener('touchstart', dragStart);
    document.addEventListener('touchmove', drag);
    document.addEventListener('touchend', dragEnd);

    chatboxHeader.style.cursor = 'grab';
}

function createMessageActionsBar(messageTextEl) {
    const isEn = currentLang === 'en';
    const bar = document.createElement('div');
    bar.className = 'msg-actions-bar';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'msg-action-btn msg-copy-btn';
    copyBtn.setAttribute('aria-label', isEn ? 'Copy response' : 'Copier la réponse');
    const copyLabel = isEn ? 'Copy' : 'Copier';
    const copiedLabel = isEn ? 'Copied!' : 'Copié !';
    copyBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg><span>${copyLabel}</span>`;

    copyBtn.addEventListener('click', () => {
        const clone = messageTextEl.cloneNode(true);
        clone.querySelectorAll('.rag-sources-bar, .msg-actions-bar').forEach(el => el.remove());
        const plainText = (clone.innerText || clone.textContent || '').trim();
        const doneCopy = () => {
            copyBtn.classList.add('is-copied');
            const span = copyBtn.querySelector('span');
            if (span) span.textContent = copiedLabel;
            setTimeout(() => {
                copyBtn.classList.remove('is-copied');
                if (span) span.textContent = copyLabel;
            }, 1600);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(plainText).then(doneCopy).catch(() => doneCopy());
        } else {
            const ta = document.createElement('textarea');
            ta.value = plainText;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            ta.remove();
            doneCopy();
        }
    });

    const THUMB_UP_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>';
    const THUMB_DOWN_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z"/></svg>';

    const feedbackGroup = document.createElement('div');
    feedbackGroup.className = 'msg-feedback-group';

    const makeFeedbackBtn = (type, svgIcon, label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'msg-action-btn msg-feedback-btn';
        btn.innerHTML = svgIcon;
        btn.title = label;
        btn.setAttribute('aria-label', label);
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
            const wasActive = btn.classList.contains('is-active');
            feedbackGroup.querySelectorAll('.msg-feedback-btn').forEach(b => {
                b.classList.remove('is-active');
                b.setAttribute('aria-pressed', 'false');
            });
            if (!wasActive) {
                btn.classList.add('is-active');
                btn.setAttribute('aria-pressed', 'true');
                try {
                    const log = JSON.parse(localStorage.getItem('rag_feedback_log') || '[]');
                    log.push({ type, at: new Date().toISOString() });
                    localStorage.setItem('rag_feedback_log', JSON.stringify(log.slice(-50)));
                } catch (e) {}
            }
        });
        return btn;
    };

    feedbackGroup.appendChild(makeFeedbackBtn('up', THUMB_UP_SVG, isEn ? 'Helpful response' : 'Réponse utile'));
    feedbackGroup.appendChild(makeFeedbackBtn('down', THUMB_DOWN_SVG, isEn ? 'Needs improvement' : 'Réponse à améliorer'));

    bar.appendChild(copyBtn);
    bar.appendChild(feedbackGroup);
    return bar;
}

function streamHtmlIntoElement(targetEl, html, onComplete) {
    const prefersReduced =
        document.body.classList.contains('a11y-reduced-motion') ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
        targetEl.innerHTML = html;
        if (onComplete) onComplete();
        return;
    }

    const temp = document.createElement('div');
    temp.innerHTML = html;

    // Extraire les nœuds à révéler progressivement (en gardant les barres d'action/sources pour la fin)
    const deferredNodes = [];
    Array.from(temp.querySelectorAll('.rag-sources-bar, .rag-mini-card, .rag-action-row')).forEach(el => {
        el.classList.add('rag-stream-hidden');
        deferredNodes.push(el);
    });

    const textSteps = [];
    function cloneAndCollect(srcNode, destParent) {
        if (srcNode.nodeType === Node.TEXT_NODE) {
            const text = srcNode.textContent || '';
            if (!text.trim()) {
                destParent.appendChild(document.createTextNode(text));
                return;
            }
            const tNode = document.createTextNode('');
            destParent.appendChild(tNode);
            const words = text.split(/(\s+)/);
            textSteps.push({ node: tNode, words, index: 0 });
            return;
        }
        if (srcNode.nodeType === Node.ELEMENT_NODE) {
            const clone = srcNode.cloneNode(false);
            destParent.appendChild(clone);
            Array.from(srcNode.childNodes).forEach(child => cloneAndCollect(child, clone));
        }
    }

    targetEl.innerHTML = '';
    Array.from(temp.childNodes).forEach(child => cloneAndCollect(child, targetEl));

    if (textSteps.length === 0) {
        deferredNodes.forEach(n => n.classList.remove('rag-stream-hidden'));
        targetEl.querySelectorAll('.rag-stream-hidden').forEach(n => n.classList.remove('rag-stream-hidden'));
        if (onComplete) onComplete();
        return;
    }

    let stepIdx = 0;
    const wordsPerTick = textSteps.reduce((acc, s) => acc + s.words.length, 0) > 140 ? 3 : 2;

    const timer = setInterval(() => {
        let count = 0;
        while (stepIdx < textSteps.length && count < wordsPerTick) {
            const step = textSteps[stepIdx];
            if (step.index < step.words.length) {
                step.node.textContent += step.words[step.index];
                step.index += 1;
                if (step.words[step.index - 1].trim()) count += 1;
            } else {
                stepIdx += 1;
            }
        }

        if (chatboxMessages) {
            chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
        }

        if (stepIdx >= textSteps.length) {
            clearInterval(timer);
            targetEl.querySelectorAll('.rag-stream-hidden').forEach(el => {
                el.classList.remove('rag-stream-hidden');
            });
            if (chatboxMessages) {
                chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
            }
            if (onComplete) onComplete();
        }
    }, 22);
}

// Ajouter un message (protection XSS sur les messages utilisateur)
function addMessage(text, isUser = false, stream = false) {
    if (!chatboxMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    if (isUser) {
        avatar.textContent = '👤';
    } else {
        avatar.innerHTML = '<svg class="rag-robot-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" /><circle class="rag-robot-antenna-dot" cx="32" cy="6" r="3" fill="#ffffff" /><rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" /><rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" /><rect class="rag-robot-eye" x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" /><rect class="rag-robot-eye" x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" /><path d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.7" /></svg>';
    }

    const content = document.createElement('div');
    content.className = 'message-content';

    const timestamp = document.createElement('div');
    timestamp.className = 'message-timestamp';
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    timestamp.textContent = `${hours}:${minutes}`;
    content.appendChild(timestamp);

    const messageText = document.createElement('div');
    content.appendChild(messageText);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatboxMessages.appendChild(messageDiv);

    if (isUser) {
        messageText.textContent = text;
        chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
        return;
    }

    const appendActions = () => {
        const actionsBar = createMessageActionsBar(messageText);
        const sourcesBar = messageText.querySelector('.rag-sources-bar');
        if (sourcesBar) {
            actionsBar.classList.add('is-in-sources');
            sourcesBar.appendChild(actionsBar);
        } else {
            content.appendChild(actionsBar);
        }
        chatboxMessages.scrollTop = chatboxMessages.scrollHeight;
    };

    if (stream) {
        streamHtmlIntoElement(messageText, text, appendActions);
    } else {
        messageText.innerHTML = text;
        appendActions();
    }
}

function showTypingIndicator() {
    if (!chatboxMessages) return;
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar"><svg class="rag-robot-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" /><circle class="rag-robot-antenna-dot" cx="32" cy="6" r="3" fill="#ffffff" /><rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" /><rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" /><rect class="rag-robot-eye" x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" /><rect class="rag-robot-eye" x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" /><path d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.7" /></svg></div>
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
    if (!message) return;

    hasUserInteracted = true;
    chatInput.value = '';

    const submitFlow = () => {
        addMessage(message, true);
        showTypingIndicator();

        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(message);
            addMessage(response, false, true);
        }, 420);
    };

    const welcomeEl = document.getElementById('chatWelcomeScreen');
    if (welcomeEl) {
        const prefersReduced =
            document.body.classList.contains('a11y-reduced-motion') ||
            (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

        if (prefersReduced) {
            welcomeEl.remove();
            submitFlow();
        } else {
            welcomeEl.classList.add('is-leaving');
            setTimeout(() => {
                if (welcomeEl.parentNode) welcomeEl.remove();
                submitFlow();
            }, 200);
        }
    } else {
        submitFlow();
    }
}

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

// Initialisation de l'assistant au chargement + masquage des boutons flottants quand le chat est ouvert
function syncFloatingControlsWithChatbox() {
    if (!chatbox) return;
    const isOpen = !chatbox.classList.contains('hidden');
    document.body.classList.toggle('chatbox-is-open', isOpen);
}

document.addEventListener('DOMContentLoaded', () => {
    resetChatbox();
    syncFloatingControlsWithChatbox();
    if (chatbox && typeof MutationObserver !== 'undefined') {
        const chatObserver = new MutationObserver(syncFloatingControlsWithChatbox);
        chatObserver.observe(chatbox, { attributes: true, attributeFilter: ['class'] });
    }
});

// Boutons flottants GitHub et Email
const githubBtn = document.createElement("a");
githubBtn.id = "github-btn";
githubBtn.href = "https://github.com/an-Steve";
githubBtn.target = "_blank";
githubBtn.rel = "noopener noreferrer";
githubBtn.setAttribute("aria-label", "Voir mon profil GitHub");
githubBtn.setAttribute("aria-haspopup", "dialog");
githubBtn.setAttribute("aria-expanded", "false");
githubBtn.setAttribute("aria-controls", "githubPreviewCard");
githubBtn.innerHTML = '<i class="fab fa-github" aria-hidden="true"></i>';
document.body.appendChild(githubBtn);

const mailBtn = document.createElement("a");
mailBtn.id = "mail-btn";
mailBtn.href = "mailto:antonsteve05@gmail.com";
mailBtn.setAttribute("aria-label", "Email");
mailBtn.innerHTML = '<i class="fas fa-envelope"></i>';
document.body.appendChild(mailBtn);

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
        'floating-sections-title': 'Sections',
        
        // Hero section
        'hero-title': 'Steve ANTON NELCON',
        'hero-subtitle': 'Étudiant en Big Data & IA',
        'btn-projects': 'Voir mes projets',
        'btn-contact': 'Me contacter',
        'btn-cv': 'Télécharger mon CV',
        'btn-rag': 'Agent IA RAG',
        'btn-video-pres': 'Voir la présentation vidéo',
        'rag-fab-label': 'Agent RAG',
        'rag-preview-title': 'Bienvenue dans l\'agent RAG de Steve',
        'rag-preview-sub': 'Posez vos questions sur son parcours',
        'rag-preview-cta': 'Discuter',
        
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
        'exp-missions-hint': '<i class="fas fa-hand-pointer" aria-hidden="true"></i> Cliquez sur une mission pour en savoir plus',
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
        "stress": "Gestion du stress",
        "caces": "CACES",
        "rigor": "Rigueur & rapidité",
        "teamwork": "Travail en équipe",
        "night": "Travail de nuit (les samedis de 19h à 3h)",
        "leadership": "Leadership",
        "skill-animation": "Animation",
        "skill-encadrement": "Encadrement enfants",
        "skill-organisation": "Organisation d'événements",
        "skill-communication": "Communication",
        "skill-creativite": "Créativité",
        "skill-equipe": "Esprit d'équipe",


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
        'project-ml-video': 'Regarder la vidéo',
        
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
        'project-jobmatch-title': 'Recommandation d\'offres par analyse sémantique de CV',
        'project-jobmatch-desc':  'Système de matching sémantique et explicable entre CV et offres d\'emploi, avec recherche hybride, reranking et génération de lettres de motivation.',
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
        'personal-multiagents-title': 'Plateforme Multi-Agents IA',
        'personal-multiagents-desc': 'Plateforme multi-agents orchestrée par LangGraph avec outils MCP, API FastAPI (SSE), RAG Hybride (ChromaDB + BM25) et interface React + TypeScript + Mermaid pour la synthèse et l’analyse d’articles.',
        'personal-multiagents-prerequisites': 'Prérequis : Git, Python 3.11+ et Node.js 20+ (Ollama ou clé OpenAI en option). Cloner puis lancer le backend et le frontend :',
        'personal-multiagents-open': 'Ouvrir http://localhost:5173/',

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
        'contact-info-github': 'GitHub',
        'master-pending': 'En cours — Obtention prévue en septembre 2027',
        'exp-tiqtec-report': 'Voir le rapport de stage',
        'chat-title': 'Agent IA RAG de Steve',
        'chat-status': 'En ligne • Portfolio',
        'chat-input-placeholder': 'Posez une question sur le portfolio...',
        'ai-search-btn': 'Rechercher...',
        'ai-cmd-placeholder': 'Rechercher un projet, une compétence (RAG, Python, Thales, CV...)',
        'ai-cmd-hint': '↑↓ naviguer • Entrée ouvrir • Échap fermer',
        'ai-help-placeholder': 'Rechercher une action ou un raccourci...',
        'ai-help-hint': '↑↓ naviguer • Entrée exécuter • Échap fermer',
        'ai-help-title': "Centre d'aide",
        'ai-help-subtitle': 'Personnalise ton affichage et navigue rapidement',
        'ai-help-reset-all': 'Tout réinitialiser',
        'hero-badge-role': 'Ingénieur Data & IA',
        'hero-badge-cdi': 'Recherche CDI • Oct. 2027',
        'cv-pill-label': 'Mon CV',
        'cv-preview-title': 'Mon CV',
        'cv-preview-sub': 'Mis à jour : Décembre 2026 • PDF',
        'cv-btn-view': 'Voir',
        'cv-btn-download': 'Télécharger',
        'cv-btn-close': 'Fermer',
        'cv-zoom-hint': 'Cliquer pour agrandir',
        'gh-stat-repos': 'Projets',
        'gh-stat-langs': 'Langages',
        'gh-stat-top': 'Langage principal',
        'gh-stat-recent': 'Mises à jour récentes',
        'gh-center-repos': 'dépôts',
        'gh-view-all-repos': 'Voir tous mes dépôts',
        'gh-auto-note': 'Données GitHub • mises à jour automatiquement',
        'extra-info-title': 'Informations supplémentaires',
        'extra-interests-title': "Centres d'intérêt",
        'extra-langs-title': 'Langues',
        'extra-qualities-title': 'Qualités',
        'extra-certs-title': 'Certifications',
        'radar-self-eval': 'Auto-évaluation',
        'radar-goal-label': 'Objectif',
        'radar-show-goal': 'Voir mon objectif',
        
        // Footer
        'footer-text': '© 2027 Steve ANTON NELCON.',
        'footer-eyebrow': 'Portfolio personnel',
        'footer-role': 'Big Data · Intelligence Artificielle',
        'footer-status': 'Master 2 IA & Big Data · Alternant Thales',
        'footer-contact-title': 'Me contacter',
        'footer-top': 'Haut de page',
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
        'floating-sections-title': 'Sections',
        
        // Hero section
        'hero-title': 'Steve ANTON NELCON',
        'hero-subtitle': 'Big Data & AI Student',
        'btn-projects': 'View my projects',
        'btn-contact': 'Contact me',
        'btn-cv': 'Download my CV',
        'btn-rag': 'RAG AI Agent',
        'btn-video-pres': 'Watch video presentation',
        'rag-fab-label': 'RAG Agent',
        'rag-preview-title': 'Welcome to Steve\'s RAG Agent',
        'rag-preview-sub': 'Ask questions about his background',
        'rag-preview-cta': 'Chat',
        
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
        'exp-missions-hint': '<i class="fas fa-hand-pointer" aria-hidden="true"></i> Click on a mission to learn more',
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
        "leadership": "Leadership",
        "stress": "Stress management",
        "caces": "Forklift certification",
        "rigor": "Accuracy & speed",
        "teamwork": "Teamwork",
        "night": "Night shift work (Saturday from 7pm to 3am)",
        "skill-animation": "Animation",
        "skill-encadrement": "Child supervision",
        "skill-organisation": "Event organization",
        "skill-communication": "Communication",
        "skill-creativite": "Creativity",
        "skill-equipe": "Team spirit",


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
        'project-ml-video': 'Watch the video',
        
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
        'project-jobmatch-title': 'Semantic Resume-to-Job Recommendation',
        'project-jobmatch-desc':  'Explainable semantic matching system between resumes and job offers, featuring hybrid search, reranking, and cover letter generation.',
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
        'personal-multiagents-title': 'Multi-Agent AI Platform',
        'personal-multiagents-desc': 'Multi-agent platform orchestrated with LangGraph, MCP tools, FastAPI (SSE), Hybrid RAG (ChromaDB + BM25), and a React + TypeScript + Mermaid UI for article synthesis and analysis.',
        'personal-multiagents-prerequisites': 'Prerequisites: Git, Python 3.11+, and Node.js 20+ (optional Ollama or OpenAI key). Clone and start backend and frontend:',
        'personal-multiagents-open': 'Open http://localhost:5173/',

        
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
        'contact-info-github': 'GitHub',
        'master-pending': 'In progress — Expected graduation September 2027',
        'exp-tiqtec-report': 'View internship report',
        'chat-title': "Steve's RAG AI Agent",
        'chat-status': 'Online • Portfolio',
        'chat-input-placeholder': 'Ask a question about the portfolio...',
        'ai-search-btn': 'Search...',
        'ai-cmd-placeholder': 'Search projects, skills (RAG, Python, Thales, CV...)',
        'ai-cmd-hint': '↑↓ navigate • Enter open • Esc close',
        'ai-help-placeholder': 'Search an action or shortcut...',
        'ai-help-hint': '↑↓ navigate • Enter run • Esc close',
        'ai-help-title': 'Help Center',
        'ai-help-subtitle': 'Customize your display and navigate quickly',
        'ai-help-reset-all': 'Reset all',
        'hero-badge-role': 'Data & AI Engineer',
        'hero-badge-cdi': 'Seeking CDI • Oct. 2027',
        'cv-pill-label': 'My CV',
        'cv-preview-title': 'My CV',
        'cv-preview-sub': 'Updated: December 2026 • PDF',
        'cv-btn-view': 'View',
        'cv-btn-download': 'Download',
        'cv-btn-close': 'Close',
        'cv-zoom-hint': 'Click to enlarge',
        'gh-stat-repos': 'Projects',
        'gh-stat-langs': 'Languages',
        'gh-stat-top': 'Top language',
        'gh-stat-recent': 'Recent updates',
        'gh-center-repos': 'repos',
        'gh-view-all-repos': 'View all repositories',
        'gh-auto-note': 'GitHub data • updated automatically',
        'extra-info-title': 'Additional information',
        'extra-interests-title': 'Interests',
        'extra-langs-title': 'Languages',
        'extra-qualities-title': 'Qualities',
        'extra-certs-title': 'Certifications',
        'radar-self-eval': 'Self-assessment',
        'radar-goal-label': 'Target',
        'radar-show-goal': 'Show target',
        
        // Footer
        'footer-text': '© 2027 Steve ANTON NELCON.',
        'footer-eyebrow': 'Personal Portfolio',
        'footer-role': 'Big Data · Artificial Intelligence',
        'footer-status': 'MSc AI & Big Data · Apprentice at Thales',
        'footer-contact-title': 'Contact me',
        'footer-top': 'Back to top',
    }
};

// Langue par défaut
let currentLang = localStorage.getItem('language') || 'fr';

let isLangTransitioning = false;
let langToastTimer = null;
let activeLangToast = null;

function isLangReducedMotion() {
    return document.body.classList.contains('a11y-reduced-motion') ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function showLangGreetingToast(lang, langBtn) {
    if (langToastTimer) {
        clearTimeout(langToastTimer);
        langToastTimer = null;
    }
    if (activeLangToast) {
        activeLangToast.remove();
        activeLangToast = null;
    }
    if (!langBtn) return;

    const rect = langBtn.getBoundingClientRect();
    const toast = document.createElement('div');
    toast.className = 'lang-greeting-toast';
    toast.setAttribute('aria-hidden', 'true');
    toast.textContent = lang === 'fr' ? 'Bonjour !' : 'Hello!';
    toast.style.right = `${Math.max(12, window.innerWidth - rect.left + 10).toFixed(1)}px`;
    toast.style.top = `${(rect.top + rect.height / 2).toFixed(1)}px`;
    document.body.appendChild(toast);
    activeLangToast = toast;

    requestAnimationFrame(() => {
        if (activeLangToast === toast) {
            toast.classList.add('is-visible');
        }
    });

    langToastTimer = setTimeout(() => {
        if (activeLangToast === toast) {
            toast.classList.remove('is-visible');
            setTimeout(() => {
                if (toast.parentNode) toast.remove();
                if (activeLangToast === toast) activeLangToast = null;
            }, 220);
        }
    }, 950);
}

function applyLanguageContent(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem('language', lang);
    window.dispatchEvent(new CustomEvent('portfolio-lang-changed', { detail: { lang } }));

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

    // Mettre à jour les chips et message de bienvenue de l'assistant
    if (typeof renderQuickChips === 'function') {
        renderQuickChips();
    }
    if (typeof refreshMissionAccordionPanels === 'function') {
        refreshMissionAccordionPanels();
    }
    if (typeof renderLinkedInPreviewCard === 'function') {
        renderLinkedInPreviewCard();
    }
    if (typeof renderGitHubPreviewCard === 'function') {
        renderGitHubPreviewCard();
    }
    if (typeof window.refreshGitHubStatsLanguage === 'function') {
        window.refreshGitHubStatsLanguage();
    }
    if (typeof window.refreshExtraInfoLanguage === 'function') {
        window.refreshExtraInfoLanguage();
    }
}

// Fonction pour changer la langue
function changeLanguage(lang, options = {}) {
    const animate = options.animate === true;
    const afterUpdate = typeof options.afterUpdate === 'function' ? options.afterUpdate : null;

    if (!animate || isLangReducedMotion()) {
        applyLanguageContent(lang);
        if (afterUpdate) afterUpdate();
        return;
    }

    if (isLangTransitioning) return;
    isLangTransitioning = true;

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const langToggleBtn = document.getElementById('languageToggle');
    const vh = window.innerHeight || document.documentElement.clientHeight;

    const visibleEls = Array.from(document.querySelectorAll('[data-translate]'))
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ el, rect }) => {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return false;
            if (el.closest('.name-title')) return false;
            if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
            return rect.width > 0 && rect.height > 0 && rect.bottom >= -20 && rect.top <= vh + 20;
        })
        .sort((a, b) => (a.rect.top - b.rect.top) || (a.rect.left - b.rect.left))
        .map(({ el }) => el);

    if (langToggleBtn) {
        langToggleBtn.classList.remove('is-card-flipping');
        void langToggleBtn.offsetWidth;
        langToggleBtn.classList.add('is-card-flipping');
        showLangGreetingToast(lang, langToggleBtn);
    }

    visibleEls.forEach((el) => {
        if (getComputedStyle(el).display === 'inline' && el.getClientRects().length <= 1) {
            el.dataset.langInlineFix = '1';
            el.style.display = 'inline-block';
        }
        el.classList.add('lang-text-exit');
    });

    setTimeout(() => {
        applyLanguageContent(lang);
        if (afterUpdate) afterUpdate();

        if (window.scrollY !== scrollY || window.scrollX !== scrollX) {
            window.scrollTo(scrollX, scrollY);
        }

        visibleEls.forEach((el) => {
            if (el.dataset.langInlineFix === '1' || (getComputedStyle(el).display === 'inline' && el.getClientRects().length <= 1)) {
                el.dataset.langInlineFix = '1';
                el.style.display = 'inline-block';
            }
            el.classList.remove('lang-text-exit');
            el.classList.add('lang-text-enter-start');
        });

        void document.body.offsetHeight;

        requestAnimationFrame(() => {
            const step = visibleEls.length > 1 ? Math.min(18, Math.floor(160 / visibleEls.length)) : 0;
            visibleEls.forEach((el, idx) => {
                el.style.setProperty('--lang-stagger', `${Math.min(idx * step, 160)}ms`);
                el.classList.add('lang-text-enter-active');
            });
        });
    }, 170);

    setTimeout(() => {
        visibleEls.forEach((el) => {
            el.classList.remove('lang-text-exit', 'lang-text-enter-start', 'lang-text-enter-active');
            el.style.removeProperty('--lang-stagger');
            if (el.dataset.langInlineFix === '1') {
                el.style.removeProperty('display');
                delete el.dataset.langInlineFix;
            }
        });
        if (langToggleBtn) {
            langToggleBtn.classList.remove('is-card-flipping');
        }
        isLangTransitioning = false;
    }, 600);
}

// Initialiser la langue au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    changeLanguage(currentLang);
    
    // Event listener pour le bouton de langue
    const langBtn = document.getElementById('languageToggle');
    if (langBtn) {
        langBtn.addEventListener('click', () => {
            const newLang = currentLang === 'fr' ? 'en' : 'fr';
            changeLanguage(newLang, { animate: true, afterUpdate: drawRadar });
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

// ===== PROJETS : DONNÉES, FILTRES UNIFIÉS, CARROUSEL, MODALE & COPIE =====
document.addEventListener('DOMContentLoaded', function() {
    const outerSection = document.querySelector('.projects-outer-section');
    const grid = document.getElementById('projectsMiniGrid');
    if (!outerSection || !grid) return;

    const personalGrid = document.getElementById('personalProjectsGrid');
    const academicCards = Array.from(grid.querySelectorAll('.project-mini-card'));
    const personalCards = personalGrid ? Array.from(personalGrid.querySelectorAll('.project-mini-card')) : [];
    const allProjectCards = [...academicCards, ...personalCards];
    const dashboardCards = Array.from(document.querySelectorAll('.dashboard-card'));

    const prevBtn = document.getElementById('projectsPrevBtn');
    const nextBtn = document.getElementById('projectsNextBtn');
    const dotsContainer = document.getElementById('projectsPageDots');
    const filterButtons = Array.from(outerSection.querySelectorAll('.filter-btn'));
    const academicCountEl = document.querySelector('#academicProjectsCount strong');
    const personalCountEl = document.querySelector('#personalProjectsCount strong');
    const academicEmpty = document.getElementById('academicEmptyState');
    const personalEmpty = document.getElementById('personalEmptyState');
    const resetBtns = Array.from(outerSection.querySelectorAll('.projects-reset-filter-btn'));

    // Centralisation des données projets depuis le DOM existant
    const projets = allProjectCards.map(card => {
        const isPersonal = Boolean(card.closest('.personal-projects-grid'));
        const img = card.querySelector('.project-mini-preview img');
        const titleEl = card.querySelector('.project-mini-title');
        const descEl = card.querySelector('.project-mini-desc');
        const techEls = Array.from(card.querySelectorAll('.project-mini-techs span:not(.tech-more-badge)'));
        const ghEl = card.querySelector('.project-mini-links .link-github');
        const demoEl = card.querySelector('.project-mini-links .link-site, .project-mini-links .link-demo');
        const cmdEl = card.querySelector('.personal-local-run pre code');
        return {
            id: card.dataset.projectId || '',
            type: isPersonal ? 'personnel' : 'académique',
            titre: titleEl ? titleEl.textContent.trim() : '',
            description: descEl ? descEl.textContent.trim() : '',
            technos: techEls.map(s => s.textContent.trim()),
            categories: (card.dataset.category || '').split(/\s+/).filter(Boolean),
            image: img ? img.getAttribute('src') : '',
            alt: img ? img.getAttribute('alt') : '',
            github: ghEl ? ghEl.getAttribute('href') : null,
            demo: demoEl ? demoEl.getAttribute('href') : null,
            demoLabel: demoEl ? demoEl.textContent.trim() : 'Démo',
            commandesLocales: cmdEl ? cmdEl.textContent.trim() : null
        };
    });
    window.portfolioProjets = projets;
    const projetsById = new Map(projets.map(p => [p.id, p]));

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    // Tronquer les badges technos sur une ligne avec "+N"
    allProjectCards.forEach(card => {
        const techWrap = card.querySelector('.project-mini-techs');
        if (!techWrap) return;
        const spans = Array.from(techWrap.querySelectorAll('span'));
        const maxVisible = 3;
        if (spans.length > maxVisible) {
            const hiddenCount = spans.length - maxVisible;
            spans.slice(maxVisible).forEach(s => { s.style.display = 'none'; });
            const more = document.createElement('span');
            more.className = 'tech-more-badge';
            more.textContent = `+${hiddenCount}`;
            techWrap.appendChild(more);
        }
    });

    // Boutons "Copier" sur les commandes d'exécution en local
    outerSection.querySelectorAll('.personal-local-run .local-run-content pre').forEach(pre => {
        if (pre.closest('.local-cmd-wrapper')) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'local-cmd-wrapper';
        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'local-copy-btn';
        copyBtn.textContent = 'Copier';
        copyBtn.setAttribute('aria-label', 'Copier les commandes');
        copyBtn.addEventListener('click', () => {
            const text = pre.textContent.trim();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).catch(() => {});
            }
            if (typeof showActionToast === 'function') {
                showActionToast('Commande copiée');
            }
            copyBtn.textContent = 'Copié !';
            window.setTimeout(() => { copyBtn.textContent = 'Copier'; }, 1600);
        });
        wrapper.appendChild(copyBtn);
    });

    // Animation de comptage
    const animateCount = (el, target) => {
        if (!el) return;
        if (isReducedMotion()) {
            el.textContent = String(target);
            return;
        }
        const start = Number(el.textContent) || 0;
        if (start === target) return;
        const startTime = performance.now();
        const duration = 320;
        const tick = (now) => {
            const progress = Math.min(1, (now - startTime) / duration);
            el.textContent = String(Math.round(start + (target - start) * progress));
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    let currentPage = 0;
    let currentFilter = 'all';
    const getPerPage = () => (window.innerWidth < 768 ? 1 : 4);

    function matchesFilter(card) {
        const categories = (card.dataset.category || '').split(/\s+/);
        return currentFilter === 'all' || categories.includes(currentFilter);
    }

    function getVisibleAcademicCards() {
        return academicCards.filter(matchesFilter);
    }

    function rebuildDots(totalPages) {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'page-dot';
            dot.setAttribute('aria-label', `Page ${i + 1}`);
            if (i === currentPage) dot.classList.add('active');
            dot.addEventListener('click', () => {
                currentPage = i;
                renderPage();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function renderPage(stagger = false) {
        const perPage = getPerPage();
        const visibleCards = getVisibleAcademicCards();
        const totalPages = Math.max(1, Math.ceil(visibleCards.length / perPage));
        if (currentPage >= totalPages) currentPage = 0;

        const start = currentPage * perPage;
        const end = start + perPage;

        academicCards.forEach(card => card.classList.remove('visible-page'));
        const pageSlice = visibleCards.slice(start, end);
        pageSlice.forEach((card, idx) => {
            card.classList.add('visible-page');
            if (stagger && !isReducedMotion()) {
                card.classList.remove('is-revealed');
                window.setTimeout(() => card.classList.add('is-revealed'), idx * 100);
            } else {
                card.classList.add('is-revealed');
            }
        });

        if (prevBtn) prevBtn.classList.toggle('hidden', currentPage === 0 || visibleCards.length === 0);
        if (nextBtn) nextBtn.classList.toggle('hidden', currentPage >= totalPages - 1 || visibleCards.length === 0);

        if (academicEmpty) academicEmpty.hidden = visibleCards.length > 0;
        animateCount(academicCountEl, visibleCards.length);
        rebuildDots(totalPages);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 0) {
                currentPage--;
                renderPage(true);
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const totalPages = Math.max(1, Math.ceil(getVisibleAcademicCards().length / getPerPage()));
            if (currentPage < totalPages - 1) {
                currentPage++;
                renderPage(true);
            }
        });
    }

    // Glisser tactile sur le carrousel académique
    let touchStartX = 0;
    grid.addEventListener('touchstart', (e) => {
        if (e.touches[0]) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    grid.addEventListener('touchend', (e) => {
        if (!e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) < 45) return;
        const totalPages = Math.max(1, Math.ceil(getVisibleAcademicCards().length / getPerPage()));
        if (dx < 0 && currentPage < totalPages - 1) {
            currentPage++;
            renderPage(true);
        } else if (dx > 0 && currentPage > 0) {
            currentPage--;
            renderPage(true);
        }
    }, { passive: true });

    const applyFilter = (filter) => {
        currentFilter = filter;
        currentPage = 0;

        filterButtons.forEach(b => {
            const active = b.dataset.filter === filter;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
        });

        const visiblePersonal = [];
        personalCards.forEach((card, idx) => {
            const match = matchesFilter(card);
            card.classList.toggle('filtered-out', !match);
            if (match) {
                visiblePersonal.push(card);
                if (!isReducedMotion()) {
                    card.classList.remove('is-revealed');
                    window.setTimeout(() => card.classList.add('is-revealed'), idx * 100);
                } else {
                    card.classList.add('is-revealed');
                }
            }
        });

        if (personalEmpty) personalEmpty.hidden = visiblePersonal.length > 0;
        animateCount(personalCountEl, visiblePersonal.length);

        dashboardCards.forEach(card => {
            card.classList.toggle('filtered-out', !matchesFilter(card));
        });

        renderPage(true);
    };

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'));
    });

    resetBtns.forEach(btn => {
        btn.addEventListener('click', () => applyFilter('all'));
    });

    window.addEventListener('resize', () => renderPage(false), { passive: true });
    renderPage(false);

    // Modale d'agrandissement au clic sur une capture
    const modal = document.getElementById('projectPreviewModal');
    const modalClose = document.getElementById('projectModalClose');
    const modalImg = document.getElementById('projectModalImg');
    const modalCat = document.getElementById('projectModalCat');
    const modalTitle = document.getElementById('projectModalTitle');
    const modalDesc = document.getElementById('projectModalDesc');
    const modalTechs = document.getElementById('projectModalTechs');
    const modalLinks = document.getElementById('projectModalLinks');

    const closeModal = () => {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = '';
    };

    const openModal = (projectId) => {
        const data = projetsById.get(projectId);
        if (!modal || !data) return;
        if (modalImg) {
            modalImg.src = data.image;
            modalImg.alt = data.alt || data.titre;
        }
        if (modalCat) modalCat.textContent = data.categories.map(c => c.toUpperCase()).join(' · ');
        if (modalTitle) modalTitle.textContent = data.titre;
        if (modalDesc) modalDesc.textContent = data.description;
        if (modalTechs) {
            modalTechs.innerHTML = data.technos.map(t => `<span>${t}</span>`).join('');
        }
        if (modalLinks) {
            const links = [];
            if (data.github) {
                links.push(`<a href="${data.github}" target="_blank" rel="noopener noreferrer" class="link-github"><i class="fab fa-github" aria-hidden="true"></i> GitHub</a>`);
            }
            if (data.demo) {
                links.push(`<a href="${data.demo}" target="_blank" rel="noopener noreferrer" class="link-site"><i class="fas fa-eye" aria-hidden="true"></i> ${data.demoLabel || 'Démo'}</a>`);
            }
            modalLinks.innerHTML = links.join('');
        }
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus();
    };

    allProjectCards.forEach(card => {
        const previewBtn = card.querySelector('.project-mini-preview');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => openModal(card.dataset.projectId));
        }
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.hidden) closeModal();
        });
    }

    // Animations d'entrée (amélioration progressive + filet de sécurité 2s)
    const revealProjectsImmediately = () => {
        outerSection.classList.remove('js-anim');
        outerSection.classList.add('is-animated');
        allProjectCards.forEach(c => c.classList.add('is-revealed'));
    };

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
        revealProjectsImmediately();
    } else {
        try {
            outerSection.classList.add('js-anim');
            const io = new IntersectionObserver(
                (entries) => {
                    if (!entries.some(e => e.isIntersecting)) return;
                    outerSection.classList.add('is-animated');
                    allProjectCards.forEach((card, idx) => {
                        window.setTimeout(() => card.classList.add('is-revealed'), idx * 100);
                    });
                    io.disconnect();
                },
                { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
            );
            io.observe(outerSection);
            window.setTimeout(revealProjectsImmediately, 2000);
        } catch (err) {
            revealProjectsImmediately();
        }
    }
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


// ========================================
// GITHUB STATS NATIF (SVG DONUT + API + CACHE + ANIMATIONS)
// ========================================
const GITHUB_LANG_COLORS = {
    'HTML': '#e34c26',
    'Python': '#3572A5',
    'Jupyter Notebook': '#DA5B0B',
    'Jupyter': '#DA5B0B',
    'Kotlin': '#A97BFF',
    'PHP': '#4F5D95',
    'CSS': '#563d7c',
    'Java': '#b07219',
    'JavaScript': '#f1e05a',
    'TypeScript': '#3178c6',
    'Dart': '#00B4AB',
    'C++': '#f34b7d',
    'C': '#555555',
    'Swift': '#F05138',
    'QML': '#44a51c',
    'Hack': '#878787',
    'Scilab': '#E24B4A',
    'Autres': '#64748b',
    'Other': '#64748b'
};

const GITHUB_STATS_FALLBACK = {
    totalRepos: 51,
    totalLanguages: 14,
    topLanguage: 'HTML',
    recentUpdates: 12,
    languages: [
        { label: 'HTML', count: 19 },
        { label: 'Python', count: 12 },
        { label: 'Jupyter Notebook', count: 9 },
        { label: 'Kotlin', count: 3 },
        { label: 'PHP', count: 2 },
        { label: 'CSS', count: 1 },
        { label: 'Java', count: 1 },
        { label: 'JavaScript', count: 1 },
        { label: 'Dart', count: 1 },
        { label: 'C++', count: 1 },
        { label: 'Swift', count: 1 }
    ]
};

(function initGitHubStatsSection() {
    const section = document.getElementById('githubStatsSection');
    const svg = document.getElementById('ghDonutSvg');
    const legendList = document.getElementById('ghLegendList');
    const stackedBar = document.getElementById('ghStackedBar');
    const centerBox = document.getElementById('ghDonutCenter');
    const centerMain = document.getElementById('ghCenterMain');
    const centerSub = document.getElementById('ghCenterSub');
    const reposEl = document.getElementById('ghStatRepos');
    const langsEl = document.getElementById('ghStatLangs');
    const topLangEl = document.getElementById('ghStatTopLang');
    const recentEl = document.getElementById('ghStatRecent');

    if (!section || !svg || !legendList) return;

    const CACHE_KEY = 'steve_gh_stats_v1';
    const CACHE_TTL = 60 * 60 * 1000; // 1 heure
    const RADIUS = 84;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

    let currentStats = GITHUB_STATS_FALLBACK;
    let sliceDataList = [];
    let hasAnimated = false;
    let lockedIndex = null;

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    function shortenLangName(label) {
        if (label === 'Jupyter Notebook') return 'Jupyter';
        return label;
    }

    function getTop6WithOther(rawLangs) {
        const sorted = [...rawLangs].sort((a, b) => b.count - a.count);
        const top6 = sorted.slice(0, 6).map(item => ({
            ...item,
            label: shortenLangName(item.label)
        }));
        const rest = sorted.slice(6);
        const restSum = rest.reduce((sum, item) => sum + item.count, 0);
        if (restSum > 0) {
            top6.push({ label: currentLang === 'en' ? 'Other' : 'Autres', count: restSum, isOther: true });
        }
        return top6;
    }

    function setCenterDisplay(mainText, subText) {
        if (!centerBox || !centerMain || !centerSub) return;
        centerBox.classList.add('is-fading');
        setTimeout(() => {
            centerMain.textContent = mainText;
            centerSub.textContent = subText;
            centerBox.classList.remove('is-fading');
        }, 75);
    }

    function resetCenterDisplay() {
        const isEn = currentLang === 'en';
        setCenterDisplay(String(currentStats.totalRepos), isEn ? 'repos' : 'dépôts');
    }

    function highlightSlice(index) {
        const slices = svg.querySelectorAll('.gh-donut-slice');
        const legendBtns = legendList.querySelectorAll('.gh-legend-btn');
        if (index === null || index === undefined) {
            svg.classList.remove('has-hover');
            slices.forEach(s => s.classList.remove('is-active'));
            legendBtns.forEach(b => b.classList.remove('is-active'));
            resetCenterDisplay();
            return;
        }
        svg.classList.add('has-hover');
        slices.forEach((s, i) => s.classList.toggle('is-active', i === index));
        legendBtns.forEach((b, i) => b.classList.toggle('is-active', i === index));
        const item = sliceDataList[index];
        if (item) {
            const isEn = currentLang === 'en';
            const unit = isEn ? 'repos' : 'dépôts';
            setCenterDisplay(`${item.pct}%`, `${item.label} (${item.count} ${unit})`);
        }
    }

    function renderStatsAndDonut(stats, animateDraw = false) {
        currentStats = stats;
        const isEn = currentLang === 'en';

        if (reposEl) reposEl.dataset.countTarget = String(stats.totalRepos);
        if (langsEl) langsEl.dataset.countTarget = String(stats.totalLanguages);
        if (recentEl) recentEl.dataset.countTarget = String(stats.recentUpdates);

        if (!hasAnimated || isReducedMotion()) {
            if (reposEl) reposEl.textContent = String(stats.totalRepos);
            if (langsEl) langsEl.textContent = String(stats.totalLanguages);
            if (recentEl) recentEl.textContent = String(stats.recentUpdates);
            if (topLangEl) topLangEl.textContent = stats.topLanguage;
            if (centerMain) centerMain.textContent = String(stats.totalRepos);
            if (centerSub) centerSub.textContent = isEn ? 'repos' : 'dépôts';
        }

        const groups = getTop6WithOther(stats.languages);
        const totalSum = groups.reduce((s, g) => s + g.count, 0) || 1;
        const gapLen = 6;

        let offset = 0;
        sliceDataList = groups.map(g => {
            const pct = Math.round((g.count / totalSum) * 100);
            const rawLen = (g.count / totalSum) * CIRCUMFERENCE;
            const segLen = Math.max(4, rawLen - gapLen);
            const color = GITHUB_LANG_COLORS[g.label] || '#38bdf8';
            const item = { label: g.label, count: g.count, pct, color, segLen, offset };
            offset += rawLen;
            return item;
        });

        // Ajuster pour que la somme des pourcentages fasse exactement 100 %
        const pctDiff = 100 - sliceDataList.reduce((s, i) => s + i.pct, 0);
        if (pctDiff !== 0 && sliceDataList.length > 0) {
            sliceDataList[0].pct += pctDiff;
        }

        svg.setAttribute(
            'aria-label',
            `${isEn ? 'GitHub language breakdown' : 'Répartition des langages GitHub'}: ` +
            sliceDataList.map(i => `${i.label} ${i.pct}%`).join(', ')
        );

        svg.innerHTML = '';
        legendList.innerHTML = '';
        if (stackedBar) stackedBar.innerHTML = '';

        sliceDataList.forEach((item, idx) => {
            // Tranche SVG
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '110');
            circle.setAttribute('cy', '110');
            circle.setAttribute('r', String(RADIUS));
            circle.setAttribute('class', 'gh-donut-slice');
            circle.setAttribute('stroke', item.color);
            circle.setAttribute('stroke-dasharray', `${item.segLen} ${CIRCUMFERENCE}`);
            const targetOffset = -item.offset;
            if (animateDraw && !isReducedMotion()) {
                circle.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE - item.offset));
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        circle.setAttribute('stroke-dashoffset', String(targetOffset));
                    });
                });
            } else {
                circle.setAttribute('stroke-dashoffset', String(targetOffset));
            }

            circle.addEventListener('mouseenter', () => {
                if (lockedIndex === null) highlightSlice(idx);
            });
            circle.addEventListener('mouseleave', () => {
                if (lockedIndex === null) highlightSlice(null);
            });
            circle.addEventListener('click', () => {
                lockedIndex = lockedIndex === idx ? null : idx;
                highlightSlice(lockedIndex);
            });
            svg.appendChild(circle);

            // Ligne de légende <li>
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gh-legend-btn';
            btn.innerHTML = `
                <span class="gh-legend-dot" style="background:${item.color};" aria-hidden="true"></span>
                <span class="gh-legend-name">${item.label}</span>
                <span class="gh-legend-count">${item.count}</span>
                <span class="gh-legend-pct">${item.pct}%</span>
            `;
            btn.addEventListener('mouseenter', () => {
                if (lockedIndex === null) highlightSlice(idx);
            });
            btn.addEventListener('mouseleave', () => {
                if (lockedIndex === null) highlightSlice(null);
            });
            btn.addEventListener('focus', () => {
                if (lockedIndex === null) highlightSlice(idx);
            });
            btn.addEventListener('blur', () => {
                if (lockedIndex === null) highlightSlice(null);
            });
            btn.addEventListener('click', () => {
                lockedIndex = lockedIndex === idx ? null : idx;
                highlightSlice(lockedIndex);
            });
            li.appendChild(btn);
            legendList.appendChild(li);

            // Segment barre empilée mobile
            if (stackedBar) {
                const seg = document.createElement('span');
                seg.className = 'gh-stacked-seg';
                seg.style.width = `${(item.count / totalSum) * 100}%`;
                seg.style.background = item.color;
                stackedBar.appendChild(seg);
            }
        });
    }

    function animateCounter(el, targetVal, duration = 1200) {
        if (!el) return;
        if (isReducedMotion()) {
            el.textContent = String(targetVal);
            return;
        }
        const start = performance.now();
        function step(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            el.textContent = String(Math.round(eased * targetVal));
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = String(targetVal);
            }
        }
        requestAnimationFrame(step);
    }

    function playEntranceAnimations() {
        if (hasAnimated) return;
        hasAnimated = true;

        section.classList.add('is-in-view');
        const reduced = isReducedMotion();

        if (!reduced) {
            const animTargets = section.querySelectorAll('.gh-title, .gh-title-line, .gh-stat-card, .gh-viz-block');
            animTargets.forEach(el => { el.style.willChange = 'transform, opacity'; });
            setTimeout(() => {
                animTargets.forEach(el => { el.style.willChange = 'auto'; });
            }, 1300);
        }

        animateCounter(reposEl, currentStats.totalRepos, 1200);
        animateCounter(langsEl, currentStats.totalLanguages, 1100);
        animateCounter(recentEl, currentStats.recentUpdates, 1150);
        animateCounter(centerMain, currentStats.totalRepos, 1000);

        if (topLangEl && !reduced) {
            const finalText = currentStats.topLanguage;
            topLangEl.textContent = '';
            let i = 0;
            const typeTimer = setInterval(() => {
                i += 1;
                topLangEl.textContent = finalText.slice(0, i);
                if (i >= finalText.length) clearInterval(typeTimer);
            }, 70);
        } else if (topLangEl) {
            topLangEl.textContent = currentStats.topLanguage;
        }

        // Redessiner les tranches avec animation horaire
        renderStatsAndDonut(currentStats, !reduced);
    }

    async function loadGitHubStats() {
        try {
            const cachedRaw = sessionStorage.getItem(CACHE_KEY);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                if (cached && Date.now() - cached.ts < CACHE_TTL && cached.data && Array.isArray(cached.data.repos) && cached.data.repos.length > 0) {
                    window.__steveGithubRepos = cached.data.repos;
                    renderStatsAndDonut(cached.data, false);
                    return;
                }
            }
        } catch { /* ignore */ }

        try {
            const res = await fetch('https://api.github.com/users/an-Steve/repos?per_page=100');
            if (!res.ok) return;
            const repos = await res.json();
            if (!Array.isArray(repos) || repos.length === 0) return;

            const langCounts = {};
            const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
            let recentUpdates = 0;

            repos.forEach(r => {
                if (r.language) {
                    langCounts[r.language] = (langCounts[r.language] || 0) + 1;
                }
                if (r.pushed_at && new Date(r.pushed_at).getTime() >= ninetyDaysAgo) {
                    recentUpdates += 1;
                }
            });

            const languages = Object.entries(langCounts)
                .map(([label, count]) => ({ label, count }))
                .sort((a, b) => b.count - a.count);

            if (languages.length > 0) {
                const nonForkRepos = repos.filter(r => !r.fork && r.name && r.html_url);
                const repoList = (nonForkRepos.length > 0 ? nonForkRepos : repos.filter(r => r.name && r.html_url))
                    .map(r => ({
                        name: r.name,
                        html_url: r.html_url,
                        language: r.language || ''
                    }));
                window.__steveGithubRepos = repoList;
                const freshStats = {
                    totalRepos: repos.length,
                    totalLanguages: languages.length,
                    topLanguage: languages[0].label,
                    recentUpdates: recentUpdates || Math.min(repos.length, 5),
                    languages,
                    repos: repoList
                };
                try {
                    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: freshStats }));
                } catch { /* ignore */ }
                renderStatsAndDonut(freshStats, hasAnimated && !isReducedMotion());
            }
        } catch {
            // Repli silencieux sur GITHUB_STATS_FALLBACK
        }
    }

    // Rendu initial statique immédiat + chargement API en arrière-plan
    renderStatsAndDonut(GITHUB_STATS_FALLBACK, false);
    loadGitHubStats();

    window.triggerGitHubStatsReveal = playEntranceAnimations;
    window.refreshGitHubStatsLanguage = () => {
        renderStatsAndDonut(currentStats, false);
    };
})();

// ========================================
// INFORMATIONS SUPPLÉMENTAIRES (#extraInfoSection)
// ========================================
const extraInfoData = {
    // Ajouter d'autres centres d'intérêt ici : { labelFr, labelEn, icone, noteFr, noteEn }
    interets: [
        {
            labelFr: 'Bénévolat',
            labelEn: 'Volunteering',
            icone: 'fa-solid fa-hand-holding-heart',
            noteFr: 'Engagement associatif',
            noteEn: 'Community volunteering'
        }
    ],
    langues: [
        { nomFr: 'Français', nomEn: 'French', code: 'C2', libelleFr: 'Natif', libelleEn: 'Native', pct: 100 },
        { nomFr: 'Anglais', nomEn: 'English', code: 'B1', libelleFr: 'Intermédiaire', libelleEn: 'Intermediate', pct: 50 },
        { nomFr: 'Espagnol', nomEn: 'Spanish', code: 'A1', libelleFr: 'Débutant', libelleEn: 'Beginner', pct: 17 },
        { nomFr: 'Tamoul', nomEn: 'Tamil', code: 'C2', libelleFr: 'Natif', libelleEn: 'Native', pct: 100 }
    ],
    qualites: [
        { labelFr: 'Ponctuel', labelEn: 'Punctual', icone: 'fa-regular fa-clock' },
        { labelFr: 'Travail en équipe', labelEn: 'Teamwork', icone: 'fa-solid fa-people-group' },
        { labelFr: 'Motivé', labelEn: 'Motivated', icone: 'fa-solid fa-bolt' }
    ],
    certifs: [
        { nom: 'CACES', icone: 'fa-solid fa-truck-ramp-box', tipFr: 'CACES — conduite d’engins', tipEn: 'CACES — equipment operation' },
        { nom: 'PIX', icone: 'fa-solid fa-laptop-code', tipFr: 'PIX — compétences numériques', tipEn: 'PIX — digital skills' },
        { nom: 'TOEIC', icone: 'fa-solid fa-language', tipFr: 'TOEIC — anglais professionnel', tipEn: 'TOEIC — professional English' },
        { nom: 'KET', icone: 'fa-solid fa-certificate', tipFr: 'KET — Cambridge English A2', tipEn: 'KET — Cambridge English A2' }
    ]
};

(function initExtraInfoSection() {
    const section = document.getElementById('extraInfoSection');
    const interestsEl = document.getElementById('extraInterestsList');
    const langsEl = document.getElementById('extraLanguagesList');
    const qualitiesEl = document.getElementById('extraQualitiesList');
    const certsEl = document.getElementById('extraCertsList');

    if (!section || !interestsEl || !langsEl || !qualitiesEl || !certsEl) return;

    let hasAnimated = false;

    function renderExtraInfo() {
        const isEn = currentLang === 'en';

        // 1. Centres d'intérêt
        interestsEl.innerHTML = '';
        const interetsWrap = document.createElement('div');
        interetsWrap.className = 'tag-list';
        extraInfoData.interets.forEach((item, idx) => {
            const badge = document.createElement('span');
            badge.className = 'extra-badge';
            badge.style.setProperty('--badge-idx', String(idx));
            badge.innerHTML = `<i class="${item.icone}" aria-hidden="true"></i><span>${isEn ? item.labelEn : item.labelFr}</span>`;
            interetsWrap.appendChild(badge);
        });
        interestsEl.appendChild(interetsWrap);
        if (extraInfoData.interets.length === 1 && extraInfoData.interets[0].noteFr) {
            const sub = document.createElement('p');
            sub.className = 'extra-interest-sub';
            sub.textContent = isEn ? extraInfoData.interets[0].noteEn : extraInfoData.interets[0].noteFr;
            interestsEl.appendChild(sub);
        }

        // 2. Langues
        langsEl.innerHTML = '';
        extraInfoData.langues.forEach((lang, idx) => {
            const nom = isEn ? lang.nomEn : lang.nomFr;
            const libelle = isEn ? lang.libelleEn : lang.libelleFr;
            const row = document.createElement('div');
            row.className = 'extra-lang-row';
            row.style.setProperty('--lang-idx', String(idx));
            row.style.setProperty('--lang-scale', String(lang.pct / 100));

            row.innerHTML = `
                <div class="extra-lang-header">
                    <span class="extra-lang-name">${nom}</span>
                    <span class="extra-lang-level">${lang.code} · ${libelle}</span>
                </div>
                <div class="extra-lang-track" role="progressbar" aria-valuenow="${lang.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${nom}, ${isEn ? 'level' : 'niveau'} ${lang.code}, ${libelle}">
                    <div class="extra-lang-fill"></div>
                </div>
                <div class="extra-lang-ticks" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
            `;
            langsEl.appendChild(row);
        });

        // 3. Qualités
        qualitiesEl.innerHTML = '';
        extraInfoData.qualites.forEach((q, idx) => {
            const badge = document.createElement('span');
            badge.className = 'extra-badge';
            badge.style.setProperty('--badge-idx', String(idx));
            badge.innerHTML = `<i class="${q.icone}" aria-hidden="true"></i><span>${isEn ? q.labelEn : q.labelFr}</span>`;
            qualitiesEl.appendChild(badge);
        });

        // 4. Certifications
        certsEl.innerHTML = '';
        extraInfoData.certifs.forEach((c, idx) => {
            const tip = isEn ? c.tipEn : c.tipFr;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'extra-badge extra-cert-btn';
            btn.style.setProperty('--badge-idx', String(idx));
            btn.setAttribute('data-tooltip', tip);
            btn.setAttribute('aria-label', `${tip} — ${isEn ? 'Go to Certifications' : 'Aller à Certifications'}`);
            btn.innerHTML = `<i class="${c.icone}" aria-hidden="true"></i><span>${c.nom}</span>`;
            btn.addEventListener('click', () => {
                if (document.getElementById('certifications')) {
                    jumpAndHighlight('#certifications');
                }
            });
            certsEl.appendChild(btn);
        });
    }

    function playExtraReveal() {
        if (hasAnimated) return;
        hasAnimated = true;
        section.classList.add('is-in-view');

        const reduced =
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');
        if (!reduced) {
            const targets = section.querySelectorAll('.extra-title, .extra-title-line, .extra-block, .extra-lang-fill, .extra-badge');
            targets.forEach(el => { el.style.willChange = 'transform, opacity'; });
            setTimeout(() => {
                targets.forEach(el => { el.style.willChange = 'auto'; });
            }, 1500);
        }
    }

    renderExtraInfo();

    window.triggerExtraInfoReveal = playExtraReveal;
    window.refreshExtraInfoLanguage = renderExtraInfo;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
                    playExtraReveal();
                    observer.disconnect();
                }
            });
        }, { threshold: 0.3 });
        observer.observe(section);
    } else {
        playExtraReveal();
    }
})();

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

// ========================================
// RADAR SVG INTERACTIF COMPÉTENCES PERSONNELLES
// ========================================
const competences = [
    {
        id: 'ponctualite',
        valeur: 100,
        objectif: 100,
        icone: 'fa-regular fa-clock',
        labelFr: 'Ponctualité',
        labelEn: 'Punctuality',
        descFr: 'Respect constant des horaires, réunions et échéances projet.',
        descEn: 'Consistent respect for schedules, meetings, and project deadlines.'
    },
    {
        id: 'rigueur',
        valeur: 70,
        objectif: 95,
        icone: 'fa-solid fa-compass-drafting',
        labelFr: 'Rigueur',
        labelEn: 'Thoroughness',
        descFr: 'Code structuré, tests vérifiés et attention portée aux détails.',
        descEn: 'Structured code, verified tests, and strong attention to detail.'
    },
    {
        id: 'equipe',
        valeur: 85,
        objectif: 95,
        icone: 'fa-solid fa-people-group',
        labelFr: "Travail d'équipe",
        labelEn: 'Teamwork',
        descFr: 'Collaboration fluide avec architectes, pairs et encadrants.',
        descEn: 'Smooth collaboration with architects, peers, and mentors.'
    },
    {
        id: 'autonomie',
        valeur: 60,
        objectif: 98,
        icone: 'fa-solid fa-rocket',
        labelFr: 'Autonomie',
        labelEn: 'Autonomy',
        descFr: 'Capacité à avancer seul sur des POC et résoudre des blocages.',
        descEn: 'Able to drive POCs independently and solve technical blockers.'
    },
    {
        id: 'adaptabilite',
        valeur: 60,
        objectif: 95,
        icone: 'fa-solid fa-arrows-rotate',
        labelFr: 'Adaptabilité',
        labelEn: 'Adaptability',
        descFr: 'Montée en compétence rapide sur de nouveaux outils et langages.',
        descEn: 'Fast ramp-up on new stacks, frameworks, and domains.'
    },
    {
        id: 'creativite',
        valeur: 80,
        objectif: 90,
        icone: 'fa-regular fa-lightbulb',
        labelFr: 'Créativité',
        labelEn: 'Creativity',
        descFr: 'Idées d’interfaces originales et solutions IA pragmatiques.',
        descEn: 'Original UI ideas and pragmatic AI solutions.'
    }
];

(function initPersonalRadar() {
    const card = document.getElementById('personalSkillsCard');
    const svg = document.getElementById('personalRadarSvg');
    const listEl = document.getElementById('personalRadarList');
    const centerLabel = document.getElementById('radarCenterLabel');
    const centerVal = document.getElementById('radarCenterVal');
    const tooltip = document.getElementById('radarTooltip');
    const goalToggle = document.getElementById('radarGoalToggle');
    const goalLegend = document.getElementById('radarGoalLegend');
    const summaryEl = document.getElementById('radarSummary');

    if (!card || !svg || !listEl) return;

    const CX = 210;
    const CY = 160;
    const R = 100;
    const N = competences.length;
    const LEVELS = 5;

    let selectedIdx = null;
    let hoveredIdx = null;
    let hasAnimated = false;
    let currentProgress = 0;

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');
    const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

    function angleOf(i) {
        return (2 * Math.PI * i) / N - Math.PI / 2;
    }

    function pointAt(i, r) {
        const a = angleOf(i);
        return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
    }

    // Fonction unique qui génère la chaîne de points du polygone à partir d'un tableau de valeurs (0..100)
    function buildPolygonPoints(valuesArr) {
        return valuesArr
            .map((v, i) => {
                const p = pointAt(i, (v / 100) * R);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
    }

    function formatScore10(val) {
        const n = val / 10;
        return Number.isInteger(n) ? `${n}/10` : `${n.toFixed(1)}/10`;
    }

    function getAvgScore10(scale = 1) {
        const avg = competences.reduce((s, c) => s + c.valeur * scale, 0) / N / 10;
        return `${avg.toFixed(1)}/10`;
    }

    function updateCenterAndTooltip() {
        const isEn = currentLang === 'en';
        const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedIdx;

        if (activeIdx !== null && competences[activeIdx]) {
            const c = competences[activeIdx];
            if (centerLabel) centerLabel.textContent = isEn ? c.labelEn : c.labelFr;
            if (centerVal) centerVal.textContent = formatScore10(c.valeur);
        } else {
            if (centerLabel) centerLabel.textContent = isEn ? 'Average score' : 'Score moyen';
            if (centerVal) centerVal.textContent = getAvgScore10(hasAnimated ? 1 : currentProgress || 1);
        }

        // Infobulle au survol/focus desktop uniquement
        if (tooltip) {
            if (hoveredIdx !== null && !isTouchDevice() && competences[hoveredIdx]) {
                const c = competences[hoveredIdx];
                const p = pointAt(hoveredIdx, (c.valeur / 100) * R);
                tooltip.innerHTML = `<strong>${isEn ? c.labelEn : c.labelFr} — ${formatScore10(c.valeur)}</strong>${isEn ? c.descEn : c.descFr}`;
                tooltip.classList.remove('hidden');
                const leftPct = (p.x / 420) * 100;
                const topPct = (p.y / 320) * 100;
                tooltip.style.left = `${Math.min(72, Math.max(8, leftPct))}%`;
                tooltip.style.top = `${Math.max(4, topPct - 18)}%`;
            } else {
                tooltip.classList.add('hidden');
            }
        }
    }

    function syncHighlights() {
        const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedIdx;
        svg.classList.toggle('has-focus', activeIdx !== null);

        svg.querySelectorAll('.radar-axis').forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
        svg.querySelectorAll('.radar-axis-label').forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
        svg.querySelectorAll('.radar-vertex').forEach((el, i) => {
            const isAct = i === activeIdx;
            el.classList.toggle('is-active', isAct);
            el.setAttribute('r', isAct ? '6.5' : '4.5');
        });
        listEl.querySelectorAll('.radar-skill-btn').forEach((el, i) => {
            el.classList.toggle('is-active', i === activeIdx);
            el.setAttribute('aria-pressed', String(i === selectedIdx));
        });

        updateCenterAndTooltip();
    }

    function selectAxis(idx) {
        selectedIdx = selectedIdx === idx ? null : idx;
        syncHighlights();
    }

    function renderRadar() {
        const isEn = currentLang === 'en';
        const showGoal = Boolean(goalToggle && goalToggle.checked);
        if (goalLegend) goalLegend.classList.toggle('hidden', !showGoal);

        const ariaSummary = competences
            .map(c => `${isEn ? c.labelEn : c.labelFr}: ${formatScore10(c.valeur)}`)
            .join(', ');
        svg.setAttribute('aria-label', `${isEn ? 'Personal skills radar' : 'Radar des compétences personnelles'} — ${ariaSummary}`);

        const ns = 'http://www.w3.org/2000/svg';
        svg.innerHTML = `
            <defs>
                <linearGradient id="radarSelfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="rgba(255, 140, 58, 0.58)"/>
                    <stop offset="55%" stop-color="rgba(231, 76, 60, 0.36)"/>
                    <stop offset="100%" stop-color="rgba(192, 57, 43, 0.48)"/>
                </linearGradient>
                <filter id="radarGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
            </defs>
        `;

        // 5 niveaux concentriques + repères 2, 4, 6, 8, 10 sur l'axe vertical
        for (let l = 1; l <= LEVELS; l++) {
            const pct = (l / LEVELS) * 100;
            const ring = document.createElementNS(ns, 'polygon');
            ring.setAttribute('points', buildPolygonPoints(Array(N).fill(pct)));
            ring.setAttribute('class', 'radar-ring');
            ring.style.setProperty('--ring-idx', String(l - 1));
            svg.appendChild(ring);

            const tickText = document.createElementNS(ns, 'text');
            tickText.setAttribute('x', String(CX + 9));
            tickText.setAttribute('y', String(CY - (pct / 100) * R + 3));
            tickText.setAttribute('class', 'radar-scale-num');
            tickText.textContent = String(l * 2);
            svg.appendChild(tickText);
        }

        // 6 axes
        competences.forEach((_, i) => {
            const p = pointAt(i, R);
            const line = document.createElementNS(ns, 'line');
            line.setAttribute('x1', String(CX));
            line.setAttribute('y1', String(CY));
            line.setAttribute('x2', p.x.toFixed(1));
            line.setAttribute('y2', p.y.toFixed(1));
            line.setAttribute('class', 'radar-axis');
            svg.appendChild(line);
        });

        // Zone objectif (pointillés orange)
        const goalPoly = document.createElementNS(ns, 'polygon');
        goalPoly.setAttribute('id', 'radarGoalPoly');
        goalPoly.setAttribute('class', `radar-area-goal${showGoal ? '' : ' hidden'}`);
        goalPoly.setAttribute('points', buildPolygonPoints(competences.map(c => c.objectif)));
        svg.appendChild(goalPoly);

        // Zone auto-évaluation
        const selfPoly = document.createElementNS(ns, 'polygon');
        selfPoly.setAttribute('id', 'radarSelfPoly');
        selfPoly.setAttribute('class', 'radar-area-self');
        const initialScale = hasAnimated || isReducedMotion() ? 1 : 0;
        selfPoly.setAttribute('points', buildPolygonPoints(competences.map(c => c.valeur * initialScale)));
        svg.appendChild(selfPoly);

        // Sommets interactifs + libellés avec text-anchor adapté
        competences.forEach((c, i) => {
            const label = isEn ? c.labelEn : c.labelFr;
            const vp = pointAt(i, (c.valeur * initialScale / 100) * R);

            const vertex = document.createElementNS(ns, 'circle');
            vertex.setAttribute('cx', vp.x.toFixed(1));
            vertex.setAttribute('cy', vp.y.toFixed(1));
            vertex.setAttribute('r', '4.5');
            vertex.setAttribute('class', 'radar-vertex');
            vertex.setAttribute('tabindex', '0');
            vertex.setAttribute('role', 'button');
            vertex.setAttribute('aria-label', `${label} : ${formatScore10(c.valeur)}`);
            vertex.addEventListener('mouseenter', () => { if (!isTouchDevice()) { hoveredIdx = i; syncHighlights(); } });
            vertex.addEventListener('mouseleave', () => { if (!isTouchDevice()) { hoveredIdx = null; syncHighlights(); } });
            vertex.addEventListener('focus', () => { hoveredIdx = i; syncHighlights(); });
            vertex.addEventListener('blur', () => { hoveredIdx = null; syncHighlights(); });
            vertex.addEventListener('click', () => selectAxis(i));
            vertex.addEventListener('keydown', (e) => handleAxisKeydown(e, i));
            svg.appendChild(vertex);

            const lp = pointAt(i, R + 22);
            const anchor = (i === 0 || i === 3) ? 'middle' : (i === 1 || i === 2) ? 'start' : 'end';
            const dy = i === 0 ? '-4' : i === 3 ? '12' : '4';

            const txt = document.createElementNS(ns, 'text');
            txt.setAttribute('x', lp.x.toFixed(1));
            txt.setAttribute('y', (lp.y + Number(dy)).toFixed(1));
            txt.setAttribute('text-anchor', anchor);
            txt.setAttribute('class', 'radar-axis-label');
            txt.textContent = label;
            txt.addEventListener('mouseenter', () => { if (!isTouchDevice()) { hoveredIdx = i; syncHighlights(); } });
            txt.addEventListener('mouseleave', () => { if (!isTouchDevice()) { hoveredIdx = null; syncHighlights(); } });
            txt.addEventListener('click', () => selectAxis(i));
            svg.appendChild(txt);
        });

        // Liste latérale <ul>
        listEl.innerHTML = '';
        competences.forEach((c, i) => {
            const label = isEn ? c.labelEn : c.labelFr;
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'radar-skill-btn';
            btn.setAttribute('aria-pressed', String(selectedIdx === i));
            btn.innerHTML = `
                <div class="radar-skill-top">
                    <span class="radar-skill-name"><i class="${c.icone}" aria-hidden="true"></i><span>${label}</span></span>
                    <span class="radar-skill-score">${formatScore10(c.valeur)}</span>
                </div>
                <div class="radar-skill-bar-track">
                    <div class="radar-skill-bar-fill" style="--skill-idx:${i}; --skill-scale:${c.valeur / 100};"></div>
                </div>
            `;
            btn.addEventListener('mouseenter', () => { if (!isTouchDevice()) { hoveredIdx = i; syncHighlights(); } });
            btn.addEventListener('mouseleave', () => { if (!isTouchDevice()) { hoveredIdx = null; syncHighlights(); } });
            btn.addEventListener('focus', () => { hoveredIdx = i; syncHighlights(); });
            btn.addEventListener('blur', () => { hoveredIdx = null; syncHighlights(); });
            btn.addEventListener('click', () => selectAxis(i));
            btn.addEventListener('keydown', (e) => handleAxisKeydown(e, i));
            li.appendChild(btn);
            listEl.appendChild(li);
        });

        // Résumé automatique (2 meilleurs points forts)
        if (summaryEl) {
            const top2 = [...competences].sort((a, b) => b.valeur - a.valeur).slice(0, 2);
            const names = top2.map(c => (isEn ? c.labelEn : c.labelFr));
            summaryEl.innerHTML = isEn
                ? `<strong>Strengths:</strong> ${names[0]} and ${names[1]} (${formatScore10(top2[0].valeur)} &amp; ${formatScore10(top2[1].valeur)})`
                : `<strong>Points forts :</strong> ${names[0]} et ${names[1]} (${formatScore10(top2[0].valeur)} et ${formatScore10(top2[1].valeur)})`;
        }

        syncHighlights();
    }

    function handleAxisKeydown(e, idx) {
        const vertices = svg.querySelectorAll('.radar-vertex');
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = (idx + 1) % N;
            if (vertices[next]) vertices[next].focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = (idx - 1 + N) % N;
            if (vertices[prev]) vertices[prev].focus();
        } else if (e.key === 'Escape') {
            selectedIdx = null;
            hoveredIdx = null;
            syncHighlights();
        }
    }

    function playRadarEntrance() {
        if (hasAnimated) return;
        hasAnimated = true;
        card.classList.add('is-in-view');

        if (isReducedMotion()) {
            currentProgress = 1;
            renderRadar();
            return;
        }

        const selfPoly = document.getElementById('radarSelfPoly');
        const vertices = svg.querySelectorAll('.radar-vertex');
        const duration = 1100;
        const start = performance.now();

        function easeOutBack(t) {
            const c1 = 1.35;
            const c3 = c1 + 1;
            return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        }

        function tick(now) {
            const raw = Math.min(1, (now - start) / duration);
            const eased = Math.min(1.06, easeOutBack(raw));
            currentProgress = raw;

            if (selfPoly) {
                selfPoly.setAttribute('points', buildPolygonPoints(competences.map(c => c.valeur * eased)));
            }
            vertices.forEach((v, i) => {
                const p = pointAt(i, ((competences[i].valeur * eased) / 100) * R);
                v.setAttribute('cx', p.x.toFixed(1));
                v.setAttribute('cy', p.y.toFixed(1));
            });

            if (centerVal && hoveredIdx === null && selectedIdx === null) {
                centerVal.textContent = getAvgScore10(raw);
            }

            if (raw < 1) {
                requestAnimationFrame(tick);
            } else {
                currentProgress = 1;
                if (selfPoly) selfPoly.setAttribute('points', buildPolygonPoints(competences.map(c => c.valeur)));
                vertices.forEach((v, i) => {
                    const p = pointAt(i, (competences[i].valeur / 100) * R);
                    v.setAttribute('cx', p.x.toFixed(1));
                    v.setAttribute('cy', p.y.toFixed(1));
                });
                updateCenterAndTooltip();
            }
        }

        requestAnimationFrame(tick);
    }

    if (goalToggle) {
        goalToggle.addEventListener('change', () => {
            const poly = document.getElementById('radarGoalPoly');
            if (poly) poly.classList.toggle('hidden', !goalToggle.checked);
            if (goalLegend) goalLegend.classList.toggle('hidden', !goalToggle.checked);
        });
    }

    renderRadar();
    window.drawRadar = renderRadar;

    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
                    playRadarEntrance();
                    obs.disconnect();
                }
            });
        }, { threshold: 0.3 });
        obs.observe(card);
    } else {
        playRadarEntrance();
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            themeBtn.classList.add('spin');
            setTimeout(() => themeBtn.classList.remove('spin'), 600);
        });
    }
});


const chatNotifBadge = document.getElementById('chatNotifBadge');

// Affiche le badge après la première réponse du bot si le chat est fermé
function maybeShowNotifBadge() {
    if (chatbox.classList.contains('hidden') && chatNotifBadge) {
        chatNotifBadge.classList.remove('hidden');
    }
}


// La réinitialisation et la navigation sont gérées par resetChatbox() et scrollToSection() ci-dessus.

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

// ========================================
// SYNTHÈSE RECRUTEUR IA (#aiProfileMatcher)
// ========================================
let activeAiRole = 'ai-engineer';

const aiRoleProfiles = {
    'ai-engineer': {
        score: 96,
        fr: {
            kicker: 'Profil ciblé • Spécialité principale',
            heading: 'Ingénieur IA & LLM / RAG',
            summary: 'Étudiant en Master 2 Ingénierie en Intelligence Artificielle (Paris 8) et alternant chez Thales, Steve conçoit des applications IA génératives (LLM, RAG, MCP), des agents intelligents et des modèles de Deep Learning en Python et C++.',
            skills: ['Python', 'LLM / RAG / MCP', 'Deep Learning (CNN)', 'C++', 'Agents IA', 'Git'],
            exps: [
                'Thales (2026–2027) — Apprenti Ingénieur Data & IA (LLM, RAG, MCP)',
                'Capgemini (2026) — Stage Ingénieur Data & Automatisation IA',
                'Certifications Agent IA, Claude & Cisco Modern AI (2026)'
            ],
            projects: [
                { label: 'Réseaux de Neurones Convolutifs (CNN) →', section: 'projects' },
                { label: 'Agent IA & Analyseur de CV IA →', section: 'projects' },
                { label: 'Voir l\'expérience Thales →', section: 'experience' }
            ]
        },
        en: {
            kicker: 'Target Role • Core Specialty',
            heading: 'AI & LLM / RAG Engineer',
            summary: 'Master 2 AI Engineering student (Université Paris 8) and apprentice at Thales, building generative AI systems (LLM, RAG, MCP), autonomous agents, and Deep Learning models in Python and C++.',
            skills: ['Python', 'LLM / RAG / MCP', 'Deep Learning (CNN)', 'C++', 'AI Agents', 'Git'],
            exps: [
                'Thales (2026–2027) — Data & AI Apprentice Engineer (LLM, RAG, MCP)',
                'Capgemini (2026) — Data & AI Automation Intern',
                'AI Agent, Claude & Cisco Modern AI Certifications (2026)'
            ],
            projects: [
                { label: 'Convolutional Neural Networks (CNN) →', section: 'projects' },
                { label: 'AI Agent & AI Resume Analyzer →', section: 'projects' },
                { label: 'View Thales Experience →', section: 'experience' }
            ]
        }
    },
    'data-scientist': {
        score: 94,
        fr: {
            kicker: 'Profil ciblé • Modélisation & Data',
            heading: 'Data Scientist',
            summary: 'Solide maîtrise de la chaîne Data Science : préparation et valorisation de données, modélisation Machine Learning / Deep Learning, statistiques et déploiement d’outils analytiques.',
            skills: ['Python', 'Machine Learning', 'Deep Learning', 'Big Data', 'SQL / NoSQL', 'Jupyter'],
            exps: [
                'Thales (2026–2027) — Exploitation & valorisation des données projet',
                'Capgemini (2026) — Ingénierie Data & automatisation',
                'Master 1 Informatique & Big Data + Cisco Data Science (2026)'
            ],
            projects: [
                { label: 'Projet Python & CNN →', section: 'projects' },
                { label: 'Analyse marché IA & Dashboards →', section: 'projects' },
                { label: 'Voir les certifications Data →', section: 'certifications' }
            ]
        },
        en: {
            kicker: 'Target Role • Modeling & Data',
            heading: 'Data Scientist',
            summary: 'Strong end-to-end Data Science foundation: data wrangling, Machine Learning and Deep Learning modeling, statistical analysis, and analytical tool delivery.',
            skills: ['Python', 'Machine Learning', 'Deep Learning', 'Big Data', 'SQL / NoSQL', 'Jupyter'],
            exps: [
                'Thales (2026–2027) — Project data exploitation & modeling',
                'Capgemini (2026) — Data Engineering & automation',
                'M1 Computer Science & Big Data + Cisco Data Science (2026)'
            ],
            projects: [
                { label: 'Python & CNN Project →', section: 'projects' },
                { label: 'AI Market Analysis & Dashboards →', section: 'projects' },
                { label: 'View Data Certifications →', section: 'certifications' }
            ]
        }
    },
    'data-analyst': {
        score: 92,
        fr: {
            kicker: 'Profil ciblé • Décisionnel & Visualisation',
            heading: 'Data Analyst & Business Intelligence',
            summary: 'Capacité à transformer des données brutes en tableaux de bord clairs et actionnables avec Power BI, SQL et Excel, validée par des dashboards interactifs multi-domaines.',
            skills: ['Power BI', 'SQL', 'Excel', 'Data Analytics', 'APIs REST', 'Python'],
            exps: [
                'Capgemini (2026) — Valorisation & automatisation de flux de données',
                'Certifications Power BI, SQL, Excel & Cisco Data Analytics (2026)',
                '5+ Dashboards interactifs (Économie, Emploi, Santé, Météo API)'
            ],
            projects: [
                { label: 'Dashboards Interactifs (Power BI / API) →', section: 'projects' },
                { label: 'Projets SQL & Excel →', section: 'projects' },
                { label: 'Voir les compétences Data →', section: 'skills' }
            ]
        },
        en: {
            kicker: 'Target Role • BI & Visualization',
            heading: 'Data Analyst & Business Intelligence',
            summary: 'Turns raw datasets into clear, actionable dashboards using Power BI, SQL, and Excel, backed by interactive multi-domain BI projects.',
            skills: ['Power BI', 'SQL', 'Excel', 'Data Analytics', 'REST APIs', 'Python'],
            exps: [
                'Capgemini (2026) — Data pipeline automation & reporting',
                'Power BI, SQL, Excel & Cisco Data Analytics Certifications (2026)',
                '5+ Interactive Dashboards (Economy, Jobs, Health, Weather API)'
            ],
            projects: [
                { label: 'Interactive Dashboards (Power BI / API) →', section: 'projects' },
                { label: 'SQL & Excel Projects →', section: 'projects' },
                { label: 'View Data Skills →', section: 'skills' }
            ]
        }
    },
    'fullstack': {
        score: 88,
        fr: {
            kicker: 'Profil ciblé • Développement Applicatif',
            heading: 'Développeur Web & Applications',
            summary: 'Expérience concrète en développement web, mobile et interfaces interactives (HTML5, CSS3, JavaScript, PHP, Android), avec un fort sens de l’UI et de l’intégration d’API.',
            skills: ['HTML5 / CSS3', 'JavaScript', 'PHP', 'SQL', 'Android / Kotlin', 'Git / GitHub'],
            exps: [
                'TiqTec (2025) — Stage Développeur Web & Application',
                'StreamVision (2024) — Affichage dynamique pour hôtel JO 2024',
                'Portfolio interactif, jeux 3D & applications web complètes'
            ],
            projects: [
                { label: 'Application Android Studio →', section: 'projects' },
                { label: 'SuperKart 3D & Projets Web →', section: 'projects' },
                { label: 'Voir l\'expérience TiqTec →', section: 'experience' }
            ]
        },
        en: {
            kicker: 'Target Role • Application Engineering',
            heading: 'Web & App Developer',
            summary: 'Hands-on experience building responsive web apps, Android apps, and interactive interfaces (HTML5, CSS3, JavaScript, PHP, APIs) with strong UI polish.',
            skills: ['HTML5 / CSS3', 'JavaScript', 'PHP', 'SQL', 'Android / Kotlin', 'Git / GitHub'],
            exps: [
                'TiqTec (2025) — Web & App Developer Intern',
                'StreamVision (2024) — Digital signage for Paris 2024 Olympics',
                'Interactive portfolio, 3D web game & full web apps'
            ],
            projects: [
                { label: 'Android Studio App →', section: 'projects' },
                { label: 'SuperKart 3D & Web Projects →', section: 'projects' },
                { label: 'View TiqTec Experience →', section: 'experience' }
            ]
        }
    }
};

window.selectRecruiterRole = function(roleKey) {
    const profile = aiRoleProfiles[roleKey];
    if (!profile) return;
    const isEn = currentLang === 'en';
    const data = profile[isEn ? 'en' : 'fr'];
    addMessage(data.heading, true);
    showTypingIndicator();
    setTimeout(() => {
        removeTypingIndicator();
        const skills = data.skills.join(' • ');
        const exps = data.exps.map(e => `• ${e}`).join('<br>');
        const labelScore = isEn ? `Match: ${profile.score}%` : `Adéquation : ${profile.score}%`;
        const labelBtn = isEn ? 'View Projects →' : 'Voir les projets →';
        const html = `<strong>${data.heading}</strong><br><span class="chat-recruiter-score">${labelScore}</span><br>${data.summary}<br><br><strong>${isEn ? 'Key Skills' : 'Compétences clés'} :</strong><br>${skills}<br><br><strong>${isEn ? 'Highlights' : 'Points clés'} :</strong><br>${exps}<br><br><button class="chat-link-btn" onclick="scrollToSection('projects')">${labelBtn}</button>`;
        addMessage(html, false);
    }, 350);
};

// ========================================
// BARRE DE COMMANDE IA (Ctrl+K)
// ========================================
const aiCommandIndex = [
    {
        icon: 'fa-solid fa-building-shield',
        catFr: 'Expérience', catEn: 'Experience',
        titleFr: 'Thales — Alternance Data & IA (LLM, RAG, MCP)',
        titleEn: 'Thales — Data & AI Apprenticeship (LLM, RAG, MCP)',
        subFr: '05 oct. 2026 – 30 sept. 2027 • Python, C++, IA générative',
        subEn: 'Oct 2026 – Sep 2027 • Python, C++, Generative AI',
        keywords: 'thales alternance ia llm rag mcp python c++ gennevilliers defense',
        action: () => jumpAndHighlight('#experience', '#experience .timeline--stages > .timeline-item:first-child > .timeline-content')
    },
    {
        icon: 'fa-solid fa-briefcase',
        catFr: 'Expérience', catEn: 'Experience',
        titleFr: 'Capgemini — Stage Data & Automatisation IA',
        titleEn: 'Capgemini — Data & AI Automation Intern',
        subFr: 'Juin – Sept. 2026 • Ingénierie Data & IA',
        subEn: 'Jun – Sep 2026 • Data Engineering & AI',
        keywords: 'capgemini stage data automatisation ia',
        action: () => jumpAndHighlight('#experience')
    },
    {
        icon: 'fa-solid fa-laptop-code',
        catFr: 'Expérience', catEn: 'Experience',
        titleFr: 'TiqTec & StreamVision — Développement Web / App',
        titleEn: 'TiqTec & StreamVision — Web & App Development',
        subFr: 'Stages 2024–2025 • Web, affichage dynamique JO 2024',
        subEn: '2024–2025 Internships • Web & Paris 2024 signage',
        keywords: 'tiqtec streamvision web app jo 2024 stage',
        action: () => jumpAndHighlight('#experience')
    },
    {
        icon: 'fa-solid fa-graduation-cap',
        catFr: 'Formation', catEn: 'Education',
        titleFr: 'Master 2 Ingénierie en Intelligence Artificielle (Paris 8)',
        titleEn: 'Master 2 AI Engineering (Université Paris 8)',
        subFr: '2026–2027 (Diplôme prévu sept. 2027) • Bac +5',
        subEn: '2026–2027 (Expected Sept. 2027) • Master Degree',
        keywords: 'master 2 ia paris 8 formation diplome big data licence bts',
        action: () => jumpAndHighlight('#formations')
    },
    {
        icon: 'fa-solid fa-brain',
        catFr: 'Projet IA', catEn: 'AI Project',
        titleFr: 'Projets IA & Deep Learning (CNN, Agent IA, Analyseur CV)',
        titleEn: 'AI & Deep Learning Projects (CNN, AI Agent, CV Analyzer)',
        subFr: 'Python, réseaux de neurones convolutifs, agents intelligents',
        subEn: 'Python, convolutional neural networks, intelligent agents',
        keywords: 'cnn python deep learning agent ia analyse cv machine learning projets',
        action: () => jumpAndHighlight('#projects', '.projects-box:not(.personal-projects-box)')
    },
    {
        icon: 'fa-solid fa-chart-line',
        catFr: 'Data / BI', catEn: 'Data / BI',
        titleFr: 'Dashboards Interactifs (Power BI, Météo API, Santé, Économie)',
        titleEn: 'Interactive Dashboards (Power BI, Weather API, Health, Economy)',
        subFr: 'Visualisation de données, SQL, Excel, APIs REST',
        subEn: 'Data visualization, SQL, Excel, REST APIs',
        keywords: 'dashboard power bi sql excel meteo api economie sante emploi astronomie data',
        action: () => jumpAndHighlight('.dashboards-wrapper')
    },
    {
        icon: 'fa-solid fa-code',
        catFr: 'Projets', catEn: 'Projects',
        titleFr: 'Projets Personnels & SuperKart 3D / Android',
        titleEn: 'Personal Projects & SuperKart 3D / Android',
        subFr: 'Applications mobiles, jeux 3D et dépôts GitHub',
        subEn: 'Mobile apps, 3D games and GitHub repositories',
        keywords: 'projets personnels superkart 3d android github jeux web',
        action: () => jumpAndHighlight('.personal-projects-box')
    },
    {
        icon: 'fa-solid fa-screwdriver-wrench',
        catFr: 'Compétences', catEn: 'Skills',
        titleFr: 'Compétences Techniques (Python, ML, SQL, Power BI, Web)',
        titleEn: 'Technical Skills (Python, ML, SQL, Power BI, Web)',
        subFr: 'Stack IA, Big Data, Visualisation & Développement',
        subEn: 'AI, Big Data, Visualization & Development Stack',
        keywords: 'competences skills python sql nosql power bi html css javascript git',
        action: () => jumpAndHighlight('#skills')
    },
    {
        icon: 'fa-solid fa-certificate',
        catFr: 'Certifications', catEn: 'Certifications',
        titleFr: 'Certifications (Claude, Agent IA, Cisco, Power BI, PIX, TOEIC)',
        titleEn: 'Certifications (Claude, AI Agent, Cisco, Power BI, PIX, TOEIC)',
        subFr: 'IA, Cybersécurité, Data Science, Python, Anglais',
        subEn: 'AI, Cybersecurity, Data Science, Python, English',
        keywords: 'certifications claude agent ia cisco cybersecurity power bi sql excel pix toeic ket caces',
        action: () => jumpAndHighlight('#certifications')
    },
    {
        icon: 'fa-solid fa-file-arrow-down',
        catFr: 'Action', catEn: 'Action',
        titleFr: 'Télécharger le CV de Steve (PDF)',
        titleEn: 'Download Steve\'s CV (PDF)',
        subFr: 'CV ANTON NELCON Steve — Format PDF',
        subEn: 'CV ANTON NELCON Steve — PDF Format',
        keywords: 'cv resume pdf telecharger download',
        action: () => {
            downloadSteveCV();
        }
    },
    {
        icon: 'fa-solid fa-envelope',
        catFr: 'Contact', catEn: 'Contact',
        titleFr: 'Contacter Steve (Email, LinkedIn, GitHub, Formulaire)',
        titleEn: 'Contact Steve (Email, LinkedIn, GitHub, Form)',
        subFr: 'antonsteve05@gmail.com • Paris, Île-de-France',
        subEn: 'antonsteve05@gmail.com • Paris, France',
        keywords: 'contact email mail linkedin github formulaire joindre',
        action: () => jumpAndHighlight('#contact')
    },
    {
        icon: 'fa-solid fa-robot',
        catFr: 'Assistant', catEn: 'Assistant',
        titleFr: 'Ouvrir l\'Assistant de Steve & Synthèse Recruteur',
        titleEn: 'Open Steve\'s Assistant & Recruiter Synthesis',
        subFr: 'Questions libres ou résumé par poste cible',
        subEn: 'Free questions or target role summary',
        keywords: 'assistant chat bot synthese recruteur aide',
        action: () => {
            if (chatbox) chatbox.classList.remove('hidden');
        }
    }
];

function jumpAndHighlight(scrollSelector, highlightSelector = null) {
    const scrollTarget = document.querySelector(scrollSelector);
    if (scrollTarget) {
        scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const hlTarget = document.querySelector(highlightSelector || scrollSelector);
    if (hlTarget) {
        hlTarget.classList.remove('ai-search-highlight');
        void hlTarget.offsetWidth;
        hlTarget.classList.add('ai-search-highlight');
        setTimeout(() => hlTarget.classList.remove('ai-search-highlight'), 1700);
    }
}

// Toast de confirmation + préférences d'accessibilité persistantes
let toastTimer = null;
function showActionToast(message) {
    const toast = document.getElementById('aiActionToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('visible');
    }, 2400);
}

const defaultA11yPrefs = {
    zoom: 1,
    highContrast: false,
    dyslexicFont: false,
    reducedMotion: false,
    readingMode: false
};

function loadA11yPrefs() {
    try {
        return { ...defaultA11yPrefs, ...JSON.parse(localStorage.getItem('steve_a11y_prefs') || '{}') };
    } catch {
        return { ...defaultA11yPrefs };
    }
}

let a11yPrefs = loadA11yPrefs();

function applyA11yPrefs() {
    const zoomVal = Math.min(1.3, Math.max(0.8, Number(a11yPrefs.zoom) || 1));
    a11yPrefs.zoom = Math.round(zoomVal * 10) / 10;
    document.documentElement.style.setProperty('--site-zoom', String(a11yPrefs.zoom));
    document.documentElement.classList.toggle('site-zoomed', a11yPrefs.zoom > 1);
    document.body.classList.toggle('a11y-high-contrast', Boolean(a11yPrefs.highContrast));
    document.body.classList.toggle('a11y-dyslexic', Boolean(a11yPrefs.dyslexicFont));
    document.body.classList.toggle('a11y-reduced-motion', Boolean(a11yPrefs.reducedMotion));
    document.body.classList.toggle('a11y-reading-mode', Boolean(a11yPrefs.readingMode));
    try {
        localStorage.setItem('steve_a11y_prefs', JSON.stringify(a11yPrefs));
    } catch { /* ignore */ }
}

// Composant modale générique (partagé entre Recherche .modal--search et Aide .modal--help)
function createCommandPaletteModal({ overlayId, inputId, resultsId, closeId, triggerId, getItems, emptyFr, emptyEn, layout = 'list' }) {
    const overlay = document.getElementById(overlayId);
    const input = document.getElementById(inputId);
    const resultsBox = document.getElementById(resultsId);
    const closeBtn = document.getElementById(closeId);
    const triggerEl = triggerId ? document.getElementById(triggerId) : null;

    if (!overlay || !input || !resultsBox) return null;

    let selectedIdx = 0;
    let currentMatches = [];
    let navNodes = [];
    let lastFocusedBeforeOpen = null;

    function executeItem(item, idx) {
        if (item.keepOpen) {
            item.action();
            render(input.value);
            selectedIdx = Math.min(idx, Math.max(0, navNodes.length - 1));
            updateHighlight();
        } else {
            close();
            item.action();
        }
    }

    function render(query) {
        const q = normalizeChatText(query);
        const isEn = currentLang === 'en';
        const items = getItems();
        currentMatches = items.filter(item => {
            if (!q) return true;
            const haystack = normalizeChatText(
                `${item.titleFr} ${item.titleEn} ${item.subFr} ${item.subEn} ${item.keywords || ''} ${item.catFr} ${item.catEn}`
            );
            return q.split(/\s+/).every(token => haystack.includes(token));
        });

        selectedIdx = 0;
        navNodes = [];
        resultsBox.innerHTML = '';

        if (currentMatches.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'ai-cmd-empty';
            empty.textContent = isEn ? emptyEn : emptyFr;
            resultsBox.appendChild(empty);
            return;
        }

        if (layout === 'sections') {
            renderHelpSections(currentMatches, isEn, q);
            updateHighlight();
            return;
        }

        currentMatches.forEach((item, idx) => {
            const title = isEn ? item.titleEn : item.titleFr;
            const sub = isEn ? item.subEn : item.subFr;
            const cat = isEn ? item.catEn : item.catFr;
            const status = typeof item.getStatus === 'function' ? item.getStatus(isEn) : null;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ai-cmd-item${idx === selectedIdx ? ' selected' : ''}`;
            btn.setAttribute('role', 'option');
            if (status && typeof status.pressed === 'boolean') {
                btn.setAttribute('aria-pressed', String(status.pressed));
            }
            btn.setAttribute('aria-label', status ? `${title}, ${status.text} — ${cat}` : `${title} — ${cat}`);

            const statusHtml = status
                ? `<span class="ai-cmd-status ${status.cls}">${status.dot ? '<span class="ai-cmd-status-dot" aria-hidden="true"></span>' : ''}${status.text}</span>`
                : '';

            btn.innerHTML = `
                <span class="ai-cmd-item-main">
                    <i class="${item.icon}" aria-hidden="true"></i>
                    <span>
                        <span class="ai-cmd-item-title">${title}</span>
                        <span class="ai-cmd-item-sub">${sub}</span>
                    </span>
                </span>
                <span class="ai-cmd-item-right">
                    ${statusHtml}
                    <span class="ai-cmd-item-cat">${cat}</span>
                </span>
            `;
            btn.addEventListener('click', () => executeItem(item, idx));
            navNodes.push({ el: btn, item });
            resultsBox.appendChild(btn);
        });
    }

    function renderHelpSections(matches, isEn, query) {
        const groupOrder = ['Accessibilité', 'Affichage', 'Navigation', 'Liens & Contact', 'Raccourcis clavier'];
        const zoomTitles = new Set(['Agrandir le texte', 'Réduire le texte', 'Réinitialiser la taille du texte']);

        groupOrder.forEach(catKey => {
            const groupItems = matches.filter(m => m.catFr === catKey);
            if (groupItems.length === 0) return;

            const sec = document.createElement('div');
            sec.className = 'ai-help-section';

            const secTitle = document.createElement('h4');
            secTitle.className = 'ai-help-sec-title';
            secTitle.textContent = isEn ? groupItems[0].catEn : groupItems[0].catFr;
            sec.appendChild(secTitle);

            if (catKey === 'Accessibilité') {
                const zoomItems = groupItems.filter(i => zoomTitles.has(i.titleFr));
                const tileItems = groupItems.filter(i => !zoomTitles.has(i.titleFr));

                if (zoomItems.length > 0 && !query) {
                    const zoomBar = document.createElement('div');
                    zoomBar.className = 'ai-help-zoom-bar';

                    const lbl = document.createElement('span');
                    lbl.className = 'ai-help-zoom-label';
                    lbl.textContent = isEn ? 'Text size' : 'Taille du texte';
                    zoomBar.appendChild(lbl);

                    const ctrls = document.createElement('div');
                    ctrls.className = 'ai-help-zoom-controls';

                    const decItem = zoomItems.find(i => i.titleFr === 'Réduire le texte');
                    const incItem = zoomItems.find(i => i.titleFr === 'Agrandir le texte');
                    const rstItem = zoomItems.find(i => i.titleFr === 'Réinitialiser la taille du texte');

                    const mkZoomBtn = (text, item, aria) => {
                        const b = document.createElement('button');
                        b.type = 'button';
                        b.className = 'ai-help-zoom-btn';
                        b.textContent = text;
                        b.setAttribute('aria-label', aria);
                        const myIdx = navNodes.length;
                        b.addEventListener('click', () => executeItem(item, myIdx));
                        navNodes.push({ el: b, item });
                        return b;
                    };

                    if (decItem) ctrls.appendChild(mkZoomBtn('A-', decItem, isEn ? 'Decrease text size' : 'Réduire le texte'));
                    const valSpan = document.createElement('span');
                    valSpan.className = 'ai-help-zoom-val';
                    valSpan.textContent = `${Math.round(a11yPrefs.zoom * 100)} %`;
                    ctrls.appendChild(valSpan);
                    if (incItem) ctrls.appendChild(mkZoomBtn('A+', incItem, isEn ? 'Increase text size' : 'Agrandir le texte'));
                    if (rstItem) ctrls.appendChild(mkZoomBtn('↺', rstItem, isEn ? 'Reset text size' : 'Réinitialiser la taille du texte'));

                    zoomBar.appendChild(ctrls);
                    sec.appendChild(zoomBar);
                } else if (zoomItems.length > 0 && query) {
                    // Si filtré par recherche, afficher les boutons zoom dans la grille
                    tileItems.unshift(...zoomItems);
                }

                if (tileItems.length > 0) {
                    const grid = document.createElement('div');
                    grid.className = 'ai-help-tiles-grid';
                    tileItems.forEach(item => grid.appendChild(buildHelpTile(item, isEn)));
                    sec.appendChild(grid);
                }
            } else if (catKey === 'Affichage') {
                const grid = document.createElement('div');
                grid.className = 'ai-help-tiles-grid';
                groupItems.forEach(item => grid.appendChild(buildHelpTile(item, isEn)));
                sec.appendChild(grid);
            } else if (catKey === 'Navigation') {
                const chipsWrap = document.createElement('div');
                chipsWrap.className = 'ai-help-nav-chips';
                groupItems.forEach(item => {
                    const title = isEn ? item.titleEn : item.titleFr;
                    const chip = document.createElement('button');
                    chip.type = 'button';
                    chip.className = 'ai-help-chip';
                    chip.setAttribute('role', 'option');
                    chip.setAttribute('aria-label', `${title} — ${isEn ? item.catEn : item.catFr}`);
                    chip.innerHTML = `<i class="${item.icon}" aria-hidden="true"></i><span>${title}</span>`;
                    const myIdx = navNodes.length;
                    chip.addEventListener('click', () => executeItem(item, myIdx));
                    navNodes.push({ el: chip, item });
                    chipsWrap.appendChild(chip);
                });
                sec.appendChild(chipsWrap);
            } else if (catKey === 'Liens & Contact') {
                const list = document.createElement('div');
                list.className = 'ai-help-links-list';
                groupItems.forEach(item => {
                    const title = isEn ? item.titleEn : item.titleFr;
                    const row = document.createElement('button');
                    row.type = 'button';
                    row.className = 'ai-help-link-row';
                    row.setAttribute('role', 'option');
                    row.setAttribute('aria-label', `${title} — ${isEn ? item.catEn : item.catFr}`);
                    row.innerHTML = `
                        <span class="ai-help-link-left">
                            <i class="${item.icon}" aria-hidden="true"></i>
                            <span>${title}</span>
                        </span>
                        <span class="ai-help-link-arrow" aria-hidden="true">→</span>
                    `;
                    const myIdx = navNodes.length;
                    row.addEventListener('click', () => executeItem(item, myIdx));
                    navNodes.push({ el: row, item });
                    list.appendChild(row);
                });
                sec.appendChild(list);
            } else if (catKey === 'Raccourcis clavier') {
                const wrap = document.createElement('div');
                wrap.className = 'ai-help-shortcuts';
                wrap.innerHTML = `
                    <span class="ai-help-shortcut-pill"><kbd>/</kbd> ${isEn ? 'or' : 'ou'} <kbd>Ctrl</kbd>+<kbd>K</kbd> <span>${isEn ? 'Search' : 'Recherche'}</span></span>
                    <span class="ai-help-shortcut-pill"><kbd>?</kbd> <span>${isEn ? 'Help' : 'Aide'}</span></span>
                    <span class="ai-help-shortcut-pill"><kbd>T</kbd> <span>${isEn ? 'Theme' : 'Thème'}</span></span>
                    <span class="ai-help-shortcut-pill"><kbd>G</kbd> → <kbd>P</kbd> <span>${isEn ? 'Projects' : 'Projets'}</span></span>
                `;
                sec.appendChild(wrap);
            }

            resultsBox.appendChild(sec);
        });
    }

    function buildHelpTile(item, isEn) {
        const title = isEn ? item.titleEn : item.titleFr;
        const cat = isEn ? item.catEn : item.catFr;
        const status = typeof item.getStatus === 'function' ? item.getStatus(isEn) : null;
        const tile = document.createElement('button');
        tile.type = 'button';
        const isActive = Boolean(status && status.pressed);
        tile.className = `ai-help-tile${isActive ? ' is-active' : ''}`;
        tile.setAttribute('role', 'option');
        if (status && typeof status.pressed === 'boolean') {
            tile.setAttribute('aria-pressed', String(status.pressed));
        }
        tile.setAttribute('aria-label', status ? `${title}, ${status.text} — ${cat}` : `${title} — ${cat}`);

        const badgeHtml = status
            ? `<span class="ai-cmd-status ai-help-tile-badge ${status.cls}">${status.dot ? '<span class="ai-cmd-status-dot" aria-hidden="true"></span>' : ''}${status.text}</span>`
            : '';

        tile.innerHTML = `
            ${badgeHtml}
            <i class="${item.icon} ai-help-tile-icon" aria-hidden="true"></i>
            <span class="ai-help-tile-label">${title}</span>
        `;
        const myIdx = navNodes.length;
        tile.addEventListener('click', () => executeItem(item, myIdx));
        navNodes.push({ el: tile, item });
        return tile;
    }

    function updateHighlight() {
        navNodes.forEach((node, i) => {
            node.el.classList.toggle('selected', i === selectedIdx);
            if (i === selectedIdx) node.el.scrollIntoView({ block: 'nearest' });
        });
    }

    function open() {
        lastFocusedBeforeOpen = document.activeElement;
        overlay.classList.remove('hidden');
        input.value = '';
        render('');
        setTimeout(() => input.focus(), 20);
    }

    function close() {
        if (overlay.classList.contains('hidden')) return;
        overlay.classList.add('hidden');
        const targetFocus = triggerEl || lastFocusedBeforeOpen;
        if (targetFocus && typeof targetFocus.focus === 'function') {
            targetFocus.focus();
        }
    }

    function isOpen() {
        return !overlay.classList.contains('hidden');
    }

    if (triggerEl) triggerEl.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
    });

    input.addEventListener('input', () => render(input.value));

    // Focus trap + navigation clavier (↑ ↓ ← → Entrée Échap)
    overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            const focusables = Array.from(overlay.querySelectorAll('input, button:not([disabled])'));
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowRight') && navNodes.length > 0) {
            e.preventDefault();
            selectedIdx = (selectedIdx + 1) % navNodes.length;
            updateHighlight();
        } else if ((e.key === 'ArrowUp' || e.key === 'ArrowLeft') && navNodes.length > 0) {
            e.preventDefault();
            selectedIdx = (selectedIdx - 1 + navNodes.length) % navNodes.length;
            updateHighlight();
        } else if (e.key === 'Enter' && document.activeElement === input && navNodes[selectedIdx]) {
            e.preventDefault();
            const chosen = navNodes[selectedIdx];
            executeItem(chosen.item, selectedIdx);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            close();
        }
    });

    return { open, close, isOpen, refresh: () => render(input.value) };
}

function openSteveAssistant() {
    if (chatbox) chatbox.classList.remove('hidden');
}

function getHelpActions() {
    const isEn = currentLang === 'en';
    const pct = Math.round(a11yPrefs.zoom * 100);
    const onText = isEn ? 'Enabled' : 'Activé';
    const offText = isEn ? 'Disabled' : 'Désactivé';
    const toggleBadge = (isOn) => ({
        isToggle: true,
        pressed: Boolean(isOn),
        cls: isOn ? 'is-on' : 'is-off',
        dot: true,
        text: isOn ? onText : offText
    });

    return [
        // Accessibilité
        {
            icon: 'fa-solid fa-magnifying-glass-plus',
            catFr: 'Accessibilité', catEn: 'Accessibility',
            titleFr: 'Agrandir le texte', titleEn: 'Increase text size',
            subFr: 'Augmente la taille de la police (+10 %)', subEn: 'Increases font size (+10%)',
            keywords: 'agrandir texte zoom police taille plus accessibilite',
            keepOpen: true,
            getStatus: () => ({ cls: 'is-value', dot: false, text: `${Math.round(a11yPrefs.zoom * 100)} %` }),
            action: () => {
                a11yPrefs.zoom = Math.min(1.3, a11yPrefs.zoom + 0.1);
                applyA11yPrefs();
                showActionToast(isEn ? `Text enlarged (${Math.round(a11yPrefs.zoom * 100)}%)` : `Texte agrandi (${Math.round(a11yPrefs.zoom * 100)}%)`);
            }
        },
        {
            icon: 'fa-solid fa-magnifying-glass-minus',
            catFr: 'Accessibilité', catEn: 'Accessibility',
            titleFr: 'Réduire le texte', titleEn: 'Decrease text size',
            subFr: 'Diminue la taille de la police (-10 %)', subEn: 'Decreases font size (-10%)',
            keywords: 'reduire texte zoom police taille moins accessibilite',
            keepOpen: true,
            getStatus: () => ({ cls: 'is-value', dot: false, text: `${Math.round(a11yPrefs.zoom * 100)} %` }),
            action: () => {
                a11yPrefs.zoom = Math.max(0.8, a11yPrefs.zoom - 0.1);
                applyA11yPrefs();
                showActionToast(isEn ? `Text reduced (${Math.round(a11yPrefs.zoom * 100)}%)` : `Texte réduit (${Math.round(a11yPrefs.zoom * 100)}%)`);
            }
        },
        {
            icon: 'fa-solid fa-rotate-left',
            catFr: 'Accessibilité', catEn: 'Accessibility',
            titleFr: 'Réinitialiser la taille du texte', titleEn: 'Reset text size',
            subFr: 'Remet la taille de police à 100 %', subEn: 'Reset font size to 100%',
            keywords: 'reinitialiser reset taille texte defaut 100',
            keepOpen: true,
            getStatus: () => ({ cls: 'is-value', dot: false, text: `${Math.round(a11yPrefs.zoom * 100)} %` }),
            action: () => {
                a11yPrefs.zoom = 1;
                applyA11yPrefs();
                showActionToast(isEn ? 'Text size reset (100%)' : 'Taille du texte réinitialisée (100%)');
            }
        },
        {
            icon: 'fa-solid fa-circle-half-stroke',
            catFr: 'Accessibilité', catEn: 'Accessibility',
            titleFr: 'Mode contraste élevé',
            titleEn: 'High contrast mode',
            subFr: 'Renforce les contrastes de l’interface', subEn: 'Boosts visual contrast',
            keywords: 'contraste eleve high contrast visibilite',
            keepOpen: true,
            getStatus: () => toggleBadge(a11yPrefs.highContrast),
            action: () => {
                a11yPrefs.highContrast = !a11yPrefs.highContrast;
                applyA11yPrefs();
                showActionToast(a11yPrefs.highContrast
                    ? (isEn ? 'High contrast enabled' : 'Contraste élevé activé')
                    : (isEn ? 'High contrast disabled' : 'Contraste élevé désactivé'));
            }
        },
        {
            icon: 'fa-solid fa-font',
            catFr: 'Accessibilité', catEn: 'Accessibility',
            titleFr: 'Police lisible (dyslexie)',
            titleEn: 'Readable font (dyslexia)',
            subFr: 'Bascule vers une police plus espacée', subEn: 'Switches to a wider, clearer font',
            keywords: 'police lisible dyslexie font verdana',
            keepOpen: true,
            getStatus: () => toggleBadge(a11yPrefs.dyslexicFont),
            action: () => {
                a11yPrefs.dyslexicFont = !a11yPrefs.dyslexicFont;
                applyA11yPrefs();
                showActionToast(a11yPrefs.dyslexicFont
                    ? (isEn ? 'Readable font enabled' : 'Police lisible activée')
                    : (isEn ? 'Default font restored' : 'Police par défaut rétablie'));
            }
        },
        {
            icon: 'fa-solid fa-pause',
            catFr: 'Accessibilité', catEn: 'Accessibility',
            titleFr: 'Réduire les animations',
            titleEn: 'Reduce animations',
            subFr: 'Désactive les transitions et mouvements', subEn: 'Disables motion and transitions',
            keywords: 'reduire animations motion mouvement',
            keepOpen: true,
            getStatus: () => toggleBadge(a11yPrefs.reducedMotion),
            action: () => {
                a11yPrefs.reducedMotion = !a11yPrefs.reducedMotion;
                applyA11yPrefs();
                showActionToast(a11yPrefs.reducedMotion
                    ? (isEn ? 'Animations reduced' : 'Animations réduites')
                    : (isEn ? 'Animations enabled' : 'Animations réactivées'));
            }
        },
        // Affichage
        {
            icon: 'fa-solid fa-moon',
            catFr: 'Affichage', catEn: 'Display',
            titleFr: 'Changer de thème (clair / sombre)', titleEn: 'Toggle theme (light / dark)',
            subFr: 'Raccourci clavier : T', subEn: 'Keyboard shortcut: T',
            keywords: 'theme mode sombre clair bleu rouge toggle',
            keepOpen: true,
            getStatus: () => {
                const isDark = document.body.classList.contains('dark-theme');
                return {
                    isToggle: true,
                    pressed: isDark,
                    cls: isDark ? 'is-on' : 'is-off',
                    dot: true,
                    text: isDark ? (isEn ? 'Dark' : 'Sombre') : (isEn ? 'Light' : 'Clair')
                };
            },
            action: () => {
                const themeBtn = document.getElementById('theme-toggle');
                if (themeBtn) themeBtn.click();
                showActionToast(isEn ? 'Theme changed' : 'Thème changé');
            }
        },
        {
            icon: 'fa-solid fa-language',
            catFr: 'Affichage', catEn: 'Display',
            titleFr: 'Changer de langue (FR / EN)', titleEn: 'Switch language (FR / EN)',
            subFr: 'Traduit tout le portfolio et l’assistant', subEn: 'Translates the portfolio and assistant',
            keywords: 'langue language francais anglais fr en',
            keepOpen: true,
            getStatus: () => ({ cls: 'is-value', dot: false, text: currentLang === 'en' ? 'EN' : 'FR' }),
            action: () => {
                const langBtn = document.getElementById('languageToggle');
                if (langBtn) langBtn.click();
                showActionToast(currentLang === 'en' ? 'Language: English' : 'Langue : Français');
            }
        },
        {
            icon: 'fa-solid fa-book-open',
            catFr: 'Affichage', catEn: 'Display',
            titleFr: 'Mode lecture',
            titleEn: 'Reading mode',
            subFr: 'Masque particules et éléments décoratifs', subEn: 'Hides particles and decorative bars',
            keywords: 'mode lecture reading masquer particules decoratif',
            keepOpen: true,
            getStatus: () => toggleBadge(a11yPrefs.readingMode),
            action: () => {
                a11yPrefs.readingMode = !a11yPrefs.readingMode;
                applyA11yPrefs();
                showActionToast(a11yPrefs.readingMode
                    ? (isEn ? 'Reading mode enabled' : 'Mode lecture activé')
                    : (isEn ? 'Reading mode disabled' : 'Mode lecture désactivé'));
            }
        },
        {
            icon: 'fa-solid fa-expand',
            catFr: 'Affichage', catEn: 'Display',
            titleFr: 'Plein écran', titleEn: 'Fullscreen',
            subFr: 'Active ou quitte le mode plein écran', subEn: 'Enter or exit fullscreen mode',
            keywords: 'plein ecran fullscreen f11',
            keepOpen: true,
            getStatus: () => toggleBadge(Boolean(document.fullscreenElement)),
            action: () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen?.();
                    showActionToast(isEn ? 'Fullscreen enabled' : 'Plein écran activé');
                } else {
                    document.exitFullscreen?.();
                    showActionToast(isEn ? 'Fullscreen exited' : 'Plein écran quitté');
                }
            }
        },
        // Navigation
        {
            icon: 'fa-solid fa-folder-open',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Aller à Projets', titleEn: 'Go to Projects',
            subFr: 'Raccourci : G puis P', subEn: 'Shortcut: G then P',
            keywords: 'aller projets navigation',
            action: () => { jumpAndHighlight('#projects'); showActionToast(isEn ? 'Section: Projects' : 'Section : Projets'); }
        },
        {
            icon: 'fa-solid fa-screwdriver-wrench',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Aller à Compétences', titleEn: 'Go to Skills',
            subFr: 'Stack IA, Data & Développement', subEn: 'AI, Data & Dev Stack',
            keywords: 'aller competences skills navigation',
            action: () => { jumpAndHighlight('#skills'); showActionToast(isEn ? 'Section: Skills' : 'Section : Compétences'); }
        },
        {
            icon: 'fa-solid fa-certificate',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Aller à Certifications', titleEn: 'Go to Certifications',
            subFr: 'Claude, Agent IA, Cisco, Power BI, PIX, TOEIC', subEn: 'Claude, AI Agent, Cisco, Power BI, PIX, TOEIC',
            keywords: 'aller certifications navigation',
            action: () => { jumpAndHighlight('#certifications'); showActionToast(isEn ? 'Section: Certifications' : 'Section : Certifications'); }
        },
        {
            icon: 'fa-solid fa-briefcase',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Aller à Expériences', titleEn: 'Go to Experience',
            subFr: 'Thales, Capgemini, TiqTec, StreamVision', subEn: 'Thales, Capgemini, TiqTec, StreamVision',
            keywords: 'aller experiences thales capgemini navigation',
            action: () => { jumpAndHighlight('#experience'); showActionToast(isEn ? 'Section: Experience' : 'Section : Expériences'); }
        },
        {
            icon: 'fa-solid fa-envelope',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Aller à Contact', titleEn: 'Go to Contact',
            subFr: 'Formulaire et coordonnées', subEn: 'Form and contact details',
            keywords: 'aller contact navigation',
            action: () => { jumpAndHighlight('#contact'); showActionToast(isEn ? 'Section: Contact' : 'Section : Contact'); }
        },
        {
            icon: 'fa-solid fa-arrow-up',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Retour en haut de page', titleEn: 'Back to top',
            subFr: 'Remonte tout en haut du portfolio', subEn: 'Scroll to top of page',
            keywords: 'haut page top accueil retour',
            action: () => { window.scrollTo({ top: 0, behavior: 'smooth' }); showActionToast(isEn ? 'Back to top' : 'Haut de page'); }
        },
        {
            icon: 'fa-solid fa-magnifying-glass',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Ouvrir la recherche', titleEn: 'Open search',
            subFr: 'Raccourci : / ou Ctrl+K', subEn: 'Shortcut: / or Ctrl+K',
            keywords: 'recherche loupe ctrl k',
            action: () => { if (typeof window.openSearchPalette === 'function') window.openSearchPalette(); }
        },
        {
            icon: 'fa-solid fa-robot',
            catFr: 'Navigation', catEn: 'Navigation',
            titleFr: 'Ouvrir l’Assistant de Steve', titleEn: 'Open Steve’s Assistant',
            subFr: 'Chat IA & Synthèse Recruteur', subEn: 'AI Chat & Recruiter Summary',
            keywords: 'assistant chat support ia',
            action: openSteveAssistant
        },
        // Liens & Contact
        {
            icon: 'fa-brands fa-github',
            catFr: 'Liens & Contact', catEn: 'Links & Contact',
            titleFr: 'Voir mon GitHub', titleEn: 'View my GitHub',
            subFr: 'github.com/an-Steve', subEn: 'github.com/an-Steve',
            keywords: 'github code repos',
            action: () => { window.open('https://github.com/an-Steve', '_blank', 'noopener,noreferrer'); }
        },
        {
            icon: 'fa-brands fa-linkedin-in',
            catFr: 'Liens & Contact', catEn: 'Links & Contact',
            titleFr: 'Voir mon LinkedIn', titleEn: 'View my LinkedIn',
            subFr: 'linkedin.com/in/ansteve', subEn: 'linkedin.com/in/ansteve',
            keywords: 'linkedin profil reseau',
            action: () => { window.open('https://www.linkedin.com/in/ansteve', '_blank', 'noopener,noreferrer'); }
        },
        {
            icon: 'fa-solid fa-file-arrow-down',
            catFr: 'Liens & Contact', catEn: 'Links & Contact',
            titleFr: 'Télécharger mon CV (PDF)', titleEn: 'Download my CV (PDF)',
            subFr: 'CV ANTON NELCON Steve', subEn: 'CV ANTON NELCON Steve',
            keywords: 'cv pdf telecharger download',
            action: () => {
                downloadSteveCV();
                showActionToast(isEn ? 'Downloading CV...' : 'Téléchargement du CV...');
            }
        },
        {
            icon: 'fa-solid fa-paper-plane',
            catFr: 'Liens & Contact', catEn: 'Links & Contact',
            titleFr: 'M’envoyer un email', titleEn: 'Send me an email',
            subFr: 'antonsteve05@gmail.com', subEn: 'antonsteve05@gmail.com',
            keywords: 'envoyer email mailto contacter',
            action: () => { window.location.href = 'mailto:antonsteve05@gmail.com'; }
        },
        {
            icon: 'fa-solid fa-copy',
            catFr: 'Liens & Contact', catEn: 'Links & Contact',
            titleFr: 'Copier mon adresse email', titleEn: 'Copy my email address',
            subFr: 'Copie antonsteve05@gmail.com dans le presse-papiers', subEn: 'Copies antonsteve05@gmail.com to clipboard',
            keywords: 'copier email presse papiers clipboard',
            action: async () => {
                try {
                    await navigator.clipboard.writeText('antonsteve05@gmail.com');
                    showActionToast(isEn ? 'Email copied!' : 'Email copié !');
                } catch {
                    showActionToast('antonsteve05@gmail.com');
                }
            }
        },
        // Raccourcis clavier
        {
            icon: 'fa-solid fa-keyboard',
            catFr: 'Raccourcis clavier', catEn: 'Keyboard shortcuts',
            titleFr: 'Raccourcis disponibles : / ou Ctrl+K • ? • T • G puis P',
            titleEn: 'Shortcuts: / or Ctrl+K • ? • T • G then P',
            subFr: 'Recherche (/ ou Ctrl+K) • Aide (?) • Thème (T) • Projets (G→P)',
            subEn: 'Search (/ or Ctrl+K) • Help (?) • Theme (T) • Projects (G→P)',
            keywords: 'raccourcis clavier shortcuts help',
            action: () => showActionToast('/ ou Ctrl+K (Recherche) • ? (Aide) • T (Thème) • G+P (Projets)')
        }
    ];
}

document.addEventListener('DOMContentLoaded', () => {
    applyA11yPrefs();

    const searchModal = createCommandPaletteModal({
        overlayId: 'aiCommandPalette',
        inputId: 'aiCommandInput',
        resultsId: 'aiCommandResults',
        closeId: 'aiCommandClose',
        triggerId: 'aiCommandTrigger',
        getItems: () => aiCommandIndex,
        emptyFr: 'Aucun résultat trouvé. Essayez « Thales », « Python », « Power BI » ou « CV ».',
        emptyEn: 'No matching section or project found. Try "Thales", "Python", "Power BI", or "CV".'
    });

    const helpModal = createCommandPaletteModal({
        overlayId: 'aiHelpPalette',
        inputId: 'aiHelpInput',
        resultsId: 'aiHelpResults',
        closeId: 'aiHelpClose',
        triggerId: 'supportMenuToggle',
        getItems: getHelpActions,
        emptyFr: 'Aucune action trouvée. Essayez « contraste », « thème », « CV » ou « raccourcis ».',
        emptyEn: 'No action found. Try "contrast", "theme", "CV", or "shortcuts".',
        layout: 'sections'
    });

    if (searchModal) window.openSearchPalette = searchModal.open;
    if (helpModal) window.openHelpPalette = helpModal.open;

    const resetAllBtn = document.getElementById('aiHelpResetAll');
    if (resetAllBtn && helpModal) {
        resetAllBtn.addEventListener('click', () => {
            a11yPrefs = { ...defaultA11yPrefs };
            applyA11yPrefs();
            helpModal.refresh();
            showActionToast(currentLang === 'en' ? 'Settings reset to default' : 'Réglages réinitialisés');
        });
    }

    // Glissement vers le bas pour fermer le bottom sheet sur mobile
    const dragHandle = document.getElementById('aiHelpDragHandle');
    if (dragHandle && helpModal) {
        let touchStartY = 0;
        dragHandle.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        dragHandle.addEventListener('touchend', (e) => {
            const deltaY = e.changedTouches[0].clientY - touchStartY;
            if (deltaY > 75) helpModal.close();
        }, { passive: true });
    }

    const helpAssistantBtn = document.getElementById('aiHelpAssistantBtn');
    if (helpAssistantBtn && helpModal) {
        helpAssistantBtn.addEventListener('click', () => {
            helpModal.close();
            openSteveAssistant();
        });
    }

    let lastKeyGTime = 0;

    document.addEventListener('keydown', (e) => {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        const isTyping = tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;

        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (helpModal && helpModal.isOpen()) helpModal.close();
            if (searchModal) searchModal.isOpen() ? searchModal.close() : searchModal.open();
            return;
        }

        if (isTyping) return;

        if (e.key === '/') {
            e.preventDefault();
            if (helpModal && helpModal.isOpen()) helpModal.close();
            if (searchModal) searchModal.open();
        } else if (e.key === '?') {
            e.preventDefault();
            if (searchModal && searchModal.isOpen()) searchModal.close();
            if (helpModal) helpModal.isOpen() ? helpModal.close() : helpModal.open();
        } else if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const themeBtn = document.getElementById('theme-toggle');
            if (themeBtn) {
                themeBtn.click();
                showActionToast(currentLang === 'en' ? 'Theme changed' : 'Thème changé');
            }
        } else if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey) {
            lastKeyGTime = Date.now();
        } else if (e.key.toLowerCase() === 'p' && Date.now() - lastKeyGTime < 1000) {
            lastKeyGTime = 0;
            jumpAndHighlight('#projects');
            showActionToast(currentLang === 'en' ? 'Section: Projects' : 'Section : Projets');
        }
    });
});

// ========================================
// ACCORDÉON INTERACTIF DES MISSIONS (#experience)
// ========================================
const missionDetailsData = [
    // --- THALES ---
    {
        id: 'exp-thales-task1',
        tech: ['Python', 'PyTorch', 'FastAPI', 'Docker'],
        link: { labelFr: 'Voir les projets IA', labelEn: 'View AI projects', selector: '#projects' },
        fr: {
            description: "Conception et développement d'applications d'Intelligence Artificielle dédiées aux environnements métier et systèmes critiques.",
            actions: [
                "Structuration de pipelines d'inférence et d'entraînement en Python",
                "Intégration de modèles IA dans des services applicatifs testables",
                "Rédaction de tests unitaires et documentation technique"
            ],
            resultat: "Acquisition d'une méthodologie industrielle complète, du prototype à l'intégration."
        },
        en: {
            description: "Design and development of Artificial Intelligence applications tailored to critical business and engineering environments.",
            actions: [
                "Built Python inference and training pipelines",
                "Integrated AI models into testable application services",
                "Wrote unit tests and technical documentation"
            ],
            resultat: "Gained end-to-end industrial AI engineering experience from prototype to integration."
        }
    },
    {
        id: 'exp-thales-task2',
        tech: ['Python', 'APIs REST', 'Streamlit', 'Git'],
        link: { labelFr: 'Voir les projets IA', labelEn: 'View AI projects', selector: '#projects' },
        fr: {
            description: "Création d'outils internes assistés par l'IA pour accélérer l'analyse, la recherche d'information et la productivité des équipes.",
            actions: [
                "Développement d'interfaces utilisateurs claires pour exploiter les modèles",
                "Automatisation de tâches récurrentes d'analyse et de synthèse",
                "Recueil des retours utilisateurs pour itérer rapidement"
            ],
            resultat: "Outils adoptés au quotidien permettant un gain de temps mesurable sur les workflows."
        },
        en: {
            description: "Built internal AI-powered tools to speed up analysis, information retrieval, and team productivity.",
            actions: [
                "Developed clean user interfaces to interact with AI models",
                "Automated recurring analysis and summarization workflows",
                "Iterated quickly based on engineering team feedback"
            ],
            resultat: "Delivered practical tools that measurably reduced manual analysis time."
        }
    },
    {
        id: 'exp-thales-task3',
        tech: ['Python', 'Pandas', 'SQL', 'Power BI'],
        link: { labelFr: 'Voir les Dashboards Data', labelEn: 'View Data Dashboards', selector: '.dashboards-wrapper' },
        fr: {
            description: "Collecte, nettoyage et valorisation des données issues des projets techniques afin d'alimenter les modèles et la prise de décision.",
            actions: [
                "Préparation, normalisation et contrôle qualité des jeux de données",
                "Extraction d'indicateurs clés et structuration des bases",
                "Mise en place de visualisations claires pour le suivi"
            ],
            resultat: "Données fiabilisées et directement exploitables par les équipes IA et métier."
        },
        en: {
            description: "Collected, cleaned, and leveraged project datasets to feed AI models and support engineering decisions.",
            actions: [
                "Preprocessed, normalized, and validated dataset quality",
                "Extracted key metrics and structured data pipelines",
                "Created clear visual reports for project tracking"
            ],
            resultat: "Improved data reliability and readiness for downstream AI and analytics."
        }
    },
    {
        id: 'exp-thales-task4',
        tech: ['LLM', 'RAG', 'MCP', 'Embeddings', 'Python'],
        link: { labelFr: 'Voir les projets IA', labelEn: 'View AI projects', selector: '#projects' },
        fr: {
            description: "Veille active et prototypage autour de l'IA générative : architectures RAG (Retrieval-Augmented Generation) et protocoles MCP pour connecter les LLM aux outils.",
            actions: [
                "Indexation vectorielle de documentation technique et recherche sémantique",
                "Évaluation de la pertinence des réponses et réduction des hallucinations",
                "Prototypage de connecteurs MCP pour exposer des sources de données aux LLM"
            ],
            resultat: "Montée en compétence pointue sur les architectures LLM/RAG/MCP de dernière génération."
        },
        en: {
            description: "Hands-on prototyping with Generative AI: RAG (Retrieval-Augmented Generation) pipelines and Model Context Protocol (MCP) tool integrations.",
            actions: [
                "Built vector indexing and semantic retrieval over technical docs",
                "Evaluated answer relevance and minimized hallucinations",
                "Prototyped MCP connectors to expose internal data sources to LLMs"
            ],
            resultat: "Developed deep practical expertise in modern LLM, RAG, and MCP architectures."
        }
    },
    {
        id: 'exp-thales-task5',
        tech: ['IA Appliquée', 'Systèmes Navals', 'Analyse Fonctionnelle'],
        fr: {
            description: "Étude des besoins opérationnels dans le domaine des communications navales afin d'identifier des cas d'usage pertinents pour l'IA.",
            actions: [
                "Analyse des contraintes temps réel, sécurité et fiabilité du domaine naval",
                "Qualification de la faisabilité technique et de la valeur ajoutée de chaque cas d'usage",
                "Intégration des solutions retenues dans l'écosystème existant"
            ],
            resultat: "Capacité à relier enjeux métier complexes et solutions d'IA concrètes."
        },
        en: {
            description: "Analyzed operational needs in naval communications to identify and integrate high-value AI use cases.",
            actions: [
                "Assessed real-time, security, and reliability constraints",
                "Evaluated technical feasibility and ROI for candidate use cases",
                "Integrated validated AI components into existing systems"
            ],
            resultat: "Bridged complex domain constraints with concrete, reliable AI solutions."
        }
    },
    {
        id: 'exp-thales-task6',
        tech: ['Python', 'C++', 'Git', 'Tests Unitaires'],
        fr: {
            description: "Développement logiciel bilingue Python (prototypage, data, IA) et C++ (performance, intégration bas niveau).",
            actions: [
                "Écriture de modules Python modulaires et maintenables",
                "Développement et optimisation de composants en C++",
                "Revue de code et gestion de version rigoureuse sous Git"
            ],
            resultat: "Double maîtrise alliant rapidité d'expérimentation Python et rigueur C++."
        },
        en: {
            description: "Dual-language software engineering in Python (AI, data, prototyping) and C++ (performance and low-level integration).",
            actions: [
                "Wrote modular, maintainable Python packages",
                "Developed and optimized performance-critical C++ components",
                "Practiced code reviews and strict Git version control"
            ],
            resultat: "Combined rapid AI prototyping in Python with C++ systems rigor."
        }
    },
    {
        id: 'exp-thales-task7',
        tech: ['Architecture IA', 'Agile', 'Documentation', 'Communication'],
        fr: {
            description: "Travail quotidien en équipe pluridisciplinaire aux côtés d'architectes logiciels, d'experts IA et d'ingénieurs système.",
            actions: [
                "Participation aux ateliers d'architecture et choix techniques",
                "Présentation des avancées, benchmarks et démos de POC",
                "Formalisation des spécifications et bonnes pratiques"
            ],
            resultat: "Excellente intégration en environnement R&D exigeant et vision architecture."
        },
        en: {
            description: "Daily collaboration in multidisciplinary teams alongside software architects, AI specialists, and systems engineers.",
            actions: [
                "Participated in architecture workshops and technical design reviews",
                "Presented POC demos, benchmarks, and progress updates",
                "Documented specifications and engineering best practices"
            ],
            resultat: "Strong R&D teamwork skills and system-level architecture awareness."
        }
    },
    // --- CAPGEMINI ---
    {
        id: 'exp-capgemini-task1',
        tech: ['Power Automate', 'Power Apps', 'Microsoft 365'],
        fr: {
            description: "Conception et déploiement de workflows automatisés sur Microsoft Power Platform pour fluidifier les processus métier.",
            actions: [
                "Modélisation des flux d'approbation et notifications automatiques",
                "Création d'applications Power Apps ergonomiques pour les équipes",
                "Tests et mise en production accompagnée"
            ],
            resultat: "Réduction significative des saisies manuelles et des délais de traitement."
        },
        en: {
            description: "Designed and deployed automated business workflows using Microsoft Power Platform (Power Automate & Power Apps).",
            actions: [
                "Modeled approval flows and automated notifications",
                "Built user-friendly Power Apps interfaces for internal teams",
                "Handled testing and production rollout"
            ],
            resultat: "Significantly reduced manual data entry and turnaround times."
        }
    },
    {
        id: 'exp-capgemini-task2',
        tech: ['IA', 'Automatisation', 'APIs', 'Power Platform'],
        fr: {
            description: "Enrichissement des workflows automatisés par des briques d'Intelligence Artificielle pour le tri et l'extraction d'informations.",
            actions: [
                "Connexion de services IA aux flux métier existants",
                "Automatisation de la classification et du routage des demandes",
                "Suivi de la fiabilité des prédictions"
            ],
            resultat: "Processus plus réactifs avec moins d'erreurs humaines."
        },
        en: {
            description: "Enhanced automated workflows with AI capabilities for smart classification and information extraction.",
            actions: [
                "Connected AI services to existing business flows",
                "Automated request classification and routing",
                "Monitored prediction reliability"
            ],
            resultat: "Delivered faster, smarter workflows with fewer manual errors."
        }
    },
    {
        id: 'exp-capgemini-task3',
        tech: ['Bases de données', 'SQL', 'Migration Data', 'Sécurité'],
        fr: {
            description: "Migration de données critiques depuis des fichiers Excel dispersés vers des bases centralisées et sécurisées.",
            actions: [
                "Audit des fichiers existants et nettoyage des doublons",
                "Conception du schéma cible et scripts de migration",
                "Sécurisation des accès et traçabilité"
            ],
            resultat: "Source unique de vérité fiable et conforme aux exigences de sécurité."
        },
        en: {
            description: "Migrated critical business data from scattered Excel files into centralized, secure databases.",
            actions: [
                "Audited legacy spreadsheets and deduplicated records",
                "Designed target schema and migration scripts",
                "Enforced access control and data traceability"
            ],
            resultat: "Established a reliable, secure single source of truth."
        }
    },
    // --- TIQTEC ---
    {
        id: 'exp-tiqtec-task1',
        tech: ['WordPress', 'Laragon', 'PHP', 'HTML/CSS'],
        fr: {
            description: "Développement complet d'un site web sous WordPress en environnement local Laragon avec personnalisation du thème.",
            actions: [
                "Installation et configuration locale sous Laragon",
                "Intégration des pages, formulaires et responsive mobile",
                "Optimisation de la navigation et du rendu visuel"
            ],
            resultat: "Site vitrine fonctionnel, responsive et simple à administrer."
        },
        en: {
            description: "Built a complete WordPress website in a local Laragon environment with custom theme styling.",
            actions: [
                "Set up local WordPress stack with Laragon",
                "Built responsive pages, forms, and navigation",
                "Polished UI and mobile layout"
            ],
            resultat: "Delivered a responsive, easy-to-manage website."
        }
    },
    {
        id: 'exp-tiqtec-task2',
        tech: ['Android Studio', 'Kotlin', 'XML'],
        link: { labelFr: 'Voir le projet Android', labelEn: 'View Android project', selector: '#projects' },
        fr: {
            description: "Conception d'une application mobile Android native en Kotlin sous Android Studio.",
            actions: [
                "Développement des écrans et de la logique applicative en Kotlin",
                "Gestion de la navigation entre activités et formulaires",
                "Tests sur émulateur et appareil physique"
            ],
            resultat: "Application fluide consolidant mes bases en développement mobile."
        },
        en: {
            description: "Developed a native Android mobile application in Kotlin using Android Studio.",
            actions: [
                "Implemented screens and business logic in Kotlin",
                "Handled navigation between activities and user inputs",
                "Tested on emulator and physical device"
            ],
            resultat: "Delivered a smooth mobile app and strengthened Kotlin skills."
        }
    },
    {
        id: 'exp-tiqtec-task3',
        tech: ['MySQL', 'SQL', 'Tests'],
        fr: {
            description: "Administration, requêtage et tests d'intégrité sur la base de données MySQL de l'application.",
            actions: [
                "Création des tables, relations et requêtes SQL",
                "Vérification de la cohérence des données lors des tests",
                "Correction d'anomalies de persistance"
            ],
            resultat: "Base de données stable et fiable pour les fonctionnalités web et mobile."
        },
        en: {
            description: "Managed, queried, and tested data integrity on the application's MySQL database.",
            actions: [
                "Created tables, relationships, and SQL queries",
                "Verified data consistency during functional testing",
                "Fixed persistence issues"
            ],
            resultat: "Ensured a stable, reliable database layer for web and mobile features."
        }
    },
    // --- STREAMVISION ---
    {
        id: 'exp-stream-task1',
        tech: ['HTML5', 'CSS3', 'JavaScript', 'Affichage dynamique'],
        fr: {
            description: "Conception d'un écran d'accueil et d'affichage dynamique destiné à un hôtel dans le cadre des JO de Paris 2024.",
            actions: [
                "Mise en page adaptée aux écrans grand format d'accueil",
                "Affichage d'informations claires pour les visiteurs internationaux"
            ],
            resultat: "Interface déployée en contexte réel événementiel."
        },
        en: {
            description: "Designed a hotel digital signage display for the Paris 2024 Olympic Games.",
            actions: [
                "Built a layout tailored for large lobby screens",
                "Displayed clear real-time information for international guests"
            ],
            resultat: "Delivered a clean signage interface for a real-world event setting."
        }
    },
    {
        id: 'exp-stream-task2',
        tech: ['HTML5', 'CSS3', 'JavaScript'],
        fr: {
            description: "Développement d'une interface web interactive et soignée en HTML, CSS et JavaScript pur.",
            actions: [
                "Structuration sémantique et animations CSS fluides",
                "Interactions dynamiques en JavaScript"
            ],
            resultat: "Rendu visuel moderne et fluide sans dépendance externe."
        },
        en: {
            description: "Developed an interactive web interface using vanilla HTML, CSS, and JavaScript.",
            actions: [
                "Built semantic markup and smooth CSS animations",
                "Added dynamic JavaScript interactions"
            ],
            resultat: "Clean, modern UI with zero external dependencies."
        }
    },
    {
        id: 'exp-stream-task3',
        tech: ['JavaScript', 'CSS3', 'Animations'],
        fr: {
            description: "Création d'un compte à rebours animé en temps réel vers l'ouverture des Jeux Olympiques.",
            actions: [
                "Calcul dynamique jours/heures/minutes/secondes en JS",
                "Animation fluide des compteurs"
            ],
            resultat: "Composant visuel dynamique et précis au cœur de l'écran d'accueil."
        },
        en: {
            description: "Built a real-time animated countdown to the Olympic Games opening.",
            actions: [
                "Computed live days/hours/minutes/seconds in JavaScript",
                "Styled smooth counter transitions"
            ],
            resultat: "Accurate, eye-catching live component for the lobby screen."
        }
    }
];

function renderMissionPanelContent(panelInner, mission) {
    const isEn = currentLang === 'en';
    const d = mission[isEn ? 'en' : 'fr'];
    const labels = isEn
        ? { desc: 'Description', acts: 'Achievements / Actions', tech: 'Technologies & Tools', res: 'Outcome / Impact' }
        : { desc: 'Description', acts: 'Réalisations / Actions', tech: 'Technologies & outils', res: 'Résultat / Apport' };

    const actionsHtml = d.actions.map(a => `<li>${a}</li>`).join('');
    const techsHtml = mission.tech.map(t => `<span>${t}</span>`).join('');
    const linkHtml = mission.link
        ? `<button type="button" class="mission-acc-link" data-jump="${mission.link.selector}">${isEn ? mission.link.labelEn : mission.link.labelFr} →</button>`
        : '';

    panelInner.innerHTML = `
        <div class="mission-acc-block">
            <span class="mission-acc-label">${labels.desc}</span>
            <p class="mission-acc-desc">${d.description}</p>
        </div>
        <div class="mission-acc-block">
            <span class="mission-acc-label">${labels.acts}</span>
            <ul class="mission-acc-actions">${actionsHtml}</ul>
        </div>
        <div class="mission-acc-block">
            <span class="mission-acc-label">${labels.tech}</span>
            <div class="mission-acc-techs">${techsHtml}</div>
        </div>
        <div class="mission-acc-block">
            <span class="mission-acc-label">${labels.res}</span>
            <p class="mission-acc-result">${d.resultat}</p>
        </div>
        ${linkHtml}
    `;

    const jumpBtn = panelInner.querySelector('.mission-acc-link');
    if (jumpBtn) {
        jumpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            jumpAndHighlight(jumpBtn.dataset.jump);
        });
    }
}

function refreshMissionAccordionPanels() {
    document.querySelectorAll('li.has-mission-acc').forEach(li => {
        const missionId = li.dataset.missionId;
        const mission = missionDetailsData.find(m => m.id === missionId);
        const inner = li.querySelector('.mission-acc-panel-inner');
        if (mission && inner) {
            renderMissionPanelContent(inner, mission);
        }
    });
}

function initExperienceMissionAccordions() {
    missionDetailsData.forEach(mission => {
        const li = document.querySelector(`#experience li[data-translate="${mission.id}"]`);
        if (!li || li.classList.contains('has-mission-acc')) return;

        const originalText = li.textContent.trim();
        const triggerId = `trigger-${mission.id}`;
        const panelId = `panel-${mission.id}`;

        li.removeAttribute('data-translate');
        li.classList.add('has-mission-acc');
        li.dataset.missionId = mission.id;
        li.innerHTML = '';

        const triggerBtn = document.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.id = triggerId;
        triggerBtn.className = 'mission-acc-trigger';
        triggerBtn.setAttribute('aria-expanded', 'false');
        triggerBtn.setAttribute('aria-controls', panelId);

        const chevron = document.createElement('span');
        chevron.className = 'mission-acc-chevron';
        chevron.setAttribute('aria-hidden', 'true');
        chevron.textContent = '▸';

        const titleSpan = document.createElement('span');
        titleSpan.className = 'mission-acc-title';
        titleSpan.setAttribute('data-translate', mission.id);
        titleSpan.textContent = originalText;

        const plusBadge = document.createElement('span');
        plusBadge.className = 'mission-acc-plus';
        plusBadge.setAttribute('aria-hidden', 'true');
        plusBadge.textContent = '+';

        triggerBtn.appendChild(chevron);
        triggerBtn.appendChild(titleSpan);
        triggerBtn.appendChild(plusBadge);

        const panel = document.createElement('div');
        panel.id = panelId;
        panel.className = 'mission-acc-panel';
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-labelledby', triggerId);

        const panelInner = document.createElement('div');
        panelInner.className = 'mission-acc-panel-inner';
        renderMissionPanelContent(panelInner, mission);
        panel.appendChild(panelInner);

        li.appendChild(triggerBtn);
        li.appendChild(panel);

        triggerBtn.addEventListener('click', () => {
            const isCurrentlyOpen = li.classList.contains('is-open');
            const parentUl = li.closest('ul');
            if (parentUl) {
                parentUl.querySelectorAll('li.has-mission-acc.is-open').forEach(otherLi => {
                    if (otherLi !== li) {
                        otherLi.classList.remove('is-open');
                        const otherBtn = otherLi.querySelector('.mission-acc-trigger');
                        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                        const otherPlus = otherLi.querySelector('.mission-acc-plus');
                        if (otherPlus) otherPlus.textContent = '+';
                    }
                });
            }
            const nextState = !isCurrentlyOpen;
            li.classList.toggle('is-open', nextState);
            triggerBtn.setAttribute('aria-expanded', String(nextState));
            plusBadge.textContent = nextState ? '−' : '+';
        });
    });

    // Ajouter le texte d'aide au-dessus des listes ayant des missions cliquables
    document.querySelectorAll('#experience .timeline-content > ul').forEach((ul) => {
        if (!ul.querySelector('li.has-mission-acc')) return;
        if (ul.previousElementSibling && ul.previousElementSibling.classList.contains('exp-missions-hint')) return;
        const hint = document.createElement('p');
        hint.className = 'exp-missions-hint';
        hint.setAttribute('data-translate', 'exp-missions-hint');
        hint.innerHTML = '<i class="fas fa-hand-pointer" aria-hidden="true"></i> Cliquez sur une mission pour en savoir plus';
        ul.parentNode.insertBefore(hint, ul);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initExperienceMissionAccordions();
    initCVPreviewAndModal();
    initSocialProfilePreviews();
    initRagFabPreview();
    initRagRobotGuide();
    if (typeof changeLanguage === 'function') {
        changeLanguage(currentLang);
    }
});

// Registre commun pour qu'une seule carte d'aperçu (CV, GitHub, LinkedIn) soit ouverte à la fois
const floatingPreviewRegistry = [];

function closeAllFloatingPreviews(exceptCard = null) {
    floatingPreviewRegistry.forEach(entry => {
        if (entry.card !== exceptCard) {
            entry.hide(true);
        }
    });
}

function attachFloatingPreview({ btn, card, onBeforeShow, onDesktopClick }) {
    if (!btn || !card) return null;

    let openTimer = null;
    let closeTimer = null;
    const isTouchOrMobile = () => window.matchMedia('(max-width: 768px), (hover: none)').matches;

    function show() {
        clearTimeout(closeTimer);
        closeAllFloatingPreviews(card);
        if (typeof onBeforeShow === 'function') onBeforeShow();
        card.classList.remove('hidden');
        btn.setAttribute('aria-expanded', 'true');
    }

    function hide(immediate = false) {
        clearTimeout(openTimer);
        if (immediate) {
            clearTimeout(closeTimer);
            card.classList.add('hidden');
            btn.setAttribute('aria-expanded', 'false');
            return;
        }
        closeTimer = setTimeout(() => {
            card.classList.add('hidden');
            btn.setAttribute('aria-expanded', 'false');
        }, 120);
    }

    floatingPreviewRegistry.push({ btn, card, show, hide });

    btn.addEventListener('mouseenter', () => {
        if (isTouchOrMobile()) return;
        clearTimeout(closeTimer);
        openTimer = setTimeout(show, 150);
    });

    btn.addEventListener('mouseleave', () => {
        if (isTouchOrMobile()) return;
        hide(false);
    });

    btn.addEventListener('focus', () => {
        if (isTouchOrMobile()) return;
        show();
    });

    card.addEventListener('mouseenter', () => {
        clearTimeout(closeTimer);
    });

    card.addEventListener('mouseleave', () => {
        if (isTouchOrMobile()) return;
        hide(false);
    });

    btn.addEventListener('click', (e) => {
        if (isTouchOrMobile()) {
            e.preventDefault();
            if (card.classList.contains('hidden')) {
                show();
            } else {
                hide(true);
            }
        } else if (typeof onDesktopClick === 'function') {
            onDesktopClick(e);
        }
    });

    document.addEventListener('click', (e) => {
        if (!card.classList.contains('hidden') && !card.contains(e.target) && !btn.contains(e.target)) {
            hide(true);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !card.classList.contains('hidden')) {
            hide(true);
            btn.focus();
        }
    });

    return { show, hide };
}

function downloadSteveCV() {
    const a = document.createElement('a');
    a.href = 'CV_Steve_ANTON_NELCON.pdf';
    a.download = 'CV_ANTONNELCON_Steve.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
}

function initCVPreviewAndModal() {
    const cvBtn = document.getElementById('cv-btn');
    const previewCard = document.getElementById('cvPreviewCard');
    const previewThumb = document.getElementById('cvPreviewThumbLink');
    const previewViewBtn = document.getElementById('cvPreviewViewBtn');
    const fullModal = document.getElementById('cvFullModal');
    const fullClose = document.getElementById('cvFullClose');
    const fullImg = document.getElementById('cvFullImg');
    const fullBody = document.getElementById('cvFullBody');
    const zoomOutBtn = document.getElementById('cvZoomOut');
    const zoomInBtn = document.getElementById('cvZoomIn');
    const zoomValEl = document.getElementById('cvZoomVal');

    if (!cvBtn || !previewCard || !fullModal) return;

    let cvScale = 1;

    function applyCVZoom(nextScale) {
        cvScale = Math.min(2, Math.max(1, Math.round(nextScale * 100) / 100));
        if (fullImg) {
            fullImg.style.transform = cvScale === 1 ? '' : `scale(${cvScale})`;
            fullImg.classList.toggle('is-zoomed', cvScale > 1);
        }
        if (zoomValEl) zoomValEl.textContent = `${Math.round(cvScale * 100)} %`;
    }

    const previewCtrl = attachFloatingPreview({
        btn: cvBtn,
        card: previewCard,
        onDesktopClick: (e) => {
            e.preventDefault();
            openFullCVModal();
        }
    });

    function openFullCVModal() {
        if (previewCtrl) previewCtrl.hide(true);
        applyCVZoom(1);
        if (fullBody) fullBody.scrollTop = 0;
        fullModal.classList.remove('hidden');
        if (fullClose) setTimeout(() => fullClose.focus(), 20);
    }

    function closeFullCVModal() {
        if (fullModal.classList.contains('hidden')) return;
        fullModal.classList.add('hidden');
        applyCVZoom(1);
        cvBtn.focus();
    }

    if (previewThumb) {
        previewThumb.addEventListener('click', (e) => {
            e.preventDefault();
            openFullCVModal();
        });
    }

    if (previewViewBtn) {
        previewViewBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openFullCVModal();
        });
    }

    if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyCVZoom(cvScale + 0.25));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyCVZoom(cvScale - 0.25));
    if (fullImg) {
        fullImg.addEventListener('dblclick', () => {
            applyCVZoom(cvScale > 1 ? 1 : 1.5);
        });
    }

    if (fullClose) {
        fullClose.addEventListener('click', closeFullCVModal);
    }

    fullModal.addEventListener('click', (e) => {
        if (e.target === fullModal) closeFullCVModal();
    });

    fullModal.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            const focusables = Array.from(fullModal.querySelectorAll('a, button:not([disabled])'));
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeFullCVModal();
        }
    });
}

// ========================================
// PROFILS CENTRALISÉS & CARTES APERÇU GITHUB / LINKEDIN
// ========================================
const profils = {
    github: {
        user: 'an-Steve',
        url: 'https://github.com/an-Steve',
        avatar: 'https://github.com/an-Steve.png',
        fallbackAvatar: 'PhotoSteveIA.jpg',
        stats: null,
        loading: false,
        fetched: false
    },
    linkedin: {
        nom: 'Steve ANTON NELCON',
        user: 'linkedin.com/in/ansteve',
        url: 'https://www.linkedin.com/in/ansteve',
        titreFr: 'Ingénieur Data & Intelligence Artificielle',
        titreEn: 'Data & Artificial Intelligence Engineer',
        lieu: 'Paris, Île-de-France',
        photo: 'PhotoSteveIA.jpg',
        badgesFr: ['Master 2 IA • Paris 8', 'Alternance Thales'],
        badgesEn: ['M2 AI • Paris 8', 'Thales Apprentice']
    }
};

function copyProfileLink(url) {
    const isEn = currentLang === 'en';
    const msg = isEn ? 'Link copied!' : 'Lien copié !';
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => showActionToast(msg)).catch(() => showActionToast(url));
    } else {
        showActionToast(url);
    }
}

function renderGitHubPreviewCard() {
    const card = document.getElementById('githubPreviewCard');
    if (!card) return;
    const isEn = currentLang === 'en';
    const gh = profils.github;

    let statsHtml = '';
    if (gh.loading) {
        statsHtml = '<div class="social-card-skeleton" aria-hidden="true"></div>';
    } else if (gh.stats) {
        statsHtml = `
            <div class="social-card-stats">
                <div class="social-card-stat"><strong>${gh.stats.repos}</strong><span>${isEn ? 'Repos' : 'Dépôts'}</span></div>
                <div class="social-card-stat"><strong>${gh.stats.followers}</strong><span>Followers</span></div>
                <div class="social-card-stat"><strong>${gh.stats.following}</strong><span>Following</span></div>
            </div>
        `;
    }

    card.innerHTML = `
        <div class="social-card-head">
            <img src="${gh.avatar}" alt="Avatar GitHub @${gh.user}" class="social-card-avatar" onerror="this.onerror=null;this.src='${gh.fallbackAvatar}'">
            <div>
                <strong class="social-card-name">@${gh.user}</strong>
                <span class="social-card-sub">github.com/${gh.user}</span>
            </div>
        </div>
        ${statsHtml}
        <div class="cv-preview-actions">
            <a href="${gh.url}" target="_blank" rel="noopener noreferrer" class="cv-preview-btn social-card-btn--github">
                <i class="fab fa-github" aria-hidden="true"></i>
                <span>${isEn ? 'View profile' : 'Voir le profil'}</span>
            </a>
            <button type="button" class="cv-preview-btn cv-preview-btn--view" data-copy-url="${gh.url}">
                <i class="fa-solid fa-copy" aria-hidden="true"></i>
                <span>${isEn ? 'Copy link' : 'Copier le lien'}</span>
            </button>
        </div>
    `;

    const copyBtn = card.querySelector('[data-copy-url]');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => copyProfileLink(gh.url));
    }
}

async function fetchGitHubProfileOnce() {
    const gh = profils.github;
    if (gh.fetched || gh.loading) return;
    gh.loading = true;
    renderGitHubPreviewCard();

    try {
        const userRes = await fetch(`https://api.github.com/users/${gh.user}`);
        if (userRes.ok) {
            const u = await userRes.json();
            gh.stats = {
                repos: u.public_repos ?? 0,
                followers: u.followers ?? 0,
                following: u.following ?? 0
            };
        }
        gh.fetched = true;
    } catch {
        // Repli silencieux sur les données statiques sans message d'erreur
    } finally {
        gh.loading = false;
        renderGitHubPreviewCard();
    }
}

function renderLinkedInPreviewCard() {
    const card = document.getElementById('linkedinPreviewCard');
    if (!card) return;
    const isEn = currentLang === 'en';
    const li = profils.linkedin;
    const badges = (isEn ? li.badgesEn : li.badgesFr)
        .map(b => `<span class="social-card-badge">${b}</span>`).join('');

    card.innerHTML = `
        <div class="social-card-head">
            <img src="${li.photo}" alt="Photo de ${li.nom}" class="social-card-avatar">
            <div>
                <strong class="social-card-name">${li.nom}</strong>
                <span class="social-card-sub">${li.user}</span>
            </div>
        </div>
        <p class="social-card-role">${isEn ? li.titreEn : li.titreFr}</p>
        <p class="social-card-loc"><i class="fa-solid fa-location-dot" aria-hidden="true"></i><span>${li.lieu}</span></p>
        <div class="social-card-badges">${badges}</div>
        <div class="cv-preview-actions">
            <a href="${li.url}" target="_blank" rel="noopener noreferrer" class="cv-preview-btn social-card-btn--linkedin">
                <i class="fab fa-linkedin-in" aria-hidden="true"></i>
                <span>${isEn ? 'View profile' : 'Voir le profil'}</span>
            </a>
            <button type="button" class="cv-preview-btn cv-preview-btn--view" data-copy-url="${li.url}">
                <i class="fa-solid fa-copy" aria-hidden="true"></i>
                <span>${isEn ? 'Copy link' : 'Copier le lien'}</span>
            </button>
        </div>
    `;

    const copyBtn = card.querySelector('[data-copy-url]');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => copyProfileLink(li.url));
    }
}

function initSocialProfilePreviews() {
    const ghBtn = document.getElementById('github-btn');
    const ghCard = document.getElementById('githubPreviewCard');
    const liBtn = document.getElementById('linkedin-btn');
    const liCard = document.getElementById('linkedinPreviewCard');

    if (ghBtn && ghCard) {
        renderGitHubPreviewCard();
        attachFloatingPreview({
            btn: ghBtn,
            card: ghCard,
            onBeforeShow: () => {
                renderGitHubPreviewCard();
                fetchGitHubProfileOnce();
            }
        });
    }

    if (liBtn && liCard) {
        renderLinkedInPreviewCard();
        attachFloatingPreview({
            btn: liBtn,
            card: liCard,
            onBeforeShow: renderLinkedInPreviewCard,
            onDesktopClick: () => {
                window.open(profils.linkedin.url, '_blank', 'noopener,noreferrer');
            }
        });
    }
}

// ============================================
// SECTION FORMATIONS : DONNÉES, ANIMATIONS & INTERACTIONS
// ============================================
(() => {
    const section = document.getElementById('formations');
    if (!section) return;

    const formations = [
        {
            id: 'brevet',
            niveau: 'Collège',
            titre: 'Diplôme National du Brevet',
            periode: '2018',
            lieu: 'Collège Paul Langevin - Drancy',
            logo: 'college PL.png',
            diplomeUrl: 'Brevet.pdf',
            badges: [],
            details: {
                specialite: 'Enseignement général',
                mention: null,
                competences: ['Socle commun', 'Mathématiques', 'Sciences & Technologie']
            }
        },
        {
            id: 'bac',
            niveau: 'Bac',
            titre: 'Baccalauréat STI2D',
            periode: '2021',
            lieu: 'Lycée Paul LeRolland - Drancy',
            logo: 'lycée PL.jpg',
            diplomeUrl: 'BAC.pdf',
            badges: [],
            details: {
                specialite: 'Sciences et Technologies de l’Industrie et du Développement Durable',
                mention: null,
                competences: ['Systèmes d’information', 'Électronique', 'Conception technique']
            }
        },
        {
            id: 'bts',
            niveau: 'Bac + 2',
            titre: 'BTS Systèmes Numériques',
            periode: '2022 - 2024',
            lieu: 'Lycée Paul Eluard - Saint Denis',
            logo: 'Lycée PE.jpg',
            diplomeUrl: 'BTS.pdf',
            badges: ['Délégué de Classe'],
            details: {
                specialite: 'Informatique et Réseaux / Systèmes Numériques',
                mention: null,
                competences: ['Réseaux', 'C / C++', 'Systèmes embarqués', 'Développement logiciel']
            }
        },
        {
            id: 'licence',
            niveau: 'Bac + 3',
            titre: 'Licence Informatique des systèmes embarqués et interactif',
            periode: '2024 - 2025',
            lieu: 'Université Paris 8',
            logo: 'univ8.png',
            diplomeUrl: 'Licence.pdf',
            badges: ['Délégué de Classe'],
            details: {
                specialite: 'Systèmes embarqués et interactifs',
                mention: null,
                competences: ['Algorithmique', 'Programmation système', 'IHM', 'Robotique & Capteurs']
            }
        },
        {
            id: 'master1',
            niveau: 'Bac + 4',
            titre: 'Master 1 Informatique et Big Data',
            periode: '2025 - 2026',
            lieu: 'Université Paris 8',
            logo: 'univ8.png',
            diplomeUrl: null,
            badges: ['Délégué de Classe'],
            details: {
                specialite: 'Informatique et Big Data',
                mention: null,
                competences: ['Big Data', 'Data Engineering', 'Machine Learning', 'Bases de données avancées']
            }
        },
        {
            id: 'master2',
            niveau: 'Bac + 5',
            titre: 'Master 2 Ingénierie en Intelligence Artificielle',
            periode: '2026 - 2027',
            lieu: 'Université Paris 8',
            logo: 'univ8.png',
            diplomeUrl: null,
            badges: ['Délégué de Classe', 'En cours'],
            details: {
                specialite: 'Ingénierie en Intelligence Artificielle',
                mention: null,
                competences: ['Deep Learning', 'LLM & Agents IA', 'Vision par ordinateur', 'MLOps']
            }
        }
    ];

    const formationsById = new Map(formations.map(f => [f.id, f]));
    const items = Array.from(section.querySelectorAll('.formation-item'));
    const viewport = section.querySelector('.formations-viewport');
    const prevBtn = section.querySelector('.formations-nav-prev');
    const nextBtn = section.querySelector('.formations-nav-next');
    const filterBtns = Array.from(section.querySelectorAll('.formations-filter-btn'));
    const railFill = section.querySelector('.formations-rail-fill');

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    // Peupler les panneaux de détails depuis l'objet formations
    items.forEach(item => {
        const id = item.dataset.formationId;
        const data = formationsById.get(id);
        const detailsEl = item.querySelector('.formation-details');
        if (!data || !detailsEl || !data.details) return;

        const rows = [];
        if (data.details.specialite) {
            rows.push(
                `<div class="formation-details-row"><span class="formation-details-label">Spécialité :</span> ${data.details.specialite}</div>`
            );
        }
        if (data.details.mention) {
            rows.push(
                `<div class="formation-details-row"><span class="formation-details-label">Mention :</span> ${data.details.mention}</div>`
            );
        }
        if (Array.isArray(data.details.competences) && data.details.competences.length > 0) {
            const tags = data.details.competences
                .map(c => `<span class="formation-skill-tag">${c}</span>`)
                .join('');
            rows.push(
                `<div class="formation-details-row"><span class="formation-details-label">Compétences :</span><div class="formation-skills-tags">${tags}</div></div>`
            );
        }
        detailsEl.innerHTML = rows.join('');
    });

    // Animation d'entrée déclenchée une seule fois à 30% de visibilité
    let hasRevealed = false;
    const revealAllImmediately = () => {
        hasRevealed = true;
        section.classList.add('is-animated', 'is-current-glow-active');
        items.forEach(item => item.classList.add('is-revealed', 'is-neural-pulsed'));
        if (railFill) railFill.style.willChange = 'auto';
    };

    const runRevealAnimation = () => {
        if (hasRevealed) return;
        hasRevealed = true;

        if (isReducedMotion()) {
            revealAllImmediately();
            return;
        }

        if (railFill) {
            railFill.style.willChange = 'transform';
            railFill.addEventListener('transitionend', () => {
                railFill.style.willChange = 'auto';
            }, { once: true });
        }

        section.classList.add('is-animated');

        items.forEach((item, index) => {
            const content = item.querySelector('.timeline-content');
            const dot = item.querySelector('.timeline-dot');
            if (content) content.style.willChange = 'transform, opacity';
            if (dot) dot.style.willChange = 'transform, opacity';

            const revealDelay = 180 + index * 130;
            window.setTimeout(() => {
                item.classList.add('is-revealed');
                // Étape 3 : signal neuronal une fois juste après l'apparition de la carte
                window.setTimeout(() => {
                    item.classList.add('is-neural-pulsed');
                    if (content) content.style.willChange = 'auto';
                    if (dot) dot.style.willChange = 'auto';
                }, 480);
            }, revealDelay);
        });

        // Étape 4 : halo lent sur le Master 2 ("En cours") après la séquence (< 2,5 s)
        window.setTimeout(() => {
            section.classList.add('is-current-glow-active');
        }, 1950);

        startRailNeuronsLoop();
    };

    // Animation en boucle : 2 neurones blancs reliés qui parcourent la frise (2018 -> 2026)
    let railNeuronsRaf = null;
    function startRailNeuronsLoop() {
        if (railNeuronsRaf || isReducedMotion()) return;
        const rail = section.querySelector('.formations-rail');
        if (!rail) return;

        let neuronsEl = rail.querySelector('.formations-rail-neurons');
        if (!neuronsEl) {
            neuronsEl = document.createElement('div');
            neuronsEl.className = 'formations-rail-neurons';
            neuronsEl.setAttribute('aria-hidden', 'true');
            neuronsEl.innerHTML = `
                <span class="rail-neuron rail-neuron--lead"></span>
                <span class="rail-neuron-link"></span>
                <span class="rail-neuron rail-neuron--trail"></span>
            `;
            rail.appendChild(neuronsEl);
        }

        let metrics = null;
        const computeMetrics = () => {
            const railRect = rail.getBoundingClientRect();
            const isVertical = window.innerWidth < 768;
            const visibleDots = items
                .filter(item => !item.classList.contains('is-filtered-out'))
                .map(item => item.querySelector('.timeline-dot'))
                .filter(Boolean);

            if (visibleDots.length < 2 || railRect.width === 0 && railRect.height === 0) {
                metrics = null;
                return;
            }

            const dotPositions = visibleDots.map(dot => {
                const r = dot.getBoundingClientRect();
                const pos = isVertical
                    ? (r.top + r.height / 2) - railRect.top
                    : (r.left + r.width / 2) - railRect.left;
                return { dot, pos };
            });

            metrics = {
                isVertical,
                start: dotPositions[0].pos,
                end: dotPositions[dotPositions.length - 1].pos,
                dots: dotPositions
            };
        };

        computeMetrics();
        window.addEventListener('resize', computeMetrics, { passive: true });
        filterBtns.forEach(btn => btn.addEventListener('click', () => {
            window.requestAnimationFrame(computeMetrics);
        }));

        const DURATION_MS = 6000;
        let startTime = null;

        const tick = (now) => {
            if (isReducedMotion()) {
                neuronsEl.style.opacity = '0';
                railNeuronsRaf = null;
                return;
            }
            if (!startTime) startTime = now;
            if (!metrics) computeMetrics();

            if (metrics && metrics.end > metrics.start) {
                const progress = ((now - startTime) % DURATION_MS) / DURATION_MS;
                const pos = metrics.start + (metrics.end - metrics.start) * progress;

                let opacity = 1;
                if (progress < 0.08) opacity = progress / 0.08;
                else if (progress > 0.86) opacity = Math.max(0, (1 - progress) / 0.14);

                neuronsEl.style.opacity = opacity.toFixed(3);
                neuronsEl.style.transform = metrics.isVertical
                    ? `translate3d(-50%, ${pos.toFixed(1)}px, 0)`
                    : `translate3d(${pos.toFixed(1)}px, -50%, 0)`;

                metrics.dots.forEach(({ dot, pos: dotPos }) => {
                    const isNear = opacity > 0.25 && Math.abs(pos - dotPos) < 16;
                    dot.classList.toggle('is-neuron-lit', isNear);
                });
            } else {
                neuronsEl.style.opacity = '0';
            }

            railNeuronsRaf = window.requestAnimationFrame(tick);
        };

        railNeuronsRaf = window.requestAnimationFrame(tick);
    }

    if (isReducedMotion()) {
        revealAllImmediately();
    } else if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some(e => e.isIntersecting)) {
                    runRevealAnimation();
                    io.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        io.observe(section);
    } else {
        revealAllImmediately();
    }

    // Surveiller le toggle "Réduire les animations" du menu d'aide
    const bodyObserver = new MutationObserver(() => {
        if (isReducedMotion()) {
            revealAllImmediately();
        }
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // Clic sur une carte (hors lien diplôme) + clavier Entrée/Espace pour déplier
    let wasDragged = false;
    items.forEach(item => {
        const card = item.querySelector('.timeline-content');
        const detailsEl = item.querySelector('.formation-details');
        if (!card || !detailsEl) return;

        const toggleDetails = () => {
            const expanded = card.classList.toggle('is-expanded');
            card.setAttribute('aria-expanded', String(expanded));
            detailsEl.setAttribute('aria-hidden', String(!expanded));
        };

        card.addEventListener('click', (e) => {
            if (wasDragged) return;
            if (e.target.closest('.diploma-link')) return;
            toggleDetails();
        });

        card.addEventListener('keydown', (e) => {
            if (e.target.closest('.diploma-link')) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleDetails();
            }
        });
    });

    // Mise à jour des boutons ‹ › selon le débordement horizontal
    const updateNavButtons = () => {
        if (!viewport || !prevBtn || !nextBtn) return;
        const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        const hasOverflow = maxScroll > 8;
        prevBtn.classList.toggle('is-hidden', !hasOverflow);
        nextBtn.classList.toggle('is-hidden', !hasOverflow);
        prevBtn.disabled = viewport.scrollLeft <= 4;
        nextBtn.disabled = viewport.scrollLeft >= maxScroll - 4;
    };

    const scrollByStep = (direction) => {
        if (!viewport) return;
        const visibleItem = items.find(el => !el.classList.contains('is-filtered-out'));
        const step = visibleItem ? visibleItem.getBoundingClientRect().width + 18 : 260;
        viewport.scrollBy({
            left: direction * step,
            behavior: isReducedMotion() ? 'auto' : 'smooth'
        });
    };

    if (prevBtn) prevBtn.addEventListener('click', () => scrollByStep(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollByStep(1));

    if (viewport) {
        viewport.addEventListener('scroll', updateNavButtons, { passive: true });
        viewport.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollByStep(-1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollByStep(1);
            }
        });

        // Glisser-défiler à la souris sur desktop
        let isDragging = false;
        let startX = 0;
        let startScrollLeft = 0;

        viewport.addEventListener('mousedown', (e) => {
            if (e.button !== 0 || e.target.closest('a, button')) return;
            isDragging = true;
            wasDragged = false;
            startX = e.pageX;
            startScrollLeft = viewport.scrollLeft;
            viewport.classList.add('is-dragging');
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.pageX - startX;
            if (Math.abs(dx) > 5) wasDragged = true;
            viewport.scrollLeft = startScrollLeft - dx;
        });

        window.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            viewport.classList.remove('is-dragging');
            window.setTimeout(() => { wasDragged = false; }, 0);
        });
    }

    // Filtre : Tout / Collège & Lycée / Études supérieures
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterBtns.forEach(b => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', String(active));
            });

            items.forEach(item => {
                const match = filter === 'all' || item.dataset.category === filter;
                item.classList.toggle('is-filtered-out', !match);
            });

            if (viewport) viewport.scrollLeft = 0;
            updateNavButtons();
        });
    });

    window.addEventListener('resize', updateNavButtons, { passive: true });
    updateNavButtons();
})();

// ============================================
// SECTION EXPÉRIENCES : DONNÉES, ANIMATIONS & FILTRES
// ============================================
(() => {
    const section = document.getElementById('experience');
    if (!section) return;

    const experiences = [
        {
            id: 'thales',
            poste: 'Apprenti ingénieur Data et Intelligence artificielle',
            entreprise: 'Thales',
            lieu: 'Gennevilliers',
            debut: '05 octobre 2026',
            fin: '30 septembre 2027',
            type: 'Alternance Master 2',
            enCours: true,
            missions: [
                'Développement d’applications d’Intelligence Artificielle',
                'Développement d’outils et d’applications basés sur l’IA',
                'Exploitation et valorisation des données projet',
                'Expérimentation de solutions d’IA générative (LLM, RAG, MCP)',
                'Identification et intégration de cas d’usage IA dans les communications navales',
                'Développement en Python et C++',
                'Collaboration avec les architectes et experts techniques'
            ]
        },
        {
            id: 'capgemini',
            poste: 'Stagiaire ingénieur Data & Automatisation IA',
            entreprise: 'Capgemini',
            lieu: 'Issy-les-Moulineaux',
            debut: '8 juin 2026',
            fin: '8 septembre 2026',
            type: 'Stage académique Master 1',
            enCours: false,
            missions: [
                'Conception et déploiement de flux d\'automatisation des processus métiers via la suite Microsoft Power Platform (Power Automate, Power Apps).',
                'Intégration de solutions d\'Intelligence Artificielle pour optimiser et rendre intelligents les workflows.',
                'Migration et centralisation des données critiques afin de réduire l\'utilisation des fichiers Excel obsolètes au profit de bases de données sécurisées.'
            ]
        },
        {
            id: 'tiqtec',
            poste: 'Stagiaire Développeur Web & Application',
            entreprise: 'TiqTec',
            lieu: 'LaCourneuve',
            debut: '12 mai 2025',
            fin: '04 juillet 2025',
            type: 'Stage académique Licence 3',
            enCours: false,
            missions: [
                'Développement site web WordPress avec Laragon',
                'Application Android en Kotlin',
                'Tests et gestion base de données MySQL'
            ]
        },
        {
            id: 'streamvision',
            poste: 'Stagiaire Développeur Informatique',
            entreprise: 'StreamVision',
            lieu: 'Paris',
            debut: '29 mai 2023',
            fin: '04 juillet 2023',
            type: 'Stage académique BTS',
            enCours: false,
            missions: [
                'Affichage dynamique pour hôtel JO 2024',
                'Interface interactive (HTML, CSS, JavaScript)',
                'Compte à rebours animé en JavaScript'
            ]
        },
        {
            id: 'stage3eme',
            poste: 'Stagiaire d\'observation de 3ème',
            entreprise: 'Ecole Maternelle Paul Langevin',
            lieu: 'Drancy',
            debut: '17 décembre 2017',
            fin: '23 décembre 2017',
            type: 'Stage académique 3ème',
            enCours: false,
            missions: []
        },
        {
            id: 'carrefour',
            poste: 'Préparateur de Commandes',
            entreprise: 'Carrefour Supply Chain',
            lieu: 'La Courneuve',
            debut: 'juillet 2022',
            fin: 'Actuel',
            type: 'Intérim',
            enCours: false,
            missions: [
                'Préparation commandes magasins',
                'Construction palettes selon normes',
                'CACES obtenu juillet 2022'
            ]
        },
        {
            id: 'diocese',
            poste: 'Catéchiste pour l\'aumônerie des collèges',
            entreprise: 'Diocèse de Saint Denis',
            lieu: 'Saint Denis',
            debut: 'Septembre 2024',
            fin: 'Actuel',
            type: 'Bénévolat',
            enCours: false,
            missions: [
                'Animation et encadrement d\'activités pour enfants',
                'Organisation d\'événements en lien avec le diocèse',
                'FRAT du Mont Saint Michel ( juin 2025)',
                'FRAT de Jambville ( mai 2026)'
            ]
        }
    ];

    window.portfolioExperiences = experiences;

    const items = Array.from(section.querySelectorAll('.exp-item'));
    const groups = Array.from(section.querySelectorAll('.exp-group'));
    const filterBtns = Array.from(section.querySelectorAll('.exp-filter-btn'));
    const railFills = Array.from(section.querySelectorAll('.exp-rail-fill'));

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    let hasRevealedAll = false;
    const revealItem = (item, delay = 0) => {
        if (item.classList.contains('is-revealed')) return;
        const card = item.querySelector(':scope > .timeline-content');
        const dot = item.querySelector('.timeline-dot');
        if (card) card.style.willChange = 'transform, opacity';
        if (dot) dot.style.willChange = 'transform, opacity';

        window.setTimeout(() => {
            item.classList.add('is-revealed', 'visible');
            window.setTimeout(() => {
                if (card) card.style.willChange = 'auto';
                if (dot) dot.style.willChange = 'auto';
            }, 650);
        }, delay);
    };

    const revealAllImmediately = () => {
        if (hasRevealedAll) return;
        hasRevealedAll = true;
        section.classList.remove('js-anim');
        section.classList.add('is-animated');
        items.forEach(item => {
            item.classList.add('is-revealed', 'visible');
            const card = item.querySelector(':scope > .timeline-content');
            const dot = item.querySelector('.timeline-dot');
            if (card) card.style.willChange = 'auto';
            if (dot) dot.style.willChange = 'auto';
        });
        railFills.forEach(rail => { rail.style.willChange = 'auto'; });
    };

    const startRailAnimation = () => {
        if (section.classList.contains('is-animated')) return;
        railFills.forEach(rail => {
            rail.style.willChange = 'transform';
            rail.addEventListener('transitionend', () => {
                rail.style.willChange = 'auto';
            }, { once: true });
        });
        section.classList.add('is-animated');
    };

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
        revealAllImmediately();
    } else {
        try {
            section.classList.add('js-anim');

            const cardObserver = new IntersectionObserver(
                (entries) => {
                    let batchIndex = 0;
                    entries.forEach(entry => {
                        if (!entry.isIntersecting) return;
                        startRailAnimation();
                        revealItem(entry.target, batchIndex * 150);
                        batchIndex += 1;
                        cardObserver.unobserve(entry.target);
                    });
                },
                { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
            );

            items.forEach(item => cardObserver.observe(item));

            // Filet de sécurité : tout rendre visible après 2s si un observateur ne déclenche pas
            window.setTimeout(() => {
                startRailAnimation();
                items.forEach(item => item.classList.add('is-revealed', 'visible'));
            }, 2000);
        } catch (err) {
            revealAllImmediately();
        }
    }

    const bodyObserver = new MutationObserver(() => {
        if (isReducedMotion()) {
            revealAllImmediately();
        }
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // Filtre : Tout / Alternance / Stages / Emplois
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterBtns.forEach(b => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', String(active));
            });

            items.forEach(item => {
                const match = filter === 'all' || item.dataset.expType === filter;
                item.classList.toggle('is-filtered-out', !match);
            });

            groups.forEach(group => {
                const hasVisible = group.querySelector('.exp-item:not(.is-filtered-out)');
                group.classList.toggle('is-filtered-out', !hasVisible);
            });
        });
    });
})();

// ============================================
// SECTION DASHBOARDS : TOGGLE, MODALE, BADGES & ANIMATIONS
// ============================================
(() => {
    const section = document.getElementById('dashboardsSection');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('.dashboard-card'));
    const moreLabel = section.querySelector('.dashboard-more-label');

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    // Tronquer les badges technos sur une ligne avec "+N"
    const allTechsByCard = new Map();
    cards.forEach(card => {
        const techWrap = card.querySelector('.dashboard-card-techs');
        if (!techWrap) return;
        const spans = Array.from(techWrap.querySelectorAll('span'));
        allTechsByCard.set(card, spans.map(s => s.textContent.trim()));
        const maxVisible = 2;
        if (spans.length > maxVisible) {
            const hiddenCount = spans.length - maxVisible;
            spans.slice(maxVisible).forEach(s => { s.style.display = 'none'; });
            const more = document.createElement('span');
            more.className = 'tech-more-badge';
            more.textContent = `+${hiddenCount}`;
            techWrap.appendChild(more);
        }
    });

    const updateMoreLabel = () => {
        if (!moreLabel) return;
        const count = cards.length;
        moreLabel.textContent = section.open ? 'Voir moins' : `Voir plus (${count})`;
    };

    const revealDashboards = () => {
        if (isReducedMotion()) {
            section.classList.remove('js-anim');
            section.classList.add('is-animated');
            cards.forEach(c => c.classList.add('is-revealed'));
            return;
        }
        section.classList.add('js-anim');
        window.requestAnimationFrame(() => {
            section.classList.add('is-animated');
            cards.forEach((card, idx) => {
                window.setTimeout(() => card.classList.add('is-revealed'), idx * 100);
            });
        });
        window.setTimeout(() => {
            section.classList.add('is-animated');
            cards.forEach(c => c.classList.add('is-revealed'));
        }, 2000);
    };

    section.addEventListener('toggle', () => {
        updateMoreLabel();
        if (section.open) {
            revealDashboards();
        }
    });
    updateMoreLabel();

    // Modale d'agrandissement au clic sur la capture (réutilise #projectPreviewModal)
    const modal = document.getElementById('projectPreviewModal');
    const modalImg = document.getElementById('projectModalImg');
    const modalCat = document.getElementById('projectModalCat');
    const modalTitle = document.getElementById('projectModalTitle');
    const modalDesc = document.getElementById('projectModalDesc');
    const modalTechs = document.getElementById('projectModalTechs');
    const modalLinks = document.getElementById('projectModalLinks');
    const modalClose = document.getElementById('projectModalClose');

    cards.forEach(card => {
        const previewBtn = card.querySelector('.dashboard-card-preview');
        if (!previewBtn || !modal) return;
        previewBtn.addEventListener('click', () => {
            const img = card.querySelector('.dashboard-card-preview img');
            const badge = card.querySelector('.project-cat-badge');
            const title = card.querySelector('.dashboard-card-title');
            const desc = card.querySelector('.dashboard-card-desc');
            const link = card.querySelector('.dashboard-card-actions .link-site');
            const technos = allTechsByCard.get(card) || [];

            if (modalImg && img) {
                modalImg.src = img.getAttribute('src') || '';
                modalImg.alt = img.getAttribute('alt') || '';
            }
            if (modalCat) modalCat.textContent = badge ? badge.textContent.trim() : 'Dashboard';
            if (modalTitle) modalTitle.textContent = title ? title.textContent.trim() : '';
            if (modalDesc) modalDesc.textContent = desc ? desc.textContent.trim() : '';
            if (modalTechs) modalTechs.innerHTML = technos.map(t => `<span>${t}</span>`).join('');
            if (modalLinks) {
                modalLinks.innerHTML = link
                    ? `<a href="${link.getAttribute('href')}" target="_blank" rel="noopener noreferrer" class="link-site"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Ouvrir le dashboard</a>`
                    : '';
            }
            modal.hidden = false;
            document.body.style.overflow = 'hidden';
            if (modalClose) modalClose.focus();
        });
    });
})();

// ============================================
// SECTION COMPÉTENCES : DONNÉES CENTRALISÉES, FILTRES & ANIMATIONS
// ============================================
(() => {
    const competences = [
    {
        categorie: 'Visualisation de données',
        translateKey: 'skill-data',
        icone: 'fas fa-chart-pie',
        filtres: ['data'],
        outils: [
            { nom: 'Tableau Public', icone: 'fas fa-chart-bar' },
            { nom: 'Excel', icone: 'fas fa-file-excel' }
        ]
    },
    {
        categorie: 'Développement Web',
        translateKey: 'skill-web',
        icone: 'fas fa-globe',
        filtres: ['web'],
        outils: [
            { nom: 'HTML', icone: 'fab fa-html5' },
            { nom: 'CSS', icone: 'fab fa-css3-alt' },
            { nom: 'JavaScript', icone: 'fab fa-js' },
            { nom: 'PHP', icone: 'fab fa-php' },
            { nom: 'React', icone: 'fab fa-react' },
            { nom: 'FastAPI', icone: 'fas fa-bolt' },
            { nom: 'Streamlit', icone: 'fas fa-chart-line' }
        ]
    },
    {
        categorie: "Développement d'application",
        translateKey: 'skill-app',
        icone: 'fas fa-mobile-screen-button',
        filtres: ['web'],
        outils: [
            { nom: 'QML', icone: 'fas fa-cube' },
            { nom: 'Kotlin', icone: 'fab fa-android' },
            { nom: 'Python', icone: 'fab fa-python' },
            { nom: 'Swift', icone: 'fab fa-swift' }
        ]
    },
    {
        categorie: 'Intelligence Artificielle',
        translateKey: 'skill-ai',
        icone: 'fas fa-brain',
        filtres: ['ia'],
        outils: [
            { nom: 'Machine Learning', icone: 'fas fa-brain' },
            { nom: 'Deep Learning', icone: 'fas fa-network-wired' },
            { nom: 'TensorFlow', icone: 'fas fa-diagram-project' },
            { nom: 'PyTorch', icone: 'fas fa-fire' },
            { nom: 'Scikit-learn', icone: 'fas fa-chart-scatter' },
            { nom: 'OpenAI', icone: 'fas fa-robot', translateKey: 'skill-openai' },
            { nom: 'RAG', icone: 'fas fa-layer-group', translateKey: 'skill-rag' },
            { nom: 'MCP', icone: 'fas fa-puzzle-piece', translateKey: 'skill-mcp' },
            { nom: 'LangGraph', icone: 'fas fa-sitemap' },
            { nom: 'IA générative', icone: 'fas fa-wand-magic-sparkles', translateKey: 'skill-generative-ai' },
            { nom: 'LLM', icone: 'fas fa-comments', translateKey: 'skill-llm' },
            { nom: 'Mistral AI', icone: 'fas fa-microchip', translateKey: 'skill-mistral-ai' }
        ]
    },
    {
        categorie: 'Gestion de Projet',
        translateKey: 'skill-project-management',
        icone: 'fas fa-list-check',
        filtres: ['outils'],
        outils: [
            { nom: 'GANTT', icone: 'fas fa-chart-gantt', translateKey: 'skill-gantt' },
            { nom: 'JIRA', icone: 'fab fa-jira', translateKey: 'skill-jira' }
        ]
    },
    {
        categorie: 'Bases de Données',
        translateKey: 'skill-db',
        icone: 'fas fa-database',
        filtres: ['data'],
        outils: [
            { nom: 'SQL', icone: 'fas fa-database' },
            { nom: 'MySQL', icone: 'fas fa-database' },
            { nom: 'SQLite', icone: 'fas fa-database' },
            { nom: 'ChromaDB', icone: 'fas fa-cubes' },
            { nom: 'PHPMyAdmin', icone: 'fas fa-server' },
            { nom: 'Laragon', icone: 'fas fa-layer-group' },
            { nom: 'WampServeur', icone: 'fas fa-server' }
        ]
    },
    {
        categorie: 'Réseaux et Routage',
        translateKey: 'skill-network',
        icone: 'fas fa-network-wired',
        filtres: ['outils'],
        outils: [
            { nom: 'IPv4', icone: 'fas fa-ethernet' },
            { nom: 'IPv6', icone: 'fas fa-ethernet' },
            { nom: 'Cisco', icone: 'fas fa-network-wired' }
        ]
    },
    {
        categorie: 'Programmation Système',
        translateKey: 'skill-system',
        icone: 'fas fa-terminal',
        filtres: ['outils'],
        outils: [
            { nom: 'C', icone: 'fas fa-code' },
            { nom: 'C++', icone: 'fas fa-code' }
        ]
    },
    {
        categorie: 'Matériels',
        translateKey: 'skill-hardware',
        icone: 'fas fa-microchip',
        filtres: ['outils'],
        outils: [
            { nom: 'Arduino', icone: 'fas fa-microchip' },
            { nom: 'Raspberry Pi', icone: 'fas fa-microchip' },
            { nom: 'Microcontrôleur', icone: 'fas fa-microchip' }
        ]
    },
    {
        categorie: 'CMS',
        translateKey: 'skill-cms',
        icone: 'fas fa-layer-group',
        filtres: ['web'],
        outils: [
            { nom: 'WordPress', icone: 'fab fa-wordpress' }
        ]
    },
    {
        categorie: "Système d'exploitation",
        translateKey: 'skill-os',
        icone: 'fas fa-desktop',
        filtres: ['outils'],
        outils: [
            { nom: 'Windows', icone: 'fab fa-windows' },
            { nom: 'Linux', icone: 'fab fa-linux' }
        ]
    },
    {
        categorie: 'IDE',
        translateKey: 'skill-ide',
        icone: 'fas fa-code',
        filtres: ['outils'],
        outils: [
            { nom: 'Visual Studio Code', icone: 'fas fa-terminal' },
            { nom: 'Qt Creator', icone: 'fas fa-terminal' },
            { nom: 'Android Studio', icone: 'fab fa-android' },
            { nom: 'Notepad ++', icone: 'fas fa-edit' }
        ]
    }
];

    const section = document.getElementById('skills');
    const grid = document.getElementById('skillsGrid');
    if (!section || !grid) return;

    const radarCard = document.getElementById('personalSkillsCard');
    const filterButtons = Array.from(section.querySelectorAll('.skills-filter-btn'));
    const searchInput = document.getElementById('skillsSearchInput');

    const levelScores = {
        'débutant': 1,
        'debutant': 1,
        'intermédiaire': 2,
        'intermediaire': 2,
        'avancé': 3,
        'avance': 3
    };

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    const normalizeText = (value) =>
        String(value || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();

    const buildBadgeElement = (outil) => {
        const li = document.createElement('li');
        li.className = 'skill-tag-item';

        const badge = document.createElement('span');
        badge.className = 'skill-tag-v2';
        badge.tabIndex = 0;
        badge.dataset.skillName = normalizeText(outil.nom);

        const icon = document.createElement('i');
        icon.className = outil.icone;
        icon.setAttribute('aria-hidden', 'true');
        badge.appendChild(icon);

        const label = document.createElement('span');
        label.className = 'skill-tag-label';
        label.textContent = outil.nom;
        if (outil.translateKey) {
            label.setAttribute('data-translate', outil.translateKey);
        }
        badge.appendChild(label);

        if (outil.niveau) {
            const rawLevel = String(outil.niveau).trim();
            const score = levelScores[normalizeText(rawLevel)] || 0;
            if (score > 0) {
                badge.dataset.level = rawLevel;
                const dots = document.createElement('span');
                dots.className = 'skill-level-dots';
                dots.setAttribute('aria-hidden', 'true');
                for (let i = 1; i <= 3; i += 1) {
                    const dot = document.createElement('span');
                    dot.className = i <= score ? 'skill-level-dot is-filled' : 'skill-level-dot';
                    dots.appendChild(dot);
                }
                badge.appendChild(dots);

                const srLevel = document.createElement('span');
                srLevel.className = 'sr-only';
                srLevel.textContent = ` (Niveau : ${rawLevel})`;
                badge.appendChild(srLevel);

                const tooltip = document.createElement('span');
                tooltip.className = 'skill-tooltip';
                tooltip.setAttribute('role', 'tooltip');
                tooltip.textContent = `Niveau : ${rawLevel}`;
                badge.appendChild(tooltip);
            }
        }

        li.appendChild(badge);
        return li;
    };

    const cards = competences.map((cat, index) => {
        const card = document.createElement('section');
        card.className = 'skill-category-v2';
        card.dataset.filters = (cat.filtres || []).join(',');
        const headingId = `skill-cat-${index}`;
        card.setAttribute('aria-labelledby', headingId);

        const header = document.createElement('div');
        header.className = 'skill-category-header';

        const iconWrap = document.createElement('span');
        iconWrap.className = 'skill-category-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        const iconEl = document.createElement('i');
        iconEl.className = cat.icone;
        iconEl.setAttribute('aria-hidden', 'true');
        iconWrap.appendChild(iconEl);

        const title = document.createElement('h3');
        title.id = headingId;
        title.textContent = cat.categorie;
        if (cat.translateKey) {
            title.setAttribute('data-translate', cat.translateKey);
        }

        const countEl = document.createElement('span');
        countEl.className = 'skill-card-count';
        const count = (cat.outils || []).length;
        countEl.innerHTML = `<strong class="skill-count-num">${count}</strong><span class="skill-count-label">${count > 1 ? 'outils' : 'outil'}</span>`;

        header.appendChild(iconWrap);
        header.appendChild(title);
        header.appendChild(countEl);
        card.appendChild(header);

        const divider = document.createElement('div');
        divider.className = 'skill-divider';
        divider.setAttribute('aria-hidden', 'true');
        const dividerFill = document.createElement('span');
        dividerFill.className = 'skill-divider-fill';
        divider.appendChild(dividerFill);
        card.appendChild(divider);

        const list = document.createElement('ul');
        list.className = 'skill-tags-v2';
        (cat.outils || []).forEach((outil) => {
            list.appendChild(buildBadgeElement(outil));
        });
        card.appendChild(list);

        if (radarCard && radarCard.parentElement === grid) {
            grid.insertBefore(card, radarCard);
        } else {
            grid.appendChild(card);
        }
        return card;
    });

    if (typeof changeLanguage === 'function' && typeof currentLang === 'string') {
        changeLanguage(currentLang);
    }

    let activeFilter = 'tout';
    let searchQuery = '';

    const applyFiltersAndSearch = () => {
        const q = normalizeText(searchQuery);
        const hasSearch = q.length > 0;
        const hasFilter = activeFilter !== 'tout';

        cards.forEach((card) => {
            const cardFilters = (card.dataset.filters || '').split(',').filter(Boolean);
            const filterMatches = !hasFilter || cardFilters.includes(activeFilter);

            const badges = Array.from(card.querySelectorAll('.skill-tag-v2'));
            let anyBadgeMatchesSearch = false;

            badges.forEach((badge) => {
                const textMatch = normalizeText(badge.textContent).includes(q);
                if (hasSearch) {
                    badge.classList.toggle('is-search-match', textMatch);
                    badge.classList.toggle('is-search-dimmed', !textMatch);
                    if (textMatch) anyBadgeMatchesSearch = true;
                } else {
                    badge.classList.remove('is-search-match', 'is-search-dimmed');
                }
            });

            const cardMatches = filterMatches && (!hasSearch || anyBadgeMatchesSearch);
            card.classList.toggle('is-filter-dimmed', !cardMatches);
            card.classList.toggle('is-filter-highlight', (hasFilter || hasSearch) && cardMatches);
        });
    };

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeFilter = btn.dataset.skillFilter || 'tout';
            filterButtons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            applyFiltersAndSearch();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value || '';
            applyFiltersAndSearch();
        });
    }

    // Animation d'entrée une seule fois (IntersectionObserver + filet de sécurité 2 s)
    let hasAnimated = false;
    const allBadges = cards.flatMap((c) => Array.from(c.querySelectorAll('.skill-tag-v2')));

    const finishImmediately = () => {
        hasAnimated = true;
        section.classList.remove('js-skills-anim');
        section.classList.add('is-animated');
        cards.forEach((card) => {
            card.classList.add('is-revealed');
            card.style.willChange = 'auto';
        });
        allBadges.forEach((badge) => {
            badge.classList.add('is-badge-revealed');
            badge.style.willChange = 'auto';
        });
    };

    const triggerSkillsAnimation = () => {
        if (hasAnimated) return;
        hasAnimated = true;

        if (isReducedMotion()) {
            finishImmediately();
            return;
        }

        cards.forEach((card) => {
            card.style.willChange = 'transform, opacity';
        });
        allBadges.forEach((badge) => {
            badge.style.willChange = 'transform, opacity';
        });

        window.requestAnimationFrame(() => {
            section.classList.add('is-animated');

            cards.forEach((card, cardIdx) => {
                const cardDelay = cardIdx * 100;
                window.setTimeout(() => {
                    card.classList.add('is-revealed');
                    const cardBadges = Array.from(card.querySelectorAll('.skill-tag-v2'));
                    cardBadges.forEach((badge, badgeIdx) => {
                        window.setTimeout(() => {
                            badge.classList.add('is-badge-revealed');
                            window.setTimeout(() => {
                                badge.style.willChange = 'auto';
                            }, 420);
                        }, badgeIdx * 40);
                    });
                    window.setTimeout(() => {
                        card.style.willChange = 'auto';
                    }, 560);
                }, cardDelay);
            });
        });
    };

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
        finishImmediately();
    } else {
        section.classList.add('js-skills-anim');
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    observer.disconnect();
                    triggerSkillsAnimation();
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
        );
        observer.observe(section);

        window.setTimeout(() => {
            if (!hasAnimated) {
                observer.disconnect();
                finishImmediately();
            }
        }, 2000);
    }
})();





// ============================================================
// INTERACTION 3D & ONDE AU CLIC SUR LE LOGO DE NAVIGATION
// ============================================================
(function initNavLogoInteractions() {
    const logoWrap = document.getElementById('navLogoWrap');
    if (!logoWrap) return;

    const isReduced = () =>
        document.body.classList.contains('a11y-reduced-motion') ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    logoWrap.addEventListener('mousemove', (e) => {
        if (isReduced()) return;
        const rect = logoWrap.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const maxDeg = 10;
        logoWrap.style.setProperty('--tilt-x', `${(-y * maxDeg * 2).toFixed(2)}deg`);
        logoWrap.style.setProperty('--tilt-y', `${(x * maxDeg * 2).toFixed(2)}deg`);
    });

    logoWrap.addEventListener('mouseleave', () => {
        logoWrap.style.setProperty('--tilt-x', '0deg');
        logoWrap.style.setProperty('--tilt-y', '0deg');
    });

    logoWrap.addEventListener('click', (e) => {
        if (!isReduced()) {
            logoWrap.classList.remove('is-rippling');
            void logoWrap.offsetWidth;
            logoWrap.classList.add('is-rippling');
        }
        const homeEl = document.getElementById('home');
        if (homeEl) {
            e.preventDefault();
            homeEl.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'start' });
        }
    });
})();

// ============================================================
// HAUTEUR RÉELLE DE LA BARRE DE NAVIGATION (--nav-height)
// ============================================================
(function syncNavHeightVar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    const update = () => {
        const h = navbar.getBoundingClientRect().height;
        if (h > 0) {
            document.documentElement.style.setProperty('--nav-height', `${Math.round(h)}px`);
        }
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(update);
    }
})();


// ============================================================================
// COMPOSANT RÉUTILISABLE : TITRES DE SECTION DATA / IA SOBRES
// ============================================================================
(function initNeuralSectionTitlesModule() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const NEURAL_GLYPHS = {
        'A': { w: 62, sw: 10.5, paths: ['M12 86 L31 28 L50 86', 'M19 66 L43 66'], anchors: [[31, 28], [43, 66]] },
        'À': { w: 62, sw: 10.5, paths: ['M12 86 L31 28 L50 86', 'M19 66 L43 66', 'M24 10 L33 18'], anchors: [[31, 28], [43, 66]] },
        'B': { w: 58, sw: 10.5, paths: ['M14 28 L14 86', 'M14 28 L34 28 C48 28, 48 56, 34 56 L14 56', 'M14 56 L36 56 C50 56, 50 86, 36 86 L14 86'], anchors: [[14, 28], [42, 70]] },
        'C': { w: 58, sw: 10.5, paths: ['M48 35 C39 25, 14 25, 14 57 C14 88, 39 89, 48 79'], anchors: [[14, 57], [48, 79]] },
        'D': { w: 60, sw: 10.5, paths: ['M14 28 L14 86', 'M14 28 L32 28 C52 28, 52 86, 32 86 L14 86'], anchors: [[14, 28], [46, 57]] },
        'E': { w: 54, sw: 10.5, paths: ['M44 28 L14 28 L14 86 L44 86', 'M14 56 L38 56'], anchors: [[14, 56], [44, 86]] },
        'F': { w: 50, sw: 10.5, paths: ['M42 28 L14 28 L14 86', 'M14 56 L36 56'], anchors: [[14, 28], [36, 56]] },
        'G': { w: 62, sw: 10.5, paths: ['M48 35 C39 25, 14 25, 14 57 C14 88, 42 88, 48 76 L48 58 L33 58'], anchors: [[14, 57], [48, 58]] },
        'I': { w: 32, sw: 10.5, paths: ['M16 28 L16 86'], anchors: [[16, 28], [16, 86]] },
        'L': { w: 48, sw: 10.5, paths: ['M14 28 L14 86 L40 86'], anchors: [[14, 28], [40, 86]] },
        'M': { w: 68, sw: 10.5, paths: ['M12 86 L12 28 L34 62 L56 28 L56 86'], anchors: [[12, 28], [34, 62], [56, 86]] },
        'N': { w: 60, sw: 10.5, paths: ['M14 86 L14 28 L46 86 L46 28'], anchors: [[14, 28], [46, 86]] },
        'O': { w: 64, sw: 10.5, paths: ['M32 27 C13 27, 13 87, 32 87 C51 87, 51 27, 32 27 Z'], anchors: [[17, 57], [47, 57]] },
        'P': { w: 54, sw: 10.5, paths: ['M14 86 L14 28 L34 28 C48 28, 48 58, 34 58 L14 58'], anchors: [[14, 28], [43, 43]] },
        'R': { w: 56, sw: 10.5, paths: ['M14 86 L14 28 L34 28 C47 28, 47 56, 34 56 L14 56', 'M32 56 L46 86'], anchors: [[14, 28], [46, 86]] },
        'S': { w: 54, sw: 10.5, paths: ['M44 34 C37 26, 15 26, 14 40 C13 53, 44 54, 44 70 C44 86, 20 87, 13 78'], anchors: [[14, 40], [44, 70]] },
        'T': { w: 56, sw: 10.5, paths: ['M10 28 L46 28', 'M28 28 L28 86'], anchors: [[28, 28], [28, 86]] },
        'a': { w: 50, sw: 9.5, paths: ['M38 56 C35 45, 13 45, 13 65 C13 85, 35 85, 38 74', 'M38 47 L38 84'], anchors: [[13, 65], [38, 84]] },
        'b': { w: 50, sw: 9.5, paths: ['M13 26 L13 84', 'M13 58 C16 45, 40 45, 40 65 C40 85, 16 85, 13 73'], anchors: [[13, 26], [40, 65]] },
        'c': { w: 46, sw: 9.5, paths: ['M38 53 C32 45, 13 45, 13 65 C13 85, 32 85, 38 77'], anchors: [[13, 65], [38, 77]] },
        'd': { w: 50, sw: 9.5, paths: ['M38 26 L38 84', 'M38 58 C35 45, 13 45, 13 65 C13 85, 35 85, 38 73'], anchors: [[38, 26], [13, 65]] },
        'e': { w: 48, sw: 9.5, paths: ['M12 64 L40 64 C40 46, 12 46, 12 65 C12 84, 29 86, 39 80'], anchors: [[26, 48], [39, 80]] },
        'é': { w: 48, sw: 9.5, paths: ['M12 64 L40 64 C40 46, 12 46, 12 65 C12 84, 29 86, 39 80', 'M31 28 L22 36'], anchors: [[26, 48], [39, 80]] },
        'ê': { w: 48, sw: 9.5, paths: ['M12 64 L40 64 C40 46, 12 46, 12 65 C12 84, 29 86, 39 80', 'M17 36 L26 28 L35 36'], anchors: [[26, 48], [39, 80]] },
        'f': { w: 36, sw: 9.5, paths: ['M29 28 C21 26, 17 31, 17 40 L17 84', 'M9 50 L28 50'], anchors: [[17, 50], [17, 84]] },
        'g': { w: 50, sw: 9.5, paths: ['M38 56 C35 45, 13 45, 13 64 C13 83, 35 83, 38 72', 'M38 47 L38 86 C38 96, 20 97, 14 91'], anchors: [[13, 64], [38, 86]] },
        'h': { w: 48, sw: 9.5, paths: ['M13 26 L13 84', 'M13 60 C16 46, 37 46, 37 60 L37 84'], anchors: [[13, 26], [37, 84]] },
        'i': { w: 26, sw: 9.5, paths: ['M13 48 L13 84', 'M13 33 L13 34'], anchors: [[13, 48], [13, 84]] },
        'î': { w: 32, sw: 9.5, paths: ['M16 48 L16 84', 'M8 36 L16 28 L24 36'], anchors: [[16, 48], [16, 84]] },
        'j': { w: 28, sw: 9.5, paths: ['M16 48 L16 86 C16 95, 9 96, 5 92', 'M16 33 L16 34'], anchors: [[16, 48], [16, 86]] },
        'k': { w: 46, sw: 9.5, paths: ['M13 26 L13 84', 'M36 48 L14 66 L37 84'], anchors: [[13, 66], [37, 84]] },
        'l': { w: 26, sw: 9.5, paths: ['M13 26 L13 84'], anchors: [[13, 26], [13, 84]] },
        'm': { w: 66, sw: 9.5, paths: ['M11 84 L11 48', 'M11 58 C14 46, 33 46, 33 58 L33 84', 'M33 58 C36 46, 55 46, 55 58 L55 84'], anchors: [[11, 48], [55, 84]] },
        'n': { w: 48, sw: 9.5, paths: ['M13 84 L13 48', 'M13 58 C16 46, 37 46, 37 58 L37 84'], anchors: [[13, 48], [37, 84]] },
        'o': { w: 50, sw: 9.5, paths: ['M25 47 C10 47, 10 84, 25 84 C40 84, 40 47, 25 47 Z'], anchors: [[25, 47], [25, 84]] },
        'p': { w: 50, sw: 9.5, paths: ['M13 47 L13 95', 'M13 57 C16 46, 39 46, 39 65 C39 84, 16 84, 13 73'], anchors: [[13, 47], [39, 65]] },
        'q': { w: 50, sw: 9.5, paths: ['M38 56 C35 45, 13 45, 13 64 C13 83, 35 83, 38 72', 'M38 47 L38 96'], anchors: [[13, 64], [38, 96]] },
        'r': { w: 38, sw: 9.5, paths: ['M13 48 L13 84', 'M13 59 C17 48, 27 47, 32 51'], anchors: [[13, 48], [30, 50]] },
        's': { w: 44, sw: 9.5, paths: ['M35 52 C29 46, 13 46, 13 55 C13 64, 36 63, 36 74 C36 84, 17 85, 11 78'], anchors: [[13, 55], [36, 74]] },
        't': { w: 36, sw: 9.5, paths: ['M17 30 L17 75 Q17 84 28 83', 'M8 47 L28 47'], anchors: [[17, 47], [28, 83]] },
        'u': { w: 48, sw: 9.5, paths: ['M13 48 L13 72 C13 84, 37 84, 37 72 L37 48', 'M37 72 L37 84'], anchors: [[13, 48], [37, 84]] },
        'x': { w: 46, sw: 9.5, paths: ['M12 48 L35 84', 'M35 48 L12 84'], anchors: [[23.5, 66], [35, 84]] },
        'y': { w: 48, sw: 9.5, paths: ['M12 48 L24 82', 'M37 48 L19 95'], anchors: [[12, 48], [24, 82]] },
        '\'': { w: 18, sw: 8.5, paths: ['M9 28 L8 40'], anchors: [[9, 28]] },
        '-': { w: 30, sw: 9.5, paths: ['M7 64 L23 64'], anchors: [[15, 64]] }
    };

    const NEURAL_ICONS = {
        profile: (gradId) => `
            <circle cx="16" cy="10.5" r="4.5" stroke="url(#${gradId})" stroke-width="2.4" fill="none" />
            <path d="M6.5 26 C6.5 19.5, 25.5 19.5, 25.5 26" stroke="url(#${gradId})" stroke-width="2.4" stroke-linecap="round" fill="none" />
            <circle class="neural-title-icon-pulse" cx="16" cy="10.5" r="1.7" fill="var(--nt-node)" />`,
        gradcap: (gradId) => `
            <path d="M3 13 L16 7 L29 13 L16 19 Z" stroke="url(#${gradId})" stroke-width="2.2" stroke-linejoin="round" fill="none" />
            <path d="M9 16.5 L9 23 C9 25, 23 25, 23 23 L23 16.5" stroke="url(#${gradId})" stroke-width="2.2" stroke-linecap="round" fill="none" />
            <path class="neural-title-icon-pulse" d="M27 14 L27 22" stroke="var(--nt-node)" stroke-width="1.8" stroke-linecap="round" />`,
        briefcase: (gradId) => `
            <rect x="5" y="10" width="22" height="15" rx="3" stroke="url(#${gradId})" stroke-width="2.2" fill="none" />
            <path d="M12 10 L12 7 C12 6, 20 6, 20 7 L20 10" stroke="url(#${gradId})" stroke-width="2.2" fill="none" />
            <circle class="neural-title-icon-pulse" cx="16" cy="17.5" r="2" fill="var(--nt-node)" />`,
        code: (gradId) => `
            <path d="M11 10 L4.5 16 L11 22" stroke="url(#${gradId})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <path d="M21 10 L27.5 16 L21 22" stroke="url(#${gradId})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <line class="neural-title-icon-pulse" x1="18" y1="9" x2="14" y2="23" stroke="var(--nt-node)" stroke-width="2" stroke-linecap="round" />`,
        barchart: (gradId) => `
            <line x1="8" y1="25" x2="8" y2="16" stroke="url(#${gradId})" stroke-width="3.2" stroke-linecap="round" />
            <line x1="16" y1="25" x2="16" y2="8" stroke="url(#${gradId})" stroke-width="3.2" stroke-linecap="round" />
            <line x1="24" y1="25" x2="24" y2="12" stroke="url(#${gradId})" stroke-width="3.2" stroke-linecap="round" />
            <circle class="neural-title-icon-pulse" cx="16" cy="8" r="1.8" fill="var(--nt-node)" />`,
        medal: (gradId) => `
            <circle cx="16" cy="18" r="7" stroke="url(#${gradId})" stroke-width="2.2" fill="none" />
            <path d="M11 6 L14 11.5 M21 6 L18 11.5" stroke="url(#${gradId})" stroke-width="2.2" stroke-linecap="round" />
            <circle class="neural-title-icon-pulse" cx="16" cy="18" r="2.2" fill="var(--nt-node)" />`,
        envelope: (gradId) => `
            <rect x="4.5" y="8" width="23" height="16" rx="2.8" stroke="url(#${gradId})" stroke-width="2.2" fill="none" />
            <path d="M5.5 9.5 L16 17.5 L26.5 9.5" stroke="url(#${gradId})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <circle class="neural-title-icon-pulse" cx="16" cy="17.5" r="1.7" fill="var(--nt-node)" />`,
        star: (gradId) => `
            <path d="M16 5 L19.2 12 L27 12.8 L21.2 18 L22.8 25.5 L16 21.6 L9.2 25.5 L10.8 18 L5 12.8 L12.8 12 Z" stroke="url(#${gradId})" stroke-width="2.1" stroke-linejoin="round" fill="none" />
            <circle class="neural-title-icon-pulse" cx="16" cy="15.5" r="1.8" fill="var(--nt-node)" />`
    };

    let uidCounter = 0;

    function pickWordNetworkPoints(wordGlyphs) {
        if (!wordGlyphs.length) return [];
        if (wordGlyphs.length === 1) {
            const g = wordGlyphs[0];
            return g.anchors.slice(0, 2).map(([ax, ay]) => ({ x: g.offsetX + ax, y: ay }));
        }
        const n = wordGlyphs.length;
        const targetCount = n <= 3 ? 2 : (n <= 5 ? 3 : 4);
        const indices = [];
        for (let i = 0; i < targetCount; i++) {
            const idx = Math.round((i * (n - 1)) / (targetCount - 1));
            if (!indices.includes(idx)) indices.push(idx);
        }
        return indices.map((idx, pos) => {
            const g = wordGlyphs[idx];
            const anchor = g.anchors[pos % g.anchors.length] || g.anchors[0];
            return { x: g.offsetX + anchor[0], y: anchor[1] };
        });
    }

    function buildTitleWordSvg(text, gradId) {
        const cleanText = (text || '').trim().replace(/\s+/g, ' ');
        const words = cleanText.split(' ').filter(Boolean);
        let cursorX = 4;
        const wordGap = 24;
        const letterPaths = [];
        const networkLines = [];
        const networkNodes = [];

        words.forEach((word, wIdx) => {
            const wordGlyphs = [];
            for (const ch of word) {
                const glyph = NEURAL_GLYPHS[ch] || NEURAL_GLYPHS[ch.toUpperCase()];
                if (!glyph) continue;
                const offsetX = cursorX;
                const strokeWidth = glyph.sw >= 10 ? 14.5 : 13;
                glyph.paths.forEach((d) => {
                    letterPaths.push({ d, offsetX, sw: strokeWidth, idx: letterPaths.length });
                });
                wordGlyphs.push({ offsetX, anchors: glyph.anchors });
                cursorX += glyph.w;
            }
            const pts = pickWordNetworkPoints(wordGlyphs);
            for (let i = 0; i < pts.length - 1; i++) {
                networkLines.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[i + 1].x, y2: pts[i + 1].y });
            }
            pts.forEach((p) => networkNodes.push(p));
            if (wIdx < words.length - 1) cursorX += wordGap;
        });

        const totalWidth = Math.max(cursorX + 4, 60);
        const pathsMarkup = letterPaths
            .map((p) => `<path d="${p.d}" transform="translate(${p.offsetX}, 0)" stroke="url(#${gradId})" stroke-width="${p.sw}" stroke-linecap="round" stroke-linejoin="round" fill="none" />`)
            .join('');
        const pulseMarkup = letterPaths
            .map((p) => `<path class="neural-letter-pulse" style="--pulse-delay: ${(p.idx * 0.22).toFixed(2)}s;" d="${p.d}" transform="translate(${p.offsetX}, 0)" stroke="var(--nt-node)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />`)
            .join('');
        const linesMarkup = networkLines
            .map((l) => `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="var(--nt-line)" stroke-width="1.45" stroke-opacity="0.72" stroke-linecap="round" />`)
            .join('');
        const nodesMarkup = networkNodes
            .map((n) => `<circle class="neural-title-node" cx="${n.x}" cy="${n.y}" r="2.7" fill="var(--nt-node)" />`)
            .join('');

        return `
            <svg class="neural-title-word-svg" viewBox="0 0 ${totalWidth} 100" fill="none" xmlns="${SVG_NS}" aria-hidden="true">
                <defs>
                    <linearGradient id="${gradId}" x1="0" y1="22" x2="${totalWidth}" y2="88" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stop-color="var(--nt-primary)" />
                        <stop offset="100%" stop-color="var(--nt-secondary)" />
                    </linearGradient>
                </defs>
                <g class="neural-title-letters">${pathsMarkup}${pulseMarkup}</g>
                <g class="neural-title-network">${linesMarkup}${nodesMarkup}</g>
            </svg>`;
    }

    function renderNeuralTitle(h2) {
        const textEl = h2.querySelector('.neural-title-text');
        const rawText = (textEl ? textEl.textContent : h2.textContent || '').trim();
        if (!rawText) return;

        const iconKey = h2.getAttribute('data-neural-icon') || 'profile';
        const uid = ++uidCounter;
        const wordGradId = `neuralTitleGrad-${uid}`;
        const iconGradId = `neuralIconGrad-${uid}`;
        const lineGradId = `neuralLineGrad-${uid}`;
        const iconBuilder = NEURAL_ICONS[iconKey] || NEURAL_ICONS.profile;

        let visual = h2.querySelector('.neural-title-visual');
        if (!visual) {
            visual = document.createElement('span');
            visual.className = 'neural-title-visual';
            visual.setAttribute('aria-hidden', 'true');
            h2.appendChild(visual);
        }

        visual.innerHTML = `
            <span class="neural-title-row">
                <svg class="neural-title-icon" viewBox="0 0 32 32" fill="none" xmlns="${SVG_NS}" aria-hidden="true">
                    <defs>
                        <linearGradient id="${iconGradId}" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="var(--nt-primary)" />
                            <stop offset="100%" stop-color="var(--nt-secondary)" />
                        </linearGradient>
                    </defs>
                    <circle class="neural-title-icon-ring" cx="16" cy="16" r="14.2" stroke="var(--nt-ring)" stroke-width="1.7" stroke-linecap="round" fill="none" />
                    <g transform="translate(16 16) scale(0.76) translate(-16 -16)">
                        ${iconBuilder(iconGradId)}
                    </g>
                </svg>
                ${buildTitleWordSvg(rawText, wordGradId)}
            </span>
            <span class="neural-title-underline" aria-hidden="true">
                <span class="neural-underline-dot"></span>
                <span class="neural-underline-line"></span>
                <span class="neural-underline-dot neural-underline-dot--end"></span>
            </span>`;

        h2.classList.add('neural-title-ready');
    }

    function initNeuralSectionTitles() {
        const titles = document.querySelectorAll('h2.neural-section-title');
        if (!titles.length) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');

        const observer = (!reducedMotion && 'IntersectionObserver' in window)
            ? new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 })
            : null;

        titles.forEach((h2) => {
            renderNeuralTitle(h2);
            if (observer) {
                observer.observe(h2);
            } else {
                h2.classList.add('is-visible');
            }

            const textEl = h2.querySelector('.neural-title-text');
            if (textEl && 'MutationObserver' in window) {
                const mo = new MutationObserver(() => renderNeuralTitle(h2));
                mo.observe(textEl, { childList: true, characterData: true, subtree: true });
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNeuralSectionTitles);
    } else {
        initNeuralSectionTitles();
    }
})();


// ============================================================================
// CARTES FORMATIONS SCOLAIRES : ANNEAU CADRE + LIGNE NEURONALE DISCRÈTE
// ============================================================================
(function initNeuralFormationCards() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function enhanceFormationCards() {
        const cards = document.querySelectorAll('#formations .formation-item .timeline-content');
        if (!cards.length) return;

        cards.forEach((card, idx) => {
            if (card.dataset.neuralCardEnhanced === 'true') return;
            card.dataset.neuralCardEnhanced = 'true';

            // 1. Anneau animé autour du cadre logo / photo sans déformer l'image
            const frame = card.querySelector('.formation-image-frame');
            if (frame && !frame.parentElement.classList.contains('formation-image-ring-wrap')) {
                const wrap = document.createElement('div');
                wrap.className = 'formation-image-ring-wrap';
                frame.parentNode.insertBefore(wrap, frame);
                wrap.appendChild(frame);

                const ringSvg = document.createElementNS(SVG_NS, 'svg');
                ringSvg.setAttribute('class', 'formation-frame-ring-svg');
                ringSvg.setAttribute('viewBox', '0 0 124 124');
                ringSvg.setAttribute('fill', 'none');
                ringSvg.setAttribute('aria-hidden', 'true');
                ringSvg.innerHTML = `
                    <rect class="formation-frame-ring-rect" x="3" y="3" width="118" height="118" rx="19" stroke="var(--nt-ring)" stroke-width="1.8" stroke-linecap="round" />
                `;
                wrap.appendChild(ringSvg);
            }

            // 2. 3 points lumineux reliés par de fines lignes sous le titre du diplôme
            const title = card.querySelector('.formation-title');
            if (title && !card.querySelector('.formation-title-neural')) {
                const neuralSvg = document.createElementNS(SVG_NS, 'svg');
                neuralSvg.setAttribute('class', 'formation-title-neural');
                neuralSvg.setAttribute('viewBox', '0 0 116 14');
                neuralSvg.setAttribute('fill', 'none');
                neuralSvg.setAttribute('aria-hidden', 'true');
                const midY = idx % 2 === 0 ? 4 : 10;
                neuralSvg.innerHTML = `
                    <path class="formation-title-neural-line" d="M8 7 L58 ${midY} L108 7" stroke="var(--nt-line)" stroke-width="1.4" stroke-opacity="0.72" stroke-linecap="round" stroke-linejoin="round" />
                    <path class="formation-title-neural-pulse" d="M8 7 L58 ${midY} L108 7" stroke="var(--nt-node)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                    <circle class="formation-title-neural-dot" cx="8" cy="7" r="2.3" fill="var(--nt-node)" />
                    <circle class="formation-title-neural-dot" cx="58" cy="${midY}" r="2.5" fill="var(--nt-node)" />
                    <circle class="formation-title-neural-dot" cx="108" cy="7" r="2.3" fill="var(--nt-node)" />
                `;
                title.insertAdjacentElement('afterend', neuralSvg);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', enhanceFormationCards);
    } else {
        enhanceFormationCards();
    }
})();


// ============================================================================
// EXPÉRIENCES PROFESSIONNELLES : ANNEAU LOGO, SIGNAL NEURONAL & NEURONES FRISE
// ============================================================================
(function initNeuralExperienceCards() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function enhanceExperienceSection() {
        const section = document.getElementById('experience');
        if (!section) return;

        const items = Array.from(section.querySelectorAll('.exp-item'));
        const rails = Array.from(section.querySelectorAll('.exp-rail'));
        const filterBtns = Array.from(section.querySelectorAll('.exp-filter-btn'));

        const isReducedMotion = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');

        // 1. Anneau droit et centré autour des logos (sans ligne sous le titre du poste)
        items.forEach((item) => {
            const tile = item.querySelector('.exp-logo-tile');
            if (tile && !tile.parentElement.classList.contains('exp-logo-ring-wrap')) {
                const wrap = document.createElement('div');
                wrap.className = 'exp-logo-ring-wrap';
                tile.parentNode.insertBefore(wrap, tile);
                wrap.appendChild(tile);

                const ringSvg = document.createElementNS(SVG_NS, 'svg');
                ringSvg.setAttribute('class', 'exp-logo-ring-svg');
                ringSvg.setAttribute('viewBox', '0 0 76 76');
                ringSvg.setAttribute('fill', 'none');
                ringSvg.setAttribute('aria-hidden', 'true');
                ringSvg.innerHTML = `
                    <rect class="exp-logo-ring-base" x="1.5" y="1.5" width="73" height="73" rx="20" stroke="var(--nt-ring)" stroke-opacity="0.45" stroke-width="1.8" />
                    <rect class="exp-logo-ring-trace" x="1.5" y="1.5" width="73" height="73" rx="20" stroke="var(--nt-ring)" stroke-width="2.2" stroke-linecap="round" />
                `;
                wrap.appendChild(ringSvg);
            }

            // Injecter une icône FontAwesome blanche unique dans date, entreprise et lieu
            const injectPillIcons = () => {
                const pillIcons = [
                    { selector: '.date-container > .date', iconClass: 'fas fa-calendar-alt' },
                    { selector: '.date-container > .entreprise', iconClass: 'fas fa-building' },
                    { selector: '.date-container > .lieu', iconClass: 'fas fa-map-marker-alt' }
                ];
                pillIcons.forEach(({ selector, iconClass }) => {
                    const pill = item.querySelector(selector);
                    if (pill && !pill.querySelector('.exp-pill-icon')) {
                        const i = document.createElement('i');
                        i.className = `${iconClass} exp-pill-icon`;
                        i.setAttribute('aria-hidden', 'true');
                        pill.insertBefore(i, pill.firstChild);
                    }
                });
            };
            injectPillIcons();
            const dateContainer = item.querySelector('.date-container');
            if (dateContainer && 'MutationObserver' in window) {
                const mo = new MutationObserver(() => injectPillIcons());
                mo.observe(dateContainer, { childList: true, subtree: true });
            }

            // Ajouter l'icône de fichier ou vidéo blanche dans les boutons doc
            item.querySelectorAll('.doc-btn').forEach((btn) => {
                const isVideoBtn = btn.classList.contains('doc-btn--video');
                let icon = btn.querySelector('.doc-btn__icon');
                if (!icon) {
                    icon = document.createElement('i');
                    icon.className = isVideoBtn ? 'fas fa-video doc-btn__icon' : 'fas fa-file-pdf doc-btn__icon';
                    icon.setAttribute('aria-hidden', 'true');
                    btn.insertBefore(icon, btn.firstChild);
                } else if (isVideoBtn) {
                    icon.className = 'fas fa-video doc-btn__icon';
                }
            });
        });

        // 2. Déclenchement séquentiel : halo "En cours" + neurones de frise
        let sequenceStarted = false;
        const startExpSequence = () => {
            if (sequenceStarted) return;
            sequenceStarted = true;

            if (isReducedMotion()) {
                section.classList.add('is-current-glow-active');
                return;
            }

            window.setTimeout(() => {
                section.classList.add('is-current-glow-active');
            }, 1900);

            startExpRailNeurons();
        };

        // 3. 2 neurones blancs reliés montant le long de chaque frise verticale (passé -> présent)
        let expRaf = null;
        function startExpRailNeurons() {
            if (expRaf || isReducedMotion() || !rails.length) return;

            const railData = rails.map(rail => {
                let neuronsEl = rail.querySelector('.exp-rail-neurons');
                if (!neuronsEl) {
                    neuronsEl = document.createElement('div');
                    neuronsEl.className = 'exp-rail-neurons';
                    neuronsEl.setAttribute('aria-hidden', 'true');
                    neuronsEl.innerHTML = `
                        <span class="exp-rail-neuron"></span>
                        <span class="exp-rail-neuron-link"></span>
                        <span class="exp-rail-neuron"></span>
                    `;
                    rail.appendChild(neuronsEl);
                }
                return { rail, neuronsEl, metrics: null };
            });

            const computeAllMetrics = () => {
                railData.forEach(entry => {
                    const timeline = entry.rail.closest('.exp-timeline');
                    const group = entry.rail.closest('.exp-group');
                    if (!timeline || (group && group.classList.contains('is-filtered-out'))) {
                        entry.metrics = null;
                        return;
                    }
                    const railRect = entry.rail.getBoundingClientRect();
                    if (railRect.height <= 0) {
                        entry.metrics = null;
                        return;
                    }
                    const visibleDots = Array.from(timeline.querySelectorAll('.exp-item:not(.is-filtered-out) .timeline-dot'));
                    const dots = visibleDots.map(dot => {
                        const r = dot.getBoundingClientRect();
                        return { dot, pos: (r.top + r.height / 2) - railRect.top };
                    });
                    if (!dots.length) {
                        entry.metrics = null;
                        return;
                    }
                    const bottomStart = dots.length > 1 ? dots[dots.length - 1].pos : railRect.height;
                    const topEnd = dots.length > 1 ? dots[0].pos : 0;
                    entry.metrics = { start: bottomStart, end: topEnd, dots };
                });
            };

            computeAllMetrics();
            window.addEventListener('resize', computeAllMetrics, { passive: true });
            filterBtns.forEach(btn => btn.addEventListener('click', () => {
                window.requestAnimationFrame(computeAllMetrics);
            }));

            const DURATION_MS = 6000;
            let startTime = null;

            const tick = (now) => {
                if (isReducedMotion()) {
                    railData.forEach(e => { e.neuronsEl.style.opacity = '0'; });
                    expRaf = null;
                    return;
                }
                if (!startTime) startTime = now;

                const progress = ((now - startTime) % DURATION_MS) / DURATION_MS;
                let opacity = 1;
                if (progress < 0.08) opacity = progress / 0.08;
                else if (progress > 0.86) opacity = Math.max(0, (1 - progress) / 0.14);

                railData.forEach(entry => {
                    if (!entry.metrics) computeAllMetrics();
                    if (!entry.metrics || entry.metrics.start <= entry.metrics.end) {
                        entry.neuronsEl.style.opacity = '0';
                        return;
                    }
                    const pos = entry.metrics.start - (entry.metrics.start - entry.metrics.end) * progress;
                    entry.neuronsEl.style.opacity = opacity.toFixed(3);
                    entry.neuronsEl.style.transform = `translate3d(0, ${pos.toFixed(1)}px, 0)`;

                    entry.metrics.dots.forEach(({ dot, pos: dotPos }) => {
                        const isNear = opacity > 0.25 && Math.abs(pos - dotPos) < 16;
                        dot.classList.toggle('is-neuron-lit', isNear);
                    });
                });

                expRaf = window.requestAnimationFrame(tick);
            };

            expRaf = window.requestAnimationFrame(tick);
        }

        if (isReducedMotion()) {
            startExpSequence();
        } else if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                if (entries.some(e => e.isIntersecting)) {
                    startExpSequence();
                    io.disconnect();
                }
            }, { threshold: 0.12 });
            io.observe(section);
        } else {
            startExpSequence();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', enhanceExperienceSection);
    } else {
        enhanceExperienceSection();
    }
})();


// ============================================================================
// PROJETS ACADÉMIQUES, PERSONNELS & DASHBOARDS : ANNEAU IMAGE + CASCADE + NEURONES
// ============================================================================
(function initNeuralProjectsSection() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function setupProjectsNeuralUI() {
        const outerSection = document.querySelector('.projects-outer-section');
        if (!outerSection) return;

        const isReducedMotion = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');

        // 1. Cadre lumineux droit autour de chaque capture de projet & dashboard
        const previews = outerSection.querySelectorAll('.project-mini-preview, .dashboard-card-preview');
        previews.forEach((preview) => {
            if (preview.querySelector('.project-preview-ring-svg')) return;
            const ringSvg = document.createElementNS(SVG_NS, 'svg');
            ringSvg.setAttribute('class', 'project-preview-ring-svg');
            ringSvg.setAttribute('viewBox', '0 0 100 100');
            ringSvg.setAttribute('preserveAspectRatio', 'none');
            ringSvg.setAttribute('fill', 'none');
            ringSvg.setAttribute('aria-hidden', 'true');
            ringSvg.innerHTML = `
                <rect x="1.5" y="1.5" width="97" height="97" rx="6" stroke="var(--nt-ring)" stroke-opacity="0.38" stroke-width="1.6" vector-effect="non-scaling-stroke" />
                <rect class="project-preview-ring-trace" x="1.5" y="1.5" width="97" height="97" rx="6" pathLength="100" stroke="var(--nt-ring)" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke" />
            `;
            preview.appendChild(ringSvg);
        });

        // 2. Cascade d'apparition des cartes
        const cards = Array.from(outerSection.querySelectorAll('.project-mini-card, .dashboard-card'));
        if (isReducedMotion() || !('IntersectionObserver' in window)) {
            cards.forEach((c) => c.classList.add('is-revealed'));
        } else {
            outerSection.classList.add('js-cards-anim');
            const revealCards = () => {
                cards.forEach((card, index) => {
                    window.setTimeout(() => card.classList.add('is-revealed'), Math.min(index, 8) * 75);
                });
            };
            const io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    revealCards();
                    io.disconnect();
                }
            }, { threshold: 0.08 });
            io.observe(outerSection);
        }

        // 3. 2 neurones blancs reliés sur la ligne sous le titre "Projets Académiques"
        let neuronsRaf = null;
        const startTitleNeurons = () => {
            if (neuronsRaf || isReducedMotion()) return;
            const underline = document.querySelector('#projects-main-heading .neural-title-underline');
            if (!underline) return;

            let neuronsEl = underline.querySelector('.projects-title-neurons');
            if (!neuronsEl) {
                neuronsEl = document.createElement('span');
                neuronsEl.className = 'projects-title-neurons';
                neuronsEl.setAttribute('aria-hidden', 'true');
                neuronsEl.innerHTML = `
                    <span class="projects-title-neuron"></span>
                    <span class="projects-title-neuron-link"></span>
                    <span class="projects-title-neuron"></span>
                `;
                underline.appendChild(neuronsEl);
            }

            const DURATION_MS = 5500;
            let startTime = null;
            const tick = (now) => {
                if (isReducedMotion()) {
                    neuronsEl.style.opacity = '0';
                    neuronsRaf = null;
                    return;
                }
                const currentUnderline = document.querySelector('#projects-main-heading .neural-title-underline');
                if (currentUnderline && neuronsEl.parentElement !== currentUnderline) {
                    currentUnderline.appendChild(neuronsEl);
                }
                if (!startTime) startTime = now;
                const width = currentUnderline ? currentUnderline.getBoundingClientRect().width : 0;
                if (width > 20) {
                    const progress = ((now - startTime) % DURATION_MS) / DURATION_MS;
                    const x = progress * width;
                    let opacity = 1;
                    if (progress < 0.1) opacity = progress / 0.1;
                    else if (progress > 0.85) opacity = Math.max(0, (1 - progress) / 0.15);
                    neuronsEl.style.opacity = opacity.toFixed(3);
                    neuronsEl.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0)`;
                }
                neuronsRaf = window.requestAnimationFrame(tick);
            };
            neuronsRaf = window.requestAnimationFrame(tick);
        };

        startTitleNeurons();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupProjectsNeuralUI);
    } else {
        setupProjectsNeuralUI();
    }
})();


// ============================================================================
// COMPÉTENCES : CONTOUR ICÔNE + 2 NEURONES SOUS LE TITRE
// ============================================================================
(function initNeuralSkillsSection() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function setupSkillsNeuralUI() {
        const section = document.getElementById('skills');
        if (!section) return;

        const isReducedMotion = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');

        // 1. Anneau lumineux autour de chaque icône de catégorie (y compris celles injectées en JS)
        const attachIconRings = () => {
            section.querySelectorAll('.skill-category-icon').forEach((iconBox) => {
                if (iconBox.querySelector('.skill-icon-ring-svg')) return;
                const ringSvg = document.createElementNS(SVG_NS, 'svg');
                ringSvg.setAttribute('class', 'skill-icon-ring-svg');
                ringSvg.setAttribute('viewBox', '0 0 54 54');
                ringSvg.setAttribute('fill', 'none');
                ringSvg.setAttribute('aria-hidden', 'true');
                ringSvg.innerHTML = `
                    <rect x="1.5" y="1.5" width="51" height="51" rx="15" stroke="var(--nt-ring)" stroke-opacity="0.4" stroke-width="1.5" />
                    <rect class="skill-icon-ring-trace" x="1.5" y="1.5" width="51" height="51" rx="15" stroke="var(--nt-ring)" stroke-width="2" stroke-linecap="round" />
                `;
                iconBox.appendChild(ringSvg);
            });
        };

        attachIconRings();
        const grid = document.getElementById('skillsGrid');
        if (grid && 'MutationObserver' in window) {
            const mo = new MutationObserver(() => attachIconRings());
            mo.observe(grid, { childList: true });
        }

        // 2. 2 neurones blancs reliés sur la ligne sous le titre "Compétences"
        let neuronsRaf = null;
        const startSkillsNeurons = () => {
            if (neuronsRaf || isReducedMotion()) return;
            const underline = section.querySelector('.neural-title-underline');
            if (!underline) return;

            const neuronsEl = document.createElement('span');
            neuronsEl.className = 'skills-title-neurons';
            neuronsEl.setAttribute('aria-hidden', 'true');
            neuronsEl.innerHTML = `
                <span class="skills-title-neuron"></span>
                <span class="skills-title-neuron-link"></span>
                <span class="skills-title-neuron"></span>
            `;
            underline.appendChild(neuronsEl);

            const DURATION_MS = 5500;
            let startTime = null;
            const tick = (now) => {
                if (isReducedMotion()) {
                    neuronsEl.style.opacity = '0';
                    neuronsRaf = null;
                    return;
                }
                const currentUnderline = section.querySelector('.neural-title-underline');
                if (currentUnderline && neuronsEl.parentElement !== currentUnderline) {
                    currentUnderline.appendChild(neuronsEl);
                }
                if (!startTime) startTime = now;
                const width = currentUnderline ? currentUnderline.getBoundingClientRect().width : 0;
                if (width > 20) {
                    const progress = ((now - startTime) % DURATION_MS) / DURATION_MS;
                    const x = progress * width;
                    let opacity = 1;
                    if (progress < 0.1) opacity = progress / 0.1;
                    else if (progress > 0.85) opacity = Math.max(0, (1 - progress) / 0.15);
                    neuronsEl.style.opacity = opacity.toFixed(3);
                    neuronsEl.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0)`;
                }
                neuronsRaf = window.requestAnimationFrame(tick);
            };
            neuronsRaf = window.requestAnimationFrame(tick);
        };

        startSkillsNeurons();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupSkillsNeuralUI);
    } else {
        setupSkillsNeuralUI();
    }
})();


// ============================================================================
// CONTACT : ANNEAU ICÔNES + CASCADE + 2 NEURONES SOUS LE TITRE
// ============================================================================
(function initNeuralContactSection() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function setupContactNeuralUI() {
        const section = document.getElementById('contact');
        if (!section) return;

        const isReducedMotion = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');

        // 1. Contour lumineux autour de chaque icône de contact
        section.querySelectorAll('.contact-item .icon-circle').forEach((iconBox) => {
            if (iconBox.querySelector('.contact-icon-ring-svg')) return;
            const ringSvg = document.createElementNS(SVG_NS, 'svg');
            ringSvg.setAttribute('class', 'contact-icon-ring-svg');
            ringSvg.setAttribute('viewBox', '0 0 52 52');
            ringSvg.setAttribute('fill', 'none');
            ringSvg.setAttribute('aria-hidden', 'true');
            ringSvg.innerHTML = `
                <rect x="1.5" y="1.5" width="49" height="49" rx="15" stroke="var(--nt-ring)" stroke-opacity="0.4" stroke-width="1.5" />
                <rect class="contact-icon-ring-trace" x="1.5" y="1.5" width="49" height="49" rx="15" stroke="var(--nt-ring)" stroke-width="2" stroke-linecap="round" />
            `;
            iconBox.appendChild(ringSvg);
        });

        // 2. Cascade d'apparition
        const cards = Array.from(section.querySelectorAll('.contact-item, .contact-form'));
        if (isReducedMotion() || !('IntersectionObserver' in window)) {
            cards.forEach((c) => c.classList.add('is-revealed'));
        } else {
            section.classList.add('js-contact-anim');
            const revealCards = () => {
                cards.forEach((card, index) => {
                    window.setTimeout(() => card.classList.add('is-revealed'), index * 90);
                });
            };
            const io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    revealCards();
                    io.disconnect();
                }
            }, { threshold: 0.12 });
            io.observe(section);
        }

        // 3. 2 neurones blancs reliés sur la ligne sous le titre "Contact"
        let neuronsRaf = null;
        const startContactNeurons = () => {
            if (neuronsRaf || isReducedMotion()) return;
            const underline = section.querySelector('.neural-title-underline');
            if (!underline) return;

            const neuronsEl = document.createElement('span');
            neuronsEl.className = 'contact-title-neurons';
            neuronsEl.setAttribute('aria-hidden', 'true');
            neuronsEl.innerHTML = `
                <span class="contact-title-neuron"></span>
                <span class="contact-title-neuron-link"></span>
                <span class="contact-title-neuron"></span>
            `;
            underline.appendChild(neuronsEl);

            const DURATION_MS = 5500;
            let startTime = null;
            const tick = (now) => {
                if (isReducedMotion()) {
                    neuronsEl.style.opacity = '0';
                    neuronsRaf = null;
                    return;
                }
                const currentUnderline = section.querySelector('.neural-title-underline');
                if (currentUnderline && neuronsEl.parentElement !== currentUnderline) {
                    currentUnderline.appendChild(neuronsEl);
                }
                if (!startTime) startTime = now;
                const width = currentUnderline ? currentUnderline.getBoundingClientRect().width : 0;
                if (width > 20) {
                    const progress = ((now - startTime) % DURATION_MS) / DURATION_MS;
                    const x = progress * width;
                    let opacity = 1;
                    if (progress < 0.1) opacity = progress / 0.1;
                    else if (progress > 0.85) opacity = Math.max(0, (1 - progress) / 0.15);
                    neuronsEl.style.opacity = opacity.toFixed(3);
                    neuronsEl.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0)`;
                }
                neuronsRaf = window.requestAnimationFrame(tick);
            };
            neuronsRaf = window.requestAnimationFrame(tick);
        };

        startContactNeurons();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupContactNeuralUI);
    } else {
        setupContactNeuralUI();
    }
})();


// ============================================================================
// BARRES HERO (#home) : RÉSEAU DE NEURONES SUIVANT LES SOMMETS + PAUSE HORS ÉCRAN
// ============================================================================
(function initHeroNeuralBars() {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function setupHeroBars() {
        const home = document.getElementById('home');
        if (!home) return;

        const groups = Array.from(home.querySelectorAll('.bar-group'));
        if (!groups.length) return;

        const isReducedMotion = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.body.classList.contains('a11y-reduced-motion');

        const groupState = groups.map((group) => {
            const bars = Array.from(group.querySelectorAll('.bar'));
            let svg = group.querySelector('.bar-neural-overlay');
            if (!svg) {
                svg = document.createElementNS(SVG_NS, 'svg');
                svg.setAttribute('class', 'bar-neural-overlay');
                svg.setAttribute('aria-hidden', 'true');
                group.appendChild(svg);
            }

            const polyline = document.createElementNS(SVG_NS, 'polyline');
            polyline.setAttribute('class', 'bar-neural-line');
            svg.appendChild(polyline);

            const nodes = bars.map(() => {
                const c = document.createElementNS(SVG_NS, 'circle');
                c.setAttribute('class', 'bar-neural-node');
                c.setAttribute('r', '3.5');
                svg.appendChild(c);
                return c;
            });

            return { group, bars, polyline, nodes };
        });

        const updatePositions = () => {
            groupState.forEach(({ group, bars, polyline, nodes }) => {
                const groupRect = group.getBoundingClientRect();
                if (groupRect.width === 0 || groupRect.height === 0) return;

                const pts = [];
                bars.forEach((bar, i) => {
                    const r = bar.getBoundingClientRect();
                    const cx = (r.left + r.width / 2) - groupRect.left;
                    const cy = r.top - groupRect.top;
                    const opacity = parseFloat(getComputedStyle(bar).opacity || '1');
                    nodes[i].setAttribute('cx', cx.toFixed(1));
                    nodes[i].setAttribute('cy', cy.toFixed(1));
                    nodes[i].setAttribute('opacity', opacity.toFixed(2));
                    pts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
                });
                polyline.setAttribute('points', pts.join(' '));
            });
        };

        let rafId = null;
        let isVisible = true;

        const tick = () => {
            if (!isVisible || document.hidden || isReducedMotion()) {
                rafId = null;
                return;
            }
            updatePositions();
            rafId = window.requestAnimationFrame(tick);
        };

        const startLoop = () => {
            if (isReducedMotion()) {
                updatePositions();
                return;
            }
            if (!rafId && isVisible && !document.hidden) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const stopLoop = () => {
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                isVisible = entries.some((e) => e.isIntersecting);
                home.classList.toggle('is-hero-in-view', isVisible);
                if (isVisible) startLoop();
                else stopLoop();
            }, { threshold: 0.05 });
            io.observe(home);
        } else {
            home.classList.add('is-hero-in-view');
            startLoop();
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopLoop();
            else if (isVisible) startLoop();
        });

        window.addEventListener('resize', updatePositions, { passive: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupHeroBars);
    } else {
        setupHeroBars();
    }
})();


// ============================================================================
// MINI APERÇU AU SURVOL DU BOUTON FLOTTANT AGENT IA RAG
// ============================================================================
function initRagFabPreview() {
    const ragFab = document.getElementById('ragAgentFab');
    const ragPreviewCard = document.getElementById('ragPreviewCard');
    const ragChatBtn = document.getElementById('ragPreviewChatBtn');
    if (!ragFab || !ragPreviewCard) return;

    const previewCtrl = attachFloatingPreview({
        btn: ragFab,
        card: ragPreviewCard
    });

    ragFab.addEventListener('click', () => {
        if (previewCtrl) previewCtrl.hide(true);
    });

    if (ragChatBtn) {
        ragChatBtn.addEventListener('click', () => {
            if (previewCtrl) previewCtrl.hide(true);
            ragFab.click();
        });
    }
}


// ============================================================================
// ROBOT GUIDE : BULLE DE DIALOGUE SELON LA SECTION AFFICHÉE
// ============================================================================
function initRagRobotGuide() {
    const ragFab = document.getElementById('ragAgentFab');
    const bubble = document.getElementById('ragGuideBubble');
    const textEl = document.getElementById('ragGuideText');
    const closeBtn = document.getElementById('ragGuideClose');
    const moreBtn = document.getElementById('ragGuideMoreBtn');
    const actionLink = document.getElementById('ragGuideActionLink');
    const chatbox = document.getElementById('chatbox');
    const chatInput = document.getElementById('chatInput');
    const ragPreview = document.getElementById('ragPreviewCard');

    if (!ragFab || !bubble || !textEl) return;

    const GUIDE_MESSAGES = {
        fr: {
            home: "Bienvenue ! Je vous fais visiter le portfolio de Steve.",
            about: "Steve prépare un Master 2 en IA à l'Université Paris 8.",
            formations: "Du collège au Master 2, voici son parcours.",
            experience: "Steve est apprenti ingénieur Data & IA chez Thales. Avant, il a fait un stage chez Capgemini.",
            projects: "RAG, NLP, Deep Learning : découvrez ses projets !",
            skills: "Voici les technologies que Steve utilise.",
            certifications: "Oh, une pluie de certifications ! Steve continue d'apprendre !",
            interests: "Bénévolat, jeux vidéo et sport : voici Steve hors du code.",
            contact: "Un poste à proposer ? Écrivez-lui !"
        },
        en: {
            home: "Welcome! Let me show you around Steve's portfolio.",
            about: "Steve is pursuing a Master's in AI at Université Paris 8.",
            formations: "From middle school to Master's year 2, here is his academic path.",
            experience: "Steve is a Data & AI Engineering apprentice at Thales. Previously, he interned at Capgemini.",
            projects: "RAG, NLP, Deep Learning: explore his projects!",
            skills: "Here are the technologies Steve uses.",
            certifications: "Oh, a rain of certifications! Steve keeps learning!",
            interests: "Volunteering, video games and sports: here is Steve beyond code.",
            contact: "Have an opportunity to offer? Send him a message!"
        }
    };

    const SECTIONS = [
        { key: 'home', el: document.getElementById('home') },
        { key: 'about', el: document.getElementById('about') },
        { key: 'formations', el: document.getElementById('formations') },
        { key: 'experience', el: document.getElementById('experience') },
        { key: 'projects', el: document.querySelector('.projects-outer-section') },
        { key: 'skills', el: document.getElementById('skills') },
        { key: 'certifications', el: document.getElementById('certifications') },
        { key: 'interests', el: document.getElementById('interests') },
        { key: 'contact', el: document.getElementById('contact') }
    ].filter(s => s.el);

    if (!SECTIONS.length) return;

    let guideMuted = false;
    let activeKey = null;
    let currentVisibleKey = null;
    let currentCardKey = null;
    let currentCardQuestion = '';
    let dwellTimer = null;
    let hideTimer = null;
    let typeTimer = null;
    let cardHoverTimer = null;
    let cardLeaveTimer = null;
    let isMouseOnBubble = false;
    let isMouseOnCard = false;
    const shownSections = new Set();
    const typedCards = new Set();

    const getLang = () => {
        if (typeof currentLang === 'string' && currentLang === 'en') return 'en';
        return document.documentElement.lang === 'en' ? 'en' : 'fr';
    };

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    const isTouchOrMobile = () =>
        window.matchMedia('(max-width: 768px), (hover: none)').matches;

    const isBlockedByOverlay = () => {
        const sp = document.getElementById('simple-splash');
        const splashOpen = sp && !sp.classList.contains('hide') && sp.style.display !== 'none';
        const chatOpen = chatbox && !chatbox.classList.contains('hidden');
        const previewOpen = ragPreview && !ragPreview.classList.contains('hidden');
        const helpEl = document.getElementById('aiHelpPalette');
        const helpOpen = helpEl && !helpEl.classList.contains('hidden');
        const cmdEl = document.getElementById('aiCommandPalette');
        const cmdOpen = cmdEl && !cmdEl.classList.contains('hidden');
        const cvFull = document.getElementById('cvFullModal');
        const cvOpen = cvFull && !cvFull.classList.contains('hidden');
        return Boolean(splashOpen || chatOpen || previewOpen || helpOpen || cmdOpen || cvOpen);
    };

    const stopTyping = () => {
        if (typeTimer) {
            clearInterval(typeTimer);
            typeTimer = null;
        }
        ragFab.classList.remove('is-speaking');
    };

    const hideBubble = () => {
        clearTimeout(hideTimer);
        clearTimeout(cardLeaveTimer);
        stopTyping();
        bubble.classList.add('hidden');
        bubble.classList.remove('is-avoiding-card');
        if (moreBtn) moreBtn.classList.add('hidden');
        if (actionLink) actionLink.classList.add('hidden');
        currentVisibleKey = null;
        currentCardKey = null;
        currentCardQuestion = '';
    };

    const typeOrSetText = (msg, animate) => {
        stopTyping();
        if (!animate || isReducedMotion()) {
            textEl.textContent = msg;
            return;
        }
        textEl.textContent = '';
        ragFab.classList.add('is-speaking');
        let idx = 0;
        typeTimer = setInterval(() => {
            idx += 1;
            textEl.textContent = msg.slice(0, idx);
            if (idx >= msg.length) {
                stopTyping();
            }
        }, 26);
    };

    const showSectionBubble = (key, durationMs = 6000, forceRepeat = false) => {
        if (guideMuted || isSleeping || isInFooter || isReadingCv || isSocialVisiting || isAboutVisiting || isWarehouseWorking || isThalesSailing || isCapgeminiWorking || isTiqtecCoding || isStreamvisionLive || isStage3emeVisiting || isDioceseTeaching || isFormationVisiting || isSkillVisiting || isSkating || (!forceRepeat && shownSections.has(key)) || isBlockedByOverlay() || currentCardKey || isMouseOnCard) return;
        const msg = (GUIDE_MESSAGES[getLang()] || GUIDE_MESSAGES.fr)[key];
        if (!msg) return;

        shownSections.add(key);
        currentVisibleKey = key;
        currentCardKey = null;
        currentCardQuestion = '';
        contactBubbleActive = false;
        clearTimeout(hideTimer);
        clearTimeout(contactNextTimer);
        bubble.classList.remove('is-avoiding-card');
        if (moreBtn) moreBtn.classList.add('hidden');
        if (actionLink) actionLink.classList.add('hidden');
        bubble.classList.remove('hidden');

        typeOrSetText(msg, true);

        hideTimer = setTimeout(() => {
            if (!isMouseOnBubble && !currentCardKey) {
                hideBubble();
                scheduleNextContact(10000);
            }
        }, durationMs);
    };

    const getCardKey = (card) => {
        if (card.dataset.formationId) return card.dataset.formationId;
        if (card.dataset.expId) return card.dataset.expId;
        if (card.dataset.projectId) return card.dataset.projectId;
        if (card.dataset.dashboardId) return card.dataset.dashboardId;
        const certH3 = card.querySelector('h3[data-translate]');
        if (certH3) return certH3.getAttribute('data-translate');
        return null;
    };

    const positionBubbleAwayFromCard = () => {
        bubble.classList.remove('is-avoiding-card');
    };

    const showCardBubble = (card, key) => {
        if (guideMuted || isBlockedByOverlay()) return;
        const dict = window.RAG_GUIDE_CARDS && (window.RAG_GUIDE_CARDS[getLang()] || window.RAG_GUIDE_CARDS.fr);
        const entry = dict && dict[key];
        if (!entry || !entry.text) return;

        clearTimeout(dwellTimer);
        clearTimeout(hideTimer);
        clearTimeout(cardLeaveTimer);

        const firstTime = !typedCards.has(key);
        typedCards.add(key);

        currentVisibleKey = null;
        currentCardKey = key;
        currentCardQuestion = entry.question || '';

        positionBubbleAwayFromCard(card);
        if (actionLink) actionLink.classList.add('hidden');
        if (moreBtn) {
            moreBtn.textContent = getLang() === 'en' ? 'Learn more' : 'En savoir plus';
            moreBtn.classList.toggle('hidden', !currentCardQuestion);
        }
        bubble.classList.remove('hidden');
        typeOrSetText(entry.text, firstTime);
    };

    if (moreBtn) {
        moreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const q = currentCardQuestion;
            hideBubble();
            if (chatbox && chatbox.classList.contains('hidden')) {
                ragFab.click();
            }
            if (chatInput && q) {
                chatInput.value = q;
                setTimeout(() => chatInput.focus(), 40);
            }
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            guideMuted = true;
            clearTimeout(dwellTimer);
            clearTimeout(cardHoverTimer);
            hideBubble();
        });
    }

    bubble.addEventListener('mouseenter', () => {
        isMouseOnBubble = true;
        clearTimeout(cardLeaveTimer);
        clearTimeout(hideTimer);
    });

    bubble.addEventListener('mouseleave', () => {
        isMouseOnBubble = false;
        if (!isTouchOrMobile() && !bubble.classList.contains('hidden')) {
            cardLeaveTimer = setTimeout(() => hideBubble(), 180);
        }
    });

    // Cartes : survol desktop (0,5 s) et centre écran mobile (5 s)
    const CARD_SELECTOR = '#formations .formation-item, #experience .exp-item, .projects-outer-section .project-mini-card, .projects-outer-section .dashboard-card, #skills .skill-category-v2, #certifications .certification-card, #interests .interest-card';

    const mobileTimers = new Map();
    const mobileCardObserver = ('IntersectionObserver' in window)
        ? new IntersectionObserver((entries) => {
            if (!isTouchOrMobile() || guideMuted) return;
            entries.forEach((entry) => {
                const card = entry.target;
                if (card.closest('#skills')) return;
                const key = getCardKey(card);
                if (!key || key === 'carrefour' || key === 'thales' || key === 'capgemini' || key === 'tiqtec' || key === 'streamvision' || key === 'stage3eme' || key === 'diocese' || key === 'brevet' || key === 'bac' || key === 'bts' || key === 'licence' || key === 'master1' || key === 'master2') return;
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    if (!mobileTimers.has(card)) {
                        const t = setTimeout(() => {
                            mobileTimers.delete(card);
                            if (isTouchOrMobile() && !guideMuted && !isBlockedByOverlay()) {
                                showCardBubble(card, key);
                            }
                        }, 5000);
                        mobileTimers.set(card, t);
                    }
                } else {
                    if (mobileTimers.has(card)) {
                        clearTimeout(mobileTimers.get(card));
                        mobileTimers.delete(card);
                    }
                    if (currentCardKey === key) hideBubble();
                }
            });
        }, { rootMargin: '-22% 0px -22% 0px', threshold: [0.5] })
        : null;

    const bindGuideCards = () => {
        document.querySelectorAll(CARD_SELECTOR).forEach((card) => {
            if (card.dataset.ragGuideBound === 'true') return;
            if (card.closest('#skills')) return;
            const key = getCardKey(card);
            if (!key || key === 'carrefour' || key === 'thales' || key === 'capgemini' || key === 'tiqtec' || key === 'streamvision' || key === 'stage3eme' || key === 'diocese' || key === 'brevet' || key === 'bac' || key === 'bts' || key === 'licence' || key === 'master1' || key === 'master2') return;
            card.dataset.ragGuideBound = 'true';

            card.addEventListener('mouseenter', () => {
                isMouseOnCard = true;
                clearTimeout(idleSleepTimer);
                clearTimeout(contactNextTimer);
                if (isSleeping) {
                    isSleeping = false;
                    ragFab.classList.remove('is-sleeping');
                }
                if (guideMuted || isTouchOrMobile() || isBlockedByOverlay()) return;
                clearTimeout(cardLeaveTimer);
                clearTimeout(cardHoverTimer);
                if (currentCardKey && currentCardKey !== key) {
                    showCardBubble(card, key);
                    return;
                }
                cardHoverTimer = setTimeout(() => {
                    showCardBubble(card, key);
                }, 500);
            });

            card.addEventListener('mouseleave', () => {
                isMouseOnCard = false;
                if (isTouchOrMobile()) return;
                clearTimeout(cardHoverTimer);
                cardLeaveTimer = setTimeout(() => {
                    if (!isMouseOnBubble) hideBubble();
                }, 180);
            });

            if (mobileCardObserver) mobileCardObserver.observe(card);
        });
    };

    bindGuideCards();
    const skillsGridEl = document.getElementById('skillsGrid');
    if (skillsGridEl && 'MutationObserver' in window) {
        new MutationObserver(() => bindGuideCards()).observe(skillsGridEl, { childList: true });
    }

    // Masquer dès que le chat ou l'aperçu du bouton s'ouvre
    if ('MutationObserver' in window) {
        const overlayObserver = new MutationObserver(() => {
            if (isBlockedByOverlay()) {
                clearTimeout(dwellTimer);
                clearTimeout(cardHoverTimer);
                hideBubble();
            }
        });
        if (chatbox) overlayObserver.observe(chatbox, { attributes: true, attributeFilter: ['class'] });
        if (ragPreview) overlayObserver.observe(ragPreview, { attributes: true, attributeFilter: ['class'] });
    }

    // Mettre à jour la bulle visible si la langue change
    const langBtn = document.getElementById('languageToggle');
    if (langBtn) {
        langBtn.addEventListener('click', () => {
            if (bubble.classList.contains('hidden')) return;
            setTimeout(() => {
                if (currentCardKey) {
                    const dict = window.RAG_GUIDE_CARDS && (window.RAG_GUIDE_CARDS[getLang()] || window.RAG_GUIDE_CARDS.fr);
                    const entry = dict && dict[currentCardKey];
                    if (entry) {
                        currentCardQuestion = entry.question || '';
                        typeOrSetText(entry.text, false);
                        if (moreBtn) moreBtn.textContent = getLang() === 'en' ? 'Learn more' : 'En savoir plus';
                    }
                } else if (currentVisibleKey) {
                    const msg = (GUIDE_MESSAGES[getLang()] || GUIDE_MESSAGES.fr)[currentVisibleKey];
                    if (msg) typeOrSetText(msg, false);
                }
            }, 30);
        });
    }

    let isExpPacking = false;
    let hasPackedExpSuitcase = false;
    let expPackTimers = [];

    const clearExpPackTimers = () => {
        expPackTimers.forEach((t) => clearTimeout(t));
        expPackTimers = [];
    };

    const settleExpPacking = () => {
        clearExpPackTimers();
        isExpPacking = false;
        ragFab.classList.remove('is-packing-open', 'is-drop-1', 'is-drop-2', 'is-drop-3', 'is-drop-4', 'is-packing-clac');
    };

    const stopExpPacking = () => {
        settleExpPacking();
        hasPackedExpSuitcase = false;
        ragFab.classList.remove('is-exp-business', 'is-exp-thales', 'is-exp-capgemini');
    };

    const startExpPacking = () => {
        if (isBlockedByOverlay() || isSleeping || isReadingCv || isInFooter) return;
        clearExpPackTimers();
        ragFab.classList.remove('is-exp-thales', 'is-exp-capgemini', 'is-formations-study', 'is-skills-workshop', 'is-interests-fun', 'is-contact-mail', 'is-projects-idea');
        ragFab.classList.add('is-exp-business');

        const clacEl = ragFab.querySelector('.rag-exp-clac');
        if (clacEl) clacEl.textContent = getLang() === 'en' ? 'click!' : 'clac !';

        const packMsg = getLang() === 'en'
            ? "Packing my suitcase, ready to explore Steve's experience!"
            : "Je prépare ma valise prêt à découvrir les expériences de Steve !";

        if (!guideMuted && !isWarehouseWorking && !isThalesSailing && !isCapgeminiWorking && !isTiqtecCoding && !isStreamvisionLive && !isStage3emeVisiting && !isDioceseTeaching) {
            clearTimeout(hideTimer);
            clearTimeout(dwellTimer);
            currentVisibleKey = null;
            currentCardKey = null;
            bubble.classList.remove('hidden', 'is-avoiding-card');
            if (moreBtn) moreBtn.classList.add('hidden');
            if (actionLink) actionLink.classList.add('hidden');
            typeOrSetText(packMsg, !isReducedMotion());
            hideTimer = setTimeout(() => {
                if (!isMouseOnBubble && !currentCardKey) hideBubble();
            }, 4600);
        }

        if (isReducedMotion()) {
            settleExpPacking();
            return;
        }

        isExpPacking = true;
        ragFab.classList.add('is-packing-open');
        ragFab.classList.remove('is-drop-1', 'is-drop-2', 'is-drop-3', 'is-drop-4', 'is-packing-clac');

        expPackTimers.push(setTimeout(() => { if (isExpPacking) ragFab.classList.add('is-drop-1'); }, 280));
        expPackTimers.push(setTimeout(() => { if (isExpPacking) ragFab.classList.add('is-drop-2'); }, 680));
        expPackTimers.push(setTimeout(() => { if (isExpPacking) ragFab.classList.add('is-drop-3'); }, 1080));
        expPackTimers.push(setTimeout(() => { if (isExpPacking) ragFab.classList.add('is-drop-4'); }, 1480));
        expPackTimers.push(setTimeout(() => {
            if (!isExpPacking) return;
            ragFab.classList.remove('is-packing-open', 'is-drop-1', 'is-drop-2', 'is-drop-3', 'is-drop-4');
            ragFab.classList.add('is-packing-clac');
            isExpPacking = false;
        }, 2050));
        expPackTimers.push(setTimeout(() => {
            ragFab.classList.remove('is-packing-clac');
        }, 2750));
    };

    let isFormIntroRunning = false;
    let hasShownFormIntro = false;
    let formIntroTimers = [];

    const clearFormIntroTimers = () => {
        formIntroTimers.forEach((t) => clearTimeout(t));
        formIntroTimers = [];
    };

    const settleFormIntro = () => {
        clearFormIntroTimers();
        isFormIntroRunning = false;
        ragFab.classList.remove('is-form-satchel-open', 'is-form-sparkle');
    };

    const stopFormIntro = () => {
        settleFormIntro();
        hasShownFormIntro = false;
        ragFab.classList.remove('is-formations-study');
    };

    const startFormIntro = () => {
        if (isBlockedByOverlay() || isSleeping || isReadingCv || isInFooter) return;
        clearFormIntroTimers();
        ragFab.classList.remove('is-exp-business', 'is-exp-thales', 'is-exp-capgemini', 'is-skills-workshop', 'is-interests-fun', 'is-contact-mail', 'is-projects-idea');
        ragFab.classList.add('is-formations-study');

        const formMsg = getLang() === 'en'
            ? "Let's explore his studies!"
            : "Allons découvrir ses études !";

        if (!guideMuted && !isFormationVisiting) {
            clearTimeout(hideTimer);
            clearTimeout(dwellTimer);
            currentVisibleKey = null;
            currentCardKey = null;
            bubble.classList.remove('hidden', 'is-avoiding-card');
            if (moreBtn) moreBtn.classList.add('hidden');
            if (actionLink) actionLink.classList.add('hidden');
            typeOrSetText(formMsg, !isReducedMotion());
            hideTimer = setTimeout(() => {
                if (!isMouseOnBubble && !currentCardKey) hideBubble();
            }, 4200);
        }

        if (isReducedMotion()) {
            settleFormIntro();
            return;
        }

        isFormIntroRunning = true;
        ragFab.classList.add('is-form-satchel-open', 'is-form-sparkle');
        formIntroTimers.push(setTimeout(() => {
            if (!isFormIntroRunning) return;
            settleFormIntro();
        }, 2100));
    };

    let hasShownSkillsIntro = false;

    const updateActiveSection = () => {
        const vh = window.innerHeight || document.documentElement.clientHeight || 800;
        let bestKey = null;
        let bestVisible = 0;

        SECTIONS.forEach(({ key, el }) => {
            if (!el) return;
            const r = el.getBoundingClientRect();
            const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
            if (visible > bestVisible) {
                bestVisible = visible;
                bestKey = key;
            }
        });

        if (bestKey && bestKey !== activeKey) {
            const prevKey = activeKey;
            activeKey = bestKey;
            ragFab.classList.toggle('is-skills-workshop', bestKey === 'skills');
            ragFab.classList.toggle('is-exp-business', bestKey === 'experience');
            ragFab.classList.toggle('is-formations-study', bestKey === 'formations');
            ragFab.classList.toggle('is-interests-fun', bestKey === 'interests');
            ragFab.classList.toggle('is-contact-mail', bestKey === 'contact');
            ragFab.classList.toggle('is-projects-idea', bestKey === 'projects');

            if (prevKey === 'experience' && bestKey !== 'experience') {
                stopExpPacking();
            }
            if (prevKey === 'formations' && bestKey !== 'formations') {
                stopFormIntro();
            }
            if (prevKey === 'skills' && bestKey !== 'skills') {
                hasShownSkillsIntro = false;
            }

            clearTimeout(dwellTimer);
            if (bestKey === 'experience' && !hasPackedExpSuitcase) {
                hasPackedExpSuitcase = true;
                shownSections.add('experience');
                startExpPacking();
            } else if (bestKey === 'formations' && !hasShownFormIntro) {
                hasShownFormIntro = true;
                shownSections.add('formations');
                startFormIntro();
            } else if (bestKey === 'skills' && !hasShownSkillsIntro) {
                hasShownSkillsIntro = true;
                shownSections.add('skills');
                if (!guideMuted && !isSkillVisiting && !isBlockedByOverlay() && !currentCardKey) {
                    const skillsMsg = getLang() === 'en' ? "Let's explore Steve's skills!" : 'Explorons les compétences de Steve !';
                    clearTimeout(hideTimer);
                    currentVisibleKey = null;
                    currentCardKey = null;
                    bubble.classList.remove('hidden', 'is-avoiding-card');
                    if (moreBtn) moreBtn.classList.add('hidden');
                    if (actionLink) actionLink.classList.add('hidden');
                    typeOrSetText(skillsMsg, !isReducedMotion());
                    hideTimer = setTimeout(() => {
                        if (!isMouseOnBubble && !currentCardKey) hideBubble();
                    }, 4200);
                }
            } else if (!guideMuted && !shownSections.has(bestKey) && !isBlockedByOverlay() && !currentCardKey) {
                dwellTimer = setTimeout(() => {
                    if (activeKey === bestKey && !currentCardKey) {
                        showSectionBubble(bestKey);
                    }
                }, 1000);
            }
        }
    };

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    updateActiveSection();

    // ========================================================================
    // MODE INACTIF (8 s -> section affichée, puis toutes les 20 s -> 4 contacts)
    // ========================================================================
    const IDLE_PROMPTS = [
        {
            fr: "Envie d'échanger avec Steve ? Écrivez-lui : antonsteve05@gmail.com",
            en: "Want to connect with Steve? Email him: antonsteve05@gmail.com",
            btnFr: "Envoyer un mail",
            btnEn: "Send an email",
            href: "mailto:antonsteve05@gmail.com",
            external: false,
            download: null
        },
        {
            fr: "Découvrez son code sur GitHub : github.com/an-Steve",
            en: "Explore his code on GitHub: github.com/an-Steve",
            btnFr: "Voir GitHub",
            btnEn: "View GitHub",
            href: "https://github.com/an-Steve",
            external: true,
            download: null
        },
        {
            fr: "Retrouvez Steve sur LinkedIn : linkedin.com/in/ansteve",
            en: "Find Steve on LinkedIn: linkedin.com/in/ansteve",
            btnFr: "Voir LinkedIn",
            btnEn: "View LinkedIn",
            href: "https://www.linkedin.com/in/ansteve",
            external: true,
            download: null
        },
        {
            fr: "Vous recrutez ? Téléchargez son CV !",
            en: "Hiring? Download his CV!",
            btnFr: "Télécharger le CV",
            btnEn: "Download CV",
            href: "CV_Steve_ANTON_NELCON.pdf",
            external: false,
            download: "CV_ANTONNELCON_Steve.pdf"
        }
    ];

    let idleTimer = null;
    let idleCycleTimer = null;
    let idlePromptIdx = 0;
    let idleCycleDone = false;

    const isFormFocused = () => {
        const el = document.activeElement;
        if (!el) return false;
        const tag = el.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const canRunIdle = () =>
        !guideMuted && !isSleeping && !isInFooter && !isReadingCv && !isSocialVisiting && !isAboutVisiting && !isWarehouseWorking && !isThalesSailing && !isCapgeminiWorking && !isTiqtecCoding && !isStreamvisionLive && !isStage3emeVisiting && !isDioceseTeaching && !isFormationVisiting && !isSkillVisiting && !isSkating && !document.hidden && !isBlockedByOverlay() && !isFormFocused() && !currentCardKey;

    // ========================================================================
    // ROUTINE HORAIRE (?heure=N) + SOMMEIL (22h–7h)
    // ========================================================================
    const HOURLY_ROUTINES = {
        0:  { fr: "Minuit ! Sous la lune et les étoiles.", en: "Midnight! Under the moon and stars." },
        1:  { fr: "Zzz… Je rêve d'un diamant brillant.", en: "Zzz… Dreaming of a shiny diamond." },
        2:  { fr: "Gros dodo… une bulle éclate !", en: "Deep sleep… a snore bubble pops!" },
        3:  { fr: "Un mouton, deux moutons…", en: "One sheep, two sheep…" },
        4:  { fr: "Je rêve en 0 et en 1…", en: "Dreaming in 0s and 1s…" },
        5:  { fr: "Je me retourne et je remets mon bonnet.", en: "Turning over and fixing my nightcap." },
        6:  { fr: "Le réveil sonne… encore 5 minutes !", en: "Alarm's ringing… 5 more minutes!" },
        7:  { fr: "Bonjour ! Un grand café pour démarrer.", en: "Good morning! A coffee to start the day." },
        8:  { fr: "Revue de presse matinale !", en: "Morning news reading!" },
        9:  { fr: "Lunettes et PC : c'est parti !", en: "Glasses and laptop: let's go!" },
        10: { fr: "Je range les données bien au carré.", en: "Organizing the data neatly." },
        11: { fr: "J'entraîne un réseau de neurones !", en: "Training a neural network!" },
        12: { fr: "Pause sandwich, mais je vous écoute !", en: "Sandwich break, still listening!" },
        13: { fr: "Un petit dessert, puis micro-sieste.", en: "Quick dessert, then a power nap." },
        14: { fr: "Casque sur les oreilles et musique !", en: "Headphones on, music playing!" },
        15: { fr: "J'écris mes idées au tableau.", en: "Writing ideas on the board." },
        16: { fr: "C'est l'heure du cookie !", en: "Cookie snack time!" },
        17: { fr: "Je range ma mallette de travail.", en: "Packing up my briefcase." },
        18: { fr: "Bandeau et raquette : place au sport !", en: "Headband and racket: sports time!" },
        19: { fr: "Petite partie de jeu vidéo !", en: "Quick video game session!" },
        20: { fr: "À table pour le dîner !", en: "Dinner time!" },
        21: { fr: "Lecture tranquille avec une tisane.", en: "Quiet reading with herbal tea." },
        22: { fr: "Bâillement… j'éteins la petite lampe.", en: "Yawn… turning off the little lamp." },
        23: { fr: "Je serre mon doudou bien fort.", en: "Hugging my plushie tight." }
    };

    const getEffectiveHour = () => {
        try {
            const param = new URLSearchParams(window.location.search).get('heure');
            if (param !== null && param !== '') {
                const parsed = parseInt(param, 10);
                if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 23) return parsed;
            }
        } catch (e) { /* ignore */ }
        return new Date().getHours();
    };

    const isNightHour = (h) => h >= 22 || h < 7;

    let currentRoutineHour = null;
    let isSleeping = false;
    let isInFooter = false;
    let isFooterTakingOff = false;
    let isReadingCv = false;
    let isSocialVisiting = false;
    let isAboutVisiting = false;
    let isWarehouseWorking = false;
    let isThalesSailing = false;
    let isCapgeminiWorking = false;
    let isTiqtecCoding = false;
    let isStreamvisionLive = false;
    let isStage3emeVisiting = false;
    let isDioceseTeaching = false;
    let isFormationVisiting = false;
    let isSkillVisiting = false;
    let isSkating = false;
    let idleSleepTimer = null;
    let contactNextTimer = null;
    let contactBubbleActive = false;
    const shownHours = new Set();

    const showRoutineBubble = (hour) => {
        if (guideMuted || isBlockedByOverlay() || currentCardKey) return;
        const entry = HOURLY_ROUTINES[hour];
        if (!entry) return;
        const msg = getLang() === 'en' ? entry.en : entry.fr;

        clearTimeout(hideTimer);
        currentVisibleKey = null;
        currentCardKey = null;
        currentCardQuestion = '';
        contactBubbleActive = false;
        bubble.classList.remove('is-avoiding-card');
        if (moreBtn) moreBtn.classList.add('hidden');
        if (actionLink) actionLink.classList.add('hidden');
        bubble.classList.remove('hidden');
        typeOrSetText(msg, true);

        hideTimer = setTimeout(() => {
            if (!isMouseOnBubble && !currentCardKey) hideBubble();
        }, 6000);
    };

    const enterSleepState = () => {
        if (document.body.classList.contains('presentation-active')) return;
        const sp = document.getElementById('simple-splash');
        const splashOpen = sp && !sp.classList.contains('hide') && sp.style.display !== 'none';
        if (splashOpen) {
            const comp = document.getElementById('splashCompanion');
            if (comp && !isFormFocused()) {
                isSleeping = true;
                comp.classList.add('is-sleeping');
            }
            return;
        }
        if (isMouseOnCard || isBlockedByOverlay() || isFormFocused() || isReadingCv || isSocialVisiting || isAboutVisiting || isWarehouseWorking || isThalesSailing || isCapgeminiWorking || isTiqtecCoding || isStreamvisionLive || isStage3emeVisiting || isDioceseTeaching || isFormationVisiting || isSkillVisiting || isSkating) return;
        isSleeping = true;
        settleExpPacking();
        settleFormIntro();
        ragFab.classList.add('is-sleeping');
        ragFab.classList.remove('is-yawning');
        clearTimeout(dwellTimer);
        clearTimeout(idleSleepTimer);
        clearTimeout(contactNextTimer);
        contactBubbleActive = false;
        hideBubble();
    };

    const scheduleNextContact = (delayMs = 10000) => {
        clearTimeout(contactNextTimer);
        if (document.body.classList.contains('presentation-active') || guideMuted || isSleeping || isInFooter || isReadingCv || isSocialVisiting || isAboutVisiting || isWarehouseWorking || isThalesSailing || isCapgeminiWorking || isTiqtecCoding || isStreamvisionLive || isStage3emeVisiting || isDioceseTeaching || isFormationVisiting || isSkillVisiting || isSkating || document.hidden || isBlockedByOverlay() || isFormFocused() || isMouseOnCard || currentCardKey) {
            return;
        }
        contactNextTimer = setTimeout(() => {
            showIdleContactPrompt();
        }, delayMs);
    };

    const showIdleContactPrompt = () => {
        if (guideMuted || isSleeping || isInFooter || isReadingCv || isSocialVisiting || isAboutVisiting || isWarehouseWorking || isThalesSailing || isCapgeminiWorking || isTiqtecCoding || isStreamvisionLive || isStage3emeVisiting || isDioceseTeaching || isFormationVisiting || isSkillVisiting || isSkating || document.hidden || isBlockedByOverlay() || isFormFocused() || isMouseOnCard || currentCardKey || currentVisibleKey) {
            return;
        }
        const item = IDLE_PROMPTS[idlePromptIdx % IDLE_PROMPTS.length];
        idlePromptIdx = (idlePromptIdx + 1) % IDLE_PROMPTS.length;
        const lang = getLang();

        currentVisibleKey = null;
        currentCardKey = null;
        currentCardQuestion = '';
        contactBubbleActive = true;
        clearTimeout(hideTimer);
        bubble.classList.remove('is-avoiding-card');
        if (moreBtn) moreBtn.classList.add('hidden');

        if (actionLink) {
            actionLink.textContent = lang === 'en' ? item.btnEn : item.btnFr;
            actionLink.href = item.href;
            if (item.external) {
                actionLink.target = '_blank';
                actionLink.rel = 'noopener noreferrer';
            } else {
                actionLink.removeAttribute('target');
                actionLink.removeAttribute('rel');
            }
            if (item.download) actionLink.setAttribute('download', item.download);
            else actionLink.removeAttribute('download');
            actionLink.classList.remove('hidden');
        }

        bubble.classList.remove('hidden');
        typeOrSetText(lang === 'en' ? item.en : item.fr, true);

        hideTimer = setTimeout(() => {
            contactBubbleActive = false;
            if (!isMouseOnBubble && !currentCardKey) {
                hideBubble();
                scheduleNextContact(10000);
            }
        }, 6000);
    };

    const wakeUpFromSleep = () => {
        if (!isSleeping) return;
        isSleeping = false;
        const comp = document.getElementById('splashCompanion');
        if (comp) comp.classList.remove('is-sleeping');
        ragFab.classList.remove('is-sleeping');
        ragFab.classList.add('is-yawning');
        setTimeout(() => ragFab.classList.remove('is-yawning'), 1100);
    };

    const applyRoutine = () => {
        const nextHour = getEffectiveHour();
        if (nextHour === currentRoutineHour) return;

        currentRoutineHour = nextHour;
        const night = isNightHour(nextHour);
        ragFab.setAttribute('data-rag-hour', String(nextHour));
        ragFab.setAttribute('data-rag-night', night ? 'true' : 'false');

        if (night && !isSleeping && !isFormFocused() && !isMouseOnCard && !isBlockedByOverlay()) {
            enterSleepState();
        } else if (!night && isSleeping) {
            wakeUpFromSleep();
        }

        if (!shownHours.has(nextHour)) {
            shownHours.add(nextHour);
            setTimeout(() => {
                if (currentRoutineHour === nextHour && !currentCardKey && !isBlockedByOverlay()) {
                    showRoutineBubble(nextHour);
                }
            }, 900);
        }
    };

    applyRoutine();
    setInterval(applyRoutine, 60000);

    const resetIdle = (e) => {
        if (e && e.target && bubble.contains(e.target)) return;
        if (e && (e.type === 'mousemove' || e.type === 'pointerdown' || e.type === 'touchstart') && e.target && e.target.closest) {
            isMouseOnCard = Boolean(e.target.closest(CARD_SELECTOR));
        }

        if (isSleeping) {
            wakeUpFromSleep();
        }

        clearTimeout(idleSleepTimer);
        if (document.hidden) return;

        // 10 secondes d'inactivité -> sommeil avec Zzz partout sur le site
        if (!isMouseOnCard) {
            idleSleepTimer = setTimeout(() => {
                enterSleepState();
            }, 10000);
        }
    };

    window.__resetPortfolioIdle = resetIdle;

    ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel', 'pointerdown'].forEach((evt) => {
        window.addEventListener(evt, resetIdle, { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            contactBubbleActive = false;
            hideBubble();
        } else {
            resetIdle();
        }
    });

    // Quand l'utilisateur clique sur Entrer, le robot souhaite la bienvenue sur #home
    const simpleEnterBtn = document.getElementById('simpleEnter');
    if (simpleEnterBtn) {
        simpleEnterBtn.addEventListener('click', () => {
            isSleeping = false;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            clearTimeout(dwellTimer);
            clearTimeout(idleSleepTimer);
            setTimeout(() => {
                activeKey = 'home';
                showSectionBubble('home', 6000, true);
                resetIdle();
            }, 550);
        });
    }

    resetIdle();

    // ========================================================================
    // ROBOT GUIDE AU PIED DE PAGE (DOCK + VOL + DÉCOLLAGE FUSÉE)
    // ========================================================================
    const siteFooter = document.querySelector('footer.site-footer');
    const footerRobotBtn = document.getElementById('footerRobotBtn');
    const footerRobotBubble = document.getElementById('footerRobotBubble');

    if (siteFooter && footerRobotBtn && footerRobotBubble) {
        const FOOTER_END_FR = 'Fin de la visite ! Cliquez sur moi pour remonter.';
        const FOOTER_END_EN = 'End of the tour! Click me to go back up.';
        const FOOTER_READY_FR = 'Prêt au décollage !';
        const FOOTER_READY_EN = 'Ready for takeoff!';
        const FOOTER_TOP_FR = 'Et nous revoilà en haut !';
        const FOOTER_TOP_EN = 'And here we are back at the top!';

        let footerFlyRaf = null;
        let footerFlyEl = null;
        const footerRobotSlot = document.getElementById('footerRobotSlot');

        const positionFooterRobotToSlot = () => {
            if (!footerRobotSlot) return;
            footerRobotBtn.style.transform = '';
            const wasHidden = footerRobotBtn.classList.contains('hidden');
            if (wasHidden) {
                footerRobotBtn.style.opacity = '0';
                footerRobotBtn.classList.remove('hidden');
            }
            const slotRect = footerRobotSlot.getBoundingClientRect();
            const headEl = footerRobotBtn.querySelector('.footer-robot-head');
            const headRect = (headEl || footerRobotBtn).getBoundingClientRect();

            const targetCenterX = slotRect.left + slotRect.width / 2;
            const targetCenterY = slotRect.top + slotRect.height / 2;
            const currentCenterX = headRect.left + headRect.width / 2;
            const currentCenterY = headRect.top + headRect.height / 2;

            const dx = targetCenterX - currentCenterX;
            const dy = targetCenterY - currentCenterY;

            footerRobotBtn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            if (wasHidden) {
                footerRobotBtn.classList.add('hidden');
                footerRobotBtn.style.opacity = '';
            }
        };

        const createFlyHeadEl = (withFlames = false) => {
            const el = document.createElement('div');
            el.className = withFlames ? 'footer-robot-fly is-taking-off' : 'footer-robot-fly';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `<svg class="footer-robot-fly-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line class="footer-robot-antenna" x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                <circle class="footer-robot-antenna-dot" cx="32" cy="6" r="3" fill="#ffffff" />
                <rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
                <rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" />
                <rect class="footer-robot-eye" x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <rect class="footer-robot-eye" x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <path class="footer-robot-mouth" d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.85" />
            </svg>${withFlames ? `<span class="footer-robot-flames"><svg viewBox="0 0 28 24" width="28" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 24 C5 17, 5 7, 14 1 C23 7, 23 17, 14 24 Z" fill="#f97316" /><path d="M14 20 C9 15, 9 8, 14 3 C19 8, 19 15, 14 20 Z" fill="#fde047" /></svg></span>` : ''}`;
            return el;
        };

        const cancelFooterFly = () => {
            if (footerFlyRaf) {
                cancelAnimationFrame(footerFlyRaf);
                footerFlyRaf = null;
            }
            if (footerFlyEl) {
                footerFlyEl.remove();
                footerFlyEl = null;
            }
        };

        const showBackAtTopBubble = () => {
            if (guideMuted || isBlockedByOverlay()) return;
            const msg = getLang() === 'en' ? FOOTER_TOP_EN : FOOTER_TOP_FR;
            clearTimeout(hideTimer);
            clearTimeout(contactNextTimer);
            currentVisibleKey = null;
            currentCardKey = null;
            currentCardQuestion = '';
            contactBubbleActive = false;
            bubble.classList.remove('is-avoiding-card');
            if (moreBtn) moreBtn.classList.add('hidden');
            if (actionLink) actionLink.classList.add('hidden');
            bubble.classList.remove('hidden');
            typeOrSetText(msg, true);
            hideTimer = setTimeout(() => {
                if (!isMouseOnBubble && !currentCardKey && !isInFooter) hideBubble();
            }, 4500);
        };

        const dockRobotInFooter = () => {
            if (isInFooter || isFooterTakingOff || isBlockedByOverlay()) return;
            isInFooter = true;
            isSleeping = false;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            contactBubbleActive = false;
            hideBubble();

            const en = getLang() === 'en';
            footerRobotBtn.setAttribute('aria-label', en ? 'Back to top' : 'Revenir en haut');
            footerRobotBubble.textContent = en ? FOOTER_END_EN : FOOTER_END_FR;
            ragFab.classList.add('is-footer-docked');
            positionFooterRobotToSlot();

            if (isReducedMotion()) {
                footerRobotBtn.classList.remove('hidden');
                return;
            }

            const fabRect = ragFab.getBoundingClientRect();
            footerRobotBtn.style.opacity = '0';
            footerRobotBtn.classList.remove('hidden');
            const headEl = footerRobotBtn.querySelector('.footer-robot-head');
            const headRect = (headEl || footerRobotBtn).getBoundingClientRect();
            footerRobotBtn.classList.add('hidden');
            footerRobotBtn.style.opacity = '';

            const startX = fabRect.left + (fabRect.width - 60) / 2;
            const startY = fabRect.top + (fabRect.height - 60) / 2;
            const endX = headRect.left + (headRect.width - 60) / 2;
            const endY = headRect.top + (headRect.height - 60) / 2;
            const ctrlX = Math.min(startX, endX) - 90;
            const ctrlY = (startY + endY) / 2 - 40;

            cancelFooterFly();
            footerFlyEl = createFlyHeadEl(false);
            footerFlyEl.style.left = `${startX.toFixed(1)}px`;
            footerFlyEl.style.top = `${startY.toFixed(1)}px`;
            document.body.appendChild(footerFlyEl);

            const t0 = performance.now();
            const flyDur = 950;
            const stepFlyIn = (now) => {
                if (!isInFooter || isFooterTakingOff) {
                    cancelFooterFly();
                    return;
                }
                const t = Math.min(1, (now - t0) / flyDur);
                const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                const inv = 1 - ease;
                const x = inv * inv * startX + 2 * inv * ease * ctrlX + ease * ease * endX;
                const y = inv * inv * startY + 2 * inv * ease * ctrlY + ease * ease * endY;
                footerFlyEl.style.left = `${x.toFixed(1)}px`;
                footerFlyEl.style.top = `${y.toFixed(1)}px`;
                footerFlyEl.style.transform = `rotate(${(Math.sin(t * Math.PI) * -14).toFixed(1)}deg)`;
                if (t < 1) {
                    footerFlyRaf = requestAnimationFrame(stepFlyIn);
                } else {
                    cancelFooterFly();
                    footerRobotBtn.classList.remove('hidden');
                }
            };
            footerFlyRaf = requestAnimationFrame(stepFlyIn);
        };

        const undockRobotToTop = () => {
            if (!isInFooter || isFooterTakingOff) return;
            cancelFooterFly();
            isInFooter = false;
            footerRobotBtn.classList.add('hidden');
            ragFab.classList.remove('is-footer-docked');
            resetIdle();
        };

        const setFooterHoverState = (hovering) => {
            if (isFooterTakingOff) return;
            const en = getLang() === 'en';
            footerRobotBubble.textContent = hovering
                ? (en ? FOOTER_READY_EN : FOOTER_READY_FR)
                : (en ? FOOTER_END_EN : FOOTER_END_FR);
        };
        footerRobotBtn.addEventListener('mouseenter', () => setFooterHoverState(true));
        footerRobotBtn.addEventListener('focus', () => setFooterHoverState(true));
        footerRobotBtn.addEventListener('mouseleave', () => setFooterHoverState(false));
        footerRobotBtn.addEventListener('blur', () => setFooterHoverState(false));

        footerRobotBtn.addEventListener('click', () => {
            if (isFooterTakingOff) return;
            isFooterTakingOff = true;
            cancelFooterFly();

            if (isReducedMotion()) {
                footerRobotBtn.classList.add('hidden');
                ragFab.classList.remove('is-footer-docked');
                isInFooter = false;
                isFooterTakingOff = false;
                window.scrollTo({ top: 0, behavior: 'auto' });
                showBackAtTopBubble();
                resetIdle();
                return;
            }

            const headEl = footerRobotBtn.querySelector('.footer-robot-head');
            const headRect = (headEl || footerRobotBtn).getBoundingClientRect();
            const fabRect = ragFab.getBoundingClientRect();
            footerRobotBtn.classList.add('hidden');

            const startX = headRect.left + (headRect.width - 60) / 2;
            const startY = headRect.top + (headRect.height - 60) / 2;
            const endX = fabRect.left + (fabRect.width - 60) / 2;
            const endY = fabRect.top + (fabRect.height - 60) / 2;
            const ctrlX = (startX + endX) / 2 + 60;
            const ctrlY = Math.min(startY, endY) - 40;

            footerFlyEl = createFlyHeadEl(true);
            footerFlyEl.style.left = `${startX.toFixed(1)}px`;
            footerFlyEl.style.top = `${startY.toFixed(1)}px`;
            document.body.appendChild(footerFlyEl);

            window.scrollTo({ top: 0, behavior: 'smooth' });

            const t0 = performance.now();
            const takeoffDur = 920;
            const stepTakeoff = (now) => {
                const t = Math.min(1, (now - t0) / takeoffDur);
                const ease = 1 - Math.pow(1 - t, 3);
                const inv = 1 - ease;
                const x = inv * inv * startX + 2 * inv * ease * ctrlX + ease * ease * endX;
                const y = inv * inv * startY + 2 * inv * ease * ctrlY + ease * ease * endY;
                footerFlyEl.style.left = `${x.toFixed(1)}px`;
                footerFlyEl.style.top = `${y.toFixed(1)}px`;
                if (t < 1) {
                    footerFlyRaf = requestAnimationFrame(stepTakeoff);
                } else {
                    cancelFooterFly();
                    ragFab.classList.remove('is-footer-docked');
                    isInFooter = false;
                    isFooterTakingOff = false;
                    showBackAtTopBubble();
                    resetIdle();
                }
            };
            footerFlyRaf = requestAnimationFrame(stepTakeoff);
        });

        const footerVideoWrap = document.getElementById('footerVideoRobotWrap');
        const heroPresBtn = document.getElementById('heroPresentationBtn');
        if (heroPresBtn) {
            const syncHeroPresAria = () => {
                heroPresBtn.setAttribute(
                    'aria-label',
                    getLang() === 'en' ? 'Watch video presentation' : 'Voir la présentation vidéo'
                );
            };
            syncHeroPresAria();
            heroPresBtn.addEventListener('click', () => {
                const splashPres = document.getElementById('splashPresentationBtn');
                if (splashPres) splashPres.click();
            });
            const onHeroPresHover = () => {
                if (isBlockedByOverlay()) return;
                ragFab.classList.add('is-react-popcorn');
                clearTimeout(hideTimer);
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                bubble.classList.remove('hidden');
                typeOrSetText(getLang() === 'en' ? 'ACTION!' : 'ACTION !', true);
            };
            const onHeroPresLeave = () => {
                ragFab.classList.remove('is-react-popcorn');
                clearTimeout(hideTimer);
                hideTimer = setTimeout(() => {
                    if (!isMouseOnBubble && !currentCardKey && !isInFooter) hideBubble();
                }, 400);
            };
            heroPresBtn.addEventListener('mouseenter', onHeroPresHover);
            heroPresBtn.addEventListener('focus', onHeroPresHover);
            heroPresBtn.addEventListener('mouseleave', onHeroPresLeave);
            heroPresBtn.addEventListener('blur', onHeroPresLeave);
            if (typeof MutationObserver !== 'undefined') {
                new MutationObserver(syncHeroPresAria).observe(document.documentElement, {
                    attributes: true,
                    attributeFilter: ['lang']
                });
            }
        }
        const footerVideoBtn = document.getElementById('footerVideoRobotBtn');
        const footerVideoBubble = document.getElementById('footerVideoBubble');
        const footerVideoCloseBtn = document.getElementById('footerVideoCloseBtn');
        let videoRobotDismissed = false;
        let videoRobotTimer = null;
        let videoRobotHideTimer = null;

        const syncFooterVideoLabels = () => {
            if (!footerVideoWrap) return;
            const en = getLang() === 'en';
            const aria = en ? 'Watch video presentation' : 'Voir la présentation vidéo';
            const msg = en
                ? 'Wait! Click here to watch the video presentation.'
                : 'Attendez ! Cliquez ici pour voir la présentation vidéo.';
            if (footerVideoBtn) footerVideoBtn.setAttribute('aria-label', aria);
            if (footerVideoBubble) {
                footerVideoBubble.setAttribute('aria-label', aria);
                const span = footerVideoBubble.querySelector('.footer-video-bubble-text');
                if (span) span.textContent = msg;
            }
            if (footerVideoCloseBtn) {
                footerVideoCloseBtn.setAttribute('aria-label', en ? 'Close' : 'Fermer');
            }
        };

        const showFooterVideoRobot = () => {
            if (!footerVideoWrap || videoRobotDismissed || isBlockedByOverlay()) return;
            clearTimeout(videoRobotHideTimer);
            syncFooterVideoLabels();
            footerVideoWrap.hidden = false;
            if (isReducedMotion()) {
                footerVideoWrap.classList.add('is-visible');
                return;
            }
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    if (!videoRobotDismissed) footerVideoWrap.classList.add('is-visible');
                });
            });
        };

        const hideFooterVideoRobot = (immediate = false) => {
            clearTimeout(videoRobotTimer);
            videoRobotTimer = null;
            if (!footerVideoWrap) return;
            footerVideoWrap.classList.remove('is-visible');
            if (immediate || isReducedMotion()) {
                footerVideoWrap.hidden = true;
                return;
            }
            clearTimeout(videoRobotHideTimer);
            videoRobotHideTimer = setTimeout(() => {
                if (!footerVideoWrap.classList.contains('is-visible')) {
                    footerVideoWrap.hidden = true;
                }
            }, 480);
        };

        const launchVideoFromFooter = () => {
            const presBtn = document.getElementById('splashPresentationBtn');
            if (presBtn) presBtn.click();
        };

        if (footerVideoBtn) {
            footerVideoBtn.addEventListener('click', launchVideoFromFooter);
        }
        if (footerVideoBubble) {
            footerVideoBubble.addEventListener('click', (e) => {
                if (e.target.closest('#footerVideoCloseBtn')) return;
                launchVideoFromFooter();
            });
            footerVideoBubble.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    launchVideoFromFooter();
                }
            });
        }
        if (footerVideoCloseBtn) {
            footerVideoCloseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                videoRobotDismissed = true;
                hideFooterVideoRobot(true);
            });
        }

        if (typeof MutationObserver !== 'undefined') {
            const footerVideoLangObserver = new MutationObserver(syncFooterVideoLabels);
            footerVideoLangObserver.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['lang']
            });
        }
        syncFooterVideoLabels();

        const footerObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    dockRobotInFooter();
                    if (!videoRobotDismissed && !videoRobotTimer) {
                        videoRobotTimer = setTimeout(() => {
                            videoRobotTimer = null;
                            showFooterVideoRobot();
                        }, 1000);
                    }
                } else {
                    undockRobotToTop();
                    hideFooterVideoRobot(false);
                }
            });
        }, { threshold: 0.35 });

        footerObserver.observe(siteFooter);
        const repositionFooterRobot = () => {
            if (isInFooter && !isFooterTakingOff) {
                positionFooterRobotToSlot();
            }
        };
        window.addEventListener('resize', repositionFooterRobot, { passive: true });
        window.addEventListener('scroll', repositionFooterRobot, { passive: true });
    }

    // ========================================================================
    // ANIMATIONS AU CHANGEMENT DE MODE (ROUGE/BLEU) ET DE LANGUE (FR/EN)
    // ========================================================================
    const THEME_MSGS_FR = ["Nouveau look !", "Ça me va bien, non ?"];
    const THEME_MSGS_EN = ["New look!", "Looks good on me, right?"];

    const getActiveRobotContext = () => {
        const sp = document.getElementById('simple-splash');
        const splashOpen = sp && !sp.classList.contains('hide') && sp.style.display !== 'none';
        if (splashOpen) {
            const comp = document.getElementById('splashCompanion');
            const spBubble = document.getElementById('splashCompanionBubble');
            if (comp) {
                comp.classList.remove('is-sleeping');
                return {
                    mode: 'splash',
                    headEl: comp.querySelector('.splash-robot-bob') || comp,
                    setBubble: (msg) => {
                        if (spBubble) spBubble.textContent = msg;
                    }
                };
            }
        }
        if (isInFooter && footerRobotBtn && !footerRobotBtn.classList.contains('hidden')) {
            return {
                mode: 'footer',
                headEl: footerRobotBtn.querySelector('.footer-robot-head') || footerRobotBtn,
                setBubble: (msg) => {
                    if (footerRobotBubble) footerRobotBubble.textContent = msg;
                }
            };
        }
        isSleeping = false;
        ragFab.classList.remove('is-sleeping', 'is-yawning');
        return {
            mode: 'fab',
            headEl: ragFab.querySelector('.rag-fab-icon') || ragFab,
            setBubble: (msg) => {
                if (guideMuted || (chatbox && !chatbox.classList.contains('hidden'))) return;
                clearTimeout(hideTimer);
                clearTimeout(contactNextTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                currentCardQuestion = '';
                contactBubbleActive = false;
                bubble.classList.remove('is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                bubble.classList.remove('hidden');
                typeOrSetText(msg, !isReducedMotion());
                hideTimer = setTimeout(() => {
                    if (!isMouseOnBubble && !currentCardKey && !isInFooter) hideBubble();
                }, 3600);
            }
        };
    };

    let themeAnimTimer = null;
    const themeNodes = [];
    const cleanupThemeAnim = () => {
        clearTimeout(themeAnimTimer);
        while (themeNodes.length) {
            const n = themeNodes.pop();
            if (n && n.parentNode) n.remove();
        }
        document.querySelectorAll('.robot-head-shaking').forEach((el) => el.classList.remove('robot-head-shaking'));
    };

    const playThemeChangeAnim = (isDark) => {
        cleanupThemeAnim();
        const ctx = getActiveRobotContext();
        if (!ctx || !ctx.headEl) return;

        const list = getLang() === 'en' ? THEME_MSGS_EN : THEME_MSGS_FR;
        const msg = list[Math.floor(Math.random() * list.length)];
        ctx.setBubble(msg);

        if (isReducedMotion()) return;

        const rect = ctx.headEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.42;
        const col = isDark ? '#38bdf8' : '#ff4d4d';
        const colLight = isDark ? '#bae6fd' : '#fecaca';

        ctx.headEl.classList.add('robot-head-shaking');

        const splashEl = document.createElement('div');
        splashEl.className = 'robot-theme-splash';
        splashEl.setAttribute('aria-hidden', 'true');
        splashEl.style.left = `${cx.toFixed(1)}px`;
        splashEl.style.top = `${cy.toFixed(1)}px`;
        splashEl.innerHTML = `<svg viewBox="0 0 56 56" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="28" cy="28" r="18" stroke="${col}" stroke-width="2.5" stroke-dasharray="7 5" />
            <circle cx="28" cy="28" r="12" stroke="${colLight}" stroke-width="1.6" stroke-opacity="0.85" />
        </svg>`;
        document.body.appendChild(splashEl);
        themeNodes.push(splashEl);

        const dropAngles = [-2.4, -1.6, -0.8, 0.2, 0.9, 2.2];
        dropAngles.forEach((ang, i) => {
            const drop = document.createElement('span');
            drop.className = 'robot-theme-drop';
            drop.setAttribute('aria-hidden', 'true');
            const dist = 16 + (i % 2) * 9;
            drop.style.left = `${(cx - 3).toFixed(1)}px`;
            drop.style.top = `${(cy - 3).toFixed(1)}px`;
            drop.style.backgroundColor = i % 2 === 0 ? col : colLight;
            drop.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
            drop.style.setProperty('--dy', `${(Math.sin(ang) * dist - 8).toFixed(1)}px`);
            document.body.appendChild(drop);
            themeNodes.push(drop);
        });

        themeAnimTimer = setTimeout(cleanupThemeAnim, 760);
    };

    let langAnimTimer = null;
    let activeHatEl = null;
    const cleanupLangAnim = () => {
        clearTimeout(langAnimTimer);
        if (activeHatEl) {
            activeHatEl.remove();
            activeHatEl = null;
        }
    };

    const playLangChangeAnim = (newLang) => {
        cleanupLangAnim();
        const ctx = getActiveRobotContext();
        if (!ctx || !ctx.headEl) return;

        const isFr = newLang === 'fr';
        ctx.setBubble(isFr ? 'Bonjour !' : 'Hello!');

        const rect = ctx.headEl.getBoundingClientRect();
        const hat = document.createElement('div');
        hat.className = isReducedMotion() ? 'robot-lang-hat' : 'robot-lang-hat is-animated';
        hat.setAttribute('aria-hidden', 'true');
        hat.style.left = `${(rect.left + rect.width / 2).toFixed(1)}px`;
        hat.style.top = `${(rect.top - 8).toFixed(1)}px`;
        if (isReducedMotion()) {
            hat.style.transform = 'translate(-50%, 0px)';
        }

        const accent = document.body.classList.contains('dark-theme') ? '#38bdf8' : '#ff4d4d';
        hat.innerHTML = isFr
            ? `<svg viewBox="0 0 40 26" width="40" height="26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 4 L22 8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                <path d="M5 17 C6 8, 34 7, 36 16 C36 20, 28 22, 18 22 C9 22, 5 20, 5 17 Z" fill="#1e293b" stroke="#ffffff" stroke-width="1.6"/>
                <path d="M9 19 Q20 22 32 19" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>
               </svg>`
            : `<svg viewBox="0 0 40 26" width="40" height="26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 18 C10 6, 30 6, 30 18 Z" fill="#0f172a" stroke="#ffffff" stroke-width="1.6"/>
                <rect x="10" y="15" width="20" height="3" fill="${accent}"/>
                <path d="M4 19 Q20 23 36 19" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
               </svg>`;

        document.body.appendChild(hat);
        activeHatEl = hat;

        langAnimTimer = setTimeout(() => {
            if (activeHatEl) {
                activeHatEl.style.transition = 'opacity 0.25s ease';
                activeHatEl.style.opacity = '0';
                setTimeout(cleanupLangAnim, 260);
            }
        }, 3000);
    };

    let prevIsDark = document.body.classList.contains('dark-theme');
    const themeClassObserver = new MutationObserver(() => {
        const nextIsDark = document.body.classList.contains('dark-theme');
        if (nextIsDark !== prevIsDark) {
            prevIsDark = nextIsDark;
            playThemeChangeAnim(nextIsDark);
        }
    });
    themeClassObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    let prevDocLang = getLang();
    const handleLangChanged = () => {
        const nextLang = getLang();
        if (nextLang !== prevDocLang) {
            prevDocLang = nextLang;
            playLangChangeAnim(nextLang);
        }
    };
    window.addEventListener('portfolio-lang-changed', handleLangChanged);
    const langAttrObserver = new MutationObserver(handleLangChanged);
    langAttrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    // ========================================================================
    // LECTURE DU CV AVEC LIVRE VERT (#cvFullModal)
    // ========================================================================
    const cvFullModal = document.getElementById('cvFullModal');
    if (cvFullModal) {
        const CV_READ_MSGS_FR = [
            "Ah, le CV de Steve ! Lisons ensemble.",
            "Apprenti Data & IA chez Thales, intéressant !",
            "RAG, LLM, MCP il connaît mes secrets.",
            "Il recherche un CDI dès octobre 2027.",
            "Il vous plaît ? Cliquez sur Télécharger !"
        ];
        const CV_READ_MSGS_EN = [
            "Ah, Steve's CV! Let's read together.",
            "Data & AI apprentice at Thales, interesting!",
            "RAG, LLM, MCP—he knows my secrets.",
            "He's looking for a permanent contract from October 2027.",
            "Like it? Click Download!"
        ];

        let cvPhraseIdx = 0;
        let cvShowTimer = null;
        let cvPauseTimer = null;
        let cvReactionTimer = null;

        const clearCvTimers = () => {
            clearTimeout(cvShowTimer);
            clearTimeout(cvPauseTimer);
            clearTimeout(cvReactionTimer);
        };

        const showCvBubbleMsg = (msg, visibleMs = 5000, onDone = null) => {
            if (!isReadingCv || guideMuted || isTouchOrMobile()) return;
            clearTimeout(hideTimer);
            clearTimeout(contactNextTimer);
            currentVisibleKey = null;
            currentCardKey = null;
            currentCardQuestion = '';
            contactBubbleActive = false;
            bubble.classList.remove('is-avoiding-card');
            if (moreBtn) moreBtn.classList.add('hidden');
            if (actionLink) actionLink.classList.add('hidden');
            bubble.classList.add('is-reading-cv');
            bubble.classList.remove('hidden');
            typeOrSetText(msg, !isReducedMotion());

            cvShowTimer = setTimeout(() => {
                if (!isReadingCv) return;
                hideBubble();
                if (onDone) onDone();
            }, visibleMs);
        };

        const scheduleNextCvPhrase = () => {
            if (!isReadingCv) return;
            const list = getLang() === 'en' ? CV_READ_MSGS_EN : CV_READ_MSGS_FR;
            const msg = list[cvPhraseIdx % list.length];
            cvPhraseIdx += 1;
            showCvBubbleMsg(msg, 5000, () => {
                if (!isReadingCv) return;
                cvPauseTimer = setTimeout(scheduleNextCvPhrase, 6000);
            });
        };

        const startCvReading = () => {
            if (isReadingCv) return;
            isReadingCv = true;
            isSleeping = false;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            ragFab.classList.add('is-reading-cv');
            bubble.classList.add('is-reading-cv');
            cvPhraseIdx = 0;
            scheduleNextCvPhrase();
        };

        const stopCvReading = () => {
            if (!isReadingCv) return;
            if (!isReducedMotion()) {
                const bookEl = ragFab.querySelector('.rag-cv-book');
                const bRect = (bookEl || ragFab).getBoundingClientRect();
                const pof = document.createElement('span');
                pof.className = 'rag-cv-pof';
                pof.setAttribute('aria-hidden', 'true');
                pof.textContent = getLang() === 'en' ? 'Poof!' : 'Pof !';
                pof.style.left = `${(bRect.left + bRect.width / 2).toFixed(1)}px`;
                pof.style.top = `${(bRect.top + bRect.height / 2).toFixed(1)}px`;
                document.body.appendChild(pof);
                setTimeout(() => pof.remove(), 580);
            }
            isReadingCv = false;
            clearCvTimers();
            ragFab.classList.remove('is-reading-cv', 'is-cv-zoom', 'is-cv-download');
            bubble.classList.remove('is-reading-cv');
            hideBubble();
            resetIdle();
        };

        const triggerCvReaction = (cls, msgFr, msgEn, durMs = 3500) => {
            if (!isReadingCv) return;
            clearCvTimers();
            ragFab.classList.remove('is-cv-zoom', 'is-cv-download');
            ragFab.classList.add(cls);
            cvReactionTimer = setTimeout(() => {
                ragFab.classList.remove(cls);
            }, 1800);

            const msg = getLang() === 'en' ? msgEn : msgFr;
            showCvBubbleMsg(msg, durMs, () => {
                if (!isReadingCv) return;
                cvPauseTimer = setTimeout(scheduleNextCvPhrase, 6000);
            });
        };

        const cvZoomIn = document.getElementById('cvZoomIn');
        const cvZoomOut = document.getElementById('cvZoomOut');
        const cvFullImg = document.getElementById('cvFullImg');
        const cvDlBtn = cvFullModal.querySelector('.cv-preview-btn--dl');

        if (cvZoomIn) cvZoomIn.addEventListener('click', () => triggerCvReaction('is-cv-zoom', 'On voit mieux !', 'Much clearer!'));
        if (cvZoomOut) cvZoomOut.addEventListener('click', () => triggerCvReaction('is-cv-zoom', 'On voit mieux !', 'Much clearer!'));
        if (cvFullImg) cvFullImg.addEventListener('dblclick', () => triggerCvReaction('is-cv-zoom', 'On voit mieux !', 'Much clearer!'));
        if (cvDlBtn) cvDlBtn.addEventListener('click', () => triggerCvReaction('is-cv-download', 'Excellent choix, bonne lecture !', 'Excellent choice, enjoy reading!', 4000));

        const cvObserver = new MutationObserver(() => {
            const isOpen = !cvFullModal.classList.contains('hidden');
            if (isOpen && !isReadingCv) {
                startCvReading();
            } else if (!isOpen && isReadingCv) {
                stopCvReading();
            }
        });
        cvObserver.observe(cvFullModal, { attributes: true, attributeFilter: ['class'] });
    }

    // ========================================================================
    // VISITE DU ROBOT SUR LES BOUTONS FLOTTANTS GITHUB & LINKEDIN (DESKTOP)
    // ========================================================================
    const ghFloatBtn = document.getElementById('github-btn');
    const liFloatBtn = document.getElementById('linkedin-btn');
    const mailFloatBtn = document.getElementById('mail-btn');
    if (ghFloatBtn || liFloatBtn || mailFloatBtn) {
        const GH_MSG_FR = "51 dépôts à explorer, venez voir son code !";
        const GH_MSG_EN = "51 repositories to explore, come check out his code!";
        const LI_MSG_FR = "Connectez-vous avec Steve !";
        const LI_MSG_EN = "Connect with Steve!";
        const MAIL_MSG_FR = "Écrivez-lui à antonsteve05@gmail.com !";
        const MAIL_MSG_EN = "Email him at antonsteve05@gmail.com!";

        let socialHoverTimer = null;
        let socialReturnTimer = null;
        let socialCleanupTimer = null;
        let socialFxTimer = null;
        let visitorEl = null;
        let reducedBubbleEl = null;
        let currentSocialMode = null;

        const clearSocialParticles = () => {
            clearInterval(socialFxTimer);
            socialFxTimer = null;
        };

        const spawnSocialParticle = (mode) => {
            if (!visitorEl || isReducedMotion()) return;
            const vRect = visitorEl.getBoundingClientRect();
            const p = document.createElement('span');
            p.setAttribute('aria-hidden', 'true');
            if (mode === 'github') {
                p.className = 'rag-social-float';
                p.textContent = Math.random() < 0.5 ? '</>' : '{ }';
                p.style.left = `${(vRect.left + (Math.random() < 0.5 ? -8 : vRect.width - 4)).toFixed(1)}px`;
                p.style.top = `${(vRect.top + 10 + Math.random() * 24).toFixed(1)}px`;
            } else if (mode === 'mail') {
                p.className = 'rag-social-float';
                p.textContent = Math.random() < 0.5 ? '@' : '✉';
                p.style.left = `${(vRect.left + 8 + Math.random() * (vRect.width - 16)).toFixed(1)}px`;
                p.style.top = `${(vRect.top + 6).toFixed(1)}px`;
            } else {
                p.className = 'rag-social-plus1';
                p.textContent = '+1';
                p.style.left = `${(vRect.left + 8 + Math.random() * (vRect.width - 16)).toFixed(1)}px`;
                p.style.top = `${(vRect.top + 6).toFixed(1)}px`;
            }
            p.style.setProperty('--fx', `${((Math.random() - 0.5) * 20).toFixed(1)}px`);
            document.body.appendChild(p);
            setTimeout(() => p.remove(), 1220);
        };

        const createVisitorEl = () => {
            const el = document.createElement('div');
            el.className = 'rag-social-visitor';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `<svg class="rag-social-visitor-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g class="rag-sv-github">
                    <path d="M8 28 C8 10, 56 10, 56 28 L54 49 Q32 54 10 49 Z" fill="#0f172a" stroke="#334155" stroke-width="2" />
                </g>
                <line x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                <circle class="rag-sv-antenna-dot" cx="32" cy="6" r="3" fill="#ffffff" />
                <rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
                <rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" />
                <rect class="rag-sv-eye" x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <rect class="rag-sv-eye" x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <g class="rag-sv-github">
                    <rect x="20" y="25" width="11" height="9" rx="2.5" stroke="#38bdf8" stroke-width="2" fill="rgba(15,23,42,0.5)" />
                    <rect x="33" y="25" width="11" height="9" rx="2.5" stroke="#38bdf8" stroke-width="2" fill="rgba(15,23,42,0.5)" />
                    <line x1="31" y1="29.5" x2="33" y2="29.5" stroke="#38bdf8" stroke-width="2" />
                </g>
                <path d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.85" />
                <g class="rag-sv-linkedin">
                    <polygon points="32,47 28.5,52 32,63 35.5,52" fill="#0a66c2" stroke="#7dd3fc" stroke-width="1.2" stroke-linejoin="round" />
                    <g class="rag-sv-hand">
                        <path d="M50 42 L60 46" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                        <circle cx="61" cy="46.5" r="3" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" />
                    </g>
                </g>
                <g class="rag-sv-mail">
                    <rect class="rag-sv-letter" x="19" y="45" width="26" height="14" rx="2" fill="#fefce8" stroke="#fde047" stroke-width="1.2" />
                    <rect x="16" y="49" width="32" height="18" rx="3" fill="#ffffff" stroke="#ff4d4d" stroke-width="1.8" />
                    <path d="M17 50 L32 60 L47 50" stroke="#ff4d4d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </g>
            </svg><div class="rag-social-bubble"></div>`;
            return el;
        };

        const cleanupReducedBubble = () => {
            if (reducedBubbleEl) {
                reducedBubbleEl.remove();
                reducedBubbleEl = null;
            }
        };

        const finishSocialVisit = () => {
            clearSocialParticles();
            clearTimeout(socialCleanupTimer);
            cleanupReducedBubble();
            currentSocialMode = null;
            if (isReducedMotion()) {
                isSocialVisiting = false;
                return;
            }
            if (!visitorEl) {
                ragFab.classList.remove('is-social-visiting');
                isSocialVisiting = false;
                return;
            }
            const fabRect = ragFab.getBoundingClientRect();
            visitorEl.style.left = `${fabRect.left.toFixed(1)}px`;
            visitorEl.style.top = `${fabRect.top.toFixed(1)}px`;
            const b = visitorEl.querySelector('.rag-social-bubble');
            if (b) b.style.opacity = '0';
            socialCleanupTimer = setTimeout(() => {
                if (visitorEl) {
                    visitorEl.remove();
                    visitorEl = null;
                }
                ragFab.classList.remove('is-social-visiting');
                isSocialVisiting = false;
                resetIdle();
            }, 520);
        };

        const computeSocialSpot = (btn, card) => {
            const btnRect = btn.getBoundingClientRect();
            const cardRect = (card && !card.classList.contains('hidden')) ? card.getBoundingClientRect() : btnRect;
            const robotW = 64;
            const robotH = 64;
            const gap = 16;
            const bubbleH = 54;

            // 1. À droite de la carte d'aperçu, à hauteur du bouton survolé
            const rightLeft = cardRect.right + gap;
            if (rightLeft + robotW <= window.innerWidth - 8) {
                const top = Math.max(bubbleH + 8, Math.min(window.innerHeight - robotH - 8, btnRect.top + btnRect.height / 2 - robotH / 2));
                return { left: rightLeft, top };
            }

            // 2. Sinon au-dessus de la carte
            const aboveTop = cardRect.top - gap - robotH;
            if (aboveTop >= bubbleH + 8) {
                const left = Math.max(8, Math.min(window.innerWidth - robotW - 8, cardRect.left + cardRect.width / 2 - robotW / 2));
                return { left, top: aboveTop };
            }

            // 3. Sinon pas assez de place : ne pas afficher le robot
            return null;
        };

        const startSocialVisit = (btn, card, mode) => {
            if (isTouchOrMobile() || isBlockedByOverlay() || isReadingCv || isInFooter || isFooterTakingOff) return;
            clearTimeout(socialReturnTimer);
            clearTimeout(socialCleanupTimer);

            const spot = computeSocialSpot(btn, card);
            if (!spot) {
                if (visitorEl) finishSocialVisit();
                return;
            }

            isSocialVisiting = true;
            isSleeping = false;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            currentSocialMode = mode;
            const en = getLang() === 'en';
            const msg = mode === 'github'
                ? (en ? GH_MSG_EN : GH_MSG_FR)
                : (mode === 'mail' ? (en ? MAIL_MSG_EN : MAIL_MSG_FR) : (en ? LI_MSG_EN : LI_MSG_FR));

            if (isReducedMotion()) {
                cleanupReducedBubble();
                reducedBubbleEl = document.createElement('div');
                reducedBubbleEl.className = 'rag-social-reduced-bubble';
                reducedBubbleEl.setAttribute('aria-hidden', 'true');
                reducedBubbleEl.textContent = msg;
                reducedBubbleEl.style.left = `${Math.min(window.innerWidth - 235, spot.left).toFixed(1)}px`;
                reducedBubbleEl.style.top = `${Math.max(8, spot.top).toFixed(1)}px`;
                document.body.appendChild(reducedBubbleEl);
                return;
            }

            if (!visitorEl) {
                const fabRect = ragFab.getBoundingClientRect();
                ragFab.classList.add('is-social-visiting');
                visitorEl = createVisitorEl();
                visitorEl.style.left = `${fabRect.left.toFixed(1)}px`;
                visitorEl.style.top = `${fabRect.top.toFixed(1)}px`;
                document.body.appendChild(visitorEl);
                void visitorEl.offsetWidth;
            }

            visitorEl.classList.toggle('is-github', mode === 'github');
            visitorEl.classList.toggle('is-linkedin', mode === 'linkedin');
            visitorEl.classList.toggle('is-mail', mode === 'mail');
            const b = visitorEl.querySelector('.rag-social-bubble');
            if (b) {
                b.style.opacity = '1';
                b.textContent = msg;
                // Éviter que la bulle centrée ne dépasse à droite de l'écran
                const maxBubbleRight = window.innerWidth - 8;
                const estHalf = 112;
                const center = spot.left + 32;
                if (center + estHalf > maxBubbleRight) {
                    b.style.left = 'auto';
                    b.style.right = '0';
                    b.style.transform = 'none';
                } else {
                    b.style.left = '50%';
                    b.style.right = 'auto';
                    b.style.transform = 'translateX(-50%)';
                }
            }
            visitorEl.style.left = `${spot.left.toFixed(1)}px`;
            visitorEl.style.top = `${spot.top.toFixed(1)}px`;

            clearSocialParticles();
            setTimeout(() => {
                if (isSocialVisiting && currentSocialMode === mode) {
                    spawnSocialParticle(mode);
                    socialFxTimer = setInterval(() => {
                        if (isSocialVisiting && currentSocialMode === mode) {
                            spawnSocialParticle(mode);
                        }
                    }, 420);
                }
            }, 380);
        };

        const bindSocialHover = (btn, card, mode) => {
            if (!btn) return;
            const onEnter = () => {
                if (isTouchOrMobile()) return;
                clearTimeout(socialHoverTimer);
                clearTimeout(socialReturnTimer);
                socialHoverTimer = setTimeout(() => {
                    // Attendre la fin de l'ouverture de la carte d'aperçu
                    setTimeout(() => {
                        startSocialVisit(btn, card, mode);
                    }, 180);
                }, 300);
            };
            const onLeave = () => {
                if (isTouchOrMobile()) return;
                clearTimeout(socialHoverTimer);
                clearTimeout(socialReturnTimer);
                socialReturnTimer = setTimeout(finishSocialVisit, 1000);
            };
            btn.addEventListener('mouseenter', onEnter);
            btn.addEventListener('mouseleave', onLeave);
            if (card) {
                card.addEventListener('mouseenter', () => {
                    if (isTouchOrMobile()) return;
                    clearTimeout(socialReturnTimer);
                });
                card.addEventListener('mouseleave', onLeave);
            }
        };

        bindSocialHover(ghFloatBtn, document.getElementById('githubPreviewCard'), 'github');
        bindSocialHover(liFloatBtn, document.getElementById('linkedinPreviewCard'), 'linkedin');
        bindSocialHover(mailFloatBtn, null, 'mail');
    }

    // ========================================================================
    // LOUPE & MINI-ÉCRAN SUR LES BOUTONS PROJETS & "ACCÉDER À MON GITHUB"
    // ========================================================================
    let loupeHoverTimer = null;
    let loupeClickTimer = null;

    const clearLoupeClasses = () => {
        ragFab.classList.remove('is-loupe-main', 'is-loupe-github', 'is-loupe-demo', 'is-loupe-click');
    };

    const showLoupeBubble = (msg) => {
        if (guideMuted || isBlockedByOverlay() || isReadingCv || isInFooter) return;
        clearTimeout(hideTimer);
        clearTimeout(contactNextTimer);
        clearTimeout(cardHoverTimer);
        clearTimeout(cardLeaveTimer);
        currentVisibleKey = null;
        currentCardKey = null;
        currentCardQuestion = '';
        contactBubbleActive = false;
        bubble.classList.remove('is-avoiding-card');
        if (moreBtn) moreBtn.classList.add('hidden');
        if (actionLink) actionLink.classList.add('hidden');
        bubble.classList.remove('hidden');
        typeOrSetText(msg, !isReducedMotion());
    };

    const getShortProjectName = (card) => {
        if (!card) return '';
        const titleEl = card.querySelector('.project-mini-title, h4, h3');
        let raw = titleEl ? titleEl.textContent.trim() : '';
        if (!raw) return '';
        if (raw.length > 26) {
            const cut = raw.split(/\s*[—–:]\s*/)[0].trim();
            raw = cut.length >= 4 ? cut : raw;
        }
        return raw.length > 26 ? `${raw.slice(0, 24).trim()}…` : raw;
    };

    const mainGithubCta = document.querySelector('.github-btn-container .github-btn');
    if (mainGithubCta) {
        mainGithubCta.addEventListener('mouseenter', () => {
            if (isTouchOrMobile() || isBlockedByOverlay() || isReadingCv || isInFooter) return;
            clearTimeout(loupeHoverTimer);
            clearTimeout(loupeClickTimer);
            loupeHoverTimer = setTimeout(() => {
                if (isBlockedByOverlay() || isReadingCv || isInFooter) return;
                if (isSleeping) {
                    isSleeping = false;
                    ragFab.classList.remove('is-sleeping', 'is-yawning');
                }
                clearLoupeClasses();
                ragFab.classList.add('is-loupe-main');
                const msg = getLang() === 'en'
                    ? "I'm curious, let's take a look!"
                    : "Je suis curieux, allons jeter un œil !";
                showLoupeBubble(msg);
            }, 200);
        });
        mainGithubCta.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            clearTimeout(loupeHoverTimer);
            clearTimeout(loupeClickTimer);
            clearLoupeClasses();
            hideBubble();
        });
        mainGithubCta.addEventListener('click', () => {
            if (isTouchOrMobile() || isBlockedByOverlay() || isReadingCv || isInFooter) return;
            ragFab.classList.add('is-loupe-main', 'is-loupe-click');
            showLoupeBubble(getLang() === 'en' ? "Let's go!" : "C'est parti !");
            clearTimeout(loupeClickTimer);
            loupeClickTimer = setTimeout(() => {
                clearLoupeClasses();
                hideBubble();
            }, 1300);
        });
    }

    const bindProjectCardButtons = () => {
        document.querySelectorAll('.projects-outer-section .project-mini-card, .projects-outer-section .dashboard-card').forEach((card) => {
            card.querySelectorAll('.project-mini-links a').forEach((link) => {
                if (link.dataset.ragLoupeBound === 'true') return;
                const txt = (link.textContent || '').trim().toLowerCase();
                const isGh = link.classList.contains('link-github') || txt.includes('github');
                const isDemo = !isGh && (link.classList.contains('link-site') || /démo|demo|jouer|play|site/.test(txt));
                if (!isGh && !isDemo) return;
                link.dataset.ragLoupeBound = 'true';

                link.addEventListener('mouseenter', () => {
                    if (isTouchOrMobile() || isBlockedByOverlay() || isReadingCv || isInFooter) return;
                    clearTimeout(loupeHoverTimer);
                    clearTimeout(loupeClickTimer);
                    clearTimeout(cardHoverTimer);
                    clearTimeout(cardLeaveTimer);
                    loupeHoverTimer = setTimeout(() => {
                        if (isBlockedByOverlay() || isReadingCv || isInFooter) return;
                        if (isSleeping) {
                            isSleeping = false;
                            ragFab.classList.remove('is-sleeping', 'is-yawning');
                        }
                        clearLoupeClasses();
                        ragFab.classList.add(isGh ? 'is-loupe-github' : 'is-loupe-demo');
                        const name = getShortProjectName(card) || (getLang() === 'en' ? 'this project' : 'ce projet');
                        const msg = isGh
                            ? (getLang() === 'en' ? `Let's check out the code for ${name}!` : `Allons jeter un œil au code de ${name} !`)
                            : (getLang() === 'en' ? `I'm curious, let's see ${name} in action!` : `Je suis curieux, voyons ${name} en action !`);
                        showLoupeBubble(msg);
                    }, 200);
                });

                link.addEventListener('mouseleave', () => {
                    if (isTouchOrMobile()) return;
                    clearTimeout(loupeHoverTimer);
                    clearTimeout(loupeClickTimer);
                    clearLoupeClasses();
                    if (isMouseOnCard && !isBlockedByOverlay() && !isReadingCv && !isInFooter) {
                        const cardKey = getCardKey(card);
                        if (cardKey) {
                            showCardBubble(card, cardKey);
                            return;
                        }
                    }
                    hideBubble();
                });

                link.addEventListener('click', () => {
                    if (isTouchOrMobile() || isBlockedByOverlay() || isReadingCv || isInFooter) return;
                    ragFab.classList.add(isGh ? 'is-loupe-github' : 'is-loupe-demo', 'is-loupe-click');
                    showLoupeBubble(getLang() === 'en' ? "Let's go!" : "C'est parti !");
                    clearTimeout(loupeClickTimer);
                    loupeClickTimer = setTimeout(() => {
                        clearLoupeClasses();
                        hideBubble();
                    }, 1200);
                });
            });
        });
    };

    bindProjectCardButtons();

    // ========================================================================
    // PLUIE DE RUBANS DE CERTIFICATION (#certifications)
    // ========================================================================
    const certSection = document.getElementById('certifications');
    if (certSection && 'IntersectionObserver' in window) {
        let isInCertSection = false;
        let lastCertRainAt = 0;

        const createCertRibbonEl = (isPurple, sizePx) => {
            const el = document.createElement('div');
            el.className = 'rag-cert-ribbon';
            el.setAttribute('aria-hidden', 'true');
            el.style.width = `${sizePx}px`;
            el.style.height = `${Math.round(sizePx * 1.15)}px`;
            const mainCol = isPurple ? '#a855f7' : '#facc15';
            const darkCol = isPurple ? '#7e22ce' : '#ca8a04';
            const centerCol = isPurple ? '#fde047' : '#9333ea';
            el.innerHTML = `<svg viewBox="0 0 26 30" width="${sizePx}" height="${Math.round(sizePx * 1.15)}" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 16 L6 28 L11 25 L13 28 L13 16 Z" fill="${darkCol}" />
                <path d="M13 16 L13 28 L15 25 L20 28 L17 16 Z" fill="${mainCol}" />
                <circle cx="13" cy="11" r="7.5" fill="${mainCol}" stroke="${centerCol}" stroke-width="1.8" />
                <circle cx="13" cy="11" r="3.2" fill="${centerCol}" />
            </svg>`;
            return el;
        };

        const triggerCertRain = () => {
            if (isBlockedByOverlay() || isReadingCv || isInFooter || isSocialVisiting) return;
            ragFab.classList.add('has-cert-medal');

            const now = Date.now();
            if (now - lastCertRainAt < 30000) return;
            lastCertRainAt = now;

            if (isSleeping) {
                isSleeping = false;
                ragFab.classList.remove('is-sleeping', 'is-yawning');
            }
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            shownSections.add('certifications');
            if (!guideMuted) {
                clearTimeout(hideTimer);
                currentVisibleKey = 'certifications';
                currentCardKey = null;
                currentCardQuestion = '';
                contactBubbleActive = false;
                bubble.classList.remove('is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                bubble.classList.remove('hidden');
                typeOrSetText(GUIDE_MESSAGES[getLang()].certifications, !isReducedMotion());
                hideTimer = setTimeout(() => {
                    if (!isMouseOnBubble && !currentCardKey) hideBubble();
                }, 5500);
            }

            if (isReducedMotion()) return;

            ragFab.classList.add('is-cert-lookup');
            setTimeout(() => {
                ragFab.classList.remove('is-cert-lookup');
                ragFab.classList.add('is-cert-startle');
            }, 340);
            setTimeout(() => {
                ragFab.classList.remove('is-cert-startle');
                ragFab.classList.add('is-cert-happy');
            }, 680);
            setTimeout(() => {
                ragFab.classList.remove('is-cert-happy');
            }, 3000);

            const fabRect = ragFab.getBoundingClientRect();
            const fabCenterX = fabRect.left + fabRect.width / 2;
            const count = isTouchOrMobile() ? 8 : 15;

            for (let i = 0; i < count; i++) {
                const size = 20 + Math.floor(Math.random() * 11);
                const isPurple = i % 2 === 0;
                const ribbon = createCertRibbonEl(isPurple, size);
                const offsetX = (Math.random() - 0.5) * 110;
                const startX = Math.max(8, Math.min(window.innerWidth - size - 4, fabCenterX - size / 2 + offsetX));
                const startY = -36 - Math.random() * 60;
                ribbon.style.left = `${startX.toFixed(1)}px`;
                ribbon.style.top = `${startY.toFixed(1)}px`;
                document.body.appendChild(ribbon);

                const sway = (Math.random() - 0.5) * 44;
                const rot = (Math.random() - 0.5) * 420;
                const nearHead = Math.abs(startX - fabCenterX) < 34 && i % 3 === 0;
                const fallDist = fabRect.bottom + 110 + Math.random() * 70;
                const dur = 2200 + Math.random() * 650;
                const delay = i * 85;

                const keyframes = nearHead
                    ? [
                        { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 0.95 },
                        { transform: `translate(${(sway * 0.4).toFixed(1)}px, ${(fabRect.top - startY - 6).toFixed(1)}px) rotate(${(rot * 0.4).toFixed(0)}deg)`, opacity: 1, offset: 0.42 },
                        { transform: `translate(${(sway * 0.7).toFixed(1)}px, ${(fabRect.top - startY - 34).toFixed(1)}px) rotate(${(rot * 0.65).toFixed(0)}deg)`, opacity: 1, offset: 0.56 },
                        { transform: `translate(${sway.toFixed(1)}px, ${fallDist.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)`, opacity: 0 }
                    ]
                    : [
                        { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 0.95 },
                        { transform: `translate(${(sway * 0.5).toFixed(1)}px, ${(fallDist * 0.5).toFixed(1)}px) rotate(${(rot * 0.5).toFixed(0)}deg)`, opacity: 1, offset: 0.55 },
                        { transform: `translate(${sway.toFixed(1)}px, ${fallDist.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)`, opacity: 0 }
                    ];

                const anim = ribbon.animate(keyframes, {
                    duration: dur,
                    delay,
                    easing: 'ease-in-out',
                    fill: 'forwards'
                });
                anim.onfinish = () => ribbon.remove();
            }
        };

        const certObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    if (!isInCertSection) {
                        isInCertSection = true;
                        triggerCertRain();
                    }
                } else if (isInCertSection) {
                    isInCertSection = false;
                    ragFab.classList.remove('has-cert-medal', 'is-cert-lookup', 'is-cert-startle', 'is-cert-happy');
                }
            });
        }, { threshold: 0.05 });

        certObserver.observe(certSection);
    }

    // ========================================================================
    // TOUR DE KART AUTOUR DE LA CARTE "JEUX VIDÉO"
    // ========================================================================
    const videoGamesTitle = document.querySelector('[data-translate="interest-videogames-title"]');
    const videoGamesCard = videoGamesTitle ? videoGamesTitle.closest('.interest-card') : null;

    if (videoGamesCard) {
        let isKartBusy = false;
        let isHoveringMario = false;
        let kartCooldownUntil = 0;

        const createKartEl = (isRival = false) => {
            const el = document.createElement('div');
            el.className = isRival ? 'rag-kart-racer rag-kart-racer--rival' : 'rag-kart-racer';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `<svg class="rag-kart-svg" viewBox="0 0 46 46" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="8" y="8" width="9" height="5" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1"/>
                <rect x="8" y="33" width="9" height="5" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1"/>
                <rect x="29" y="8" width="9" height="5" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1"/>
                <rect x="29" y="33" width="9" height="5" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1"/>
                <path class="rag-kart-body" d="M6 15 L33 13 L42 20 L42 26 L33 33 L6 31 Z" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
                <rect x="13" y="16" width="16" height="14" rx="5" fill="#1e293b" stroke="#ffffff" stroke-width="1.4"/>
                <path class="rag-kart-helmet" d="M14 21 C14 13, 28 13, 28 21 Z" stroke="#ffffff" stroke-width="1.3"/>
                <rect x="21" y="18" width="7" height="5" rx="2" fill="#090d16" stroke="#bae6fd" stroke-width="1"/>
            </svg>`;
            return el;
        };

        const getRoundedPerimeterPoint = (rect, t, inset = 24) => {
            const left = rect.left + inset;
            const top = rect.top + inset;
            const width = Math.max(40, rect.width - inset * 2);
            const height = Math.max(40, rect.height - inset * 2);
            const r = Math.min(14, width / 4, height / 4);

            const topLen = width - 2 * r;
            const rightLen = height - 2 * r;
            const botLen = topLen;
            const leftLen = rightLen;
            const arcLen = (Math.PI * r) / 2;
            const total = topLen + rightLen + botLen + leftLen + 4 * arcLen;
            let d = (t % 1) * total;

            if (d < topLen) return { x: left + r + d, y: top, angle: 0, drift: false };
            d -= topLen;
            if (d < arcLen) {
                const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
                return { x: left + width - r + Math.cos(a) * r, y: top + r + Math.sin(a) * r, angle: (a + Math.PI / 2) * (180 / Math.PI), drift: true };
            }
            d -= arcLen;
            if (d < rightLen) return { x: left + width, y: top + r + d, angle: 90, drift: false };
            d -= rightLen;
            if (d < arcLen) {
                const a = (d / arcLen) * (Math.PI / 2);
                return { x: left + width - r + Math.cos(a) * r, y: top + height - r + Math.sin(a) * r, angle: (a + Math.PI / 2) * (180 / Math.PI), drift: true };
            }
            d -= arcLen;
            if (d < botLen) return { x: left + width - r - d, y: top + height, angle: 180, drift: false };
            d -= botLen;
            if (d < arcLen) {
                const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
                return { x: left + r + Math.cos(a) * r, y: top + height - r + Math.sin(a) * r, angle: (a + Math.PI / 2) * (180 / Math.PI), drift: true };
            }
            d -= arcLen;
            if (d < leftLen) return { x: left, y: top + height - r - d, angle: 270, drift: false };
            d -= leftLen;
            const a = Math.PI + (d / arcLen) * (Math.PI / 2);
            return { x: left + r + Math.cos(a) * r, y: top + r + Math.sin(a) * r, angle: (a + Math.PI / 2) * (180 / Math.PI), drift: true };
        };

        const spawnKartFx = (x, y, drift) => {
            const smoke = document.createElement('span');
            smoke.className = 'rag-kart-smoke';
            smoke.style.left = `${(x - 4).toFixed(1)}px`;
            smoke.style.top = `${(y - 4).toFixed(1)}px`;
            document.body.appendChild(smoke);
            setTimeout(() => smoke.remove(), 520);

            if (drift) {
                const spark = document.createElement('span');
                spark.className = 'rag-kart-spark';
                spark.style.left = `${(x - 2).toFixed(1)}px`;
                spark.style.top = `${(y - 2).toFixed(1)}px`;
                spark.style.setProperty('--sx', `${((Math.random() - 0.5) * 24).toFixed(1)}px`);
                spark.style.setProperty('--sy', `${((Math.random() - 0.5) * 24).toFixed(1)}px`);
                document.body.appendChild(spark);
                setTimeout(() => spark.remove(), 360);
            }
        };

        const startKartRace = () => {
            if (isKartBusy || Date.now() < kartCooldownUntil || isBlockedByOverlay() || isReadingCv || isInFooter || isSocialVisiting) return;
            isKartBusy = true;

            if (isSleeping) {
                isSleeping = false;
                ragFab.classList.remove('is-sleeping', 'is-yawning');
            }
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(cardHoverTimer);
            clearTimeout(cardLeaveTimer);

            const msg = getLang() === 'en' ? "First place! Steve loves video games!" : "Premier ! Steve adore les jeux vidéo !";

            if (isReducedMotion()) {
                const cRect = videoGamesCard.getBoundingClientRect();
                ragFab.classList.add('is-kart-racing');
                const kart = createKartEl();
                kart.style.left = `${(cRect.right - 22).toFixed(1)}px`;
                kart.style.top = `${(cRect.top - 22).toFixed(1)}px`;
                document.body.appendChild(kart);

                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                typeOrSetText(msg, false);

                setTimeout(() => {
                    kart.remove();
                    ragFab.classList.remove('is-kart-racing');
                    hideBubble();
                    isKartBusy = false;
                    kartCooldownUntil = Date.now() + 2000;
                }, 2500);
                return;
            }

            const fabRect = ragFab.getBoundingClientRect();
            const cRect0 = videoGamesCard.getBoundingClientRect();
            const startPt = getRoundedPerimeterPoint(cRect0, 0, 24);
            const rivalStartPt = getRoundedPerimeterPoint(cRect0, 0.97, 40);

            ragFab.classList.add('is-kart-racing');
            const kart = createKartEl(false);
            kart.style.left = `${(fabRect.left + 9).toFixed(1)}px`;
            kart.style.top = `${(fabRect.top + 9).toFixed(1)}px`;
            document.body.appendChild(kart);

            const rivalKart = createKartEl(true);
            rivalKart.style.left = `${(rivalStartPt.x - 23).toFixed(1)}px`;
            rivalKart.style.top = `${(rivalStartPt.y - 23).toFixed(1)}px`;
            rivalKart.style.opacity = '0';
            document.body.appendChild(rivalKart);
            rivalKart.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, fill: 'forwards' });

            // Vol vers la ligne de départ
            const entryT0 = performance.now();
            const entryDur = 360;
            const stepEntry = (now) => {
                const t = Math.min(1, (now - entryT0) / entryDur);
                const ease = 1 - Math.pow(1 - t, 2);
                const x = (fabRect.left + 9) + ((startPt.x - 23) - (fabRect.left + 9)) * ease;
                const y = (fabRect.top + 9) + ((startPt.y - 23) - (fabRect.top + 9)) * ease;
                kart.style.left = `${x.toFixed(1)}px`;
                kart.style.top = `${y.toFixed(1)}px`;
                if (t < 1) {
                    requestAnimationFrame(stepEntry);
                } else {
                    // Décompte 3, 2, 1, GO !
                    const cd = document.createElement('span');
                    cd.className = 'rag-kart-countdown';
                    cd.style.left = `${startPt.x.toFixed(1)}px`;
                    cd.style.top = `${(startPt.y - 24).toFixed(1)}px`;
                    document.body.appendChild(cd);

                    const steps = ['3', '2', '1', 'GO !'];
                    steps.forEach((lbl, idx) => {
                        setTimeout(() => { cd.textContent = lbl; }, idx * 140);
                    });

                    setTimeout(() => {
                        cd.remove();
                        let lapT0 = performance.now();
                        const lapDur = 4200;
                        let lastFx = 0;

                        const stepLap = (now2) => {
                            const t2 = Math.min(1, (now2 - lapT0) / lapDur);
                            const cRect = videoGamesCard.getBoundingClientRect();
                            const pt = getRoundedPerimeterPoint(cRect, t2, 24);
                            const driftAngle = pt.drift ? 14 : 0;
                            kart.style.left = `${(pt.x - 23).toFixed(1)}px`;
                            kart.style.top = `${(pt.y - 23).toFixed(1)}px`;
                            kart.style.transform = `rotate(${(pt.angle + driftAngle).toFixed(1)}deg)`;

                            // Deuxième robot rival : prend brièvement de l'avance au milieu puis se fait doubler
                            const rivalT = Math.max(0, Math.min(0.97, t2 + Math.sin(t2 * Math.PI) * 0.045 - 0.025));
                            const rPt = getRoundedPerimeterPoint(cRect, rivalT, 40);
                            const rDrift = rPt.drift ? 14 : 0;
                            rivalKart.style.left = `${(rPt.x - 23).toFixed(1)}px`;
                            rivalKart.style.top = `${(rPt.y - 23).toFixed(1)}px`;
                            rivalKart.style.transform = `rotate(${(rPt.angle + rDrift).toFixed(1)}deg)`;

                            if (now2 - lastFx > 65 && t2 < 0.96) {
                                lastFx = now2;
                                spawnKartFx(pt.x, pt.y, pt.drift);
                                spawnKartFx(rPt.x, rPt.y, rPt.drift);
                            }

                            if (t2 < 1) {
                                requestAnimationFrame(stepLap);
                            } else if (isHoveringMario && !isBlockedByOverlay() && !isReadingCv && !isInFooter) {
                                lapT0 = performance.now();
                                lastFx = 0;
                                requestAnimationFrame(stepLap);
                            } else {
                                // Drapeau à damier + bulle
                                const flag = document.createElement('div');
                                flag.className = 'rag-kart-flag';
                                flag.setAttribute('aria-hidden', 'true');
                                flag.style.left = `${(pt.x + 16).toFixed(1)}px`;
                                flag.style.top = `${(pt.y - 34).toFixed(1)}px`;
                                flag.innerHTML = `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <line x1="5" y1="4" x2="5" y2="26" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
                                    <rect x="6" y="4" width="18" height="12" fill="#ffffff" stroke="#0f172a" stroke-width="1"/>
                                    <rect x="6" y="4" width="4.5" height="4" fill="#0f172a"/><rect x="15" y="4" width="4.5" height="4" fill="#0f172a"/>
                                    <rect x="10.5" y="8" width="4.5" height="4" fill="#0f172a"/><rect x="19.5" y="8" width="4.5" height="4" fill="#0f172a"/>
                                    <rect x="6" y="12" width="4.5" height="4" fill="#0f172a"/><rect x="15" y="12" width="4.5" height="4" fill="#0f172a"/>
                                </svg>`;
                                document.body.appendChild(flag);

                                clearTimeout(hideTimer);
                                currentVisibleKey = null;
                                currentCardKey = null;
                                bubble.classList.remove('hidden', 'is-avoiding-card');
                                if (moreBtn) moreBtn.classList.add('hidden');
                                if (actionLink) actionLink.classList.add('hidden');
                                typeOrSetText(msg, true);

                                setTimeout(() => {
                                    flag.remove();
                                    rivalKart.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.5)' }], { duration: 280, fill: 'forwards' });
                                    setTimeout(() => rivalKart.remove(), 300);
                                    const backFab = ragFab.getBoundingClientRect();
                                    const retT0 = performance.now();
                                    const retDur = 360;
                                    const curLeft = parseFloat(kart.style.left);
                                    const curTop = parseFloat(kart.style.top);
                                    const stepReturn = (now3) => {
                                        const t3 = Math.min(1, (now3 - retT0) / retDur);
                                        const ease3 = 1 - Math.pow(1 - t3, 2);
                                        kart.style.left = `${(curLeft + ((backFab.left + 9) - curLeft) * ease3).toFixed(1)}px`;
                                        kart.style.top = `${(curTop + ((backFab.top + 9) - curTop) * ease3).toFixed(1)}px`;
                                        kart.style.transform = `rotate(${((1 - ease3) * 10).toFixed(1)}deg)`;
                                        if (t3 < 1) {
                                            requestAnimationFrame(stepReturn);
                                        } else {
                                            kart.remove();
                                            ragFab.classList.remove('is-kart-racing');
                                            isKartBusy = false;
                                            kartCooldownUntil = Date.now() + 2000;
                                            hideTimer = setTimeout(() => {
                                                if (!isMouseOnBubble && !currentCardKey) hideBubble();
                                            }, 2200);
                                            resetIdle();
                                        }
                                    };
                                    requestAnimationFrame(stepReturn);
                                }, 320);
                            }
                        };
                        requestAnimationFrame(stepLap);
                    }, 580);
                }
            };
            requestAnimationFrame(stepEntry);
        };

        videoGamesCard.addEventListener('mouseenter', () => {
            isHoveringMario = true;
            startKartRace();
        });
        videoGamesCard.addEventListener('mouseleave', () => {
            isHoveringMario = false;
        });
        videoGamesCard.addEventListener('touchstart', () => {
            isHoveringMario = false;
            startKartRace();
        }, { passive: true });
    }

    // ========================================================================
    // TERRAIN DE TENNIS SUR LA CARTE "SPORT" (2 JOUEURS + BOUCLE AU SURVOL)
    // ========================================================================
    const sportTitle = document.querySelector('[data-translate="interest-sports-title"]');
    const sportCard = sportTitle ? sportTitle.closest('.interest-card') : null;

    if (sportCard) {
        let isTennisBusy = false;
        let isHoveringSport = false;
        let tennisCooldownUntil = 0;

        const createTennisPlayerEl = (isRival = false) => {
            const el = document.createElement('div');
            el.className = 'rag-tennis-player';
            el.setAttribute('aria-hidden', 'true');
            const bandCol = isRival ? '#22c55e' : (document.body.classList.contains('dark-theme') ? '#38bdf8' : '#ef4444');
            const racketX = isRival ? 4 : 36;
            el.innerHTML = `<svg viewBox="0 0 46 46" width="42" height="42" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="11" y="12" width="24" height="19" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.8"/>
                <rect x="14" y="15" width="18" height="12" rx="4" fill="#090d16"/>
                <rect x="17" y="18" width="4" height="5" rx="2" fill="#ffffff"/>
                <rect x="25" y="18" width="4" height="5" rx="2" fill="#ffffff"/>
                <rect x="11" y="12" width="24" height="4" rx="2" fill="${bandCol}"/>
                <line x1="${isRival ? 12 : 34}" y1="29" x2="${racketX}" y2="23" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
                <ellipse cx="${racketX}" cy="17" rx="5.5" ry="7" fill="rgba(255,255,255,0.16)" stroke="${bandCol}" stroke-width="1.8"/>
            </svg>`;
            return el;
        };

        const createCourtOverlay = () => {
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('class', 'rag-tennis-court-overlay');
            svg.setAttribute('viewBox', '0 0 200 120');
            svg.setAttribute('preserveAspectRatio', 'none');
            svg.setAttribute('aria-hidden', 'true');
            svg.innerHTML = `
                <rect x="8" y="8" width="184" height="104" rx="4" stroke="rgba(255,255,255,0.85)" stroke-width="2" fill="none"/>
                <line x1="8" y1="22" x2="192" y2="22" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>
                <line x1="8" y1="98" x2="192" y2="98" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>
                <line x1="52" y1="22" x2="52" y2="98" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>
                <line x1="148" y1="22" x2="148" y2="98" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>
                <line x1="52" y1="60" x2="148" y2="60" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>
                <line x1="100" y1="4" x2="100" y2="116" stroke="#ffffff" stroke-width="2.6" stroke-dasharray="4 3"/>
            `;
            return svg;
        };

        const startTennisMatch = () => {
            if (isTennisBusy || Date.now() < tennisCooldownUntil || isBlockedByOverlay() || isReadingCv || isInFooter || isSocialVisiting) return;
            isTennisBusy = true;

            if (isSleeping) {
                isSleeping = false;
                ragFab.classList.remove('is-sleeping', 'is-yawning');
            }
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(cardHoverTimer);
            clearTimeout(cardLeaveTimer);

            const msg = getLang() === 'en' ? "Game, set, and match!" : "Jeu, set et match !";
            sportCard.classList.add('is-tennis-court');
            const courtSvg = createCourtOverlay();
            sportCard.appendChild(courtSvg);

            ragFab.classList.add('is-tennis-playing');
            const p1 = createTennisPlayerEl(false);
            const p2 = createTennisPlayerEl(true);
            const ball = document.createElement('span');
            ball.className = 'rag-tennis-ball';
            ball.setAttribute('aria-hidden', 'true');

            const cRect0 = sportCard.getBoundingClientRect();
            const p1X = cRect0.left + 12;
            const p2X = cRect0.right - 54;
            const midY = cRect0.top + cRect0.height / 2 - 21;

            if (isReducedMotion()) {
                p1.style.left = `${p1X.toFixed(1)}px`;
                p1.style.top = `${midY.toFixed(1)}px`;
                p2.style.left = `${p2X.toFixed(1)}px`;
                p2.style.top = `${midY.toFixed(1)}px`;
                ball.style.left = `${(cRect0.left + cRect0.width / 2 - 6).toFixed(1)}px`;
                ball.style.top = `${(cRect0.top + cRect0.height / 2 - 6).toFixed(1)}px`;
                document.body.append(p1, p2, ball);

                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                typeOrSetText(msg, false);

                setTimeout(() => {
                    p1.remove();
                    p2.remove();
                    ball.remove();
                    courtSvg.remove();
                    sportCard.classList.remove('is-tennis-court');
                    ragFab.classList.remove('is-tennis-playing');
                    hideBubble();
                    isTennisBusy = false;
                    tennisCooldownUntil = Date.now() + 2000;
                }, 2500);
                return;
            }

            const fabRect = ragFab.getBoundingClientRect();
            p1.style.left = `${(fabRect.left + 10).toFixed(1)}px`;
            p1.style.top = `${(fabRect.top + 10).toFixed(1)}px`;
            p2.style.left = `${p2X.toFixed(1)}px`;
            p2.style.top = `${midY.toFixed(1)}px`;
            p2.style.opacity = '0';
            ball.style.opacity = '0';
            document.body.append(p1, p2, ball);
            p2.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, fill: 'forwards' });

            const flyInT0 = performance.now();
            const flyInDur = 360;
            const stepEnter = (now) => {
                const t = Math.min(1, (now - flyInT0) / flyInDur);
                const ease = 1 - Math.pow(1 - t, 2);
                const cRect = sportCard.getBoundingClientRect();
                const targetX = cRect.left + 12;
                const targetY = cRect.top + cRect.height / 2 - 21;
                p1.style.left = `${((fabRect.left + 10) + (targetX - (fabRect.left + 10)) * ease).toFixed(1)}px`;
                p1.style.top = `${((fabRect.top + 10) + (targetY - (fabRect.top + 10)) * ease).toFixed(1)}px`;
                if (t < 1) {
                    requestAnimationFrame(stepEnter);
                } else {
                    ball.style.opacity = '1';
                    let rallyStart = performance.now();
                    let minRalliesDone = false;
                    setTimeout(() => { minRalliesDone = true; }, 1400);

                    const stepRally = (now2) => {
                        const cRect = sportCard.getBoundingClientRect();
                        const elapsed = (now2 - rallyStart) / 1000;
                        const cycle = (elapsed % 1.3);
                        const goingRight = cycle < 0.65;
                        const segT = goingRight ? (cycle / 0.65) : ((cycle - 0.65) / 0.65);

                        const x1 = cRect.left + 12;
                        const x2 = cRect.right - 54;
                        const yMin = cRect.top + 16;
                        const yMax = cRect.bottom - 56;
                        const ySpan = Math.max(12, yMax - yMin);
                        const p1Y = yMin + ySpan * (0.5 + 0.35 * Math.sin(elapsed * 2.8));
                        const p2Y = yMin + ySpan * (0.5 + 0.35 * Math.cos(elapsed * 2.5));

                        p1.style.left = `${x1.toFixed(1)}px`;
                        p1.style.top = `${p1Y.toFixed(1)}px`;
                        p2.style.left = `${x2.toFixed(1)}px`;
                        p2.style.top = `${p2Y.toFixed(1)}px`;

                        const bxStart = goingRight ? (x1 + 36) : (x2 + 2);
                        const bxEnd = goingRight ? (x2 + 2) : (x1 + 36);
                        const byStart = goingRight ? (p1Y + 14) : (p2Y + 14);
                        const byEnd = goingRight ? (p2Y + 14) : (p1Y + 14);
                        const bx = bxStart + (bxEnd - bxStart) * segT;
                        const by = byStart + (byEnd - byStart) * segT - Math.sin(segT * Math.PI) * 24;
                        ball.style.left = `${(bx - 6).toFixed(1)}px`;
                        ball.style.top = `${(by - 6).toFixed(1)}px`;

                        const shouldContinue = isHoveringSport || !minRalliesDone;
                        if (shouldContinue && !isBlockedByOverlay() && !isReadingCv && !isInFooter) {
                            requestAnimationFrame(stepRally);
                        } else {
                            ball.remove();
                            p2.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
                            setTimeout(() => p2.remove(), 250);
                            courtSvg.style.opacity = '0';
                            setTimeout(() => {
                                courtSvg.remove();
                                sportCard.classList.remove('is-tennis-court');
                            }, 850);

                            clearTimeout(hideTimer);
                            currentVisibleKey = null;
                            currentCardKey = null;
                            bubble.classList.remove('hidden', 'is-avoiding-card');
                            if (moreBtn) moreBtn.classList.add('hidden');
                            if (actionLink) actionLink.classList.add('hidden');
                            typeOrSetText(msg, true);

                            const backFab = ragFab.getBoundingClientRect();
                            const curX = parseFloat(p1.style.left);
                            const curY = parseFloat(p1.style.top);
                            const retT0 = performance.now();
                            const stepRet = (now3) => {
                                const t3 = Math.min(1, (now3 - retT0) / 360);
                                const ease3 = 1 - Math.pow(1 - t3, 2);
                                p1.style.left = `${(curX + ((backFab.left + 10) - curX) * ease3).toFixed(1)}px`;
                                p1.style.top = `${(curY + ((backFab.top + 10) - curY) * ease3).toFixed(1)}px`;
                                if (t3 < 1) {
                                    requestAnimationFrame(stepRet);
                                } else {
                                    p1.remove();
                                    ragFab.classList.remove('is-tennis-playing');
                                    isTennisBusy = false;
                                    tennisCooldownUntil = Date.now() + 2000;
                                    hideTimer = setTimeout(() => {
                                        if (!isMouseOnBubble && !currentCardKey) hideBubble();
                                    }, 2200);
                                    resetIdle();
                                }
                            };
                            requestAnimationFrame(stepRet);
                        }
                    };
                    requestAnimationFrame(stepRally);
                }
            };
            requestAnimationFrame(stepEnter);
        };

        sportCard.addEventListener('mouseenter', () => {
            isHoveringSport = true;
            startTennisMatch();
        });
        sportCard.addEventListener('mouseleave', () => {
            isHoveringSport = false;
        });
        sportCard.addEventListener('touchstart', () => {
            isHoveringSport = false;
            startTennisMatch();
        }, { passive: true });
    }

    // ========================================================================
    // PROF & PETITS ÉLÈVES DANS L'ÉGLISE SUR LA CARTE "BÉNÉVOLAT"
    // ========================================================================
    const volTitle = document.querySelector('[data-translate="interest-volunteering-title"]');
    const volCard = volTitle ? volTitle.closest('.interest-card') : null;

    if (volCard) {
        let isVolBusy = false;
        let isHoveringVol = false;
        let volCooldownUntil = 0;

        const createTeacherEl = () => {
            const el = document.createElement('div');
            el.className = 'rag-volunteer-actor';
            el.style.width = '44px';
            el.style.height = '44px';
            el.setAttribute('aria-hidden', 'true');
            const accent = document.body.classList.contains('dark-theme') ? '#38bdf8' : '#ef4444';
            el.innerHTML = `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="11" y="10" width="26" height="20" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.8"/>
                <rect x="15" y="14" width="18" height="12" rx="4" fill="#090d16"/>
                <rect x="17" y="17" width="5" height="5" rx="2" stroke="#ffffff" stroke-width="1.4" fill="rgba(255,255,255,0.15)"/>
                <rect x="26" y="17" width="5" height="5" rx="2" stroke="#ffffff" stroke-width="1.4" fill="rgba(255,255,255,0.15)"/>
                <line x1="22" y1="19.5" x2="26" y2="19.5" stroke="#ffffff" stroke-width="1.3"/>
                <polygon points="24,31 21,35 24,43 27,35" fill="${accent}" stroke="#ffffff" stroke-width="1"/>
                <line x1="34" y1="30" x2="45" y2="20" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
            </svg>`;
            return el;
        };

        const createKidEl = (col) => {
            const el = document.createElement('div');
            el.className = 'rag-volunteer-actor';
            el.style.width = '24px';
            el.style.height = '24px';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="5" y="7" width="18" height="14" rx="5" fill="#1e293b" stroke="#ffffff" stroke-width="1.6"/>
                <rect x="8" y="10" width="12" height="8" rx="3" fill="#090d16"/>
                <circle cx="11.5" cy="14" r="1.5" fill="${col}"/>
                <circle cx="16.5" cy="14" r="1.5" fill="${col}"/>
                <line x1="23" y1="14" x2="26" y2="6" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
            </svg>`;
            return el;
        };

        const startVolunteerClass = () => {
            if (isVolBusy || Date.now() < volCooldownUntil || isBlockedByOverlay() || isReadingCv || isInFooter || isSocialVisiting) return;
            isVolBusy = true;

            if (isSleeping) {
                isSleeping = false;
                ragFab.classList.remove('is-sleeping', 'is-yawning');
            }
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(cardHoverTimer);
            clearTimeout(cardLeaveTimer);

            const msg = getLang() === 'en' ? "Sharing and helping is precious!" : "Transmettre et aider, c'est précieux !";

            ragFab.classList.add('is-volunteer-teaching');
            const teacher = createTeacherEl();
            const kidColors = ['#fde047', '#38bdf8', '#f472b6'];
            const kids = kidColors.map((c) => createKidEl(c));

            const cRect0 = volCard.getBoundingClientRect();
            const tTargetX = cRect0.left + 16;
            const tTargetY = cRect0.bottom - 54;

            if (isReducedMotion()) {
                teacher.style.left = `${tTargetX.toFixed(1)}px`;
                teacher.style.top = `${tTargetY.toFixed(1)}px`;
                document.body.appendChild(teacher);
                kids.forEach((k, i) => {
                    k.style.left = `${(cRect0.right - 96 + i * 28).toFixed(1)}px`;
                    k.style.top = `${(cRect0.bottom - 34).toFixed(1)}px`;
                    document.body.appendChild(k);
                });

                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                typeOrSetText(msg, false);

                setTimeout(() => {
                    teacher.remove();
                    kids.forEach((k) => k.remove());
                    ragFab.classList.remove('is-volunteer-teaching');
                    hideBubble();
                    isVolBusy = false;
                    volCooldownUntil = Date.now() + 2000;
                }, 2500);
                return;
            }

            const fabRect = ragFab.getBoundingClientRect();
            teacher.style.left = `${(fabRect.left + 10).toFixed(1)}px`;
            teacher.style.top = `${(fabRect.top + 10).toFixed(1)}px`;
            document.body.appendChild(teacher);
            kids.forEach((k, i) => {
                k.style.left = `${(cRect0.right - 96 + i * 28).toFixed(1)}px`;
                k.style.top = `${(cRect0.bottom - 34).toFixed(1)}px`;
                k.style.opacity = '0';
                document.body.appendChild(k);
                k.animate([{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: i * 80, fill: 'forwards' });
            });

            const flyInT0 = performance.now();
            const flyInDur = 360;
            const stepEnter = (now) => {
                const t = Math.min(1, (now - flyInT0) / flyInDur);
                const ease = 1 - Math.pow(1 - t, 2);
                const cRect = volCard.getBoundingClientRect();
                const tx = cRect.left + 16;
                const ty = cRect.bottom - 54;
                teacher.style.left = `${((fabRect.left + 10) + (tx - (fabRect.left + 10)) * ease).toFixed(1)}px`;
                teacher.style.top = `${((fabRect.top + 10) + (ty - (fabRect.top + 10)) * ease).toFixed(1)}px`;
                if (t < 1) {
                    requestAnimationFrame(stepEnter);
                } else {
                    const classT0 = performance.now();
                    let minDone = false;
                    let lastSpark = 0;
                    setTimeout(() => { minDone = true; }, 1600);

                    const stepClass = (now2) => {
                        const cRect = volCard.getBoundingClientRect();
                        const elapsed = (now2 - classT0) / 1000;
                        const tx = cRect.left + 16;
                        const ty = cRect.bottom - 54;
                        teacher.style.left = `${tx.toFixed(1)}px`;
                        teacher.style.top = `${(ty + Math.sin(elapsed * 4) * 2.5).toFixed(1)}px`;
                        teacher.style.transform = `rotate(${(Math.sin(elapsed * 3) * 6).toFixed(1)}deg)`;

                        kids.forEach((k, i) => {
                            k.style.left = `${(cRect.right - 96 + i * 28).toFixed(1)}px`;
                            k.style.top = `${(cRect.bottom - 34 + Math.sin(elapsed * 5 + i * 1.4) * 3).toFixed(1)}px`;
                        });

                        if (now2 - lastSpark > 520) {
                            lastSpark = now2;
                            const sp = document.createElement('span');
                            sp.className = 'rag-volunteer-spark';
                            sp.textContent = ['♥', '✦', '!', '?'][Math.floor(Math.random() * 4)];
                            const rk = kids[Math.floor(Math.random() * kids.length)].getBoundingClientRect();
                            sp.style.left = `${(rk.left + 8).toFixed(1)}px`;
                            sp.style.top = `${(rk.top - 6).toFixed(1)}px`;
                            sp.style.setProperty('--sx', `${((Math.random() - 0.5) * 14).toFixed(1)}px`);
                            sp.style.setProperty('--sy', '-20px');
                            document.body.appendChild(sp);
                            setTimeout(() => sp.remove(), 860);
                        }

                        if ((isHoveringVol || !minDone) && !isBlockedByOverlay() && !isReadingCv && !isInFooter) {
                            requestAnimationFrame(stepClass);
                        } else {
                            kids.forEach((k) => {
                                k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
                                setTimeout(() => k.remove(), 250);
                            });

                            clearTimeout(hideTimer);
                            currentVisibleKey = null;
                            currentCardKey = null;
                            bubble.classList.remove('hidden', 'is-avoiding-card');
                            if (moreBtn) moreBtn.classList.add('hidden');
                            if (actionLink) actionLink.classList.add('hidden');
                            typeOrSetText(msg, true);

                            const backFab = ragFab.getBoundingClientRect();
                            const curX = parseFloat(teacher.style.left);
                            const curY = parseFloat(teacher.style.top);
                            const retT0 = performance.now();
                            const stepRet = (now3) => {
                                const t3 = Math.min(1, (now3 - retT0) / 360);
                                const ease3 = 1 - Math.pow(1 - t3, 2);
                                teacher.style.left = `${(curX + ((backFab.left + 10) - curX) * ease3).toFixed(1)}px`;
                                teacher.style.top = `${(curY + ((backFab.top + 10) - curY) * ease3).toFixed(1)}px`;
                                teacher.style.transform = 'rotate(0deg)';
                                if (t3 < 1) {
                                    requestAnimationFrame(stepRet);
                                } else {
                                    teacher.remove();
                                    ragFab.classList.remove('is-volunteer-teaching');
                                    isVolBusy = false;
                                    volCooldownUntil = Date.now() + 2000;
                                    hideTimer = setTimeout(() => {
                                        if (!isMouseOnBubble && !currentCardKey) hideBubble();
                                    }, 2200);
                                    resetIdle();
                                }
                            };
                            requestAnimationFrame(stepRet);
                        }
                    };
                    requestAnimationFrame(stepClass);
                }
            };
            requestAnimationFrame(stepEnter);
        };

        volCard.addEventListener('mouseenter', () => {
            isHoveringVol = true;
            startVolunteerClass();
        });
        volCard.addEventListener('mouseleave', () => {
            isHoveringVol = false;
        });
        volCard.addEventListener('touchstart', () => {
            isHoveringVol = false;
            startVolunteerClass();
        }, { passive: true });
    }

    // ========================================================================
    // BULLES PRÉCISES AU SURVOL DES CASES DE LA SECTION CONTACT (#contact)
    // ========================================================================
    const contactItems = document.querySelectorAll('#contact .contact-info .contact-item');
    if (contactItems.length) {
        const CONTACT_ITEM_MSGS = {
            'contact-info-email': {
                fr: "Écrivez-lui à antonsteve05@gmail.com !",
                en: "Email him at antonsteve05@gmail.com!"
            },
            'contact-info-phone': {
                fr: "Appelez-le au 06 52 04 59 92 !",
                en: "Call him at 06 52 04 59 92!"
            },
            'contact-info-location': {
                fr: "Il habite en région parisienne (Paris, Île-de-France) !",
                en: "He lives in the Paris region (Paris, Île-de-France)!"
            },
            'contact-info-linkedin': {
                fr: "Retrouvez son parcours sur LinkedIn : linkedin.com/in/ansteve !",
                en: "Check out his profile on LinkedIn: linkedin.com/in/ansteve!"
            },
            'contact-info-github': {
                fr: "Explorez ses dépôts sur GitHub : github.com/an-Steve !",
                en: "Explore his repositories on GitHub: github.com/an-Steve!"
            }
        };

        let contactItemTimer = null;
        contactItems.forEach((item) => {
            const labelEl = item.querySelector('[data-translate]');
            const key = labelEl ? labelEl.getAttribute('data-translate') : '';
            const entry = CONTACT_ITEM_MSGS[key];
            if (!entry) return;

            item.addEventListener('mouseenter', () => {
                if (isTouchOrMobile() || guideMuted || isBlockedByOverlay() || isReadingCv || isInFooter || isSocialVisiting) return;
                clearTimeout(contactItemTimer);
                contactItemTimer = setTimeout(() => {
                    if (isBlockedByOverlay() || isReadingCv || isInFooter) return;
                    if (isSleeping) {
                        isSleeping = false;
                        ragFab.classList.remove('is-sleeping', 'is-yawning');
                    }
                    clearTimeout(idleSleepTimer);
                    clearTimeout(contactNextTimer);
                    clearTimeout(hideTimer);
                    currentVisibleKey = null;
                    currentCardKey = null;
                    currentCardQuestion = '';
                    contactBubbleActive = false;
                    bubble.classList.remove('is-avoiding-card');
                    if (moreBtn) moreBtn.classList.add('hidden');
                    if (actionLink) actionLink.classList.add('hidden');
                    bubble.classList.remove('hidden');
                    typeOrSetText(getLang() === 'en' ? entry.en : entry.fr, !isReducedMotion());
                }, 150);
            });

            item.addEventListener('mouseleave', () => {
                if (isTouchOrMobile()) return;
                clearTimeout(contactItemTimer);
                hideBubble();
            });
        });
    }

    // ========================================================================
    // 1. SCAN IA SUR .about-photo + TOQUE UNIVERSITAIRE PARIS 8
    // ========================================================================
    const aboutPhoto = document.querySelector('#about .about-photo');
    if (aboutPhoto) {
        aboutPhoto.addEventListener('mouseenter', () => {
            if (isTouchOrMobile() || guideMuted || isBlockedByOverlay() || isReadingCv || isInFooter) return;
            if (isSleeping) {
                isSleeping = false;
                ragFab.classList.remove('is-sleeping', 'is-yawning');
            }
            aboutPhoto.classList.add('is-ai-scanning');
            clearTimeout(hideTimer);
            currentVisibleKey = null;
            currentCardKey = null;
            bubble.classList.remove('hidden', 'is-avoiding-card');
            if (moreBtn) moreBtn.classList.add('hidden');
            if (actionLink) actionLink.classList.add('hidden');
            typeOrSetText(
                getLang() === 'en'
                    ? "Profile detected: Steve • Master's in AI & Big Data • 100% motivated!"
                    : "Profil détecté : Steve • Master 2 IA & Big Data • 100 % motivé !",
                !isReducedMotion()
            );
        });
        aboutPhoto.addEventListener('mouseleave', () => {
            aboutPhoto.classList.remove('is-ai-scanning');
            if (!isMouseOnBubble) hideBubble();
        });
    }

    document.querySelectorAll('[data-translate="formation-licence-school"], [data-translate="formation-master-school"]').forEach((schoolEl) => {
        schoolEl.addEventListener('mouseenter', () => {
            if (isTouchOrMobile() || guideMuted || isBlockedByOverlay() || isReadingCv || isInFooter) return;
            if (isSleeping) {
                isSleeping = false;
                ragFab.classList.remove('is-sleeping', 'is-yawning');
            }
            ragFab.classList.add('is-grad-cap');
            clearTimeout(hideTimer);
            currentVisibleKey = null;
            currentCardKey = null;
            bubble.classList.remove('hidden', 'is-avoiding-card');
            if (moreBtn) moreBtn.classList.add('hidden');
            if (actionLink) actionLink.classList.add('hidden');
            typeOrSetText(
                getLang() === 'en'
                    ? "Université Paris 8: Master's in AI & Big Data!"
                    : "Université Paris 8 : Master 2 IA & Big Data !",
                !isReducedMotion()
            );
        });
        schoolEl.addEventListener('mouseleave', () => {
            ragFab.classList.remove('is-grad-cap');
            if (!isMouseOnCard && !isMouseOnBubble) hideBubble();
        });
    });

    // ========================================================================
    // 2. BARRE DE RECHERCHE COMPÉTENCES (#skillsSearchInput) -> BLOC-NOTES
    // ========================================================================
    const skillsSearchInput = document.getElementById('skillsSearchInput');
    if (skillsSearchInput) {
        let searchNoteTimer = null;
        let searchBubbleTimer = null;
        skillsSearchInput.addEventListener('input', () => {
            clearTimeout(searchNoteTimer);
            clearTimeout(searchBubbleTimer);
            const q = (skillsSearchInput.value || '').trim();
            if (!q) {
                ragFab.classList.remove('is-skills-notepad');
                hideBubble();
                return;
            }
            searchNoteTimer = setTimeout(() => {
                if (guideMuted || isBlockedByOverlay() || isReadingCv || isInFooter) return;
                if (isSleeping) {
                    isSleeping = false;
                    ragFab.classList.remove('is-sleeping', 'is-yawning');
                }
                const visibleTools = document.querySelectorAll('#skillsGrid .skill-category-v2:not(#personalSkillsCard) .skill-item:not([hidden]):not(.is-hidden), #skillsGrid .skill-category-v2:not(#personalSkillsCard) .skill-tag:not([hidden]):not(.is-hidden), #skillsGrid .skill-category-v2:not(#personalSkillsCard) .skill-pill:not([hidden]):not(.is-hidden)');
                const count = visibleTools.length;
                ragFab.classList.add('is-skills-notepad');
                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                const en = getLang() === 'en';
                const msg = count === 0
                    ? (en ? "No tools found…" : "Aucun outil trouvé…")
                    : (en ? `${count} tool${count > 1 ? 's' : ''} found!` : `${count} outil${count > 1 ? 's' : ''} trouvé${count > 1 ? 's' : ''} !`);
                typeOrSetText(msg, !isReducedMotion());
                searchBubbleTimer = setTimeout(() => {
                    ragFab.classList.remove('is-skills-notepad');
                    if (!isMouseOnBubble) hideBubble();
                }, 2600);
            }, 180);
        });
    }

    // ========================================================================
    // 3. FORMULAIRE DE CONTACT : HOCHEMENT + ENVELOPPE VOLANTE À L'ENVOI
    // ========================================================================
    const contactFormEl = document.querySelector('#contact .contact-form');
    if (contactFormEl) {
        let nodTimer = null;
        contactFormEl.querySelectorAll('input, textarea').forEach((field) => {
            field.addEventListener('input', () => {
                if (isBlockedByOverlay() || isReadingCv || isInFooter) return;
                if (isSleeping) {
                    isSleeping = false;
                    ragFab.classList.remove('is-sleeping', 'is-yawning');
                }
                ragFab.classList.add('is-form-nodding');
                clearTimeout(nodTimer);
                nodTimer = setTimeout(() => ragFab.classList.remove('is-form-nodding'), 900);
            });
        });

        contactFormEl.addEventListener('submit', () => {
            if (guideMuted || isBlockedByOverlay() || isReadingCv || isInFooter) return;
            const sendBtn = contactFormEl.querySelector('button[type="submit"]');
            const msg = getLang() === 'en' ? "Message received, I'll pass it on!" : "Message bien reçu, je lui transmets !";
            if (isReducedMotion() || !sendBtn) {
                clearTimeout(hideTimer);
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                typeOrSetText(msg, false);
                return;
            }
            const sRect = sendBtn.getBoundingClientRect();
            const fRect = ragFab.getBoundingClientRect();
            const plane = document.createElement('div');
            plane.className = 'rag-contact-fly-plane';
            plane.setAttribute('aria-hidden', 'true');
            plane.style.left = `${(sRect.left + sRect.width / 2 - 14).toFixed(1)}px`;
            plane.style.top = `${(sRect.top + sRect.height / 2 - 14).toFixed(1)}px`;
            plane.innerHTML = `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 14 L25 4 L17 24 L13 16 Z" fill="#fde047" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
            document.body.appendChild(plane);

            const dx = (fRect.left + fRect.width / 2) - (sRect.left + sRect.width / 2);
            const dy = (fRect.top + fRect.height / 2) - (sRect.top + sRect.height / 2);
            const anim = plane.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.65)`, opacity: 0.9 }
            ], { duration: 680, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
            anim.onfinish = () => {
                plane.remove();
                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                typeOrSetText(msg, true);
                hideTimer = setTimeout(() => {
                    if (!isMouseOnBubble) hideBubble();
                }, 4000);
            };
        });
    }

    // (Thales & Capgemini utilisent leurs scènes dédiées en bas d'initRagGuide)

    // ========================================================================
    // CENTRE D'AIDE : GROS ROBOT BLANC À GAUCHE + RÉACTION À CHAQUE BOUTON
    // ========================================================================
    const aiHelpPalette = document.getElementById('aiHelpPalette');
    const aiHelpRobot = document.getElementById('aiHelpRobotStage');
    const aiHelpRobotBubble = document.getElementById('aiHelpRobotBubble');

    if (aiHelpPalette && aiHelpRobot && aiHelpRobotBubble) {
        const HELP_REACTION_CLASSES = [
            'is-help-wave', 'is-help-sparkle', 'is-help-spin',
            'is-help-shrink', 'is-help-grow', 'is-help-bounce',
            'is-help-tile', 'is-help-nav', 'is-help-link',
            'is-help-contrast', 'is-help-dyslexia', 'is-help-reduced',
            'is-help-theme', 'is-help-theme-moon', 'is-help-theme-sun',
            'is-help-lang-en', 'is-help-lang-fr', 'is-help-reading',
            'is-help-fullscreen'
        ];
        const getHelpDefaultMsg = () => getLang() === 'en' ? 'Need a hand?' : "Besoin d'un coup de main ?";

        const resetHelpRobot = () => {
            aiHelpRobot.classList.remove(...HELP_REACTION_CLASSES);
            aiHelpRobotBubble.textContent = getHelpDefaultMsg();
        };

        const reactHelpRobot = (target) => {
            if (!target) return;
            const en = getLang() === 'en';
            aiHelpRobot.classList.remove(...HELP_REACTION_CLASSES);

            if (target.id === 'aiHelpClose') {
                aiHelpRobot.classList.add('is-help-wave');
                aiHelpRobotBubble.textContent = en ? 'See you soon!' : 'À bientôt !';
                return;
            }
            if (target.id === 'aiHelpAssistantBtn') {
                aiHelpRobot.classList.add('is-help-sparkle');
                aiHelpRobotBubble.textContent = en ? 'Ask me anything!' : 'Posez-moi vos questions !';
                return;
            }
            if (target.id === 'aiHelpResetAll') {
                aiHelpRobot.classList.add('is-help-spin');
                aiHelpRobotBubble.textContent = en ? 'Start from scratch?' : 'On repart à zéro ?';
                return;
            }
            if (target.classList.contains('ai-help-zoom-btn')) {
                const txt = (target.textContent || '').trim();
                if (txt === 'A-') {
                    aiHelpRobot.classList.add('is-help-shrink');
                    aiHelpRobotBubble.textContent = en ? "I'm shrinking tiny!" : 'Je deviens minuscule !';
                } else if (txt === 'A+') {
                    aiHelpRobot.classList.add('is-help-grow');
                    aiHelpRobotBubble.textContent = en ? "Look, I'm giant!" : 'Me voilà géant !';
                } else {
                    aiHelpRobot.classList.add('is-help-bounce');
                    aiHelpRobotBubble.textContent = en ? 'Good as new!' : 'Comme neuf !';
                }
                return;
            }
            if (target.classList.contains('ai-help-tile')) {
                const rawLabel = (target.querySelector('.ai-help-tile-label') || target).textContent.trim().toLowerCase();
                if (rawLabel.includes('contraste') || rawLabel.includes('contrast')) {
                    aiHelpRobot.classList.add('is-help-contrast');
                    aiHelpRobotBubble.textContent = en ? 'Mwahahaha! Maximum contrast!' : 'Mouahaha ! Contraste maximal !';
                } else if (rawLabel.includes('police') || rawLabel.includes('readable') || rawLabel.includes('dyslex')) {
                    aiHelpRobot.classList.add('is-help-dyslexia');
                    aiHelpRobotBubble.textContent = en ? 'Readable for everyone!' : 'Lisible pour tous !';
                } else if (rawLabel.includes('animation') || rawLabel.includes('motion')) {
                    aiHelpRobot.classList.add('is-help-reduced');
                    aiHelpRobotBubble.textContent = en ? 'Shh, calming down.' : 'Chut je me calme.';
                } else if (rawLabel.includes('thème') || rawLabel.includes('theme')) {
                    const isDarkNow = document.body.classList.contains('dark-theme');
                    aiHelpRobot.classList.add('is-help-theme', isDarkNow ? 'is-help-theme-sun' : 'is-help-theme-moon');
                    aiHelpRobotBubble.textContent = en ? 'New vibe?' : 'Nouvelle ambiance ?';
                } else if (rawLabel.includes('langue') || rawLabel.includes('language')) {
                    if (en) {
                        aiHelpRobot.classList.add('is-help-lang-fr');
                        aiHelpRobotBubble.textContent = 'Bonjour !';
                    } else {
                        aiHelpRobot.classList.add('is-help-lang-en');
                        aiHelpRobotBubble.textContent = 'Hello!';
                    }
                } else if (rawLabel.includes('lecture') || rawLabel.includes('reading')) {
                    aiHelpRobot.classList.add('is-help-reading');
                    aiHelpRobotBubble.textContent = en ? 'Quiet time for reading.' : 'Au calme pour lire.';
                } else if (rawLabel.includes('plein écran') || rawLabel.includes('fullscreen')) {
                    aiHelpRobot.classList.add('is-help-fullscreen');
                    aiHelpRobotBubble.textContent = en ? 'Full screen!' : 'En grand !';
                } else {
                    const label = (target.querySelector('.ai-help-tile-label') || target).textContent.trim();
                    aiHelpRobot.classList.add('is-help-tile');
                    aiHelpRobotBubble.textContent = label || (en ? 'Display option!' : 'Option d’affichage !');
                }
                return;
            }
            if (target.classList.contains('ai-help-chip')) {
                const label = (target.textContent || '').trim();
                const shortSign = label.replace(/^(aller à|aller vers|go to)\s+/i, '').trim() || label;
                const signEl = document.getElementById('aiHelpSignText');
                if (signEl) signEl.textContent = shortSign;
                aiHelpRobot.classList.add('is-help-nav');
                aiHelpRobotBubble.textContent = en ? `Go to ${shortSign}!` : `Aller vers ${shortSign} !`;
                return;
            }
            if (target.classList.contains('ai-help-link') || target.closest('.ai-help-links-list')) {
                const label = (target.textContent || '').trim();
                const iconEl = target.querySelector('i');
                const devIcon = document.getElementById('aiHelpDeviceIcon');
                if (devIcon) {
                    const low = label.toLowerCase();
                    if (iconEl && iconEl.className) {
                        devIcon.className = iconEl.className;
                    } else if (low.includes('github')) {
                        devIcon.className = 'fa-brands fa-github';
                    } else if (low.includes('linkedin')) {
                        devIcon.className = 'fa-brands fa-linkedin-in';
                    } else if (low.includes('mail') || low.includes('email')) {
                        devIcon.className = 'fa-solid fa-envelope';
                    } else if (low.includes('cv') || low.includes('pdf')) {
                        devIcon.className = 'fa-solid fa-file-pdf';
                    } else {
                        devIcon.className = 'fa-solid fa-mobile-screen';
                    }
                }
                aiHelpRobot.classList.add('is-help-link');
                aiHelpRobotBubble.textContent = en ? `Open ${label}!` : `Ouvrir ${label} !`;
            }
        };

        const HELP_BTN_SELECTOR = '#aiHelpClose, #aiHelpAssistantBtn, #aiHelpResetAll, .ai-help-zoom-btn, .ai-help-tile, .ai-help-chip, .ai-help-link, .ai-help-links-list button, .ai-help-links-list a';
        aiHelpPalette.addEventListener('mouseover', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(HELP_BTN_SELECTOR) : null;
            if (btn) reactHelpRobot(btn);
        });
        aiHelpPalette.addEventListener('focusin', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(HELP_BTN_SELECTOR) : null;
            if (btn) reactHelpRobot(btn);
        });
        aiHelpPalette.addEventListener('touchstart', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(HELP_BTN_SELECTOR) : null;
            if (btn) reactHelpRobot(btn);
        }, { passive: true });
        aiHelpPalette.addEventListener('click', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(HELP_BTN_SELECTOR) : null;
            if (btn && btn.id !== 'aiHelpClose') {
                setTimeout(() => {
                    if (!aiHelpPalette.classList.contains('hidden')) {
                        aiHelpRobotBubble.textContent = getLang() === 'en' ? 'Done!' : "C'est fait !";
                    }
                }, 40);
            }
        });
        aiHelpPalette.addEventListener('mouseout', (e) => {
            const leavingBtn = e.target && e.target.closest ? e.target.closest(HELP_BTN_SELECTOR) : null;
            const nextBtn = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(HELP_BTN_SELECTOR) : null;
            if (leavingBtn && !nextBtn) resetHelpRobot();
        });
        aiHelpPalette.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                setTimeout(() => {
                    const selected = aiHelpPalette.querySelector('.is-selected');
                    if (selected) reactHelpRobot(selected);
                }, 15);
            }
        });

        new MutationObserver(() => {
            const isOpen = !aiHelpPalette.classList.contains('hidden');
            if (isOpen) {
                ragFab.classList.add('is-help-open');
                bubble.classList.add('is-help-open');
                ragFab.setAttribute('tabindex', '-1');
                clearTimeout(dwellTimer);
                clearTimeout(idleSleepTimer);
                clearTimeout(contactNextTimer);
                hideBubble();
                resetHelpRobot();
            } else {
                ragFab.classList.remove('is-help-open');
                bubble.classList.remove('is-help-open');
                ragFab.removeAttribute('tabindex');
                resetIdle();
            }
        }).observe(aiHelpPalette, { attributes: true, attributeFilter: ['class'] });
    }

    // ========================================================================
    // TRAJET EN SKATE AU CLIC SUR LE MENU DU HAUT (#primaryNavigation)
    // ========================================================================
    const navLinks = document.querySelectorAll('#primaryNavigation a[href^="#"]');
    if (navLinks.length) {
        let skateRaf = null;
        let skateEl = null;
        let skateEndTimer = null;
        let skateSafetyTimer = null;
        let skateTrailTimers = [];
        let skateCurX = 0;
        let skateCurY = 0;

        const getNavSectionLabel = (link) => {
            const textEl = link.querySelector('.text');
            if (textEl && textEl.textContent.trim()) return textEl.textContent.trim();
            return getLang() === 'en' ? 'Home' : 'Accueil';
        };

        const clearSkateTrails = () => {
            skateTrailTimers.forEach((t) => clearTimeout(t));
            skateTrailTimers = [];
            document.querySelectorAll('.rag-skate-trail').forEach((tr) => tr.remove());
        };

        const createSkaterEl = () => {
            const el = document.createElement('div');
            el.className = 'rag-skate-rider';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `<svg class="rag-skate-svg" viewBox="0 0 64 70" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g class="rag-skate-unit">
                    <!-- Tête + casquette posées directement sur la planche -->
                    <g class="rag-skate-head-group">
                        <line x1="32" y1="26" x2="32" y2="18" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
                        <circle class="rag-skate-antenna-dot" cx="32" cy="17" r="3" fill="#ffffff"/>
                        <rect x="14" y="27" width="36" height="27" rx="10" fill="#1e293b" stroke="#ffffff" stroke-width="2"/>
                        <path class="rag-skate-cap" d="M14 32 C14 22, 50 22, 50 32 Z" stroke="#ffffff" stroke-width="1.4"/>
                        <path class="rag-skate-cap" d="M44 30 L58 32 L44 34 Z" stroke="#ffffff" stroke-width="1.2"/>
                        <rect x="19" y="33" width="26" height="16" rx="5" fill="#090d16"/>
                        <rect class="rag-skate-eye" x="24" y="37" width="5" height="6.5" rx="2.5" fill="#ffffff"/>
                        <rect class="rag-skate-eye" x="35" y="37" width="5" height="6.5" rx="2.5" fill="#ffffff"/>
                    </g>
                    <!-- Planche de skate -->
                    <rect class="rag-skate-deck" x="6" y="54" width="52" height="6" rx="3" stroke="#ffffff" stroke-width="1.4"/>
                    <circle cx="17" cy="63" r="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.5"/>
                    <circle cx="47" cy="63" r="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.5"/>
                </g>
            </svg>`;
            return el;
        };

        const terminerSkate = () => {
            if (skateRaf) {
                cancelAnimationFrame(skateRaf);
                skateRaf = null;
            }
            clearTimeout(skateEndTimer);
            skateEndTimer = null;
            clearTimeout(skateSafetyTimer);
            skateSafetyTimer = null;
            clearSkateTrails();
            document.querySelectorAll('.rag-skate-rider, .rag-skate-trail, .rag-skate-bubble').forEach((node) => {
                node.remove();
            });
            skateEl = null;
            ragFab.classList.remove('is-skating');
            if (isSkating) {
                isSkating = false;
                resetIdle();
            } else {
                isSkating = false;
            }
        };

        const startSkateRide = (sectionLabel, targetHref) => {
            if (isBlockedByOverlay() || isReadingCv) return;
            const en = getLang() === 'en';
            const hereMsg = en ? `We're here at ${sectionLabel}!` : `Nous y voilà ! (${sectionLabel})`;

            // Toujours nettoyer tout ancien skate / délai / traînée avant un nouveau trajet
            terminerSkate();

            if (isReducedMotion()) {
                if (guideMuted) return;
                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                typeOrSetText(hereMsg, false);
                hideTimer = setTimeout(() => {
                    if (!isMouseOnBubble && !currentCardKey) hideBubble();
                }, 3200);
                return;
            }

            const targetEl = targetHref ? document.querySelector(targetHref) : null;
            const goingUp = targetEl ? targetEl.getBoundingClientRect().top < -20 : false;

            // Annuler l'ancien trajet, les délais et les traînées
            if (skateRaf) {
                cancelAnimationFrame(skateRaf);
                skateRaf = null;
            }
            clearTimeout(skateEndTimer);
            skateEndTimer = null;
            clearSkateTrails();

            isSkating = true;
            isSleeping = false;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            // Délai de sécurité de 4 secondes dans tous les cas
            skateSafetyTimer = setTimeout(() => {
                terminerSkate();
            }, 4000);

            const mobile = isTouchOrMobile();
            const riderW = mobile ? 45 : 70;
            const riderH = mobile ? 50 : 70;
            const padX = mobile ? 14 : 28;
            const minX = padX;
            const maxX = Math.max(minX + 40, window.innerWidth - riderW - padX);
            const centerX = (minX + maxX) / 2;
            const halfSpan = (maxX - minX) / 2;

            const topY = 82;
            const botY = Math.max(topY + 60, window.innerHeight - riderH - (mobile ? 18 : 26));
            const startY = goingUp ? botY : topY;
            const endY = goingUp ? topY : botY;

            let blendStartX = centerX;
            let blendStartY = startY;

            if (!skateEl) {
                ragFab.classList.add('is-skating');
                skateEl = createSkaterEl();
                skateCurX = centerX;
                skateCurY = startY;
                skateEl.style.transform = `translate3d(${centerX.toFixed(1)}px, ${startY.toFixed(1)}px, 0)`;
                document.body.appendChild(skateEl);
            } else {
                blendStartX = skateCurX;
                blendStartY = skateCurY;
            }

            const headGroup = skateEl.querySelector('.rag-skate-head-group');
            if (headGroup) headGroup.setAttribute('transform', 'translate(0, 0)');

            if (!guideMuted) {
                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                bubble.classList.remove('hidden', 'is-avoiding-card');
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                textEl.textContent = en ? `Off to ${sectionLabel}!` : `C'est parti pour ${sectionLabel} !`;
            }

            let t0 = null;
            const rideDur = 2300;
            const ollieDur = 420;
            const retDur = 420;
            let lastTrail = 0;
            let announcedArrival = false;

            const stepAll = (now) => {
                if (!isSkating || !skateEl) return;
                if (t0 === null) t0 = now;
                const elapsed = Math.max(0, now - t0);

                if (elapsed < rideDur) {
                    const t = elapsed / rideDur;
                    const zigX = -Math.sin(t * Math.PI * 2) * halfSpan;
                    const targetX = Math.max(minX, Math.min(maxX, centerX + zigX));
                    const targetY = startY + (endY - startY) * t;
                    const tilt = Math.max(-15, Math.min(15, -Math.cos(t * Math.PI * 2) * 15));

                    const blend = t < 0.1 ? (t / 0.1) : 1;
                    skateCurX = blendStartX + (targetX - blendStartX) * blend;
                    skateCurY = blendStartY + (targetY - blendStartY) * blend;

                    skateEl.style.transform = `translate3d(${skateCurX.toFixed(1)}px, ${skateCurY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

                    if (now - lastTrail > 45 && t < 0.96) {
                        lastTrail = now;
                        const tr = document.createElement('span');
                        tr.className = 'rag-skate-trail';
                        tr.style.left = `${(skateCurX + riderW * 0.4).toFixed(1)}px`;
                        tr.style.top = `${(skateCurY + riderH - 8).toFixed(1)}px`;
                        tr.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
                        document.body.appendChild(tr);
                        const tt = setTimeout(() => tr.remove(), 540);
                        skateTrailTimers.push(tt);
                    }
                    skateRaf = requestAnimationFrame(stepAll);
                    return;
                }

                if (!announcedArrival) {
                    announcedArrival = true;
                    if (!guideMuted && !isBlockedByOverlay()) {
                        textEl.textContent = hereMsg;
                    }
                }

                if (elapsed < rideDur + ollieDur) {
                    const ot = (elapsed - rideDur) / ollieDur;
                    const arc = Math.sin(ot * Math.PI);
                    const liftY = -24 * arc;
                    const ollieTilt = Math.max(-15, Math.min(15, -14 * arc));
                    // Tête et planche restent presque collées pendant le ollie (-2.5 px max)
                    if (headGroup) {
                        headGroup.setAttribute('transform', `translate(0, ${(-2.5 * arc).toFixed(1)})`);
                    }
                    skateEl.style.transform = `translate3d(${skateCurX.toFixed(1)}px, ${(skateCurY + liftY).toFixed(1)}px, 0) rotate(${ollieTilt.toFixed(1)}deg)`;
                    skateRaf = requestAnimationFrame(stepAll);
                    return;
                }

                if (headGroup) headGroup.setAttribute('transform', 'translate(0, 0)');
                const rt = Math.min(1, (elapsed - rideDur - ollieDur) / retDur);
                const ease = 1 - Math.pow(1 - rt, 2);
                const fabRect = ragFab.getBoundingClientRect();
                const flyX = skateCurX + (fabRect.left - skateCurX) * ease;
                const flyY = skateCurY + (fabRect.top - skateCurY) * ease;
                const scale = 1 - 0.15 * ease;

                skateEl.style.transform = `translate3d(${flyX.toFixed(1)}px, ${flyY.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;

                if (rt < 1) {
                    skateRaf = requestAnimationFrame(stepAll);
                } else {
                    terminerSkate();
                    if (!guideMuted && !isBlockedByOverlay()) {
                        clearTimeout(hideTimer);
                        bubble.classList.remove('hidden', 'is-avoiding-card');
                        if (moreBtn) moreBtn.classList.add('hidden');
                        if (actionLink) actionLink.classList.add('hidden');
                        typeOrSetText(hereMsg, true);
                        hideTimer = setTimeout(() => {
                            if (!isMouseOnBubble && !currentCardKey) hideBubble();
                        }, 2600);
                    }
                }
            };

            skateRaf = requestAnimationFrame(stepAll);
        };

        window.triggerRagSkateRide = startSkateRide;

        navLinks.forEach((link) => {
            link.addEventListener('click', () => {
                startSkateRide(getNavSectionLabel(link), link.getAttribute('href'));
            });
        });

        window.addEventListener('portfolio:skate', (e) => {
            const detail = e.detail || {};
            if (detail.href) {
                startSkateRide(detail.label || '', detail.href);
            }
        });

        // Arrêt propre si l'utilisateur fait défiler manuellement
        ['wheel', 'touchmove'].forEach((evt) => {
            window.addEventListener(evt, () => {
                if (isSkating) terminerSkate();
            }, { passive: true });
        });
        window.addEventListener('keydown', (e) => {
            if (isSkating && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'PageDown' || e.key === 'PageUp' || e.key === ' ')) {
                terminerSkate();
            }
        });
    }

    // ========================================================================
    // ROBOT MINEUR DANS LA RECHERCHE (#aiCommandPalette)
    // ========================================================================
    const aiCmdPalette = document.getElementById('aiCommandPalette');
    const aiCmdStage = document.getElementById('aiCmdRobotStage');
    const aiCmdBubble = document.getElementById('aiCmdRobotBubble');
    const aiCmdInput = document.getElementById('aiCommandInput');
    const aiCmdResults = document.getElementById('aiCommandResults');

    if (aiCmdPalette && aiCmdStage && aiCmdBubble) {
        const aiCmdEyes = aiCmdStage.querySelector('.ai-cmd-robot-eyes');
        let cmdTimers = [];
        let cmdSearchTimer = null;

        const clearCmdTimers = () => {
            cmdTimers.forEach((t) => clearTimeout(t));
            cmdTimers = [];
            clearTimeout(cmdSearchTimer);
        };

        const resetCmdStage = () => {
            clearCmdTimers();
            aiCmdStage.classList.remove(
                'is-cmd-shaking', 'is-cmd-hole-open', 'is-cmd-antenna',
                'is-cmd-peeking', 'is-cmd-emerged', 'is-cmd-dusting',
                'is-cmd-mining', 'is-cmd-found', 'is-bubble-on'
            );
            if (aiCmdEyes) aiCmdEyes.style.transform = '';
        };

        const spawnCmdDust = () => {
            if (isReducedMotion()) return;
            const wrap = aiCmdStage.querySelector('.ai-cmd-hole-wrap');
            if (!wrap) return;
            const r = wrap.getBoundingClientRect();
            for (let i = 0; i < 6; i++) {
                const d = document.createElement('span');
                d.className = 'ai-cmd-dust';
                d.setAttribute('aria-hidden', 'true');
                d.style.left = `${(r.left + r.width / 2 + (Math.random() - 0.5) * 32).toFixed(1)}px`;
                d.style.top = `${(r.top + r.height * 0.72).toFixed(1)}px`;
                d.style.setProperty('--sx', `${((Math.random() - 0.5) * 38).toFixed(1)}px`);
                d.style.setProperty('--sy', `${(-12 - Math.random() * 18).toFixed(1)}px`);
                document.body.appendChild(d);
                setTimeout(() => d.remove(), 580);
            }
        };

        const startCmdEmergence = () => {
            resetCmdStage();
            const en = getLang() === 'en';
            const greet = en ? 'Hi there! What are you looking for?' : 'Coucou ! Que cherchez-vous ?';
            aiCmdBubble.textContent = greet;

            ragFab.setAttribute('tabindex', '-1');
            clearTimeout(dwellTimer);
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            hideBubble();

            if (isReducedMotion()) {
                aiCmdStage.classList.add('is-cmd-hole-open', 'is-cmd-emerged', 'is-bubble-on');
                return;
            }

            // 0 -> 700ms : sol tremble + fissure
            aiCmdStage.classList.add('is-cmd-shaking');
            cmdTimers.push(setTimeout(() => {
                // 700ms : trou + monticule + poussière
                aiCmdStage.classList.remove('is-cmd-shaking');
                aiCmdStage.classList.add('is-cmd-hole-open');
                spawnCmdDust();
            }, 700));
            cmdTimers.push(setTimeout(() => {
                // 1300ms : antenne sort en premier
                aiCmdStage.classList.add('is-cmd-antenna');
            }, 1300));
            cmdTimers.push(setTimeout(() => {
                // 1900ms -> 3400ms : yeux regardent à gauche et à droite plus longtemps
                aiCmdStage.classList.remove('is-cmd-antenna');
                aiCmdStage.classList.add('is-cmd-peeking');
            }, 1900));
            cmdTimers.push(setTimeout(() => {
                // 3400ms : toute la tête bondit + secoue la terre + bulle
                aiCmdStage.classList.remove('is-cmd-peeking');
                aiCmdStage.classList.add('is-cmd-emerged', 'is-cmd-dusting', 'is-bubble-on');
                spawnCmdDust();
            }, 3400));
            cmdTimers.push(setTimeout(() => {
                aiCmdStage.classList.remove('is-cmd-dusting');
            }, 4100));
        };

        const playCmdDiveClose = () => {
            clearCmdTimers();
            ragFab.removeAttribute('tabindex');
            if (isReducedMotion()) {
                resetCmdStage();
                resetIdle();
                return;
            }
            // Clone bref pour montrer le plongeon dans le trou qui se referme
            const rect = aiCmdStage.getBoundingClientRect();
            if (rect.width > 0) {
                const clone = aiCmdStage.cloneNode(true);
                clone.id = '';
                clone.style.position = 'fixed';
                clone.style.left = `${rect.left}px`;
                clone.style.top = `${rect.top}px`;
                clone.style.right = 'auto';
                clone.style.bottom = 'auto';
                clone.style.transform = 'none';
                clone.classList.remove('is-bubble-on');
                document.body.appendChild(clone);
                const bodyG = clone.querySelector('.ai-cmd-robot-body');
                if (bodyG) {
                    bodyG.style.transform = 'translateY(72px)';
                }
                setTimeout(() => {
                    clone.classList.remove('is-cmd-hole-open');
                    setTimeout(() => clone.remove(), 380);
                }, 550);
            }
            resetCmdStage();
            resetIdle();
        };

        if (aiCmdInput) {
            aiCmdInput.addEventListener('input', () => {
                if (aiCmdPalette.classList.contains('hidden')) return;
                clearTimeout(cmdSearchTimer);
                const en = getLang() === 'en';
                const q = (aiCmdInput.value || '').trim();
                aiCmdStage.classList.remove('is-cmd-found');

                if (!q) {
                    aiCmdStage.classList.remove('is-cmd-mining');
                    aiCmdBubble.textContent = en ? 'Hi there! What are you looking for?' : 'Coucou ! Que cherchez-vous ?';
                    return;
                }

                if (!isReducedMotion()) {
                    aiCmdStage.classList.add('is-cmd-mining');
                }
                aiCmdStage.classList.add('is-bubble-on');
                aiCmdBubble.textContent = en ? 'Digging…' : 'Je fouille…';

                cmdSearchTimer = setTimeout(() => {
                    if (aiCmdPalette.classList.contains('hidden')) return;
                    aiCmdStage.classList.remove('is-cmd-mining');
                    const items = aiCmdResults ? aiCmdResults.querySelectorAll('.ai-cmd-item, [role="option"]') : [];
                    if (items.length > 0) {
                        if (!isReducedMotion()) aiCmdStage.classList.add('is-cmd-found');
                        aiCmdBubble.textContent = en ? 'Found it!' : "J'ai trouvé !";
                    } else {
                        aiCmdStage.classList.remove('is-cmd-found');
                        aiCmdBubble.textContent = en ? 'Nothing here… try Python or RAG.' : 'Rien ici… essayez Python ou RAG.';
                    }
                }, 850);
            });
        }

        if (aiCmdResults) {
            aiCmdResults.addEventListener('mouseover', (e) => {
                if (isReducedMotion() || !aiCmdEyes) return;
                const item = e.target && e.target.closest ? e.target.closest('.ai-cmd-item, [role="option"]') : null;
                if (!item) return;
                const iRect = item.getBoundingClientRect();
                const sRect = aiCmdStage.getBoundingClientRect();
                const dy = Math.max(-2.2, Math.min(2.2, (iRect.top + iRect.height / 2 - (sRect.top + sRect.height / 2)) / 90));
                aiCmdEyes.style.transform = `translate(-3px, ${dy.toFixed(1)}px)`;
            });
            aiCmdResults.addEventListener('mouseleave', () => {
                if (aiCmdEyes) aiCmdEyes.style.transform = '';
            });
        }

        let wasCmdOpen = !aiCmdPalette.classList.contains('hidden');
        new MutationObserver(() => {
            const isOpen = !aiCmdPalette.classList.contains('hidden');
            if (isOpen && !wasCmdOpen) {
                wasCmdOpen = true;
                startCmdEmergence();
            } else if (!isOpen && wasCmdOpen) {
                wasCmdOpen = false;
                playCmdDiveClose();
            }
        }).observe(aiCmdPalette, { attributes: true, attributeFilter: ['class'] });
    }

    // ========================================================================
    // 4 BOUTONS HERO (.cta-buttons) : POINTS RELIÉS + RÉACTIONS DU ROBOT
    // ========================================================================
    const heroCtaBtns = document.querySelectorAll('.cta-buttons .btn');
    if (heroCtaBtns.length) {
        const HERO_CTA_CLASSES = ['is-hero-projects', 'is-hero-contact', 'is-hero-cv', 'is-hero-rag'];
        let orbitRaf = null;

        const stopOrbit = () => {
            if (orbitRaf) {
                cancelAnimationFrame(orbitRaf);
                orbitRaf = null;
            }
        };

        const clearHeroCtaReaction = () => {
            stopOrbit();
            ragFab.classList.remove(...HERO_CTA_CLASSES);
        };

        const getRectPerimeterPoint = (w, h, t) => {
            const r = Math.min(12, w / 4, h / 4);
            const perim = 2 * (w + h);
            let d = (t % 1) * perim;
            if (d < w) return { x: d, y: 0 };
            d -= w;
            if (d < h) return { x: w, y: d };
            d -= h;
            if (d < w) return { x: w - d, y: h };
            d -= w;
            return { x: 0, y: h - d };
        };

        const getHeroBtnConfig = (btn) => {
            if (btn.classList.contains('btn-primary')) {
                return { cls: 'is-hero-projects', fr: 'Allons voir ses projets !', en: "Let's check out his projects!" };
            }
            if (btn.classList.contains('btn-secondary')) {
                return { cls: 'is-hero-contact', fr: 'Écrivez à Steve !', en: 'Write to Steve!' };
            }
            if (btn.classList.contains('btn-download')) {
                return { cls: 'is-hero-cv', fr: 'Son CV, tout chaud !', en: 'Fresh off the press: his CV!' };
            }
            return { cls: 'is-hero-rag', fr: 'Posez-moi vos questions !', en: 'Ask me anything!' };
        };

        heroCtaBtns.forEach((btn) => {
            const orbitSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            orbitSvg.setAttribute('class', 'cta-neural-orbit');
            orbitSvg.setAttribute('aria-hidden', 'true');
            orbitSvg.innerHTML = `
                <line class="cta-orbit-line" x1="0" y1="0" x2="20" y2="0" stroke="rgba(255,255,255,0.75)" stroke-width="1.4" stroke-dasharray="3 3" />
                <circle class="cta-orbit-dot1" cx="0" cy="0" r="3" fill="#ffffff" />
                <circle class="cta-orbit-dot2" cx="20" cy="0" r="3" fill="#fde047" />
            `;
            btn.appendChild(orbitSvg);

            const lineEl = orbitSvg.querySelector('.cta-orbit-line');
            const dot1 = orbitSvg.querySelector('.cta-orbit-dot1');
            const dot2 = orbitSvg.querySelector('.cta-orbit-dot2');

            btn.addEventListener('mouseenter', () => {
                if (isTouchOrMobile() || isBlockedByOverlay() || isReadingCv || isInFooter || isSkating) return;
                clearHeroCtaReaction();
                if (isSleeping) {
                    isSleeping = false;
                    ragFab.classList.remove('is-sleeping', 'is-yawning');
                }
                clearTimeout(idleSleepTimer);
                clearTimeout(contactNextTimer);
                clearTimeout(dwellTimer);

                const cfg = getHeroBtnConfig(btn);
                ragFab.classList.add(cfg.cls);

                if (!guideMuted) {
                    clearTimeout(hideTimer);
                    currentVisibleKey = null;
                    currentCardKey = null;
                    currentCardQuestion = '';
                    contactBubbleActive = false;
                    bubble.classList.remove('hidden', 'is-avoiding-card');
                    if (moreBtn) moreBtn.classList.add('hidden');
                    if (actionLink) actionLink.classList.add('hidden');
                    typeOrSetText(getLang() === 'en' ? cfg.en : cfg.fr, !isReducedMotion());
                }

                if (isReducedMotion()) return;
                const w = Math.max(40, btn.offsetWidth - 4);
                const h = Math.max(20, btn.offsetHeight - 4);
                orbitSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
                const t0 = performance.now();
                const stepOrbit = (now) => {
                    const t = ((now - t0) / 2200) % 1;
                    const p1 = getRectPerimeterPoint(w, h, t);
                    const p2 = getRectPerimeterPoint(w, h, t + 0.08);
                    if (dot1 && dot2 && lineEl) {
                        dot1.setAttribute('cx', p1.x.toFixed(1));
                        dot1.setAttribute('cy', p1.y.toFixed(1));
                        dot2.setAttribute('cx', p2.x.toFixed(1));
                        dot2.setAttribute('cy', p2.y.toFixed(1));
                        lineEl.setAttribute('x1', p1.x.toFixed(1));
                        lineEl.setAttribute('y1', p1.y.toFixed(1));
                        lineEl.setAttribute('x2', p2.x.toFixed(1));
                        lineEl.setAttribute('y2', p2.y.toFixed(1));
                    }
                    orbitRaf = requestAnimationFrame(stepOrbit);
                };
                orbitRaf = requestAnimationFrame(stepOrbit);
            });

            btn.addEventListener('mouseleave', () => {
                if (isTouchOrMobile()) return;
                clearHeroCtaReaction();
                hideBubble();
            });
        });
    }

    // ========================================================================
    // PETIT ROBOT VERT SECRET DERRIÈRE LE "O" DONUT (#donutSlot)
    // ========================================================================
    const donutSlot = document.getElementById('donutSlot');
    if (donutSlot) {
        const donutBubble = donutSlot.querySelector('.donut-secret-bubble');
        let donutTimers = [];
        let donutMobileTimer = null;

        const clearDonutTimers = () => {
            donutTimers.forEach((t) => clearTimeout(t));
            donutTimers = [];
            clearTimeout(donutMobileTimer);
        };

        const hideDonutRobot = () => {
            clearDonutTimers();
            donutSlot.classList.remove('is-donut-antenna', 'is-donut-peek', 'is-donut-shh');
        };

        const showDonutRobot = () => {
            clearDonutTimers();
            hideBubble();
            if (donutBubble) {
                donutBubble.textContent = getLang() === 'en' ? 'Shh!' : 'Chut !';
            }
            if (isReducedMotion()) {
                donutSlot.classList.add('is-donut-shh');
                return;
            }
            donutSlot.classList.add('is-donut-antenna');
            donutTimers.push(setTimeout(() => {
                donutSlot.classList.remove('is-donut-antenna');
                donutSlot.classList.add('is-donut-peek');
            }, 550));
            donutTimers.push(setTimeout(() => {
                donutSlot.classList.remove('is-donut-peek');
                donutSlot.classList.add('is-donut-shh');
            }, 2050));
        };

        donutSlot.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            showDonutRobot();
        });
        donutSlot.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            hideDonutRobot();
        });
        donutSlot.addEventListener('touchstart', () => {
            showDonutRobot();
            donutMobileTimer = setTimeout(hideDonutRobot, 3500);
        }, { passive: true });
    }

    // ========================================================================
    // PETIT ROBOT ROSE QUI RIGOLE DERRIÈRE LE "C" (#heroCSlot)
    // ========================================================================
    const heroCSlot = document.getElementById('heroCSlot');
    if (heroCSlot) {
        const cBubble = heroCSlot.querySelector('.c-secret-bubble');
        let cTimer = null;
        let cMobileTimer = null;

        const hideCRobot = () => {
            clearTimeout(cTimer);
            clearTimeout(cMobileTimer);
            heroCSlot.classList.remove('is-c-antenna', 'is-c-laugh');
        };

        const showCRobot = () => {
            clearTimeout(cTimer);
            clearTimeout(cMobileTimer);
            hideBubble();
            if (cBubble) {
                cBubble.textContent = getLang() === 'en' ? 'Hehe!' : 'Hi hi !';
            }
            if (isReducedMotion()) {
                heroCSlot.classList.add('is-c-laugh');
                return;
            }
            heroCSlot.classList.add('is-c-antenna');
            cTimer = setTimeout(() => {
                heroCSlot.classList.remove('is-c-antenna');
                heroCSlot.classList.add('is-c-laugh');
            }, 420);
        };

        heroCSlot.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            showCRobot();
        });
        heroCSlot.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            hideCRobot();
        });
        heroCSlot.addEventListener('touchstart', () => {
            showCRobot();
            cMobileTimer = setTimeout(hideCRobot, 3500);
        }, { passive: true });
    }

    // ========================================================================
    // PETIT ROBOT ORANGE SECRET DERRIÈRE LE "S" (#heroSSlot)
    // ========================================================================
    const heroSSlot = document.getElementById('heroSSlot');
    if (heroSSlot) {
        const sBubble = heroSSlot.querySelector('.s-secret-bubble');
        let sTimer = null;
        let sMobileTimer = null;

        const hideSRobot = () => {
            clearTimeout(sTimer);
            clearTimeout(sMobileTimer);
            heroSSlot.classList.remove('is-s-antenna', 'is-s-wave');
        };

        const showSRobot = () => {
            clearTimeout(sTimer);
            clearTimeout(sMobileTimer);
            hideBubble();
            if (sBubble) {
                sBubble.textContent = getLang() === 'en' ? 'Hey!' : 'Coucou !';
            }
            if (isReducedMotion()) {
                heroSSlot.classList.add('is-s-wave');
                return;
            }
            heroSSlot.classList.add('is-s-antenna');
            sTimer = setTimeout(() => {
                heroSSlot.classList.remove('is-s-antenna');
                heroSSlot.classList.add('is-s-wave');
            }, 420);
        };

        heroSSlot.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            showSRobot();
        });
        heroSSlot.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            hideSRobot();
        });
        heroSSlot.addEventListener('touchstart', () => {
            showSRobot();
            sMobileTimer = setTimeout(hideSRobot, 3500);
        }, { passive: true });
    }

    // ========================================================================
    // ROBOT GUIDE INTERACTIF DANS LA SECTION À PROPOS (#about)
    // ========================================================================
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        let aboutVisitorEl = null;
        let aboutReducedBubbleEl = null;
        let aboutHoverTimer = null;
        let aboutReturnTimer = null;
        let aboutCleanupTimer = null;
        let aboutDonutMineTimer = null;
        let aboutDonutHideTimer = null;
        let aboutDirtInterval = null;
        let aboutMobileTimer = null;
        let currentAboutTarget = null;
        let currentAboutReaction = null;
        let currentDiamondRepo = null;
        let isMouseOnAboutBubble = false;
        let isDonutDiamondActive = false;
        let lastPickedRepoName = '';
        let aboutVisitToken = 0;
        let aboutFlyRaf = null;

        const FALLBACK_GITHUB_REPOS = [
            { name: 'JobMatch', html_url: 'https://github.com/an-Steve?tab=repositories' },
            { name: 'Exoplanet-Studio', html_url: 'https://github.com/an-Steve?tab=repositories' },
            { name: 'JurisConsult-AI', html_url: 'https://github.com/an-Steve?tab=repositories' },
            { name: 'Portefolio-de-Steve', html_url: 'https://github.com/an-Steve?tab=repositories' }
        ];

        const getLoadedGithubRepos = () => {
            if (Array.isArray(window.__steveGithubRepos) && window.__steveGithubRepos.length > 0) {
                return window.__steveGithubRepos;
            }
            return FALLBACK_GITHUB_REPOS;
        };

        const pickRandomGithubRepo = () => {
            const list = getLoadedGithubRepos();
            if (list.length === 1) return list[0];
            const candidates = list.filter(r => r.name !== lastPickedRepoName);
            const pool = candidates.length > 0 ? candidates : list;
            const chosen = pool[Math.floor(Math.random() * pool.length)];
            lastPickedRepoName = chosen.name;
            return chosen;
        };

        const getFlagPalette = (flagCode) => {
            if (flagCode === 'en') return ['#1d4ed8', '#ffffff', '#ef4444'];
            if (flagCode === 'es') return ['#dc2626', '#facc15', '#dc2626'];
            if (flagCode === 'ta') return ['#f97316', '#facc15', '#dc2626'];
            return ['#2563eb', '#ffffff', '#ef4444'];
        };

        const getAboutElementReaction = (el) => {
            if (!el) return null;
            if (el.classList.contains('gh-donut-box')) {
                return { isDonut: true, propKey: 'miner', fr: 'Je creuse dans ses dépôts...', en: 'Digging through his repos...' };
            }
            if (el.classList.contains('about-photo')) {
                return { propKey: 'camera', fr: 'Souriez !', en: 'Smile!' };
            }
            if (el.querySelector('[data-translate="about-location"]')) {
                return { propKey: 'map', fr: 'Steve est à Paris !', en: 'Steve is in Paris!' };
            }
            if (el.querySelector('[data-translate="about-email"]')) {
                return { propKey: 'envelope', fr: 'Écrivez-lui !', en: 'Write to him!' };
            }
            if (el.querySelector('[data-translate="about-phone"]')) {
                return { propKey: 'phone', fr: 'Dring dring !', en: 'Ring ring!' };
            }
            if (el.querySelector('[data-translate="about-formation"]')) {
                return { propKey: 'gradcap', fr: 'Cap sur le Master 2 !', en: 'Full speed to Master 2!' };
            }
            if (el.querySelector('.fa-github')) {
                return { propKey: 'glasses', fr: 'Code & projets open-source !', en: 'Code & open-source projects!' };
            }
            if (el.querySelector('.fa-linkedin')) {
                return { propKey: 'tie', fr: 'Son réseau pro !', en: 'His pro network!' };
            }
            if (el.closest('#extraQualitiesList')) {
                const txt = (el.textContent || '').trim().toLowerCase();
                if (txt.includes('ponctuel') || txt.includes('punctual')) {
                    return { propKey: 'watch', fr: "Toujours à l'heure !", en: 'Always on time!' };
                }
                if (txt.includes('équipe') || txt.includes('team')) {
                    return { propKey: 'team', fr: "L'union fait la force !", en: 'Stronger together!' };
                }
                if (txt.includes('motiv') || txt.includes('driven')) {
                    return { propKey: 'rocket', fr: 'Toujours à fond !', en: 'Always driven!' };
                }
                return { propKey: 'star', fr: 'Un vrai atout !', en: 'A true asset!' };
            }
            if (el.closest('#extraLanguagesList')) {
                const nameEl = el.querySelector('.extra-lang-name');
                const txt = ((nameEl && nameEl.textContent) || el.textContent || '').trim().toLowerCase();
                if (txt.includes('français') || txt.includes('french')) {
                    return { propKey: 'flag', flagCode: 'fr', fr: 'Bonjour !', en: 'Bonjour!' };
                }
                if (txt.includes('anglais') || txt.includes('english')) {
                    return { propKey: 'flag', flagCode: 'en', fr: 'Hello !', en: 'Hello!' };
                }
                if (txt.includes('espagnol') || txt.includes('spanish')) {
                    return { propKey: 'flag', flagCode: 'es', fr: '¡Hola !', en: '¡Hola!' };
                }
                if (txt.includes('tamoul') || txt.includes('tamil')) {
                    return { propKey: 'flag', flagCode: 'ta', fr: 'Vanakkam ! (வணக்கம்)', en: 'Vanakkam! (வணக்கம்)' };
                }
                return { propKey: 'flag', flagCode: 'fr', fr: 'Bonjour !', en: 'Hello!' };
            }
            if (el.closest('#extraInterestsList')) {
                const txt = (el.textContent || '').trim().toLowerCase();
                if (txt.includes('jeu') || txt.includes('game') || txt.includes('mario')) {
                    return { propKey: 'gamepad', fr: 'Prêt à jouer !', en: 'Ready to play!' };
                }
                if (txt.includes('sport') || txt.includes('tennis') || txt.includes('badminton') || txt.includes('raquette')) {
                    return { propKey: 'racket', fr: 'Jeu, set et match !', en: 'Game, set and match!' };
                }
                if (txt.includes('bénévolat') || txt.includes('volunteer')) {
                    return { propKey: 'heart', fr: 'Engagé et solidaire !', en: 'Community-minded!' };
                }
                return { propKey: 'spark', fr: 'Une vraie passion !', en: 'A true passion!' };
            }
            if (el.closest('#extraCertsList')) {
                const txt = (el.textContent || '').trim().toUpperCase();
                if (txt.includes('CACES')) {
                    return { propKey: 'medal', fr: 'Conduite en sécurité !', en: 'Safe operation!' };
                }
                if (txt.includes('PIX')) {
                    return { propKey: 'medal', fr: 'Compétences numériques !', en: 'Digital skills!' };
                }
                if (txt.includes('TOEIC')) {
                    return { propKey: 'medal', fr: 'Anglais professionnel !', en: 'Professional English!' };
                }
                if (txt.includes('KET')) {
                    return { propKey: 'medal', fr: 'Cambridge English !', en: 'Cambridge English!' };
                }
                return { propKey: 'medal', fr: 'Certifié !', en: 'Certified!' };
            }
            return null;
        };

        const buildAboutVisitorSvg = () => `
            <svg class="rag-about-visitor-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <!-- Casque de mineur (au-dessus de la tête) -->
                <g class="rag-av-prop rag-av-miner">
                    <path d="M13 21 C14 7, 50 7, 51 21 Z" fill="#facc15" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" />
                    <path d="M9 21 L55 21" stroke="#eab308" stroke-width="3.2" stroke-linecap="round" />
                    <circle cx="32" cy="14" r="3.6" fill="#fef08a" stroke="#ffffff" stroke-width="1.3" />
                    <polygon points="35,12 54,5 54,23 35,16" fill="rgba(254, 240, 138, 0.32)" />
                    <g class="rag-av-pickaxe">
                        <line x1="50" y1="48" x2="62" y2="34" stroke="#a16207" stroke-width="2.6" stroke-linecap="round" />
                        <path d="M55 31 Q62 33 65 40" stroke="#cbd5e1" stroke-width="2.8" stroke-linecap="round" fill="none" />
                    </g>
                </g>

                <!-- Toque de diplômé -->
                <g class="rag-av-prop rag-av-gradcap">
                    <polygon points="32,4 54,12 32,20 10,12" fill="#0f172a" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round" />
                    <path d="M20 15 L20 22 C20 24, 44 24, 44 22 L44 15" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" />
                    <line x1="48" y1="14" x2="48" y2="25" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
                    <circle cx="48" cy="26" r="2.2" fill="#facc15" />
                </g>

                <!-- Antenne + Tête du robot -->
                <line class="rag-av-antenna" x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                <circle class="rag-av-antenna-dot" cx="32" cy="6" r="3" fill="#ff4d4d" />
                <rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
                <rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" />
                <rect class="rag-av-eye" x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ff4d4d" />
                <rect class="rag-av-eye" x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ff4d4d" />
                <path class="rag-av-mouth" d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.85" />

                <!-- Lunettes de codeur -->
                <g class="rag-av-prop rag-av-glasses">
                    <rect x="19" y="24.5" width="12" height="10" rx="3" fill="rgba(56, 189, 248, 0.2)" stroke="#ffffff" stroke-width="2" />
                    <rect x="33" y="24.5" width="12" height="10" rx="3" fill="rgba(56, 189, 248, 0.2)" stroke="#ffffff" stroke-width="2" />
                    <line x1="31" y1="29" x2="33" y2="29" stroke="#ffffff" stroke-width="2" />
                    <text x="25" y="31.5" text-anchor="middle" fill="#fde047" font-size="6.5" font-weight="900">&lt;/&gt;</text>
                </g>

                <!-- Carte dépliée + épingle -->
                <g class="rag-av-prop rag-av-map">
                    <polygon points="36,38 45,34 54,38 62,34 62,53 54,57 45,53 36,57" fill="#fef3c7" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round" />
                    <line x1="45" y1="34" x2="45" y2="53" stroke="#d97706" stroke-width="1" />
                    <line x1="54" y1="38" x2="54" y2="57" stroke="#d97706" stroke-width="1" />
                    <path class="rag-av-pin" d="M49 32 C46 32, 44 35, 44 37.5 C44 41, 49 46, 49 46 C49 46, 54 41, 54 37.5 C54 35, 52 32, 49 32 Z" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.2" />
                    <circle class="rag-av-pin" cx="49" cy="37" r="1.8" fill="#ffffff" />
                </g>

                <!-- Enveloppe avec des ailes -->
                <g class="rag-av-prop rag-av-envelope">
                    <path class="rag-av-wing-l" d="M38 44 C31 37, 29 45, 36 48" fill="#e0f2fe" stroke="#ffffff" stroke-width="1.3" />
                    <path class="rag-av-wing-r" d="M58 44 C65 37, 67 45, 60 48" fill="#e0f2fe" stroke="#ffffff" stroke-width="1.3" />
                    <rect x="38" y="42" width="20" height="14" rx="2.5" fill="#ffffff" stroke="#1e293b" stroke-width="1.3" />
                    <path d="M38 43 L48 50 L58 43" stroke="var(--rag-prop-accent, #ff4d4d)" stroke-width="1.6" fill="none" stroke-linejoin="round" />
                </g>

                <!-- Combiné qui sonne -->
                <g class="rag-av-prop rag-av-phone">
                    <path class="rag-av-phone-body" d="M42 40 C40 44, 41 51, 47 55 C51 58, 57 57, 59 54 L56 50 C54 52, 51 52, 49 50 C47 48, 46 45, 48 43 Z" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round" />
                    <path class="rag-av-ring-wave" d="M55 37 Q61 40 60 46" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" fill="none" />
                    <path class="rag-av-ring-wave" d="M58 34 Q66 39 64 48" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" fill="none" />
                </g>

                <!-- Cravate -->
                <g class="rag-av-prop rag-av-tie">
                    <polygon points="29,48 35,48 33.5,52 30.5,52" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.2" />
                    <polygon points="30.5,52 33.5,52 36,62 32,66 28,62" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round" />
                </g>

                <!-- Appareil photo -->
                <g class="rag-av-prop rag-av-camera">
                    <rect x="38" y="40" width="22" height="15" rx="3" fill="#0f172a" stroke="#ffffff" stroke-width="1.5" />
                    <rect x="44" y="37" width="8" height="3.5" rx="1" fill="#e2e8f0" />
                    <circle cx="49" cy="47.5" r="4.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5" />
                    <circle class="rag-av-flash" cx="56" cy="43" r="2.2" fill="#fde047" />
                </g>

                <!-- Montre -->
                <g class="rag-av-prop rag-av-watch">
                    <rect x="46" y="34" width="6" height="24" rx="2" fill="#475569" stroke="#ffffff" stroke-width="1.2" />
                    <circle cx="49" cy="46" r="7.5" fill="#ffffff" stroke="var(--rag-prop-accent, #ff4d4d)" stroke-width="2" />
                    <line x1="49" y1="46" x2="49" y2="41.5" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round" />
                    <line class="rag-av-watch-hand" x1="49" y1="46" x2="53" y2="46" stroke="var(--rag-prop-accent, #ff4d4d)" stroke-width="1.5" stroke-linecap="round" />
                </g>

                <!-- Travail en équipe (duo solidaire) -->
                <g class="rag-av-prop rag-av-team">
                    <circle cx="44" cy="43" r="5" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.4" />
                    <circle cx="54" cy="45" r="5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.4" />
                    <path d="M39 55 C39 50, 49 50, 49 55" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.3" />
                    <path d="M49 56 C49 51, 59 51, 59 56" fill="#38bdf8" stroke="#ffffff" stroke-width="1.3" />
                </g>

                <!-- Fusée (Motivé) -->
                <g class="rag-av-prop rag-av-rocket">
                    <path d="M50 32 C54 37, 55 44, 53 49 L47 49 C45 44, 46 37, 50 32 Z" fill="#ffffff" stroke="#1e293b" stroke-width="1.3" />
                    <circle cx="50" cy="41" r="2.2" fill="#38bdf8" />
                    <path d="M47 49 L44 53 L47 52 M53 49 L56 53 L53 52" stroke="var(--rag-prop-accent, #ff4d4d)" stroke-width="1.6" stroke-linecap="round" />
                    <path class="rag-av-rocket-flame" d="M48 50 L50 57 L52 50 Z" fill="#facc15" />
                </g>

                <!-- Étoile générique -->
                <g class="rag-av-prop rag-av-star">
                    <polygon points="50,35 52.5,41.5 59.5,42 54,46.5 56,53.5 50,49.5 44,53.5 46,46.5 40.5,42 47.5,41.5" fill="#facc15" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round" />
                </g>

                <!-- Drapeau langue -->
                <g class="rag-av-prop rag-av-flag">
                    <defs>
                        <clipPath id="ragAvFlagClip">
                            <rect x="43" y="33" width="20" height="14" rx="1" />
                        </clipPath>
                    </defs>
                    <line x1="42" y1="32" x2="42" y2="57" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                    <g class="rag-av-flag-cloth">
                        <g clip-path="url(#ragAvFlagClip)">
                            <g class="rag-av-flag-variant rag-av-flag-fr">
                                <rect x="43" y="33" width="6.6" height="14" fill="#0055a4" />
                                <rect x="49.6" y="33" width="6.8" height="14" fill="#ffffff" />
                                <rect x="56.4" y="33" width="6.6" height="14" fill="#ef4135" />
                            </g>
                            <g class="rag-av-flag-variant rag-av-flag-en">
                                <rect x="43" y="33" width="20" height="14" fill="#012169" />
                                <line x1="43" y1="33" x2="63" y2="47" stroke="#ffffff" stroke-width="3" />
                                <line x1="63" y1="33" x2="43" y2="47" stroke="#ffffff" stroke-width="3" />
                                <line x1="43" y1="33" x2="63" y2="47" stroke="#c8102e" stroke-width="1.4" />
                                <line x1="63" y1="33" x2="43" y2="47" stroke="#c8102e" stroke-width="1.4" />
                                <rect x="50.5" y="33" width="5" height="14" fill="#ffffff" />
                                <rect x="43" y="37.5" width="20" height="5" fill="#ffffff" />
                                <rect x="51.5" y="33" width="3" height="14" fill="#c8102e" />
                                <rect x="43" y="38.5" width="20" height="3" fill="#c8102e" />
                            </g>
                            <g class="rag-av-flag-variant rag-av-flag-es">
                                <rect x="43" y="33" width="20" height="3.5" fill="#aa151b" />
                                <rect x="43" y="36.5" width="20" height="7" fill="#f1bf00" />
                                <rect x="43" y="43.5" width="20" height="3.5" fill="#aa151b" />
                                <circle cx="48.5" cy="40" r="1.4" fill="#aa151b" />
                            </g>
                            <g class="rag-av-flag-variant rag-av-flag-ta">
                                <rect x="43" y="33" width="20" height="14" fill="#ffbe29" />
                                <rect x="44" y="34" width="2.7" height="12" fill="#00534e" />
                                <rect x="46.7" y="34" width="2.7" height="12" fill="#eb7400" />
                                <rect x="50.3" y="34" width="11.7" height="12" fill="#8d153a" />
                                <circle cx="51.2" cy="35" r="0.6" fill="#ffbe29" />
                                <circle cx="61.1" cy="35" r="0.6" fill="#ffbe29" />
                                <circle cx="51.2" cy="45" r="0.6" fill="#ffbe29" />
                                <circle cx="61.1" cy="45" r="0.6" fill="#ffbe29" />
                                <path d="M53.5 42.5 C54 39.5, 56 37.5, 58.2 38.2 C59.2 38.5, 59.8 39.5, 59.2 40.5 L57.5 40.2 L58 42.5 L56.4 42.5 L56 41 L54.8 42.5 Z" fill="#ffbe29" />
                                <line x1="53.6" y1="36.5" x2="53.6" y2="41.5" stroke="#ffbe29" stroke-width="1" stroke-linecap="round" />
                            </g>
                        </g>
                        <rect x="43" y="33" width="20" height="14" rx="1" fill="none" stroke="#ffffff" stroke-width="1.1" />
                    </g>
                </g>

                <!-- Manette -->
                <g class="rag-av-prop rag-av-gamepad">
                    <rect x="37" y="42" width="23" height="12" rx="5.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.6" />
                    <circle cx="43" cy="48" r="1.8" fill="#ffffff" />
                    <circle cx="53.5" cy="46.5" r="1.4" fill="var(--rag-prop-accent, #ff4d4d)" />
                    <circle cx="55.5" cy="49.5" r="1.4" fill="#fde047" />
                </g>

                <!-- Raquette -->
                <g class="rag-av-prop rag-av-racket">
                    <ellipse cx="52" cy="40" rx="6.5" ry="8" transform="rotate(25 52 40)" fill="rgba(255,255,255,0.18)" stroke="#ffffff" stroke-width="1.8" />
                    <line x1="47" y1="47" x2="41" y2="56" stroke="var(--rag-prop-accent, #ff4d4d)" stroke-width="2.8" stroke-linecap="round" />
                    <circle cx="59" cy="48" r="2.5" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                </g>

                <!-- Cœur (Bénévolat) -->
                <g class="rag-av-prop rag-av-heart">
                    <path d="M50 53 C42 47, 40 40, 44.5 37.5 C47.5 36, 50 38.5, 50 40.5 C50 38.5, 52.5 36, 55.5 37.5 C60 40, 58 47, 50 53 Z" fill="var(--rag-prop-accent, #ff4d4d)" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round" />
                </g>

                <!-- Étincelle / Passion -->
                <g class="rag-av-prop rag-av-spark">
                    <path d="M50 34 L52.5 42 L60 44.5 L52.5 47 L50 55 L47.5 47 L40 44.5 L47.5 42 Z" fill="#fde047" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round" />
                </g>

                <!-- Médaille (Certifications) -->
                <g class="rag-av-prop rag-av-medal">
                    <path d="M46 34 L44 43 L49 41 L50 43 L50 34 Z" fill="#a855f7" />
                    <path d="M50 34 L50 43 L51 41 L56 43 L54 34 Z" fill="#facc15" />
                    <circle cx="50" cy="48" r="6.5" fill="#9333ea" stroke="#fde047" stroke-width="1.8" />
                    <circle cx="50" cy="48" r="2.8" fill="#facc15" />
                </g>

                <!-- Diamant (Pépite GitHub) -->
                <g class="rag-av-prop rag-av-diamond">
                    <polygon points="44,35 56,35 61,42 50,55 39,42" fill="#38bdf8" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round" />
                    <polyline points="39,42 61,42" stroke="#e0f2fe" stroke-width="1.2" />
                    <polyline points="44,35 47,42 50,55 53,42 56,35" stroke="#bae6fd" stroke-width="1.1" fill="none" />
                </g>
            </svg>
            <div class="rag-about-bubble" role="status" aria-live="polite">
                <p class="rag-about-bubble-text"></p>
                <a class="rag-about-project-btn hidden" href="#" target="_blank" rel="noopener noreferrer"></a>
            </div>
        `;

        const clearAboutTimers = () => {
            clearTimeout(aboutHoverTimer);
            clearTimeout(aboutReturnTimer);
            clearTimeout(aboutCleanupTimer);
            clearTimeout(aboutDonutMineTimer);
            clearTimeout(aboutDonutHideTimer);
            clearTimeout(aboutMobileTimer);
            clearInterval(aboutDirtInterval);
            aboutDirtInterval = null;
            if (aboutFlyRaf) {
                cancelAnimationFrame(aboutFlyRaf);
                aboutFlyRaf = null;
            }
        };

        const cleanupAboutReducedBubble = () => {
            if (aboutReducedBubbleEl) {
                aboutReducedBubbleEl.remove();
                aboutReducedBubbleEl = null;
            }
        };

        const spawnAboutDirtParticle = (cx, cy) => {
            if (isReducedMotion()) return;
            const p = document.createElement('span');
            p.className = 'rag-about-dirt';
            p.setAttribute('aria-hidden', 'true');
            const ang = -Math.PI * (0.15 + Math.random() * 0.7);
            const dist = 22 + Math.random() * 26;
            p.style.left = `${(cx + (Math.random() - 0.5) * 14).toFixed(1)}px`;
            p.style.top = `${(cy + 8).toFixed(1)}px`;
            p.style.setProperty('--dx', `${(Math.cos(ang) * dist * (Math.random() < 0.5 ? -1 : 1)).toFixed(1)}px`);
            p.style.setProperty('--dy', `${(Math.sin(ang) * dist - 6).toFixed(1)}px`);
            p.style.backgroundColor = Math.random() < 0.55 ? '#92400e' : '#78716c';
            document.body.appendChild(p);
            setTimeout(() => p.remove(), 680);
        };

        const getNavbarBottom = () => {
            const nav = document.getElementById('navbar');
            if (!nav) return 0;
            const r = nav.getBoundingClientRect();
            return r.bottom > 0 ? r.bottom : 0;
        };

        const getAboutObstacles = () => {
            const selectors = [
                '.about-photo',
                '.about-grid .about-card',
                '.about-grid .info-card',
                '#moreInfoBtn',
                '#extraInfoSection .extra-header',
                '#extraInfoSection .info-block-label',
                '#extraInfoSection .extra-badge',
                '#extraInfoSection .extra-lang-row',
                '#extraInfoSection .extra-interest-sub',
                '#extraInfoSection .extra-cert-btn',
                '#githubStatsSection .gh-header',
                '#githubStatsSection .gh-stat-card',
                '#githubStatsSection .gh-viz-block',
                '#githubStatsSection .gh-footer-row'
            ];
            const rects = [];
            aboutSection.querySelectorAll(selectors.join(', ')).forEach((node) => {
                const r = node.getBoundingClientRect();
                if (r.width > 0 && r.height > 0) {
                    rects.push(r);
                }
            });
            return rects;
        };

        const rectsOverlap = (a, b, pad = 4) =>
            !(a.right + pad <= b.left || a.left - pad >= b.right || a.bottom + pad <= b.top || a.top - pad >= b.bottom);

        const getPreferredDirsForElement = (el) => {
            if (el.classList.contains('about-photo')) {
                return ['left', 'above', 'below', 'right'];
            }
            if (el.closest('#githubStatsSection')) {
                return ['right', 'above', 'below', 'left'];
            }
            if (
                el.querySelector('[data-translate="about-location"]') ||
                el.querySelector('[data-translate="about-email"]') ||
                el.querySelector('[data-translate="about-phone"]')
            ) {
                return ['above', 'below', 'left', 'right'];
            }
            if (
                el.querySelector('[data-translate="about-formation"]') ||
                el.querySelector('.fa-github') ||
                el.querySelector('.fa-linkedin')
            ) {
                return ['below', 'above', 'left', 'right'];
            }
            return ['above', 'below', 'left', 'right'];
        };

        const buildCandidateBoxes = (targetRect, dir, bubbleDir, robotSize, bubbleW, bubbleH) => {
            const gap = 10;
            const bGap = 8;
            let rLeft = 0;
            let rTop = 0;
            let bLeft = 0;
            let bTop = 0;

            if (dir === 'above') {
                rLeft = targetRect.left + targetRect.width / 2 - robotSize / 2;
                rTop = targetRect.top - gap - robotSize;
            } else if (dir === 'below') {
                rLeft = targetRect.left + targetRect.width / 2 - robotSize / 2;
                rTop = targetRect.bottom + gap;
            } else if (dir === 'left') {
                rLeft = targetRect.left - gap - robotSize;
                rTop = targetRect.top + targetRect.height / 2 - robotSize / 2;
            } else {
                rLeft = targetRect.right + gap;
                rTop = targetRect.top + targetRect.height / 2 - robotSize / 2;
            }

            if (bubbleDir === 'above') {
                bLeft = rLeft + robotSize / 2 - bubbleW / 2;
                bTop = rTop - bGap - bubbleH;
            } else if (bubbleDir === 'below') {
                bLeft = rLeft + robotSize / 2 - bubbleW / 2;
                bTop = rTop + robotSize + bGap;
            } else if (bubbleDir === 'left') {
                bLeft = rLeft - bGap - bubbleW;
                bTop = rTop + robotSize / 2 - bubbleH / 2;
            } else {
                bLeft = rLeft + robotSize + bGap;
                bTop = rTop + robotSize / 2 - bubbleH / 2;
            }

            return {
                dir: bubbleDir,
                robotSize,
                left: rLeft,
                top: rTop,
                robotBox: { left: rLeft, top: rTop, right: rLeft + robotSize, bottom: rTop + robotSize },
                bubbleBox: { left: bLeft, top: bTop, right: bLeft + bubbleW, bottom: bTop + bubbleH }
            };
        };

        const isCandidateValid = (cand, obstacles, minTop) => {
            const maxR = window.innerWidth - 8;
            const maxB = window.innerHeight - 8;
            const { robotBox, bubbleBox } = cand;

            if (
                robotBox.left < 8 || robotBox.right > maxR ||
                robotBox.top < minTop || robotBox.bottom > maxB ||
                bubbleBox.left < 8 || bubbleBox.right > maxR ||
                bubbleBox.top < minTop || bubbleBox.bottom > maxB
            ) {
                return false;
            }

            for (let i = 0; i < obstacles.length; i += 1) {
                if (rectsOverlap(robotBox, obstacles[i], 3) || rectsOverlap(bubbleBox, obstacles[i], 3)) {
                    return false;
                }
            }
            return true;
        };

        const computeAboutSpot = (el, isDonut = false, bubbleW = 190, bubbleH = 44) => {
            const rect = el.getBoundingClientRect();
            const minTop = getNavbarBottom() + 8;

            if (isDonut) {
                const robotSize = 64;
                const left = Math.max(8, Math.min(window.innerWidth - robotSize - 8, rect.left + rect.width / 2 - robotSize / 2));
                const top = Math.max(minTop, Math.min(window.innerHeight - robotSize - 8, rect.top + rect.height / 2 - robotSize / 2));
                const bubbleDir = top - bubbleH - 12 >= minTop ? 'above' : 'below';
                return { left, top, robotSize, dir: bubbleDir, isDonutCenter: true };
            }

            const dirs = getPreferredDirsForElement(el);
            const obstacles = getAboutObstacles();

            for (const size of [64, 40]) {
                for (const dir of dirs) {
                    const bubbleDirs = (dir === 'left' || dir === 'right') ? [dir, 'above', 'below'] : [dir];
                    for (const bDir of bubbleDirs) {
                        const cand = buildCandidateBoxes(rect, dir, bDir, size, bubbleW, bubbleH);
                        if (isCandidateValid(cand, obstacles, minTop)) {
                            return cand;
                        }
                    }
                }
            }

            return { fallbackBubbleOnly: true };
        };

        const updateAboutBubbleContent = (text, repo = null) => {
            const container = aboutVisitorEl || aboutReducedBubbleEl;
            if (!container) return;
            const textNode = container.querySelector('.rag-about-bubble-text');
            const btnNode = container.querySelector('.rag-about-project-btn');
            const bubbleBox = container.classList.contains('rag-about-reduced-bubble')
                ? container
                : container.querySelector('.rag-about-bubble');

            if (textNode) textNode.textContent = text;
            if (btnNode) {
                if (repo && repo.html_url) {
                    btnNode.textContent = getLang() === 'en' ? 'View project' : 'Voir le projet';
                    btnNode.href = repo.html_url;
                    btnNode.classList.remove('hidden');
                    btnNode.style.display = 'inline-block';
                    if (bubbleBox) bubbleBox.classList.add('is-interactive');
                } else {
                    btnNode.classList.add('hidden');
                    btnNode.style.display = '';
                    if (bubbleBox) bubbleBox.classList.remove('is-interactive');
                }
            }
        };

        const positionAboutBubble = (spot) => {
            if (!aboutVisitorEl || !spot) return;
            const b = aboutVisitorEl.querySelector('.rag-about-bubble');
            if (!b) return;
            const dir = spot.dir || 'above';
            b.setAttribute('data-dir', dir);
            b.classList.remove('is-below');

            if (dir === 'above' || dir === 'below') {
                const size = spot.robotSize || 64;
                const center = spot.left + size / 2;
                if (center + 115 > window.innerWidth - 8) {
                    b.style.left = 'auto';
                    b.style.right = '0';
                    b.style.transform = 'none';
                } else if (center - 115 < 8) {
                    b.style.left = '0';
                    b.style.right = 'auto';
                    b.style.transform = 'none';
                } else {
                    b.style.left = '50%';
                    b.style.right = 'auto';
                    b.style.transform = 'translateX(-50%)';
                }
            } else {
                b.style.left = '';
                b.style.right = '';
                b.style.transform = '';
            }
        };

        const setVisitorPropClass = (propKey, flagCode) => {
            if (!aboutVisitorEl) return;
            aboutVisitorEl.setAttribute('data-prop', propKey || '');
            if (propKey === 'flag' && flagCode) {
                aboutVisitorEl.setAttribute('data-flag', flagCode);
            } else {
                aboutVisitorEl.removeAttribute('data-flag');
            }
        };

        const finishAboutVisit = (immediate = false) => {
            aboutVisitToken += 1;
            const myToken = aboutVisitToken;
            clearAboutTimers();
            cleanupAboutReducedBubble();
            currentAboutTarget = null;
            currentAboutReaction = null;
            currentDiamondRepo = null;
            isMouseOnAboutBubble = false;
            isDonutDiamondActive = false;

            if (!aboutVisitorEl) {
                ragFab.classList.remove('is-about-visiting');
                isAboutVisiting = false;
                return;
            }

            if (immediate || isReducedMotion()) {
                aboutVisitorEl.remove();
                aboutVisitorEl = null;
                ragFab.classList.remove('is-about-visiting');
                isAboutVisiting = false;
                resetIdle();
                return;
            }

            const fabRect = ragFab.getBoundingClientRect();
            aboutVisitorEl.classList.remove('is-mining', 'is-diamond', 'is-compact');
            aboutVisitorEl.style.left = `${fabRect.left.toFixed(1)}px`;
            aboutVisitorEl.style.top = `${fabRect.top.toFixed(1)}px`;
            const b = aboutVisitorEl.querySelector('.rag-about-bubble');
            if (b) b.style.opacity = '0';

            aboutCleanupTimer = setTimeout(() => {
                if (myToken !== aboutVisitToken) return;
                if (aboutVisitorEl) {
                    aboutVisitorEl.remove();
                    aboutVisitorEl = null;
                }
                ragFab.classList.remove('is-about-visiting');
                isAboutVisiting = false;
                resetIdle();
            }, 460);
        };

        const revealDonutDiamond = () => {
            const repo = pickRandomGithubRepo();
            currentDiamondRepo = repo;
            isDonutDiamondActive = true;
            clearInterval(aboutDirtInterval);
            aboutDirtInterval = null;

            const en = getLang() === 'en';
            const msg = en
                ? `I found a gem: ${repo.name}!`
                : `J'ai trouvé une pépite : ${repo.name} !`;

            if (isTouchOrMobile()) {
                if (!guideMuted) {
                    clearTimeout(hideTimer);
                    if (moreBtn) moreBtn.classList.add('hidden');
                    if (actionLink) {
                        actionLink.textContent = en ? 'View project' : 'Voir le projet';
                        actionLink.href = repo.html_url;
                        actionLink.target = '_blank';
                        actionLink.rel = 'noopener noreferrer';
                        actionLink.removeAttribute('download');
                        actionLink.classList.remove('hidden');
                    }
                    bubble.classList.remove('hidden');
                    typeOrSetText(msg, false);
                    aboutDonutHideTimer = setTimeout(() => {
                        if (!isMouseOnBubble) hideBubble();
                        isDonutDiamondActive = false;
                    }, 6000);
                }
                return;
            }

            if (aboutVisitorEl) {
                aboutVisitorEl.classList.remove('is-mining');
                aboutVisitorEl.classList.add('is-diamond');
                setVisitorPropClass('diamond');
            }
            updateAboutBubbleContent(msg, repo);

            clearTimeout(aboutDonutHideTimer);
            aboutDonutHideTimer = setTimeout(() => {
                if (!isMouseOnAboutBubble) {
                    finishAboutVisit();
                }
            }, 6000);
        };

        const startAboutVisit = (el, reaction) => {
            if (!el || !reaction || isBlockedByOverlay()) return;
            aboutVisitToken += 1;
            const myToken = aboutVisitToken;
            clearAboutTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isSkating = false;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-skating');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);

            currentAboutTarget = el;
            currentAboutReaction = reaction;
            currentDiamondRepo = null;
            isDonutDiamondActive = false;
            const en = getLang() === 'en';
            const msg = en ? reaction.en : reaction.fr;

            // Sur mobile : réaction à l'appui, sans vol
            if (isTouchOrMobile()) {
                if (guideMuted) return;
                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                currentCardQuestion = '';
                contactBubbleActive = false;
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) actionLink.classList.add('hidden');
                bubble.classList.remove('hidden');
                typeOrSetText(msg, false);

                if (reaction.isDonut) {
                    aboutDonutMineTimer = setTimeout(revealDonutDiamond, 2000);
                } else {
                    aboutMobileTimer = setTimeout(() => {
                        if (!isMouseOnBubble) hideBubble();
                    }, 4000);
                }
                return;
            }

            const showBubbleOnlyFallback = (msgText, repo = null) => {
                if (aboutVisitorEl) {
                    aboutVisitorEl.remove();
                    aboutVisitorEl = null;
                }
                ragFab.classList.remove('is-about-visiting');
                isAboutVisiting = false;
                if (guideMuted) return;
                clearTimeout(hideTimer);
                currentVisibleKey = null;
                currentCardKey = null;
                currentCardQuestion = '';
                contactBubbleActive = false;
                if (moreBtn) moreBtn.classList.add('hidden');
                if (actionLink) {
                    if (repo && repo.html_url) {
                        actionLink.textContent = en ? 'View project' : 'Voir le projet';
                        actionLink.href = repo.html_url;
                        actionLink.target = '_blank';
                        actionLink.rel = 'noopener noreferrer';
                        actionLink.removeAttribute('download');
                        actionLink.classList.remove('hidden');
                    } else {
                        actionLink.classList.add('hidden');
                    }
                }
                bubble.classList.remove('hidden');
                typeOrSetText(msgText, false);
            };

            const spot = computeAboutSpot(el, Boolean(reaction.isDonut));
            if (spot.fallbackBubbleOnly) {
                showBubbleOnlyFallback(msg, null);
                if (reaction.isDonut) {
                    aboutDonutMineTimer = setTimeout(revealDonutDiamond, 2000);
                }
                return;
            }

            hideBubble();
            isAboutVisiting = true;

            // Si animations réduites : pas de mouvement / pas de vol
            if (isReducedMotion()) {
                cleanupAboutReducedBubble();
                aboutReducedBubbleEl = document.createElement('div');
                aboutReducedBubbleEl.className = 'rag-about-reduced-bubble';
                aboutReducedBubbleEl.innerHTML = `<p class="rag-about-bubble-text"></p><a class="rag-about-project-btn hidden" href="#" target="_blank" rel="noopener noreferrer"></a>`;
                aboutReducedBubbleEl.style.left = `${Math.max(8, Math.min(window.innerWidth - 235, spot.left)).toFixed(1)}px`;
                aboutReducedBubbleEl.style.top = `${Math.max(getNavbarBottom() + 8, spot.top).toFixed(1)}px`;
                aboutReducedBubbleEl.addEventListener('mouseenter', () => {
                    isMouseOnAboutBubble = true;
                    clearTimeout(aboutDonutHideTimer);
                    clearTimeout(aboutReturnTimer);
                });
                aboutReducedBubbleEl.addEventListener('mouseleave', () => {
                    isMouseOnAboutBubble = false;
                    if (isDonutDiamondActive) {
                        aboutDonutHideTimer = setTimeout(() => {
                            if (!isMouseOnAboutBubble) finishAboutVisit(true);
                        }, 800);
                    }
                });
                document.body.appendChild(aboutReducedBubbleEl);
                updateAboutBubbleContent(msg, null);
                if (reaction.isDonut) {
                    aboutDonutMineTimer = setTimeout(revealDonutDiamond, 2000);
                }
                return;
            }

            if (!aboutVisitorEl) {
                const fabRect = ragFab.getBoundingClientRect();
                ragFab.classList.add('is-about-visiting');
                aboutVisitorEl = document.createElement('div');
                aboutVisitorEl.className = 'rag-about-visitor';
                aboutVisitorEl.setAttribute('aria-hidden', 'true');
                aboutVisitorEl.innerHTML = buildAboutVisitorSvg();
                aboutVisitorEl.style.left = `${fabRect.left.toFixed(1)}px`;
                aboutVisitorEl.style.top = `${fabRect.top.toFixed(1)}px`;

                const b = aboutVisitorEl.querySelector('.rag-about-bubble');
                if (b) {
                    b.addEventListener('mouseenter', () => {
                        isMouseOnAboutBubble = true;
                        clearTimeout(aboutReturnTimer);
                        clearTimeout(aboutDonutHideTimer);
                    });
                    b.addEventListener('mouseleave', () => {
                        isMouseOnAboutBubble = false;
                        if (isDonutDiamondActive) {
                            aboutDonutHideTimer = setTimeout(() => {
                                if (!isMouseOnAboutBubble) finishAboutVisit();
                            }, 6000);
                        } else if (!currentAboutTarget) {
                            aboutReturnTimer = setTimeout(() => finishAboutVisit(), 260);
                        }
                    });
                }

                document.body.appendChild(aboutVisitorEl);
                void aboutVisitorEl.offsetWidth;
            }

            aboutVisitorEl.classList.remove('is-mining', 'is-diamond', 'is-compact');
            setVisitorPropClass(reaction.propKey, reaction.flagCode);
            updateAboutBubbleContent(msg, null);
            const b = aboutVisitorEl.querySelector('.rag-about-bubble');
            const measuredW = b ? Math.min(230, Math.max(68, b.offsetWidth || 120)) : 120;
            const measuredH = b ? Math.max(32, b.offsetHeight || 38) : 38;
            const finalSpot = computeAboutSpot(el, Boolean(reaction.isDonut), measuredW, measuredH);
            if (finalSpot.fallbackBubbleOnly) {
                showBubbleOnlyFallback(msg, null);
                if (reaction.isDonut) {
                    aboutDonutMineTimer = setTimeout(revealDonutDiamond, 2000);
                }
                return;
            }
            if (finalSpot.robotSize === 40) {
                aboutVisitorEl.classList.add('is-compact');
            }
            positionAboutBubble(finalSpot);
            if (b) b.style.opacity = '1';

            aboutVisitorEl.style.left = `${finalSpot.left.toFixed(1)}px`;
            aboutVisitorEl.style.top = `${finalSpot.top.toFixed(1)}px`;

            if (reaction.isDonut) {
                aboutVisitorEl.classList.add('is-mining');
                const cx = finalSpot.left + 32;
                const cy = finalSpot.top + 32;
                setTimeout(() => {
                    if (isAboutVisiting && currentAboutTarget === el) {
                        spawnAboutDirtParticle(cx, cy);
                        aboutDirtInterval = setInterval(() => {
                            if (isAboutVisiting && currentAboutTarget === el && !isDonutDiamondActive) {
                                spawnAboutDirtParticle(cx, cy);
                            }
                        }, 160);
                    }
                }, 280);
                aboutDonutMineTimer = setTimeout(() => {
                    if (isAboutVisiting && currentAboutTarget === el) {
                        revealDonutDiamond();
                    }
                }, 2000);
            }
        };

        const ABOUT_TARGET_SELECTOR = '.about-photo, .about-grid .about-card, .about-grid .info-card, #extraQualitiesList .extra-badge, #extraLanguagesList .extra-lang-row, #extraInterestsList .extra-badge, #extraCertsList .extra-cert-btn, .gh-donut-box';

        const findAboutTarget = (node) => {
            if (!node || !node.closest) return null;
            const match = node.closest(ABOUT_TARGET_SELECTOR);
            return match && aboutSection.contains(match) ? match : null;
        };

        // Attacher mouseenter / mouseleave directement sur chaque carte entière (y compris après ouverture du +)
        const bindAboutTargets = () => {
            aboutSection.querySelectorAll(ABOUT_TARGET_SELECTOR).forEach((target) => {
                if (target.dataset.ragAboutBound === 'true') return;
                target.dataset.ragAboutBound = 'true';

                target.addEventListener('mouseenter', () => {
                    if (isTouchOrMobile()) return;
                    const reaction = getAboutElementReaction(target);
                    if (!reaction) return;

                    clearAboutTimers();
                    aboutHoverTimer = setTimeout(() => {
                        startAboutVisit(target, reaction);
                    }, 300);
                });

                target.addEventListener('mouseleave', (e) => {
                    if (isTouchOrMobile()) return;
                    clearTimeout(aboutHoverTimer);
                    const related = e.relatedTarget;
                    if (related && aboutVisitorEl && aboutVisitorEl.contains(related)) return;

                    const nextTarget = findAboutTarget(related);
                    if (nextTarget && nextTarget !== target) return;

                    // Ne pas interrompre la fouille du donut ni la bulle diamant si la souris reste dans #githubStatsSection
                    if (target.classList.contains('gh-donut-box') && related && related.closest && related.closest('#githubStatsSection')) {
                        return;
                    }

                    if (isDonutDiamondActive) {
                        currentAboutTarget = null;
                        return;
                    }
                    aboutReturnTimer = setTimeout(() => {
                        if (!isMouseOnAboutBubble) finishAboutVisit();
                    }, 220);
                });
            });
        };

        bindAboutTargets();

        const extraInfoEl = document.getElementById('extraInfoSection');
        const moreInfoSectionEl = document.getElementById('moreInfoSection');
        const moreInfoToggleBtn = document.getElementById('moreInfoBtn');
        if ('MutationObserver' in window) {
            const aboutDomObserver = new MutationObserver(() => bindAboutTargets());
            if (extraInfoEl) aboutDomObserver.observe(extraInfoEl, { childList: true, subtree: true });
            if (moreInfoSectionEl) aboutDomObserver.observe(moreInfoSectionEl, { attributes: true, attributeFilter: ['class'] });
        }
        if (moreInfoToggleBtn) {
            moreInfoToggleBtn.addEventListener('click', () => {
                setTimeout(bindAboutTargets, 60);
            });
        }

        // Recalcul au défilement et au redimensionnement
        const repositionOnViewportChange = () => {
            if (!isAboutVisiting || !currentAboutTarget || !currentAboutReaction || !aboutVisitorEl) return;
            const b = aboutVisitorEl.querySelector('.rag-about-bubble');
            const measuredW = b ? Math.min(230, Math.max(68, b.offsetWidth || 120)) : 120;
            const measuredH = b ? Math.max(32, b.offsetHeight || 38) : 38;
            const nextSpot = computeAboutSpot(currentAboutTarget, Boolean(currentAboutReaction.isDonut), measuredW, measuredH);
            if (nextSpot.fallbackBubbleOnly) return;
            aboutVisitorEl.classList.toggle('is-compact', nextSpot.robotSize === 40);
            positionAboutBubble(nextSpot);
            aboutVisitorEl.style.left = `${nextSpot.left.toFixed(1)}px`;
            aboutVisitorEl.style.top = `${nextSpot.top.toFixed(1)}px`;
        };
        window.addEventListener('scroll', repositionOnViewportChange, { passive: true });
        window.addEventListener('resize', repositionOnViewportChange, { passive: true });

        // Quitter la section -> le robot reprend sa place
        aboutSection.addEventListener('mouseleave', (e) => {
            if (isTouchOrMobile()) return;
            if (e.relatedTarget && aboutVisitorEl && aboutVisitorEl.contains(e.relatedTarget)) return;
            clearTimeout(aboutHoverTimer);
            if (!isMouseOnAboutBubble) {
                finishAboutVisit();
            }
        });

        if ('IntersectionObserver' in window) {
            const aboutOutObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting && isAboutVisiting) {
                        finishAboutVisit();
                    }
                });
            }, { threshold: 0 });
            aboutOutObserver.observe(aboutSection);
        }

        // Mobile : réaction à l'appui sans vol, sans bloquer aucun clic
        aboutSection.addEventListener('click', (e) => {
            if (!isTouchOrMobile()) return;
            const target = findAboutTarget(e.target);
            if (!target) return;
            const reaction = getAboutElementReaction(target);
            if (!reaction) return;
            startAboutVisit(target, reaction);
        }, { passive: true });

        // Mise à jour si changement de langue pendant la visite
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isAboutVisiting && !aboutReducedBubbleEl) return;
            const en = getLang() === 'en';
            if (isDonutDiamondActive && currentDiamondRepo) {
                const msg = en
                    ? `I found a gem: ${currentDiamondRepo.name}!`
                    : `J'ai trouvé une pépite : ${currentDiamondRepo.name} !`;
                updateAboutBubbleContent(msg, currentDiamondRepo);
            } else if (currentAboutReaction) {
                updateAboutBubbleContent(en ? currentAboutReaction.en : currentAboutReaction.fr, null);
            }
        });
    }

    // ========================================================================
    // PLACEMENT COMMUN DES SCÈNES EXPÉRIENCES (TOUJOURS EN HAUT, POSÉ SUR LA CARTE OU SOUS LE MENU)
    // ========================================================================
    const positionExpStage = (stageEl, contentEl) => {
        if (!stageEl || !contentEl) return;
        settleExpPacking();
        const mobile = isTouchOrMobile();
        const cardRect = contentEl.getBoundingClientRect();
        const nav = document.getElementById('navbar');
        const minTop = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 6;

        const expItem = contentEl.closest('.exp-item');
        const timeline = expItem ? expItem.closest('.exp-timeline') : null;
        const firstItem = timeline ? timeline.querySelector('.exp-item:not(.is-filtered-out)') : null;
        const isFirstInGroup = Boolean(expItem && firstItem && expItem === firstItem);

        const normalH = isFirstInGroup ? 78 : (mobile ? 92 : 126);
        const aboveTop = cardRect.top - normalH - (isFirstInGroup ? 4 : 0);
        const isStickyTop = aboveTop < minTop;

        stageEl.classList.toggle('is-first-in-group', isFirstInGroup);
        stageEl.classList.toggle('is-mobile-compact', mobile || isStickyTop || isFirstInGroup);
        stageEl.classList.toggle('is-sticky-compact', isStickyTop);

        let left = cardRect.left;
        let width = cardRect.width;
        if (isFirstInGroup && !mobile && !isStickyTop) {
            const group = expItem.closest('.exp-group');
            const subtitleEl = group ? group.querySelector('.experience-subtitle') : null;
            if (subtitleEl) {
                const subRect = subtitleEl.getBoundingClientRect();
                const freeLeft = Math.max(cardRect.left, subRect.right + 12);
                if (cardRect.right - freeLeft >= 220) {
                    left = freeLeft;
                    width = cardRect.right - freeLeft;
                }
            }
        }

        const top = isStickyTop ? minTop : aboveTop;
        stageEl.style.left = `${left.toFixed(1)}px`;
        stageEl.style.width = `${width.toFixed(1)}px`;
        stageEl.style.top = `${top.toFixed(1)}px`;
    };

    // ========================================================================
    // ROBOT GUIDE ENTREPÔT — PRÉPARATEUR DE COMMANDES (#experience [data-exp-id="carrefour"])
    // ========================================================================
    const carrefourCard = document.querySelector('#experience .exp-item[data-exp-id="carrefour"]');
    if (carrefourCard) {
        const carrefourContent = carrefourCard.querySelector('.timeline-content') || carrefourCard;
        const carrefourVideoBtn = carrefourCard.querySelector('.doc-btn--video');
        let whStageEl = null;
        let whTimers = [];
        let whMobileTimer = null;
        let whPhase = 'idle'; // 'start' | 'ready' | 'popcorn'

        const clearWhTimers = () => {
            whTimers.forEach((t) => clearTimeout(t));
            whTimers = [];
            clearTimeout(whMobileTimer);
            whMobileTimer = null;
        };

        const getWhMsg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'popcorn') return en ? "Let's see Steve in action!" : 'Voyons Steve en action !';
            if (phase === 'ready') return en ? 'Order ready! Precision and speed.' : 'Commande prête ! Rigueur et rapidité.';
            return en ? "CACES in hand, let's roll!" : "CACES en poche, c'est parti !";
        };

        const buildWhStageHtml = () => `
            <div class="rag-wh-bubble" role="status" aria-live="polite"></div>
            <div class="rag-wh-scene" aria-hidden="true">
                <div class="rag-wh-beep">${getLang() === 'en' ? 'beep beep!' : 'bip bip !'}</div>
                <svg class="rag-wh-forklift" viewBox="0 0 112 78" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Chariot élévateur jaune -->
                    <rect x="14" y="42" width="46" height="20" rx="5" fill="#facc15" stroke="#ffffff" stroke-width="1.6" />
                    <rect x="10" y="50" width="10" height="12" rx="3" fill="#eab308" stroke="#ffffff" stroke-width="1.3" />
                    <!-- Arceau cabine -->
                    <path d="M22 42 L24 14 L52 14 L55 42" stroke="#1e293b" stroke-width="3" fill="none" stroke-linejoin="round" />
                    <line x1="24" y1="14" x2="52" y2="14" stroke="#facc15" stroke-width="2.5" stroke-linecap="round" />
                    <!-- Gyrophare -->
                    <circle cx="38" cy="11" r="2.8" fill="#f97316" stroke="#ffffff" stroke-width="1" />
                    <!-- Robot au volant (casque + gilet orange) -->
                    <g class="rag-wh-driver">
                        <!-- Gilet orange -->
                        <path d="M29 36 L47 36 L49 44 L27 44 Z" fill="#f97316" stroke="#ffffff" stroke-width="1.1" stroke-linejoin="round" />
                        <line x1="31" y1="40" x2="45" y2="40" stroke="#fde047" stroke-width="1.3" />
                        <!-- Tête du robot -->
                        <rect x="28" y="20" width="20" height="16" rx="5.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.5" />
                        <rect x="31" y="23" width="14" height="10" rx="3" fill="#090d16" />
                        <rect x="33.5" y="26" width="3" height="4" rx="1.4" fill="#ff4d4d" />
                        <rect x="39.5" y="26" width="3" height="4" rx="1.4" fill="#ff4d4d" />
                        <!-- Casque de chantier -->
                        <path d="M27 22 C28 14, 48 14, 49 22 Z" fill="#facc15" stroke="#ffffff" stroke-width="1.3" />
                        <line x1="25" y1="22" x2="51" y2="22" stroke="#eab308" stroke-width="2.2" stroke-linecap="round" />
                        <!-- Pop-corn (au clic vidéo) -->
                        <g class="rag-wh-popcorn">
                            <polygon points="48,30 57,30 55,42 50,42" fill="#ef4444" stroke="#ffffff" stroke-width="1.1" />
                            <line x1="51.5" y1="30" x2="51.5" y2="42" stroke="#ffffff" stroke-width="1.2" />
                            <line x1="54" y1="30" x2="54" y2="42" stroke="#ffffff" stroke-width="1.2" />
                            <circle cx="50" cy="28" r="2.2" fill="#fef08a" />
                            <circle cx="53" cy="27" r="2.4" fill="#ffffff" />
                            <circle cx="56" cy="29" r="2" fill="#fde047" />
                        </g>
                    </g>
                    <!-- Roues -->
                    <circle cx="24" cy="64" r="7" fill="#0f172a" stroke="#ffffff" stroke-width="1.6" />
                    <circle cx="24" cy="64" r="2.5" fill="#94a3b8" />
                    <circle cx="52" cy="64" r="7" fill="#0f172a" stroke="#ffffff" stroke-width="1.6" />
                    <circle cx="52" cy="64" r="2.5" fill="#94a3b8" />
                    <!-- Mât -->
                    <rect x="61" y="16" width="4" height="48" rx="1.5" fill="#334155" stroke="#ffffff" stroke-width="1.2" />
                    <!-- Fourche + palette portée -->
                    <g class="rag-wh-fork-group">
                        <path d="M65 56 L88 56 L88 59 L65 59 Z" fill="#94a3b8" stroke="#ffffff" stroke-width="1" />
                        <rect x="67" y="51" width="22" height="5" rx="1" fill="#b45309" stroke="#fde68a" stroke-width="0.9" />
                    </g>
                </svg>
                <svg class="rag-wh-stack" viewBox="0 0 58 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Palette au sol -->
                    <rect x="6" y="55" width="46" height="6" rx="1.2" fill="#b45309" stroke="#fde68a" stroke-width="1" />
                    <rect x="10" y="57" width="6" height="4" fill="#78350f" />
                    <rect x="26" y="57" width="6" height="4" fill="#78350f" />
                    <rect x="42" y="57" width="6" height="4" fill="#78350f" />
                    <!-- Carton 1 -->
                    <g class="rag-wh-box rag-wh-box-1">
                        <rect x="11" y="40" width="36" height="15" rx="2" fill="#d97706" stroke="#fef3c7" stroke-width="1.2" />
                        <line x1="25" y1="40" x2="33" y2="40" stroke="#fde68a" stroke-width="2.6" />
                    </g>
                    <!-- Carton 2 -->
                    <g class="rag-wh-box rag-wh-box-2">
                        <rect x="13" y="25" width="32" height="15" rx="2" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.2" />
                        <line x1="25" y1="25" x2="33" y2="25" stroke="#fde68a" stroke-width="2.6" />
                    </g>
                    <!-- Carton 3 -->
                    <g class="rag-wh-box rag-wh-box-3">
                        <rect x="16" y="10" width="26" height="15" rx="2" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.2" />
                        <line x1="25" y1="10" x2="33" y2="10" stroke="#ffffff" stroke-width="2.4" />
                    </g>
                </svg>
            </div>
        `;

        const positionWhStage = () => {
            positionExpStage(whStageEl, carrefourContent);
        };

        const stopWarehouseWork = () => {
            clearWhTimers();
            isWarehouseWorking = false;
            whPhase = 'idle';
            if (whStageEl) {
                whStageEl.remove();
                whStageEl = null;
            }
            ragFab.classList.remove('is-warehouse-working');
            resetIdle();
        };

        const setWhBubble = (phase) => {
            whPhase = phase;
            if (!whStageEl) return;
            const b = whStageEl.querySelector('.rag-wh-bubble');
            if (b) b.textContent = getWhMsg(phase);
        };

        const startWarehouseWork = (initialPhase = 'start') => {
            if (isBlockedByOverlay()) return;
            clearWhTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isWarehouseWorking = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-warehouse-working');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!whStageEl) {
                whStageEl = document.createElement('div');
                whStageEl.className = 'rag-wh-stage';
                whStageEl.setAttribute('aria-hidden', 'true');
                whStageEl.innerHTML = buildWhStageHtml();
                document.body.appendChild(whStageEl);
            }
            positionWhStage();

            if (isReducedMotion()) {
                whStageEl.classList.remove('is-entering', 'is-reversing', 'is-lifting');
                whStageEl.classList.add('has-box-1', 'has-box-2', 'has-box-3', 'is-admiring');
                whStageEl.classList.toggle('is-popcorn', initialPhase === 'popcorn');
                setWhBubble(initialPhase === 'popcorn' ? 'popcorn' : 'ready');
                return;
            }

            if (initialPhase === 'popcorn') {
                whStageEl.classList.remove('is-entering', 'is-reversing', 'is-lifting');
                whStageEl.classList.add('has-box-1', 'has-box-2', 'has-box-3', 'is-admiring', 'is-popcorn');
                setWhBubble('popcorn');
                return;
            }

            // Chorégraphie ~4 secondes
            whStageEl.className = 'rag-wh-stage is-entering' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setWhBubble('start');
            void whStageEl.offsetWidth;

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.remove('is-entering');
            }, 60));

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.add('is-lifting', 'is-reversing');
            }, 850));

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.remove('is-reversing');
                whStageEl.classList.add('has-box-1');
            }, 1550));

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.add('has-box-2');
            }, 2200));

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.add('has-box-3');
            }, 2850));

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.remove('is-lifting');
                whStageEl.classList.add('is-reversing');
            }, 3400));

            whTimers.push(setTimeout(() => {
                if (!whStageEl) return;
                whStageEl.classList.remove('is-reversing');
                whStageEl.classList.add('is-admiring');
                setWhBubble('ready');
            }, 4000));

            // Effet inverse : il enlève les cartons un par un puis recommence en boucle
            whTimers.push(setTimeout(() => {
                if (!whStageEl || !isWarehouseWorking || whPhase === 'popcorn') return;
                whStageEl.classList.remove('is-admiring');
                whStageEl.classList.add('is-lifting');
            }, 5400));

            whTimers.push(setTimeout(() => {
                if (!whStageEl || !isWarehouseWorking || whPhase === 'popcorn') return;
                whStageEl.classList.remove('has-box-3');
                whStageEl.classList.add('is-reversing');
            }, 5900));

            whTimers.push(setTimeout(() => {
                if (!whStageEl || !isWarehouseWorking || whPhase === 'popcorn') return;
                whStageEl.classList.remove('has-box-2');
            }, 6550));

            whTimers.push(setTimeout(() => {
                if (!whStageEl || !isWarehouseWorking || whPhase === 'popcorn') return;
                whStageEl.classList.remove('has-box-1', 'is-lifting');
            }, 7200));

            whTimers.push(setTimeout(() => {
                if (isWarehouseWorking && whStageEl && !isReducedMotion() && whPhase !== 'popcorn') {
                    startWarehouseWork('start');
                }
            }, 7850));
        };

        carrefourCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startWarehouseWork('start');
        });

        carrefourCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopWarehouseWork();
        });

        carrefourCard.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.doc-btn--video')) {
                startWarehouseWork('popcorn');
                if (isTouchOrMobile()) {
                    whMobileTimer = setTimeout(stopWarehouseWork, 4500);
                }
                return;
            }
            if (!isTouchOrMobile()) return;
            startWarehouseWork('start');
            whMobileTimer = setTimeout(stopWarehouseWork, 5500);
        }, { passive: true });

        if (carrefourVideoBtn) {
            carrefourVideoBtn.addEventListener('click', () => {
                startWarehouseWork('popcorn');
                if (isTouchOrMobile()) {
                    whMobileTimer = setTimeout(stopWarehouseWork, 4500);
                }
            }, { passive: true });
        }

        window.addEventListener('scroll', positionWhStage, { passive: true });
        window.addEventListener('resize', positionWhStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isWarehouseWorking || !whStageEl) return;
            setWhBubble(whPhase);
            const beep = whStageEl.querySelector('.rag-wh-beep');
            if (beep) beep.textContent = getLang() === 'en' ? 'beep beep!' : 'bip bip !';
        });
    }

    // ========================================================================
    // ROBOT GUIDE NAVAL & IA — THALES (#experience [data-exp-id="thales"])
    // ========================================================================
    const thalesExpCard = document.querySelector('#experience .exp-item[data-exp-id="thales"]');
    if (thalesExpCard) {
        const thalesContent = thalesExpCard.querySelector('.timeline-content') || thalesExpCard;
        const thalesReportBtn = thalesExpCard.querySelector('.doc-btn');
        let thalesStageEl = null;
        let thalesTimers = [];
        let thalesMobileTimer = null;
        let thalesPhase = 'aboard'; // 'aboard' | 'role' | 'dates' | 'radar' | 'stack' | 'ai' | 'radio' | 'salute'

        const clearThalesTimers = () => {
            thalesTimers.forEach((t) => clearTimeout(t));
            thalesTimers = [];
            clearTimeout(thalesMobileTimer);
            thalesMobileTimer = null;
        };

        const getThalesMsg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'role') return en ? 'At Thales, Steve is an Apprentice Data & AI Engineer.' : 'Chez Thales, Steve est apprenti ingénieur Data et IA.';
            if (phase === 'dates') return en ? 'He is in Gennevilliers, from October 2026 to September 2027.' : "Il est à Gennevilliers, d'octobre 2026 à septembre 2027.";
            if (phase === 'radar') return en ? 'Signal detected' : 'Signal détecté';
            if (phase === 'stack') return en ? 'He develops AI applications in Python and C++.' : "Il développe des applications d'IA en Python et C++.";
            if (phase === 'ai') return en ? 'LLM, RAG, MCP: AI mission in progress!' : 'LLM, RAG, MCP : mission IA en cours !';
            if (phase === 'radio') return en ? 'Message transmitted!' : 'Message transmis !';
            if (phase === 'salute') return en ? 'At your orders!' : 'À vos ordres !';
            return en ? 'All aboard with Steve at Thales!' : 'À bord avec Steve chez Thales !';
        };

        const buildThalesStageHtml = () => `
            <div class="rag-thales-bubble" role="status" aria-live="polite"></div>
            <div class="rag-thales-scene" aria-hidden="true">
                <svg class="rag-thales-svg" viewBox="0 0 180 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Réseau de neurones au-dessus du robot -->
                    <g class="rag-thales-neural">
                        <line x1="58" y1="22" x2="78" y2="12" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round" />
                        <line x1="78" y1="12" x2="102" y2="18" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round" />
                        <line x1="58" y1="22" x2="82" y2="27" stroke="#fde047" stroke-width="1.2" stroke-linecap="round" />
                        <line x1="82" y1="27" x2="102" y2="18" stroke="#fde047" stroke-width="1.2" stroke-linecap="round" />
                        <line x1="78" y1="12" x2="82" y2="27" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2" />
                        <circle cx="58" cy="22" r="2.7" fill="#38bdf8" stroke="#ffffff" stroke-width="0.9" />
                        <circle cx="78" cy="12" r="3" fill="#fde047" stroke="#ffffff" stroke-width="0.9" />
                        <circle cx="102" cy="18" r="2.7" fill="#38bdf8" stroke="#ffffff" stroke-width="0.9" />
                        <circle cx="82" cy="27" r="2.4" fill="#ffffff" stroke="#38bdf8" stroke-width="0.9" />
                    </g>

                    <!-- Symboles </> qui s'envolent -->
                    <g class="rag-thales-code-fx">
                        <text class="rag-thales-code-1" x="62" y="44" fill="#fde047" font-size="8.5" font-weight="900">&lt;/&gt;</text>
                        <text class="rag-thales-code-2" x="86" y="39" fill="#38bdf8" font-size="7.5" font-weight="900">&lt;/&gt;</text>
                    </g>

                    <!-- Navire + Robot (tangue ensemble sur les vagues) -->
                    <g class="rag-thales-vessel">
                        <!-- Ondes radio depuis l'antenne -->
                        <g class="rag-thales-radio-waves">
                            <path class="rag-thales-wave-arc rag-thales-wave-1" d="M73 18 Q80 12 87 18" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" fill="none" />
                            <path class="rag-thales-wave-arc rag-thales-wave-2" d="M69 14 Q80 5 91 14" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" fill="none" />
                            <path class="rag-thales-wave-arc rag-thales-wave-3" d="M65 10 Q80 -1 95 10" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round" fill="none" />
                        </g>

                        <!-- Robot capitaine -->
                        <g class="rag-thales-robot">
                            <!-- Antenne -->
                            <line x1="80" y1="31" x2="80" y2="23" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                            <circle class="rag-thales-antenna-dot" cx="80" cy="22" r="2.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                            <!-- Corps -->
                            <rect x="69" y="54" width="22" height="14" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                            <line x1="74" y1="59" x2="86" y2="59" stroke="#facc15" stroke-width="1.5" stroke-linecap="round" />
                            <!-- Tête -->
                            <rect x="66" y="34" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                            <rect x="70" y="38" width="20" height="12" rx="4" fill="#090d16" />
                            <!-- Yeux -->
                            <rect x="73.5" y="42" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                            <rect x="82.7" y="42" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                            <!-- Casquette de capitaine (originale, sans logo) -->
                            <g class="rag-thales-cap">
                                <path d="M65 35 C67 27, 93 27, 95 35 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round" />
                                <rect x="67" y="33.5" width="26" height="3.2" rx="1.2" fill="#0f172a" />
                                <line x1="68" y1="34.2" x2="92" y2="34.2" stroke="#facc15" stroke-width="1.2" />
                                <path d="M65 36.2 Q80 39 95 36.2 L91 38.5 Q80 40.5 69 38.5 Z" fill="#1e293b" stroke="#ffffff" stroke-width="0.9" />
                            </g>
                            <!-- Bras du salut militaire -->
                            <g class="rag-thales-salute-arm">
                                <path d="M90 57 L99 48 L92 38" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                                <circle cx="92" cy="38" r="2.4" fill="#1e293b" stroke="#ffffff" stroke-width="1.2" />
                            </g>
                        </g>

                        <!-- Petit ordinateur portable -->
                        <g class="rag-thales-laptop">
                            <rect x="93" y="49" width="22" height="14" rx="2.2" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                            <line x1="97" y1="53" x2="109" y2="53" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" />
                            <line x1="97" y1="57" x2="106" y2="57" stroke="#fde047" stroke-width="1.4" stroke-linecap="round" />
                            <path d="M90 63 L117 63 L114 67 L93 67 Z" fill="#475569" stroke="#ffffff" stroke-width="1.1" stroke-linejoin="round" />
                            <circle class="rag-thales-hand-l" cx="98" cy="63" r="2.2" fill="#1e293b" stroke="#ffffff" stroke-width="1" />
                            <circle class="rag-thales-hand-r" cx="109" cy="63" r="2.2" fill="#1e293b" stroke="#ffffff" stroke-width="1" />
                        </g>

                        <!-- Radar naval -->
                        <g class="rag-thales-radar">
                            <line x1="138" y1="67" x2="138" y2="56" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" />
                            <circle cx="138" cy="46" r="11.5" fill="#090d16" stroke="#38bdf8" stroke-width="1.5" />
                            <circle cx="138" cy="46" r="7" stroke="#0284c7" stroke-width="0.9" stroke-dasharray="2 2" />
                            <circle cx="138" cy="46" r="3" stroke="#0284c7" stroke-width="0.8" />
                            <g class="rag-thales-radar-sweep">
                                <path d="M138 46 L138 35.5 A10.5 10.5 0 0 1 146 39 Z" fill="rgba(56, 189, 248, 0.35)" />
                                <line x1="138" y1="46" x2="138" y2="35.5" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" />
                            </g>
                            <circle class="rag-thales-blip rag-thales-blip-1" cx="134" cy="42" r="1.7" fill="#fde047" />
                            <circle class="rag-thales-blip rag-thales-blip-2" cx="143" cy="45" r="1.7" fill="#4ade80" />
                            <circle class="rag-thales-blip rag-thales-blip-3" cx="139" cy="52" r="1.6" fill="#ff4d4d" />
                        </g>

                        <!-- Coque du petit navire -->
                        <g class="rag-thales-ship">
                            <rect x="44" y="65" width="96" height="5" rx="2" fill="#475569" stroke="#ffffff" stroke-width="1.2" />
                            <path d="M26 67 L154 67 L142 82 L38 82 Z" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round" />
                            <line x1="34" y1="74" x2="146" y2="74" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
                            <circle cx="54" cy="71" r="1.8" fill="#fde047" />
                            <circle cx="66" cy="71" r="1.8" fill="#fde047" />
                            <circle cx="78" cy="71" r="1.8" fill="#fde047" />
                        </g>
                    </g>

                    <!-- Vagues -->
                    <g class="rag-thales-waves">
                        <path class="rag-thales-wave-back" d="M8 82 Q24 76 40 82 T72 82 T104 82 T136 82 T168 82" stroke="#0284c7" stroke-width="3.2" stroke-linecap="round" fill="none" />
                        <path class="rag-thales-wave-front" d="M12 88 Q28 82 44 88 T76 88 T108 88 T140 88 T172 88" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" fill="none" />
                    </g>
                </svg>
            </div>
        `;

        const positionThalesStage = () => {
            positionExpStage(thalesStageEl, thalesContent);
        };

        const stopThalesSail = () => {
            clearThalesTimers();
            isThalesSailing = false;
            thalesPhase = 'aboard';
            if (thalesStageEl) {
                thalesStageEl.remove();
                thalesStageEl = null;
            }
            ragFab.classList.remove('is-thales-sailing');
            resetIdle();
        };

        const setThalesBubble = (phase) => {
            thalesPhase = phase;
            if (!thalesStageEl) return;
            const b = thalesStageEl.querySelector('.rag-thales-bubble');
            if (b) b.textContent = getThalesMsg(phase);
        };

        const startThalesSail = (initialPhase = 'aboard') => {
            if (isBlockedByOverlay()) return;
            clearThalesTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isThalesSailing = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-thales-sailing');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!thalesStageEl) {
                thalesStageEl = document.createElement('div');
                thalesStageEl.className = 'rag-thales-stage';
                thalesStageEl.setAttribute('aria-hidden', 'true');
                thalesStageEl.innerHTML = buildThalesStageHtml();
                document.body.appendChild(thalesStageEl);
            }
            positionThalesStage();

            if (isReducedMotion()) {
                thalesStageEl.className = 'rag-thales-stage is-sailing is-radar-scanning is-ai-coding'
                    + (initialPhase === 'salute' ? ' is-saluting' : '')
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setThalesBubble(initialPhase === 'salute' ? 'salute' : 'aboard');
                return;
            }

            if (initialPhase === 'salute') {
                thalesStageEl.className = 'rag-thales-stage is-sailing is-saluting' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setThalesBubble('salute');
                return;
            }

            // Chorégraphie complète (7 bulles, ~2,5 s chacune) :
            // 1. Arrivée sur le navire + casquette de capitaine
            thalesStageEl.className = 'rag-thales-stage is-entering is-sailing' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setThalesBubble('aboard');
            void thalesStageEl.offsetWidth;

            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl) return;
                thalesStageEl.classList.remove('is-entering');
            }, 60));

            // 2. Poste chez Thales
            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl || !isThalesSailing) return;
                setThalesBubble('role');
            }, 2500));

            // 3. Lieu et dates
            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl || !isThalesSailing) return;
                setThalesBubble('dates');
            }, 5000));

            // 4. Radar tourne + points s'allument
            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl || !isThalesSailing) return;
                thalesStageEl.classList.add('is-radar-scanning');
                setThalesBubble('radar');
            }, 7500));

            // 5. Ouvre le PC, tape, </> s'envolent
            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl || !isThalesSailing) return;
                thalesStageEl.classList.add('is-ai-coding');
                setThalesBubble('stack');
            }, 10000));

            // 6. Réseau de neurones + mission IA
            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl || !isThalesSailing) return;
                setThalesBubble('ai');
            }, 12500));

            // 7. Onde radio depuis l'antenne — la dernière bulle reste tant que la souris est sur la carte
            thalesTimers.push(setTimeout(() => {
                if (!thalesStageEl || !isThalesSailing) return;
                thalesStageEl.classList.add('is-transmitting', 'is-cruising');
                setThalesBubble('radio');
            }, 15000));
        };

        thalesExpCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startThalesSail('aboard');
        });

        thalesExpCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopThalesSail();
        });

        thalesExpCard.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.doc-btn')) {
                startThalesSail('salute');
                if (isTouchOrMobile()) {
                    thalesMobileTimer = setTimeout(stopThalesSail, 4200);
                }
                return;
            }
            if (!isTouchOrMobile()) return;
            startThalesSail('aboard');
            thalesMobileTimer = setTimeout(stopThalesSail, 18000);
        }, { passive: true });

        if (thalesReportBtn) {
            thalesReportBtn.addEventListener('click', () => {
                startThalesSail('salute');
                if (isTouchOrMobile()) {
                    thalesMobileTimer = setTimeout(stopThalesSail, 4200);
                }
            }, { passive: true });
        }

        window.addEventListener('scroll', positionThalesStage, { passive: true });
        window.addEventListener('resize', positionThalesStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isThalesSailing || !thalesStageEl) return;
            setThalesBubble(thalesPhase);
        });
    }

    // ========================================================================
    // ROBOT GUIDE USINE D'AUTOMATISATION — CAPGEMINI (#experience [data-exp-id="capgemini"])
    // ========================================================================
    const capgeminiExpCard = document.querySelector('#experience .exp-item[data-exp-id="capgemini"]');
    if (capgeminiExpCard) {
        const capContent = capgeminiExpCard.querySelector('.timeline-content') || capgeminiExpCard;
        const capDocBtns = capgeminiExpCard.querySelectorAll('.doc-btn');
        let capStageEl = null;
        let capTimers = [];
        let capMobileTimer = null;
        let capPhase = 'intro'; // 'intro' | 'role' | 'dates' | 'power' | 'db' | 'charts' | 'doc'

        const clearCapTimers = () => {
            capTimers.forEach((t) => clearTimeout(t));
            capTimers = [];
            clearTimeout(capMobileTimer);
            capMobileTimer = null;
        };

        const getCapMsg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'role') return en ? 'He was a Data & AI Automation Engineering intern.' : 'Il était stagiaire ingénieur Data et Automatisation IA.';
            if (phase === 'dates') return en ? 'It was in Issy-les-Moulineaux, from June to September 2026.' : "C'était à Issy-les-Moulineaux, de juin à septembre 2026.";
            if (phase === 'power') return en ? 'He automated processes with Power Automate and Power Apps.' : 'Il a automatisé des processus avec Power Automate et Power Apps.';
            if (phase === 'db') return en ? 'Goodbye old Excel files, hello database!' : 'Adieu vieux fichiers Excel, bonjour base de données !';
            if (phase === 'charts') return en ? 'AI-optimized workflows!' : "Workflows optimisés avec l'IA !";
            if (phase === 'doc') return en ? 'Enjoy your reading!' : 'Bonne lecture !';
            return en ? 'At Capgemini, Steve automated all of this!' : 'Chez Capgemini, Steve a automatisé tout ça !';
        };

        const buildCapStageHtml = () => `
            <div class="rag-cap-bubble" role="status" aria-live="polite"></div>
            <div class="rag-cap-scene" aria-hidden="true">
                <svg class="rag-cap-svg" viewBox="0 0 186 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Tapis roulant + feuilles de tableur en désordre -->
                    <g class="rag-cap-conveyor">
                        <rect x="44" y="75" width="60" height="8" rx="4" fill="#334155" stroke="#ffffff" stroke-width="1.2" />
                        <line class="rag-cap-belt-dash" x1="49" y1="79" x2="99" y2="79" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 4" />
                        <circle cx="49" cy="79" r="2.2" fill="#94a3b8" />
                        <circle cx="74" cy="79" r="2.2" fill="#94a3b8" />
                        <circle cx="99" cy="79" r="2.2" fill="#94a3b8" />
                        <!-- Feuilles de tableur en désordre -->
                        <g class="rag-cap-sheets">
                            <g class="rag-cap-sheet rag-cap-sheet-1" transform="rotate(-14 55 66)">
                                <rect x="49" y="59" width="13" height="15" rx="1.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />
                                <line x1="51.5" y1="63" x2="59.5" y2="63" stroke="#94a3b8" stroke-width="1" />
                                <line x1="51.5" y1="66.5" x2="59.5" y2="66.5" stroke="#94a3b8" stroke-width="1" />
                                <line x1="51.5" y1="70" x2="57" y2="70" stroke="#cbd5e1" stroke-width="1" />
                            </g>
                            <g class="rag-cap-sheet rag-cap-sheet-2" transform="rotate(11 71 65)">
                                <rect x="65" y="58" width="13" height="15" rx="1.5" fill="#fefce8" stroke="#fde047" stroke-width="1" />
                                <line x1="67.5" y1="62" x2="75.5" y2="62" stroke="#ca8a04" stroke-width="1" />
                                <line x1="67.5" y1="65.5" x2="75.5" y2="65.5" stroke="#94a3b8" stroke-width="1" />
                                <line x1="67.5" y1="69" x2="73" y2="69" stroke="#94a3b8" stroke-width="1" />
                            </g>
                            <g class="rag-cap-sheet rag-cap-sheet-3" transform="rotate(-7 87 66)">
                                <rect x="81" y="59" width="13" height="15" rx="1.5" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" />
                                <line x1="83.5" y1="63" x2="91.5" y2="63" stroke="#64748b" stroke-width="1" />
                                <line x1="83.5" y1="66.5" x2="91.5" y2="66.5" stroke="#94a3b8" stroke-width="1" />
                                <line x1="83.5" y1="70" x2="89" y2="70" stroke="#cbd5e1" stroke-width="1" />
                            </g>
                        </g>
                    </g>

                    <!-- Machine d'automatisation + engrenages + flux par points -->
                    <g class="rag-cap-machine">
                        <!-- Flux relié par des points -->
                        <path class="rag-cap-flow-line" d="M96 66 L106 66 M136 66 L147 66" stroke="#38bdf8" stroke-width="2" stroke-dasharray="2.5 3.5" stroke-linecap="round" />
                        <circle class="rag-cap-flow-dot rag-cap-flow-dot-1" cx="101" cy="66" r="2" fill="#fde047" />
                        <circle class="rag-cap-flow-dot rag-cap-flow-dot-2" cx="141" cy="66" r="2" fill="#fde047" />
                        <!-- Boîtier machine -->
                        <rect x="103" y="45" width="35" height="36" rx="5" fill="#1e293b" stroke="#ffffff" stroke-width="1.5" />
                        <rect x="107" y="49" width="27" height="10" rx="2.5" fill="#090d16" />
                        <circle cx="112" cy="54" r="1.8" fill="#4ade80" />
                        <circle cx="118" cy="54" r="1.8" fill="#38bdf8" />
                        <circle cx="124" cy="54" r="1.8" fill="#fde047" />
                        <!-- Engrenage 1 -->
                        <g class="rag-cap-gear rag-cap-gear-1">
                            <circle cx="114" cy="69" r="6.2" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="3 2" />
                            <circle cx="114" cy="69" r="2.3" fill="#ffffff" />
                        </g>
                        <!-- Engrenage 2 -->
                        <g class="rag-cap-gear rag-cap-gear-2">
                            <circle cx="126.5" cy="70" r="5" stroke="#fde047" stroke-width="2.2" stroke-dasharray="2.6 1.8" />
                            <circle cx="126.5" cy="70" r="1.8" fill="#ffffff" />
                        </g>
                    </g>

                    <!-- Base de données lumineuse + coche verte -->
                    <g class="rag-cap-db">
                        <ellipse cx="163" cy="53" rx="14" ry="5" fill="#0284c7" stroke="#ffffff" stroke-width="1.3" />
                        <path d="M149 53 L149 77 Q163 83 177 77 L177 53" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5" />
                        <path d="M149 61 Q163 66 177 61" stroke="#38bdf8" stroke-width="1.2" fill="none" />
                        <path d="M149 69 Q163 74 177 69" stroke="#38bdf8" stroke-width="1.2" fill="none" />
                        <!-- Coche verte -->
                        <g class="rag-cap-check">
                            <circle cx="174" cy="49" r="6.5" fill="#22c55e" stroke="#ffffff" stroke-width="1.3" />
                            <path d="M170.8 49.2 L173.2 51.6 L177.5 46.8" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                        </g>
                    </g>

                    <!-- Barres de graphique qui montent -->
                    <g class="rag-cap-chart">
                        <rect class="rag-cap-bar rag-cap-bar-1" x="148" y="29" width="5" height="14" rx="1.2" fill="#38bdf8" />
                        <rect class="rag-cap-bar rag-cap-bar-2" x="156" y="23" width="5" height="20" rx="1.2" fill="#fde047" />
                        <rect class="rag-cap-bar rag-cap-bar-3" x="164" y="17" width="5" height="26" rx="1.2" fill="#4ade80" />
                        <rect class="rag-cap-bar rag-cap-bar-4" x="172" y="11" width="5" height="32" rx="1.2" fill="#ff4d4d" />
                    </g>

                    <!-- Robot avec casque audio et télécommande -->
                    <g class="rag-cap-robot">
                        <!-- Casque audio -->
                        <path d="M10 47 C10 31, 40 31, 40 47" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" />
                        <rect x="6" y="43" width="5" height="10" rx="2.5" fill="#ff4d4d" stroke="#ffffff" stroke-width="1.2" />
                        <rect x="39" y="43" width="5" height="10" rx="2.5" fill="#ff4d4d" stroke="#ffffff" stroke-width="1.2" />
                        <!-- Antenne -->
                        <line x1="25" y1="35" x2="25" y2="28" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                        <circle cx="25" cy="27" r="2.3" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                        <!-- Corps -->
                        <rect x="14" y="57" width="22" height="16" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <!-- Tête -->
                        <rect x="11" y="36" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                        <rect x="15" y="40" width="20" height="12" rx="4" fill="#090d16" />
                        <rect x="18.5" y="44" width="3.8" height="5" rx="1.8" fill="#ffffff" />
                        <rect x="27.7" y="44" width="3.8" height="5" rx="1.8" fill="#ffffff" />
                        <!-- Télécommande + gros bouton rouge -->
                        <g class="rag-cap-remote">
                            <rect x="31" y="61" width="13" height="15" rx="3" fill="#334155" stroke="#ffffff" stroke-width="1.2" />
                            <circle class="rag-cap-big-btn" cx="37.5" cy="67.5" r="3.6" fill="#ef4444" stroke="#ffffff" stroke-width="1.1" />
                        </g>
                        <!-- Document tendu au clic sur rapport / attestation -->
                        <g class="rag-cap-doc">
                            <rect x="35" y="49" width="16" height="20" rx="2.5" fill="#ffffff" stroke="#ff4d4d" stroke-width="1.5" />
                            <line x1="38.5" y1="54.5" x2="47.5" y2="54.5" stroke="#ff4d4d" stroke-width="1.8" stroke-linecap="round" />
                            <line x1="38.5" y1="59" x2="47.5" y2="59" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />
                            <line x1="38.5" y1="63.5" x2="44.5" y2="63.5" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />
                        </g>
                    </g>
                </svg>
            </div>
        `;

        const positionCapStage = () => {
            positionExpStage(capStageEl, capContent);
        };

        const stopCapgeminiWork = () => {
            clearCapTimers();
            isCapgeminiWorking = false;
            capPhase = 'intro';
            if (capStageEl) {
                capStageEl.remove();
                capStageEl = null;
            }
            ragFab.classList.remove('is-capgemini-working');
            resetIdle();
        };

        const setCapBubble = (phase) => {
            capPhase = phase;
            if (!capStageEl) return;
            const b = capStageEl.querySelector('.rag-cap-bubble');
            if (b) b.textContent = getCapMsg(phase);
        };

        const startCapgeminiWork = (initialPhase = 'intro') => {
            if (isBlockedByOverlay()) return;
            clearCapTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isCapgeminiWorking = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-capgemini-working');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!capStageEl) {
                capStageEl = document.createElement('div');
                capStageEl.className = 'rag-cap-stage';
                capStageEl.setAttribute('aria-hidden', 'true');
                capStageEl.innerHTML = buildCapStageHtml();
                document.body.appendChild(capStageEl);
            }
            positionCapStage();

            if (isReducedMotion()) {
                capStageEl.className = 'rag-cap-stage is-conveyor-in is-machine-running is-db-ready is-chart-up'
                    + (initialPhase === 'doc' ? ' is-handing-doc' : '')
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setCapBubble(initialPhase === 'doc' ? 'doc' : 'intro');
                return;
            }

            if (initialPhase === 'doc') {
                capStageEl.className = 'rag-cap-stage is-conveyor-in is-machine-running is-db-ready is-chart-up is-handing-doc'
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setCapBubble('doc');
                return;
            }

            // Chorégraphie complète (6 bulles, ~2,5 s chacune) :
            // 1. Arrivée avec casque audio + télécommande
            capStageEl.className = 'rag-cap-stage is-entering' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setCapBubble('intro');
            void capStageEl.offsetWidth;

            capTimers.push(setTimeout(() => {
                if (!capStageEl) return;
                capStageEl.classList.remove('is-entering');
            }, 60));

            // 2. Tapis roulant + feuilles en désordre + poste
            capTimers.push(setTimeout(() => {
                if (!capStageEl || !isCapgeminiWorking) return;
                capStageEl.classList.add('is-conveyor-in');
                setCapBubble('role');
            }, 2500));

            // 3. Lieu et dates
            capTimers.push(setTimeout(() => {
                if (!capStageEl || !isCapgeminiWorking) return;
                setCapBubble('dates');
            }, 5000));

            // 4. Appuie sur le gros bouton -> engrenages tournent, feuilles passent dans la machine
            capTimers.push(setTimeout(() => {
                if (!capStageEl || !isCapgeminiWorking) return;
                capStageEl.classList.add('is-pressing', 'is-machine-running');
                setCapBubble('power');
            }, 7500));

            // 5. Base de données lumineuse + coche verte
            capTimers.push(setTimeout(() => {
                if (!capStageEl || !isCapgeminiWorking) return;
                capStageEl.classList.remove('is-pressing');
                capStageEl.classList.add('is-db-ready');
                setCapBubble('db');
            }, 10000));

            // 6. Barres de graphique montent — la dernière bulle et la machine restent actives tant que la souris est sur la carte
            capTimers.push(setTimeout(() => {
                if (!capStageEl || !isCapgeminiWorking) return;
                capStageEl.classList.add('is-chart-up', 'is-idle-running');
                setCapBubble('charts');
            }, 12500));
        };

        capgeminiExpCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startCapgeminiWork('intro');
        });

        capgeminiExpCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopCapgeminiWork();
        });

        capgeminiExpCard.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.doc-btn')) {
                startCapgeminiWork('doc');
                if (isTouchOrMobile()) {
                    capMobileTimer = setTimeout(stopCapgeminiWork, 4200);
                }
                return;
            }
            if (!isTouchOrMobile()) return;
            startCapgeminiWork('intro');
            capMobileTimer = setTimeout(stopCapgeminiWork, 15500);
        }, { passive: true });

        capDocBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                startCapgeminiWork('doc');
                if (isTouchOrMobile()) {
                    capMobileTimer = setTimeout(stopCapgeminiWork, 4200);
                }
            }, { passive: true });
        });

        window.addEventListener('scroll', positionCapStage, { passive: true });
        window.addEventListener('resize', positionCapStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isCapgeminiWorking || !capStageEl) return;
            setCapBubble(capPhase);
        });
    }

    // ========================================================================
    // ROBOT GUIDE DÉVELOPPEUR WEB & MOBILE — TIQTEC (#experience [data-exp-id="tiqtec"])
    // ========================================================================
    const tiqtecExpCard = document.querySelector('#experience .exp-item[data-exp-id="tiqtec"]');
    if (tiqtecExpCard) {
        const tiqContent = tiqtecExpCard.querySelector('.timeline-content') || tiqtecExpCard;
        const tiqReportBtn = tiqtecExpCard.querySelector('.doc-btn');
        let tiqStageEl = null;
        let tiqTimers = [];
        let tiqMobileTimer = null;
        let tiqPhase = 'role'; // 'role' | 'dates' | 'web' | 'android' | 'db' | 'done' | 'doc'

        const clearTiqTimers = () => {
            tiqTimers.forEach((t) => clearTimeout(t));
            tiqTimers = [];
            clearTimeout(tiqMobileTimer);
            tiqMobileTimer = null;
        };

        const getTiqMsg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'dates') return en ? 'It was in La Courneuve, from May 12 to July 4, 2025.' : "C'était à La Courneuve, du 12 mai au 4 juillet 2025.";
            if (phase === 'web') return en ? 'He developed a WordPress site with Laragon.' : 'Il a développé un site WordPress avec Laragon.';
            if (phase === 'android') return en ? 'He created an Android application in Kotlin.' : 'Il a créé une application Android en Kotlin.';
            if (phase === 'db') return en ? 'He ran tests and managed the MySQL database.' : 'Il a fait les tests et géré la base MySQL.';
            if (phase === 'done') return en ? 'From web to mobile, mission accomplished!' : 'Du web au mobile, mission accomplie !';
            if (phase === 'doc') return en ? 'Enjoy your reading!' : 'Bonne lecture !';
            return en ? 'At TiqTec, Steve was a Web & Application Developer intern.' : 'Chez TiqTec, Steve était stagiaire développeur Web et Application.';
        };

        const buildTiqStageHtml = () => `
            <div class="rag-tiq-bubble" role="status" aria-live="polite"></div>
            <div class="rag-tiq-scene" aria-hidden="true">
                <svg class="rag-tiq-svg" viewBox="0 0 186 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Page web qui se construit bloc par bloc -->
                    <g class="rag-tiq-webpage">
                        <rect x="64" y="10" width="48" height="42" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                        <circle cx="70" cy="15" r="1.4" fill="#ff4d4d" />
                        <circle cx="75" cy="15" r="1.4" fill="#fde047" />
                        <circle cx="80" cy="15" r="1.4" fill="#4ade80" />
                        <!-- Bloc 1 : En-tête -->
                        <rect class="rag-tiq-web-block rag-tiq-web-header" x="68" y="20" width="40" height="6" rx="1.5" fill="#38bdf8" />
                        <!-- Bloc 2 : Image -->
                        <g class="rag-tiq-web-block rag-tiq-web-img">
                            <rect x="68" y="28" width="40" height="12" rx="1.8" fill="#1e293b" stroke="#64748b" stroke-width="1" />
                            <path d="M72 38 L80 32 L87 36 L94 31 L104 38 Z" fill="#38bdf8" opacity="0.8" />
                        </g>
                        <!-- Bloc 3 : Boutons -->
                        <g class="rag-tiq-web-block rag-tiq-web-btns">
                            <rect x="68" y="42.5" width="18" height="5.5" rx="2" fill="#ff4d4d" />
                            <rect x="90" y="42.5" width="18" height="5.5" rx="2" fill="#4ade80" />
                        </g>
                    </g>

                    <!-- Téléphone Android + application -->
                    <g class="rag-tiq-phone">
                        <rect x="120" y="20" width="24" height="44" rx="4" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" />
                        <rect x="123" y="25" width="18" height="33" rx="2" fill="#090d16" />
                        <line x1="129" y1="22.5" x2="135" y2="22.5" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round" />
                        <!-- App qui se lance -->
                        <g class="rag-tiq-app">
                            <rect x="125" y="28" width="14" height="10" rx="2" fill="#4ade80" />
                            <circle cx="132" cy="33" r="2.2" fill="#0f172a" />
                            <line x1="125" y1="42" x2="139" y2="42" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" />
                            <line x1="125" y1="46.5" x2="135" y2="46.5" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round" />
                            <rect x="126" y="51" width="12" height="4.5" rx="1.5" fill="#fde047" />
                        </g>
                    </g>

                    <!-- Flux de données vers la base de données -->
                    <g class="rag-tiq-data-flow">
                        <path d="M56 71 L152 71" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="3 3" stroke-linecap="round" />
                        <circle class="rag-tiq-data-dot rag-tiq-data-dot-1" cx="84" cy="71" r="2.2" fill="#fde047" />
                        <circle class="rag-tiq-data-dot rag-tiq-data-dot-2" cx="118" cy="71" r="2.2" fill="#4ade80" />
                    </g>

                    <!-- Base de données lumineuse + coches vertes Tests OK -->
                    <g class="rag-tiq-db">
                        <ellipse cx="164" cy="48" rx="13" ry="4.6" fill="#0284c7" stroke="#ffffff" stroke-width="1.3" />
                        <path d="M151 48 L151 73 Q164 78.5 177 73 L177 48" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5" />
                        <path d="M151 56 Q164 61 177 56" stroke="#38bdf8" stroke-width="1.1" fill="none" />
                        <path d="M151 64.5 Q164 69.5 177 64.5" stroke="#38bdf8" stroke-width="1.1" fill="none" />
                    </g>

                    <!-- Coches vertes + Tests OK -->
                    <g class="rag-tiq-tests">
                        <circle cx="158" cy="24" r="5" fill="#22c55e" stroke="#ffffff" stroke-width="1.2" />
                        <path d="M155.5 24.2 L157.4 26.1 L160.8 22.3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                        <circle cx="171" cy="24" r="5" fill="#22c55e" stroke="#ffffff" stroke-width="1.2" />
                        <path d="M168.5 24.2 L170.4 26.1 L173.8 22.3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                        <rect x="148" y="31" width="33" height="11" rx="3.5" fill="#166534" stroke="#4ade80" stroke-width="1" />
                        <text x="164.5" y="38.8" text-anchor="middle" fill="#ffffff" font-size="6.4" font-weight="800">Tests OK</text>
                    </g>

                    <!-- Robot développeur en sweat à capuche devant son PC portable -->
                    <g class="rag-tiq-robot">
                        <!-- Sweat à capuche (corps + capuche) -->
                        <path d="M10 42 C10 27, 40 27, 40 42 L42 62 L8 62 Z" fill="#334155" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round" />
                        <path d="M11 60 L39 60 L40 77 L10 77 Z" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round" />
                        <line x1="20" y1="61" x2="19" y2="70" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" />
                        <line x1="30" y1="61" x2="31" y2="70" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" />
                        <!-- Tête du robot dans la capuche -->
                        <rect x="13" y="35" width="24" height="20" rx="6.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.5" />
                        <rect x="16.5" y="39" width="17" height="11" rx="3.5" fill="#090d16" />
                        <rect x="19.5" y="42.5" width="3.4" height="4.5" rx="1.6" fill="#38bdf8" />
                        <rect x="27.1" y="42.5" width="3.4" height="4.5" rx="1.6" fill="#38bdf8" />
                        <!-- Petit ordinateur portable -->
                        <g class="rag-tiq-laptop">
                            <rect x="33" y="55" width="23" height="15" rx="2.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                            <line x1="37" y1="59.5" x2="49" y2="59.5" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" />
                            <line x1="37" y1="63.5" x2="52" y2="63.5" stroke="#4ade80" stroke-width="1.4" stroke-linecap="round" />
                            <path d="M29 70 L59 70 L56 75 L32 75 Z" fill="#475569" stroke="#ffffff" stroke-width="1.1" stroke-linejoin="round" />
                            <circle class="rag-tiq-hand-l" cx="38" cy="70" r="2.2" fill="#1e293b" stroke="#ffffff" stroke-width="1" />
                            <circle class="rag-tiq-hand-r" cx="50" cy="70" r="2.2" fill="#1e293b" stroke="#ffffff" stroke-width="1" />
                        </g>
                        <!-- Document tendu au clic sur Voir le rapport de stage -->
                        <g class="rag-tiq-doc">
                            <rect x="36" y="48" width="16" height="20" rx="2.5" fill="#ffffff" stroke="#ff4d4d" stroke-width="1.5" />
                            <line x1="39.5" y1="53.5" x2="48.5" y2="53.5" stroke="#ff4d4d" stroke-width="1.8" stroke-linecap="round" />
                            <line x1="39.5" y1="58" x2="48.5" y2="58" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />
                            <line x1="39.5" y1="62.5" x2="45.5" y2="62.5" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />
                        </g>
                    </g>
                </svg>
            </div>
        `;

        const positionTiqStage = () => {
            positionExpStage(tiqStageEl, tiqContent);
        };

        const stopTiqtecCode = () => {
            clearTiqTimers();
            isTiqtecCoding = false;
            tiqPhase = 'role';
            if (tiqStageEl) {
                tiqStageEl.remove();
                tiqStageEl = null;
            }
            ragFab.classList.remove('is-tiqtec-coding');
            resetIdle();
        };

        const setTiqBubble = (phase) => {
            tiqPhase = phase;
            if (!tiqStageEl) return;
            const b = tiqStageEl.querySelector('.rag-tiq-bubble');
            if (b) b.textContent = getTiqMsg(phase);
        };

        const startTiqtecCode = (initialPhase = 'role') => {
            if (isBlockedByOverlay()) return;
            clearTiqTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isTiqtecCoding = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-tiqtec-coding');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!tiqStageEl) {
                tiqStageEl = document.createElement('div');
                tiqStageEl.className = 'rag-tiq-stage';
                tiqStageEl.setAttribute('aria-hidden', 'true');
                tiqStageEl.innerHTML = buildTiqStageHtml();
                document.body.appendChild(tiqStageEl);
            }
            positionTiqStage();

            if (isReducedMotion()) {
                tiqStageEl.className = 'rag-tiq-stage is-web-building is-phone-on is-db-on is-tests-ok'
                    + (initialPhase === 'doc' ? ' is-handing-doc' : '')
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setTiqBubble(initialPhase === 'doc' ? 'doc' : 'role');
                return;
            }

            if (initialPhase === 'doc') {
                tiqStageEl.className = 'rag-tiq-stage is-web-building is-phone-on is-db-on is-tests-ok is-handing-doc'
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setTiqBubble('doc');
                return;
            }

            // Chorégraphie complète (6 bulles, ~2,5 s chacune) :
            // 1. Sweat à capuche devant le PC portable
            tiqStageEl.className = 'rag-tiq-stage is-entering is-typing' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setTiqBubble('role');
            void tiqStageEl.offsetWidth;

            tiqTimers.push(setTimeout(() => {
                if (!tiqStageEl) return;
                tiqStageEl.classList.remove('is-entering');
            }, 60));

            // 2. Lieu et dates
            tiqTimers.push(setTimeout(() => {
                if (!tiqStageEl || !isTiqtecCoding) return;
                setTiqBubble('dates');
            }, 2500));

            // 3. Page web qui se construit bloc par bloc (WordPress + Laragon)
            tiqTimers.push(setTimeout(() => {
                if (!tiqStageEl || !isTiqtecCoding) return;
                tiqStageEl.classList.add('is-web-building');
                setTiqBubble('web');
            }, 5000));

            // 4. Téléphone Android + lancement d'application (Kotlin)
            tiqTimers.push(setTimeout(() => {
                if (!tiqStageEl || !isTiqtecCoding) return;
                tiqStageEl.classList.add('is-phone-on');
                setTiqBubble('android');
            }, 7500));

            // 5. Base de données s'allume, données circulent, coches vertes Tests OK
            tiqTimers.push(setTimeout(() => {
                if (!tiqStageEl || !isTiqtecCoding) return;
                tiqStageEl.classList.add('is-db-on', 'is-tests-ok');
                setTiqBubble('db');
            }, 10000));

            // 6. Du web au mobile, mission accomplie ! (reste affiché tant que la souris est sur la carte)
            tiqTimers.push(setTimeout(() => {
                if (!tiqStageEl || !isTiqtecCoding) return;
                tiqStageEl.classList.add('is-mission-done');
                setTiqBubble('done');
            }, 12500));
        };

        tiqtecExpCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startTiqtecCode('role');
        });

        tiqtecExpCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopTiqtecCode();
        });

        tiqtecExpCard.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.doc-btn')) {
                startTiqtecCode('doc');
                if (isTouchOrMobile()) {
                    tiqMobileTimer = setTimeout(stopTiqtecCode, 4200);
                }
                return;
            }
            if (!isTouchOrMobile()) return;
            startTiqtecCode('role');
            tiqMobileTimer = setTimeout(stopTiqtecCode, 15500);
        }, { passive: true });

        if (tiqReportBtn) {
            tiqReportBtn.addEventListener('click', () => {
                startTiqtecCode('doc');
                if (isTouchOrMobile()) {
                    tiqMobileTimer = setTimeout(stopTiqtecCode, 4200);
                }
            }, { passive: true });
        }

        window.addEventListener('scroll', positionTiqStage, { passive: true });
        window.addEventListener('resize', positionTiqStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isTiqtecCoding || !tiqStageEl) return;
            setTiqBubble(tiqPhase);
        });
    }

    // ========================================================================
    // ROBOT GUIDE AFFICHAGE DYNAMIQUE JO 2024 — STREAMVISION (#experience [data-exp-id="streamvision"])
    // ========================================================================
    const svExpCard = document.querySelector('#experience .exp-item[data-exp-id="streamvision"]');
    if (svExpCard) {
        const svContent = svExpCard.querySelector('.timeline-content') || svExpCard;
        const svReportBtn = svExpCard.querySelector('.doc-btn');
        let svStageEl = null;
        let svTimers = [];
        let svMobileTimer = null;
        let svPhase = 'role'; // 'role' | 'dates' | 'signage' | 'code' | 'countdown' | 'games' | 'doc'

        const clearSvTimers = () => {
            svTimers.forEach((t) => clearTimeout(t));
            svTimers = [];
            clearTimeout(svMobileTimer);
            svMobileTimer = null;
        };

        const getSvMsg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'dates') return en ? 'It was in Paris, from May 29 to July 4, 2023, during his BTS.' : "C'était à Paris, du 29 mai au 4 juillet 2023, pendant son BTS.";
            if (phase === 'signage') return en ? 'He worked on digital signage for a hotel for the 2024 Games.' : "Il a travaillé sur l'affichage dynamique d'un hôtel pour les JO 2024.";
            if (phase === 'code') return en ? 'He built an interactive interface in HTML, CSS and JavaScript.' : 'Il a créé une interface interactive en HTML, CSS et JavaScript.';
            if (phase === 'countdown') return en ? 'He coded an animated countdown.' : 'Il a codé un compte à rebours animé.';
            if (phase === 'games') return en ? '3, 2, 1 let the Games begin!' : "3, 2, 1 c'est parti pour les Jeux !";
            if (phase === 'doc') return en ? 'Enjoy your reading!' : 'Bonne lecture !';
            return en ? 'At StreamVision, Steve was an IT Developer intern.' : 'Chez StreamVision, Steve était stagiaire développeur informatique.';
        };

        const setCountdownDigit = (digit) => {
            if (!svStageEl) return;
            const el = svStageEl.querySelector('.rag-sv-count-text');
            if (el) el.textContent = digit;
        };

        const buildSvStageHtml = () => `
            <div class="rag-sv-bubble" role="status" aria-live="polite"></div>
            <div class="rag-sv-scene" aria-hidden="true">
                <svg class="rag-sv-svg" viewBox="0 0 186 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Petit hall d'hôtel dessiné (sans logo) -->
                    <g class="rag-sv-lobby">
                        <!-- Mur / fond du hall -->
                        <rect x="64" y="14" width="90" height="66" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.3" />
                        <!-- Piliers dorés -->
                        <rect x="66" y="16" width="5" height="62" rx="1.5" fill="#475569" />
                        <rect x="147" y="16" width="5" height="62" rx="1.5" fill="#475569" />
                        <!-- Comptoir d'accueil -->
                        <rect x="74" y="65" width="70" height="14" rx="2" fill="#0f172a" stroke="#fde047" stroke-width="1.2" />
                        <line x1="78" y1="70" x2="140" y2="70" stroke="#fde047" stroke-width="1.1" opacity="0.65" />
                        <!-- Petite cloche d'hôtel -->
                        <path d="M84 65 C84 60, 92 60, 92 65 Z" fill="#fde047" />
                        <circle cx="88" cy="60.5" r="1.1" fill="#ffffff" />
                    </g>

                    <!-- Grand écran accroché au mur du hall -->
                    <g class="rag-sv-wall-screen">
                        <rect x="81" y="21" width="56" height="34" rx="3.5" fill="#090d16" stroke="#ffffff" stroke-width="1.6" />
                        <rect class="rag-sv-screen-glow" x="84.5" y="24.5" width="49" height="27" rx="2" fill="#0284c7" opacity="0.2" />
                        <!-- Interface / compte à rebours à l'écran -->
                        <g class="rag-sv-screen-ui">
                            <line x1="88" y1="29" x2="112" y2="29" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" />
                            <line x1="88" y1="33.5" x2="104" y2="33.5" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round" />
                            <text class="rag-sv-count-text" x="109" y="47" text-anchor="middle" fill="#fde047" font-size="16" font-weight="900">3</text>
                        </g>
                    </g>

                    <!-- Confettis autour de l'écran -->
                    <g class="rag-sv-confetti">
                        <circle class="rag-sv-conf rag-sv-conf-1" cx="76" cy="18" r="2.2" fill="#ff4d4d" />
                        <rect class="rag-sv-conf rag-sv-conf-2" x="140" y="15" width="4" height="4" rx="1" fill="#fde047" transform="rotate(20 142 17)" />
                        <circle class="rag-sv-conf rag-sv-conf-3" cx="109" cy="11" r="2" fill="#4ade80" />
                        <rect class="rag-sv-conf rag-sv-conf-4" x="90" y="12" width="4" height="3.5" rx="1" fill="#38bdf8" transform="rotate(-18 92 14)" />
                        <circle class="rag-sv-conf rag-sv-conf-5" cx="128" cy="12" r="2.2" fill="#ff4d4d" />
                        <circle class="rag-sv-conf rag-sv-conf-6" cx="144" cy="34" r="2" fill="#4ade80" />
                    </g>

                    <!-- Torche sportive originale (sans anneaux olympiques) -->
                    <g class="rag-sv-torch">
                        <!-- Flamme -->
                        <path class="rag-sv-flame" d="M167 16 C162 24, 162 32, 168 34 C174 32, 174 24, 167 16 Z" fill="#f97316" stroke="#fde047" stroke-width="1.2" />
                        <path d="M167.5 22 C165 26, 165 31, 168 32 C171 31, 171 26, 167.5 22 Z" fill="#fde047" />
                        <!-- Manche de la torche -->
                        <polygon points="161,35 175,35 171,44 165,44" fill="#e2e8f0" stroke="#ffffff" stroke-width="1" />
                        <polygon points="165,44 171,44 169.5,69 166.5,69" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1" />
                    </g>

                    <!-- Code HTML, CSS, JS qui s'envole des mains du robot -->
                    <g class="rag-sv-code-fx">
                        <text class="rag-sv-code-1" x="45" y="45" fill="#ff4d4d" font-size="6.8" font-weight="900">HTML</text>
                        <text class="rag-sv-code-2" x="55" y="34" fill="#38bdf8" font-size="6.8" font-weight="900">CSS</text>
                        <text class="rag-sv-code-3" x="48" y="24" fill="#fde047" font-size="7" font-weight="900">JS</text>
                    </g>

                    <!-- Robot avec casquette de sport -->
                    <g class="rag-sv-robot">
                        <!-- Antenne -->
                        <line x1="25" y1="31" x2="25" y2="24" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                        <circle cx="25" cy="23" r="2.3" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                        <!-- Corps -->
                        <rect x="14" y="57" width="22" height="19" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <!-- Tête -->
                        <rect x="11" y="36" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                        <rect x="15" y="40" width="20" height="12" rx="4" fill="#090d16" />
                        <rect x="18.5" y="44" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                        <rect x="27.7" y="44" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                        <!-- Casquette de sport (originale, sans logo) -->
                        <g class="rag-sv-cap">
                            <path d="M12 37 C14 27, 36 27, 38 37 Z" fill="#ef4444" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round" />
                            <path d="M32 36 L44 37.5 Q42 40 33 38.5 Z" fill="#b91c1c" stroke="#ffffff" stroke-width="1" />
                        </g>
                        <!-- Grand écran porté à l'arrivée -->
                        <g class="rag-sv-carried-screen">
                            <rect x="31" y="39" width="30" height="21" rx="2.8" fill="#0f172a" stroke="#ffffff" stroke-width="1.5" />
                            <line x1="36" y1="46" x2="55" y2="46" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" />
                            <line x1="36" y1="51" x2="49" y2="51" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />
                        </g>
                        <!-- Document tendu au clic sur Voir le rapport de stage -->
                        <g class="rag-sv-doc">
                            <rect x="36" y="48" width="16" height="20" rx="2.5" fill="#ffffff" stroke="#ff4d4d" stroke-width="1.5" />
                            <line x1="39.5" y1="53.5" x2="48.5" y2="53.5" stroke="#ff4d4d" stroke-width="1.8" stroke-linecap="round" />
                            <line x1="39.5" y1="58" x2="48.5" y2="58" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />
                            <line x1="39.5" y1="62.5" x2="45.5" y2="62.5" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />
                        </g>
                    </g>
                </svg>
            </div>
        `;

        const positionSvStage = () => {
            positionExpStage(svStageEl, svContent);
        };

        const stopStreamvisionLive = () => {
            clearSvTimers();
            isStreamvisionLive = false;
            svPhase = 'role';
            if (svStageEl) {
                svStageEl.remove();
                svStageEl = null;
            }
            ragFab.classList.remove('is-streamvision-live');
            resetIdle();
        };

        const setSvBubble = (phase) => {
            svPhase = phase;
            if (!svStageEl) return;
            const b = svStageEl.querySelector('.rag-sv-bubble');
            if (b) b.textContent = getSvMsg(phase);
        };

        const startStreamvisionLive = (initialPhase = 'role') => {
            if (isBlockedByOverlay()) return;
            clearSvTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isStreamvisionLive = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-streamvision-live');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!svStageEl) {
                svStageEl = document.createElement('div');
                svStageEl.className = 'rag-sv-stage';
                svStageEl.setAttribute('aria-hidden', 'true');
                svStageEl.innerHTML = buildSvStageHtml();
                document.body.appendChild(svStageEl);
            }
            positionSvStage();

            if (isReducedMotion()) {
                svStageEl.className = 'rag-sv-stage is-screen-hung is-screen-on is-celebrating'
                    + (initialPhase === 'doc' ? ' is-handing-doc' : '')
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setCountdownDigit('3, 2, 1');
                setSvBubble(initialPhase === 'doc' ? 'doc' : 'role');
                return;
            }

            if (initialPhase === 'doc') {
                svStageEl.className = 'rag-sv-stage is-screen-hung is-screen-on is-celebrating is-handing-doc'
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setCountdownDigit('1');
                setSvBubble('doc');
                return;
            }

            // Chorégraphie complète (6 bulles, ~2,5 s chacune) :
            // 1. Arrive avec casquette de sport en portant un grand écran
            svStageEl.className = 'rag-sv-stage is-entering is-carrying-screen' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setCountdownDigit('3');
            setSvBubble('role');
            void svStageEl.offsetWidth;

            svTimers.push(setTimeout(() => {
                if (!svStageEl) return;
                svStageEl.classList.remove('is-entering');
            }, 60));

            // 2. Accroche l'écran dans le hall d'hôtel
            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                svStageEl.classList.remove('is-carrying-screen');
                svStageEl.classList.add('is-screen-hung');
                setSvBubble('dates');
            }, 2500));

            // 3. Affichage dynamique hôtel JO 2024
            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                setSvBubble('signage');
            }, 5000));

            // 4. HTML, CSS, JS s'envolent et l'écran s'allume
            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                svStageEl.classList.add('is-coding', 'is-screen-on');
                setSvBubble('code');
            }, 7500));

            // 5. Compte à rebours animé 3, 2, 1
            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                svStageEl.classList.remove('is-coding');
                svStageEl.classList.add('is-counting');
                setCountdownDigit('3');
                setSvBubble('countdown');
            }, 10000));

            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                setCountdownDigit('2');
            }, 10800));

            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                setCountdownDigit('1');
            }, 11600));

            // 6. Confettis + torche sportive — la dernière bulle reste tant que la souris est sur la carte
            svTimers.push(setTimeout(() => {
                if (!svStageEl || !isStreamvisionLive) return;
                svStageEl.classList.remove('is-counting');
                svStageEl.classList.add('is-celebrating');
                setCountdownDigit('GO!');
                setSvBubble('games');
            }, 12500));
        };

        svExpCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startStreamvisionLive('role');
        });

        svExpCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopStreamvisionLive();
        });

        svExpCard.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.doc-btn')) {
                startStreamvisionLive('doc');
                if (isTouchOrMobile()) {
                    svMobileTimer = setTimeout(stopStreamvisionLive, 4200);
                }
                return;
            }
            if (!isTouchOrMobile()) return;
            startStreamvisionLive('role');
            svMobileTimer = setTimeout(stopStreamvisionLive, 15500);
        }, { passive: true });

        if (svReportBtn) {
            svReportBtn.addEventListener('click', () => {
                startStreamvisionLive('doc');
                if (isTouchOrMobile()) {
                    svMobileTimer = setTimeout(stopStreamvisionLive, 4200);
                }
            }, { passive: true });
        }

        window.addEventListener('scroll', positionSvStage, { passive: true });
        window.addEventListener('resize', positionSvStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isStreamvisionLive || !svStageEl) return;
            setSvBubble(svPhase);
        });
    }

    // ========================================================================
    // ROBOT GUIDE ÉCOLE MATERNELLE — STAGE 3ÈME (#experience [data-exp-id="stage3eme"])
    // ========================================================================
    const s3ExpCard = document.querySelector('#experience .exp-item[data-exp-id="stage3eme"]');
    if (s3ExpCard) {
        const s3Content = s3ExpCard.querySelector('.timeline-content') || s3ExpCard;
        let s3StageEl = null;
        let s3Timers = [];
        let s3MobileTimer = null;
        let s3Phase = 'dring'; // 'dring' | 'school' | 'dates' | 'notes' | 'first'

        const clearS3Timers = () => {
            s3Timers.forEach((t) => clearTimeout(t));
            s3Timers = [];
            clearTimeout(s3MobileTimer);
            s3MobileTimer = null;
        };

        const getS3Msg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'school') return en ? 'Steve did his observation internship at Paul Langevin preschool.' : "Steve a fait son stage d'observation à l'école maternelle Paul Langevin.";
            if (phase === 'dates') return en ? 'It was in Drancy, in December 2017.' : "C'était à Drancy, en décembre 2017.";
            if (phase === 'notes') return en ? "I'm observing and taking notes!" : "J'observe et je prends des notes !";
            if (phase === 'first') return en ? 'His very first internship!' : 'Son tout premier stage !';
            return en ? 'Ring! Back to 9th grade!' : 'Dring ! Retour en classe de 3ème !';
        };

        const buildS3StageHtml = () => `
            <div class="rag-3eme-bubble" role="status" aria-live="polite"></div>
            <div class="rag-3eme-scene" aria-hidden="true">
                <div class="rag-3eme-dring">${getLang() === 'en' ? 'ring!' : 'dring !'}</div>
                <svg class="rag-3eme-svg" viewBox="0 0 186 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- École maternelle dessinée -->
                    <g class="rag-3eme-school">
                        <polygon points="94,30 132,12 170,30" fill="#ef4444" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round" />
                        <rect x="99" y="30" width="66" height="47" rx="2" fill="#fef3c7" stroke="#ffffff" stroke-width="1.3" />
                        <!-- Porte -->
                        <rect x="125" y="54" width="14" height="23" rx="2" fill="#b45309" stroke="#78350f" stroke-width="1.1" />
                        <circle cx="136" cy="66" r="1.3" fill="#fde047" />
                        <!-- Fenêtres -->
                        <rect x="106" y="38" width="12" height="12" rx="1.5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.1" />
                        <rect x="146" y="38" width="12" height="12" rx="1.5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.1" />
                        <!-- Cloche d'école -->
                        <g class="rag-3eme-bell">
                            <path d="M127 16 C127 10, 137 10, 137 16 L139 20 L125 20 Z" fill="#facc15" stroke="#ffffff" stroke-width="1" />
                            <circle cx="132" cy="21" r="1.6" fill="#ca8a04" />
                        </g>
                    </g>

                    <!-- Cubes de construction, crayons de couleur et dessin -->
                    <g class="rag-3eme-toys">
                        <!-- Cubes de construction -->
                        <rect x="52" y="65" width="11" height="11" rx="1.8" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
                        <rect x="64" y="65" width="11" height="11" rx="1.8" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                        <rect x="58" y="54" width="11" height="11" rx="1.8" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                        <!-- Crayons de couleur -->
                        <g transform="rotate(-18 79 66)">
                            <rect x="77" y="56" width="4" height="16" rx="1" fill="#ec4899" stroke="#ffffff" stroke-width="0.9" />
                            <polygon points="77,56 81,56 79,52" fill="#fde68a" />
                        </g>
                        <g transform="rotate(14 87 67)">
                            <rect x="85" y="57" width="4" height="15" rx="1" fill="#22c55e" stroke="#ffffff" stroke-width="0.9" />
                            <polygon points="85,57 89,57 87,53" fill="#fde68a" />
                        </g>
                        <!-- Dessin d'enfant -->
                        <g class="rag-3eme-drawing" transform="rotate(-6 168 62)">
                            <rect x="157" y="49" width="22" height="25" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" />
                            <circle cx="163" cy="55" r="2.6" fill="#facc15" />
                            <path d="M161 68 L166 61 L171 68 Z" fill="#38bdf8" />
                            <line x1="160" y1="70" x2="175" y2="70" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round" />
                        </g>
                    </g>

                    <!-- Robot avec petit cartable sur la tête -->
                    <g class="rag-3eme-robot">
                        <!-- Corps -->
                        <rect x="14" y="57" width="22" height="19" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <!-- Tête -->
                        <rect x="11" y="36" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                        <rect x="15" y="40" width="20" height="12" rx="4" fill="#090d16" />
                        <rect x="18.5" y="44" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                        <rect x="27.7" y="44" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                        <!-- Petit cartable sur la tête -->
                        <g class="rag-3eme-backpack">
                            <rect x="15" y="21" width="20" height="14" rx="3.5" fill="#f97316" stroke="#ffffff" stroke-width="1.3" />
                            <path d="M15 26 L35 26 L33 30 L17 30 Z" fill="#ea580c" />
                            <rect x="19" y="27" width="2.5" height="4" rx="0.8" fill="#fde047" />
                            <rect x="28.5" y="27" width="2.5" height="4" rx="0.8" fill="#fde047" />
                            <path d="M21 21 C21 17, 29 17, 29 21" stroke="#ffffff" stroke-width="1.4" fill="none" />
                        </g>
                        <!-- Petit carnet + loupe (prise de notes) -->
                        <g class="rag-3eme-notes">
                            <rect x="33" y="53" width="15" height="18" rx="2.2" fill="#fefce8" stroke="#ca8a04" stroke-width="1.3" />
                            <line x1="36.5" y1="58" x2="44.5" y2="58" stroke="#64748b" stroke-width="1.3" stroke-linecap="round" />
                            <line x1="36.5" y1="62.5" x2="44.5" y2="62.5" stroke="#64748b" stroke-width="1.3" stroke-linecap="round" />
                            <line x1="36.5" y1="67" x2="42" y2="67" stroke="#64748b" stroke-width="1.3" stroke-linecap="round" />
                            <!-- Loupe -->
                            <circle cx="49" cy="49" r="5.5" fill="rgba(186, 230, 253, 0.3)" stroke="#ffffff" stroke-width="1.6" />
                            <line x1="53" y1="53" x2="57.5" y2="57.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                        </g>
                    </g>
                </svg>
            </div>
        `;

        const positionS3Stage = () => {
            positionExpStage(s3StageEl, s3Content);
        };

        const stopStage3emeVisit = () => {
            clearS3Timers();
            isStage3emeVisiting = false;
            s3Phase = 'dring';
            if (s3StageEl) {
                s3StageEl.remove();
                s3StageEl = null;
            }
            ragFab.classList.remove('is-stage3eme-visiting');
            resetIdle();
        };

        const setS3Bubble = (phase) => {
            s3Phase = phase;
            if (!s3StageEl) return;
            const b = s3StageEl.querySelector('.rag-3eme-bubble');
            if (b) b.textContent = getS3Msg(phase);
        };

        const startStage3emeVisit = () => {
            if (isBlockedByOverlay()) return;
            clearS3Timers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isStage3emeVisiting = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-stage3eme-visiting');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!s3StageEl) {
                s3StageEl = document.createElement('div');
                s3StageEl.className = 'rag-3eme-stage';
                s3StageEl.setAttribute('aria-hidden', 'true');
                s3StageEl.innerHTML = buildS3StageHtml();
                document.body.appendChild(s3StageEl);
            }
            positionS3Stage();

            if (isReducedMotion()) {
                s3StageEl.className = 'rag-3eme-stage is-toys-in is-taking-notes'
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setS3Bubble('dring');
                return;
            }

            // Chorégraphie complète (5 bulles, ~2,5 s chacune) :
            // 1. Cartable sur la tête + cloche sonne dring !
            s3StageEl.className = 'rag-3eme-stage is-entering is-bell-ringing' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setS3Bubble('dring');
            void s3StageEl.offsetWidth;

            s3Timers.push(setTimeout(() => {
                if (!s3StageEl) return;
                s3StageEl.classList.remove('is-entering');
            }, 60));

            // 2. Cubes, crayons de couleur et dessin apparaissent
            s3Timers.push(setTimeout(() => {
                if (!s3StageEl || !isStage3emeVisiting) return;
                s3StageEl.classList.remove('is-bell-ringing');
                s3StageEl.classList.add('is-toys-in');
                setS3Bubble('school');
            }, 2500));

            // 3. Drancy, décembre 2017
            s3Timers.push(setTimeout(() => {
                if (!s3StageEl || !isStage3emeVisiting) return;
                setS3Bubble('dates');
            }, 5000));

            // 4. Sort petit carnet et loupe et prend des notes
            s3Timers.push(setTimeout(() => {
                if (!s3StageEl || !isStage3emeVisiting) return;
                s3StageEl.classList.add('is-taking-notes');
                setS3Bubble('notes');
            }, 7500));

            // 5. Son tout premier stage ! (reste affiché tant que la souris est sur la carte)
            s3Timers.push(setTimeout(() => {
                if (!s3StageEl || !isStage3emeVisiting) return;
                s3StageEl.classList.add('is-done');
                setS3Bubble('first');
            }, 10000));
        };

        s3ExpCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startStage3emeVisit();
        });

        s3ExpCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopStage3emeVisit();
        });

        s3ExpCard.addEventListener('click', () => {
            if (!isTouchOrMobile()) return;
            startStage3emeVisit();
            s3MobileTimer = setTimeout(stopStage3emeVisit, 13000);
        }, { passive: true });

        window.addEventListener('scroll', positionS3Stage, { passive: true });
        window.addEventListener('resize', positionS3Stage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isStage3emeVisiting || !s3StageEl) return;
            setS3Bubble(s3Phase);
            const dringEl = s3StageEl.querySelector('.rag-3eme-dring');
            if (dringEl) dringEl.textContent = getLang() === 'en' ? 'ring!' : 'dring !';
        });
    }

    // ========================================================================
    // ROBOT GUIDE PROFESSEUR — CATÉCHISTE BÉNÉVOLE (#experience [data-exp-id="diocese"])
    // ========================================================================
    const dioExpCard = document.querySelector('#experience .exp-item[data-exp-id="diocese"]');
    if (dioExpCard) {
        const dioContent = dioExpCard.querySelector('.timeline-content') || dioExpCard;
        let dioStageEl = null;
        let dioTimers = [];
        let dioMobileTimer = null;
        let dioPhase = 'intro'; // 'intro' | 'since' | 'children' | 'coord' | 'events' | 'frat' | 'team'

        const clearDioTimers = () => {
            dioTimers.forEach((t) => clearTimeout(t));
            dioTimers = [];
            clearTimeout(dioMobileTimer);
            dioMobileTimer = null;
        };

        const getDioMsg = (phase) => {
            const en = getLang() === 'en';
            if (phase === 'since') return en ? 'He has been committed to the Diocese of Saint-Denis since September 2024.' : 'Il est engagé au Diocèse de Saint-Denis depuis septembre 2024.';
            if (phase === 'children') return en ? 'He leads and supervises activities for children.' : 'Il anime et encadre des activités pour les enfants.';
            if (phase === 'coord') return en ? 'Since September 2025, he has been youth pastoral coordinator.' : 'Depuis septembre 2025, il est coordinateur pastoral des jeunes.';
            if (phase === 'events') return en ? 'He organizes events with the diocese.' : 'Il organise des événements avec le diocèse.';
            if (phase === 'frat') return en ? 'FRAT trips: Mont-Saint-Michel in 2025, Jambville in 2026!' : 'Sorties FRAT : Mont-Saint-Michel en 2025, Jambville en 2026 !';
            if (phase === 'team') return en ? 'Pedagogy, leadership and team spirit!' : "Pédagogie, animation et esprit d'équipe !";
            return en ? 'Class is in! Meet Steve, volunteer catechist for middle school chaplaincy.' : "En classe ! Voici Steve, catéchiste bénévole à l'aumônerie des collèges.";
        };

        const buildDioStageHtml = () => `
            <div class="rag-dio-bubble" role="status" aria-live="polite"></div>
            <div class="rag-dio-scene" aria-hidden="true">
                <svg class="rag-dio-svg" viewBox="0 0 192 98" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Tableau vert avec craie "Bienvenue !" -->
                    <g class="rag-dio-board">
                        <rect x="64" y="10" width="84" height="44" rx="3" fill="#14532d" stroke="#92400e" stroke-width="2.6" />
                        <text class="rag-dio-chalk" x="106" y="34" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">${getLang() === 'en' ? 'Welcome!' : 'Bienvenue !'}</text>
                        <line x1="76" y1="42" x2="136" y2="42" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.7" />
                    </g>

                    <!-- Carte FRAT (Mont-Saint-Michel & Jambville) -->
                    <g class="rag-dio-map">
                        <rect x="122" y="12" width="62" height="44" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="1.5" />
                        <path d="M128 38 Q144 26 168 24" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="3 2" fill="none" />
                        <circle cx="131" cy="37" r="2.6" fill="#ef4444" stroke="#ffffff" stroke-width="0.8" />
                        <text x="132" y="47" fill="#78350f" font-size="5.6" font-weight="800">Mt-St-Michel</text>
                        <circle cx="168" cy="24" r="2.6" fill="#0284c7" stroke="#ffffff" stroke-width="0.8" />
                        <text x="155" y="20" fill="#0c4a6e" font-size="5.8" font-weight="800">Jambville</text>
                    </g>

                    <!-- Trois petits bureaux d'élèves + mains levées -->
                    <g class="rag-dio-desks">
                        <!-- Élève 1 -->
                        <g class="rag-dio-student rag-dio-student-1">
                            <circle cx="76" cy="63" r="4" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                            <line class="rag-dio-hand" x1="81" y1="64" x2="83" y2="54" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
                            <rect x="67" y="69" width="18" height="10" rx="2" fill="#b45309" stroke="#fde68a" stroke-width="1" />
                        </g>
                        <!-- Élève 2 -->
                        <g class="rag-dio-student rag-dio-student-2">
                            <circle cx="106" cy="63" r="4" fill="#f472b6" stroke="#ffffff" stroke-width="1" />
                            <line class="rag-dio-hand" x1="111" y1="64" x2="113" y2="54" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
                            <rect x="97" y="69" width="18" height="10" rx="2" fill="#b45309" stroke="#fde68a" stroke-width="1" />
                        </g>
                        <!-- Élève 3 -->
                        <g class="rag-dio-student rag-dio-student-3">
                            <circle cx="136" cy="63" r="4" fill="#4ade80" stroke="#ffffff" stroke-width="1" />
                            <line class="rag-dio-hand" x1="141" y1="64" x2="143" y2="54" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
                            <rect x="127" y="69" width="18" height="10" rx="2" fill="#b45309" stroke="#fde68a" stroke-width="1" />
                        </g>
                    </g>

                    <!-- Cloche + étoiles de récompense -->
                    <g class="rag-dio-stars">
                        <g class="rag-dio-bell">
                            <path d="M167 60 C167 54, 177 54, 177 60 L179 65 L165 65 Z" fill="#facc15" stroke="#ffffff" stroke-width="1.1" />
                            <circle cx="172" cy="66.5" r="1.8" fill="#ca8a04" />
                        </g>
                        <text class="rag-dio-star rag-dio-star-1" x="72" y="16" fill="#fde047" font-size="11">★</text>
                        <text class="rag-dio-star rag-dio-star-2" x="103" y="12" fill="#fde047" font-size="12">★</text>
                        <text class="rag-dio-star rag-dio-star-3" x="150" y="16" fill="#fde047" font-size="11">★</text>
                    </g>

                    <!-- Robot professeur (lunettes rondes, cravate, grand livre sous la tête) -->
                    <g class="rag-dio-robot">
                        <!-- Antenne -->
                        <line x1="27" y1="26" x2="27" y2="19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                        <circle cx="27" cy="18" r="2.3" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                        <!-- Grand livre sous la tête -->
                        <g class="rag-dio-book">
                            <path d="M10 53 L27 57 L44 53 L44 65 L27 69 L10 65 Z" fill="#16a34a" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round" />
                            <line x1="27" y1="57" x2="27" y2="69" stroke="#dcfce7" stroke-width="1.4" />
                        </g>
                        <!-- Corps + cravate -->
                        <rect x="16" y="67" width="22" height="14" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                        <polygon points="27,67 24.5,71 27,79 29.5,71" fill="#ef4444" stroke="#ffffff" stroke-width="0.9" stroke-linejoin="round" />
                        <!-- Tête -->
                        <rect x="13" y="29" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                        <rect x="17" y="33" width="20" height="12" rx="4" fill="#090d16" />
                        <rect x="20.5" y="37" width="3.5" height="4.5" rx="1.6" fill="#38bdf8" />
                        <rect x="30" y="37" width="3.5" height="4.5" rx="1.6" fill="#38bdf8" />
                        <!-- Lunettes rondes -->
                        <circle cx="22.2" cy="39.2" r="4.5" stroke="#fde047" stroke-width="1.5" fill="rgba(255,255,255,0.1)" />
                        <circle cx="31.8" cy="39.2" r="4.5" stroke="#fde047" stroke-width="1.5" fill="rgba(255,255,255,0.1)" />
                        <line x1="26.7" y1="39.2" x2="27.3" y2="39.2" stroke="#fde047" stroke-width="1.5" />
                        <!-- Baguette de professeur -->
                        <line class="rag-dio-pointer" x1="41" y1="62" x2="128" y2="37" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
                    </g>
                </svg>
            </div>
        `;

        const positionDioStage = () => {
            positionExpStage(dioStageEl, dioContent);
        };

        const stopDioceseTeach = () => {
            clearDioTimers();
            isDioceseTeaching = false;
            dioPhase = 'intro';
            if (dioStageEl) {
                dioStageEl.remove();
                dioStageEl = null;
            }
            ragFab.classList.remove('is-diocese-teaching');
            resetIdle();
        };

        const setDioBubble = (phase) => {
            dioPhase = phase;
            if (!dioStageEl) return;
            const b = dioStageEl.querySelector('.rag-dio-bubble');
            if (b) b.textContent = getDioMsg(phase);
        };

        const startDioceseTeach = () => {
            if (isBlockedByOverlay()) return;
            clearDioTimers();
            isSleeping = false;
            isSocialVisiting = false;
            isAboutVisiting = false;
            isSkating = false;
            isDioceseTeaching = true;
            ragFab.classList.remove('is-sleeping', 'is-yawning', 'is-social-visiting', 'is-about-visiting', 'is-skating');
            ragFab.classList.add('is-diocese-teaching');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!dioStageEl) {
                dioStageEl = document.createElement('div');
                dioStageEl.className = 'rag-dio-stage';
                dioStageEl.setAttribute('aria-hidden', 'true');
                dioStageEl.innerHTML = buildDioStageHtml();
                document.body.appendChild(dioStageEl);
            }
            positionDioStage();

            if (isReducedMotion()) {
                dioStageEl.className = 'rag-dio-stage is-board-on is-desks-on is-map-on is-stars-on'
                    + (isTouchOrMobile() ? ' is-mobile-compact' : '');
                setDioBubble('intro');
                return;
            }

            // Chorégraphie complète (7 bulles, ~2,5 s chacune) :
            // 1. Arrivée avec lunettes rondes, cravate et grand livre sous la tête
            dioStageEl.className = 'rag-dio-stage is-entering' + (isTouchOrMobile() ? ' is-mobile-compact' : '');
            setDioBubble('intro');
            void dioStageEl.offsetWidth;

            dioTimers.push(setTimeout(() => {
                if (!dioStageEl) return;
                dioStageEl.classList.remove('is-entering');
            }, 60));

            // 2. Tableau apparaît + écrit "Bienvenue !" à la craie
            dioTimers.push(setTimeout(() => {
                if (!dioStageEl || !isDioceseTeaching) return;
                dioStageEl.classList.add('is-board-on');
                setDioBubble('since');
            }, 2500));

            // 3. Trois petits bureaux d'élèves + mains levées
            dioTimers.push(setTimeout(() => {
                if (!dioStageEl || !isDioceseTeaching) return;
                dioStageEl.classList.add('is-desks-on');
                setDioBubble('children');
            }, 5000));

            // 4. Coordinateur pastoral depuis septembre 2025
            dioTimers.push(setTimeout(() => {
                if (!dioStageEl || !isDioceseTeaching) return;
                setDioBubble('coord');
            }, 7500));

            // 5. Organise des événements avec le diocèse
            dioTimers.push(setTimeout(() => {
                if (!dioStageEl || !isDioceseTeaching) return;
                setDioBubble('events');
            }, 10000));

            // 6. Baguette + carte Mont-Saint-Michel & Jambville
            dioTimers.push(setTimeout(() => {
                if (!dioStageEl || !isDioceseTeaching) return;
                dioStageEl.classList.add('is-map-on');
                setDioBubble('frat');
            }, 12500));

            // 7. Cloche sonne + étoiles récompensent la classe (reste tant que la souris est sur la carte)
            dioTimers.push(setTimeout(() => {
                if (!dioStageEl || !isDioceseTeaching) return;
                dioStageEl.classList.add('is-stars-on');
                setDioBubble('team');
            }, 15000));
        };

        dioExpCard.addEventListener('mouseenter', () => {
            if (isTouchOrMobile()) return;
            startDioceseTeach();
        });

        dioExpCard.addEventListener('mouseleave', () => {
            if (isTouchOrMobile()) return;
            stopDioceseTeach();
        });

        dioExpCard.addEventListener('click', () => {
            if (!isTouchOrMobile()) return;
            startDioceseTeach();
            dioMobileTimer = setTimeout(stopDioceseTeach, 18000);
        }, { passive: true });

        window.addEventListener('scroll', positionDioStage, { passive: true });
        window.addEventListener('resize', positionDioStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isDioceseTeaching || !dioStageEl) return;
            setDioBubble(dioPhase);
            const chalk = dioStageEl.querySelector('.rag-dio-chalk');
            if (chalk) chalk.textContent = getLang() === 'en' ? 'Welcome!' : 'Bienvenue !';
        });
    }

    // ========================================================================
    // ROBOT GUIDE FORMATIONS SCOLAIRES (#formations .formation-item)
    // ========================================================================
    const formationCards = document.querySelectorAll('#formations .formation-item[data-formation-id]');
    if (formationCards.length) {
        const formViewport = document.querySelector('#formations .formations-viewport');
        const formTrack = document.querySelector('#formations .formations-track');
        let formStageEl = null;
        let activeFormCard = null;
        let activeFormKey = null;
        let formLeaveTimer = null;
        let formMobileTimer = null;
        let formPosRaf = null;

        const clearFormTimers = () => {
            clearTimeout(formLeaveTimer);
            formLeaveTimer = null;
            clearTimeout(formMobileTimer);
            formMobileTimer = null;
            if (formPosRaf) {
                cancelAnimationFrame(formPosRaf);
                formPosRaf = null;
            }
        };

        const getFormationPhrase = (key) => {
            const cardsObj = window.RAG_GUIDE_CARDS;
            if (!cardsObj) return '';
            const lang = getLang() === 'en' ? 'en' : 'fr';
            const dict = cardsObj[lang] || cardsObj.fr;
            if (dict && dict[key] && dict[key].text) return dict[key].text;
            if (cardsObj.fr && cardsObj.fr[key] && cardsObj.fr[key].text) return cardsObj.fr[key].text;
            return '';
        };

        const buildFormStageHtml = () => `
            <div class="rag-form-scene" aria-hidden="true">
                <svg class="rag-form-svg" viewBox="0 0 104 86" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Robot de base -->
                    <g class="rag-form-robot">
                        <line x1="30" y1="28" x2="30" y2="21" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                        <circle cx="30" cy="20" r="2.3" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                        <rect x="19" y="54" width="22" height="17" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <rect x="16" y="32" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                        <rect x="20" y="36" width="20" height="12" rx="4" fill="#090d16" />
                        <rect x="23.5" y="40" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                        <rect x="32.7" y="40" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                    </g>

                    <!-- Brevet : cartable et crayon -->
                    <g class="rag-form-fx rag-form-fx-brevet">
                        <rect x="50" y="48" width="20" height="16" rx="3" fill="#f97316" stroke="#ffffff" stroke-width="1.3" />
                        <path d="M50 53 L70 53 L68 57 L52 57 Z" fill="#ea580c" />
                        <rect x="55" y="54" width="2.2" height="3.5" fill="#fde047" />
                        <rect x="62.8" y="54" width="2.2" height="3.5" fill="#fde047" />
                        <g class="rag-form-pencil">
                            <rect x="74" y="36" width="5" height="22" rx="1" fill="#facc15" stroke="#ffffff" stroke-width="1" />
                            <polygon points="74,36 79,36 76.5,30" fill="#fde68a" />
                        </g>
                    </g>

                    <!-- Baccalauréat STI2D : petit engrenage et ampoule -->
                    <g class="rag-form-fx rag-form-fx-bac">
                        <g class="rag-form-gear">
                            <circle cx="74" cy="48" r="8" stroke="#38bdf8" stroke-width="3" stroke-dasharray="3.4 2.2" />
                            <circle cx="74" cy="48" r="3" fill="#ffffff" />
                        </g>
                        <g class="rag-form-bulb">
                            <path d="M56 32 C51 32, 48 36, 48 40 C48 43, 50 45, 52 47 L52.5 50 L59.5 50 L60 47 C62 45, 64 43, 64 40 C64 36, 61 32, 56 32 Z" fill="#fde047" stroke="#ffffff" stroke-width="1.2" />
                            <rect x="53" y="51" width="6" height="3" rx="1" fill="#94a3b8" />
                        </g>
                    </g>

                    <!-- BTS Systèmes Numériques : circuit électronique et fer à souder -->
                    <g class="rag-form-fx rag-form-fx-bts">
                        <rect x="52" y="38" width="28" height="24" rx="3" fill="#14532d" stroke="#4ade80" stroke-width="1.3" />
                        <path d="M56 44 L64 44 L64 50 L74 50 M56 56 L66 56 L70 52" stroke="#4ade80" stroke-width="1.4" stroke-linecap="round" fill="none" />
                        <circle cx="64" cy="44" r="1.8" fill="#fde047" />
                        <circle cx="74" cy="50" r="1.8" fill="#38bdf8" />
                        <line x1="72" y1="30" x2="88" y2="18" stroke="#ff4d4d" stroke-width="3.6" stroke-linecap="round" />
                        <line x1="65" y1="36" x2="73" y2="29" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" />
                        <circle class="rag-form-spark" cx="63" cy="38" r="2.6" fill="#fde047" />
                    </g>

                    <!-- Licence : microcontrôleur qui clignote -->
                    <g class="rag-form-fx rag-form-fx-licence">
                        <rect x="54" y="36" width="26" height="26" rx="3.5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5" />
                        <line x1="50" y1="42" x2="54" y2="42" stroke="#94a3b8" stroke-width="1.6" />
                        <line x1="50" y1="49" x2="54" y2="49" stroke="#94a3b8" stroke-width="1.6" />
                        <line x1="50" y1="56" x2="54" y2="56" stroke="#94a3b8" stroke-width="1.6" />
                        <line x1="80" y1="42" x2="84" y2="42" stroke="#94a3b8" stroke-width="1.6" />
                        <line x1="80" y1="49" x2="84" y2="49" stroke="#94a3b8" stroke-width="1.6" />
                        <line x1="80" y1="56" x2="84" y2="56" stroke="#94a3b8" stroke-width="1.6" />
                        <circle class="rag-form-led-1" cx="62" cy="45" r="2.6" fill="#4ade80" />
                        <circle class="rag-form-led-2" cx="72" cy="53" r="2.6" fill="#ff4d4d" />
                    </g>

                    <!-- Master 1 : serveur et flux de données -->
                    <g class="rag-form-fx rag-form-fx-master1">
                        <rect x="54" y="32" width="26" height="34" rx="3" fill="#1e293b" stroke="#ffffff" stroke-width="1.3" />
                        <rect x="58" y="37" width="18" height="5" rx="1.2" fill="#090d16" />
                        <rect x="58" y="46" width="18" height="5" rx="1.2" fill="#090d16" />
                        <rect x="58" y="55" width="18" height="5" rx="1.2" fill="#090d16" />
                        <circle cx="61" cy="39.5" r="1.4" fill="#4ade80" />
                        <circle cx="61" cy="48.5" r="1.4" fill="#38bdf8" />
                        <circle cx="61" cy="57.5" r="1.4" fill="#fde047" />
                        <circle class="rag-form-data-1" cx="86" cy="56" r="2.3" fill="#38bdf8" />
                        <circle class="rag-form-data-2" cx="86" cy="44" r="2.3" fill="#fde047" />
                    </g>

                    <!-- Master 2 : réseau de neurones et toque de diplômé -->
                    <g class="rag-form-fx rag-form-fx-master2">
                        <polygon points="30,17 48,24 30,31 12,24" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round" />
                        <line x1="44" y1="25" x2="44" y2="34" stroke="#fde047" stroke-width="1.6" stroke-linecap="round" />
                        <circle cx="44" cy="35" r="1.8" fill="#fde047" />
                        <g class="rag-form-neural">
                            <line x1="54" y1="36" x2="72" y2="28" stroke="#38bdf8" stroke-width="1.3" />
                            <line x1="72" y1="28" x2="86" y2="40" stroke="#38bdf8" stroke-width="1.3" />
                            <line x1="54" y1="36" x2="68" y2="52" stroke="#fde047" stroke-width="1.3" />
                            <line x1="68" y1="52" x2="86" y2="40" stroke="#fde047" stroke-width="1.3" />
                            <circle cx="54" cy="36" r="2.8" fill="#38bdf8" stroke="#ffffff" stroke-width="0.9" />
                            <circle cx="72" cy="28" r="3" fill="#fde047" stroke="#ffffff" stroke-width="0.9" />
                            <circle cx="86" cy="40" r="2.8" fill="#38bdf8" stroke="#ffffff" stroke-width="0.9" />
                            <circle cx="68" cy="52" r="2.8" fill="#ffffff" stroke="#38bdf8" stroke-width="0.9" />
                        </g>
                    </g>
                </svg>
            </div>
            <div class="rag-form-bubble" role="status" aria-live="polite"></div>
        `;

        const positionFormStage = () => {
            if (!formStageEl || !activeFormCard) return;
            const compact = isTouchOrMobile();
            formStageEl.classList.toggle('is-mobile-compact', compact);

            const rowEl = formViewport || formTrack || activeFormCard.parentElement;
            const rowRect = rowEl ? rowEl.getBoundingClientRect() : activeFormCard.getBoundingClientRect();
            const nav = document.getElementById('navbar');
            const minTop = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 8;

            const stageW = formStageEl.offsetWidth || (compact ? 290 : 360);
            const stageH = formStageEl.offsetHeight || (compact ? 120 : 142);

            const centerX = compact
                ? activeFormCard.getBoundingClientRect().left + activeFormCard.getBoundingClientRect().width / 2
                : rowRect.left + rowRect.width / 2;
            const left = Math.max(10, Math.min(window.innerWidth - stageW - 10, centerX - stageW / 2));

            const bottomRef = compact
                ? activeFormCard.getBoundingClientRect().bottom
                : rowRect.bottom;
            const top = Math.max(minTop, Math.min(window.innerHeight - stageH - 10, bottomRef + 8));

            formStageEl.style.left = `${left.toFixed(1)}px`;
            formStageEl.style.top = `${top.toFixed(1)}px`;
        };

        const stopFormationVisit = () => {
            clearFormTimers();
            isFormationVisiting = false;
            activeFormCard = null;
            activeFormKey = null;
            if (formStageEl) {
                formStageEl.remove();
                formStageEl = null;
            }
            ragFab.classList.remove('is-formation-visiting');
            resetIdle();
        };

        const updateFormationStage = (card) => {
            if (!card || isBlockedByOverlay()) return;
            const key = card.dataset.formationId;
            if (!key) return;
            clearFormTimers();
            settleFormIntro();

            isSleeping = false;
            isFormationVisiting = true;
            activeFormCard = card;
            activeFormKey = key;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            ragFab.classList.add('is-formation-visiting');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!formStageEl) {
                formStageEl = document.createElement('div');
                formStageEl.className = 'rag-form-stage';
                formStageEl.setAttribute('aria-hidden', 'true');
                formStageEl.innerHTML = buildFormStageHtml();
                document.body.appendChild(formStageEl);
            }
            formStageEl.setAttribute('data-diploma', key);
            const b = formStageEl.querySelector('.rag-form-bubble');
            if (b) b.textContent = getFormationPhrase(key);

            positionFormStage();
            formPosRaf = requestAnimationFrame(() => {
                formPosRaf = null;
                positionFormStage();
            });
        };

        formationCards.forEach((card) => {
            card.addEventListener('mouseenter', () => {
                if (isTouchOrMobile()) return;
                updateFormationStage(card);
            });

            card.addEventListener('mouseleave', () => {
                if (isTouchOrMobile()) return;
                clearTimeout(formLeaveTimer);
                formLeaveTimer = setTimeout(() => {
                    stopFormationVisit();
                }, 90);
            });

            card.addEventListener('click', () => {
                if (!isTouchOrMobile()) return;
                updateFormationStage(card);
                formMobileTimer = setTimeout(stopFormationVisit, 4500);
            }, { passive: true });
        });

        window.addEventListener('scroll', positionFormStage, { passive: true });
        window.addEventListener('resize', positionFormStage, { passive: true });
        if (formViewport) {
            formViewport.addEventListener('scroll', positionFormStage, { passive: true });
        }
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isFormationVisiting || !formStageEl || !activeFormKey) return;
            const b = formStageEl.querySelector('.rag-form-bubble');
            if (b) b.textContent = getFormationPhrase(activeFormKey);
            positionFormStage();
        });
    }

    // ========================================================================
    // ROBOT GUIDE COMPÉTENCES (#skills .skill-category-v2)
    // ========================================================================
    const skillsSectionEl = document.getElementById('skills');
    if (skillsSectionEl) {
        let skillStageEl = null;
        let activeSkillCard = null;
        let skillLeaveTimer = null;
        let skillMobileTimer = null;
        let skillPosRaf = null;

        const clearSkillTimers = () => {
            clearTimeout(skillLeaveTimer);
            skillLeaveTimer = null;
            clearTimeout(skillMobileTimer);
            skillMobileTimer = null;
            if (skillPosRaf) {
                cancelAnimationFrame(skillPosRaf);
                skillPosRaf = null;
            }
        };

        const getSkillInfo = (card) => {
            const en = getLang() === 'en';
            const h3 = card.querySelector('h3');
            const tKey = h3 ? (h3.getAttribute('data-translate') || '') : '';
            const rawTitle = h3 ? h3.textContent.trim() : '';
            const norm = rawTitle.toLowerCase();

            if (tKey === 'skills-cat-dataviz' || norm.includes('visualisation') || norm.includes('data viz')) {
                return { fx: 'dataviz', msg: en ? 'Steve makes data speak!' : 'Steve fait parler les données !' };
            }
            if (tKey === 'skills-cat-web' || norm.includes('développement web') || norm.includes('web dev')) {
                return { fx: 'web', msg: en ? 'From HTML to React and FastAPI!' : 'Du HTML à React et FastAPI !' };
            }
            if (tKey === 'skills-cat-app' || norm.includes("développement d'application") || norm.includes('app dev')) {
                return { fx: 'app', msg: en ? 'Applications with Kotlin, Swift or QML.' : 'Des applications avec Kotlin, Swift ou QML.' };
            }
            if (tKey === 'skills-cat-ai' || norm.includes('intelligence artificielle') || norm.includes('artificial intelligence')) {
                return { fx: 'ai', msg: en ? 'Machine Learning and Deep Learning, my playground!' : 'Machine Learning et Deep Learning, mon terrain !' };
            }
            if (tKey === 'skills-cat-project' || norm.includes('gestion de projet') || norm.includes('project management')) {
                return { fx: 'project', msg: en ? 'Organized with GANTT and JIRA.' : 'Organisé avec GANTT et JIRA.' };
            }
            if (tKey === 'skills-cat-db' || norm.includes('bases de données') || norm.includes('databases')) {
                return { fx: 'db', msg: en ? 'SQL, MySQL, SQLite: everything is neatly organized!' : 'SQL, MySQL, SQLite : tout est bien rangé !' };
            }

            const items = Array.from(card.querySelectorAll('.skill-item-name, .skill-tag, .skill-pill, li'))
                .map((el) => el.textContent.trim())
                .filter(Boolean)
                .slice(0, 3);
            const summary = items.length ? `${rawTitle} : ${items.join(', ')}.` : rawTitle;
            return { fx: 'other', msg: summary };
        };

        const buildSkillStageHtml = () => `
            <div class="rag-skill-scene" aria-hidden="true">
                <svg class="rag-skill-svg" viewBox="0 0 104 84" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Robot -->
                    <g class="rag-skill-robot">
                        <line x1="28" y1="27" x2="28" y2="20" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                        <circle cx="28" cy="19" r="2.3" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                        <rect x="17" y="53" width="22" height="17" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <rect x="14" y="31" width="28" height="21" rx="7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                        <rect x="18" y="35" width="20" height="12" rx="4" fill="#090d16" />
                        <rect x="21.5" y="39" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                        <rect x="30.7" y="39" width="3.8" height="5" rx="1.8" fill="#38bdf8" />
                    </g>

                    <!-- Visualisation de données : graphiques qui montent -->
                    <g class="rag-skill-fx rag-skill-fx-dataviz">
                        <line x1="48" y1="62" x2="88" y2="62" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" />
                        <rect class="rag-skill-bar-1" x="52" y="44" width="7" height="18" rx="1.5" fill="#38bdf8" />
                        <rect class="rag-skill-bar-2" x="63" y="34" width="7" height="28" rx="1.5" fill="#fde047" />
                        <rect class="rag-skill-bar-3" x="74" y="24" width="7" height="38" rx="1.5" fill="#4ade80" />
                    </g>

                    <!-- Développement Web : fenêtre de navigateur -->
                    <g class="rag-skill-fx rag-skill-fx-web">
                        <rect x="48" y="28" width="42" height="34" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <circle cx="54" cy="33" r="1.5" fill="#ff4d4d" />
                        <circle cx="59" cy="33" r="1.5" fill="#fde047" />
                        <circle cx="64" cy="33" r="1.5" fill="#4ade80" />
                        <text class="rag-skill-pulse" x="69" y="51" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="900">&lt;/&gt;</text>
                    </g>

                    <!-- Développement d'application : téléphone -->
                    <g class="rag-skill-fx rag-skill-fx-app">
                        <rect x="56" y="22" width="24" height="42" rx="4" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" />
                        <rect x="59" y="27" width="18" height="31" rx="2" fill="#090d16" />
                        <rect class="rag-skill-pulse" x="62" y="31" width="12" height="9" rx="2" fill="#4ade80" />
                        <line x1="62" y1="45" x2="74" y2="45" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" />
                        <line x1="62" y1="50" x2="71" y2="50" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />
                    </g>

                    <!-- Intelligence Artificielle : réseau de neurones -->
                    <g class="rag-skill-fx rag-skill-fx-ai rag-skill-glow">
                        <line x1="52" y1="34" x2="70" y2="24" stroke="#38bdf8" stroke-width="1.4" />
                        <line x1="70" y1="24" x2="88" y2="38" stroke="#38bdf8" stroke-width="1.4" />
                        <line x1="52" y1="34" x2="66" y2="54" stroke="#fde047" stroke-width="1.4" />
                        <line x1="66" y1="54" x2="88" y2="38" stroke="#fde047" stroke-width="1.4" />
                        <circle cx="52" cy="34" r="3.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                        <circle cx="70" cy="24" r="3.4" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                        <circle cx="88" cy="38" r="3.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                        <circle cx="66" cy="54" r="3.2" fill="#ffffff" stroke="#38bdf8" stroke-width="1" />
                    </g>

                    <!-- Gestion de projet : tableau de tâches -->
                    <g class="rag-skill-fx rag-skill-fx-project">
                        <rect x="48" y="26" width="42" height="36" rx="4" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                        <path d="M54 36 L57 39 L62 33" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        <line x1="66" y1="36" x2="83" y2="36" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" />
                        <path d="M54 46 L57 49 L62 43" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        <line x1="66" y1="46" x2="80" y2="46" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
                        <line x1="54" y1="55" x2="76" y2="55" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" />
                    </g>

                    <!-- Bases de données : cylindres lumineux -->
                    <g class="rag-skill-fx rag-skill-fx-db rag-skill-glow">
                        <ellipse cx="69" cy="31" rx="14" ry="5" fill="#0284c7" stroke="#ffffff" stroke-width="1.3" />
                        <path d="M55 31 L55 57 Q69 63 83 57 L83 31" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5" />
                        <path d="M55 40 Q69 45 83 40" stroke="#38bdf8" stroke-width="1.2" fill="none" />
                        <path d="M55 49 Q69 54 83 49" stroke="#38bdf8" stroke-width="1.2" fill="none" />
                    </g>

                    <!-- Autres cartes : puce/outil tech -->
                    <g class="rag-skill-fx rag-skill-fx-other rag-skill-pulse">
                        <rect x="54" y="30" width="28" height="28" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
                        <circle cx="68" cy="44" r="5" fill="#fde047" />
                        <line x1="68" y1="25" x2="68" y2="30" stroke="#ffffff" stroke-width="1.6" />
                        <line x1="68" y1="58" x2="68" y2="63" stroke="#ffffff" stroke-width="1.6" />
                        <line x1="49" y1="44" x2="54" y2="44" stroke="#ffffff" stroke-width="1.6" />
                        <line x1="82" y1="44" x2="87" y2="44" stroke="#ffffff" stroke-width="1.6" />
                    </g>
                </svg>
            </div>
            <div class="rag-skill-bubble" role="status" aria-live="polite"></div>
        `;

        const positionSkillStage = () => {
            if (!skillStageEl || !activeSkillCard) return;
            const compact = isTouchOrMobile();
            skillStageEl.classList.toggle('is-mobile-compact', compact);
            const cardRect = activeSkillCard.getBoundingClientRect();
            const nav = document.getElementById('navbar');
            const minTop = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 8;
            const stageW = Math.min(window.innerWidth - 20, compact ? 290 : 370);
            const stageH = skillStageEl.offsetHeight || (compact ? 68 : 88);
            const left = Math.max(10, Math.min(window.innerWidth - stageW - 10, cardRect.left + cardRect.width / 2 - stageW / 2));
            const top = Math.max(minTop, Math.min(window.innerHeight - stageH - 10, cardRect.bottom + 8));

            skillStageEl.style.width = `${stageW.toFixed(1)}px`;
            skillStageEl.style.left = `${left.toFixed(1)}px`;
            skillStageEl.style.top = `${top.toFixed(1)}px`;
        };

        const stopSkillVisit = () => {
            clearSkillTimers();
            isSkillVisiting = false;
            activeSkillCard = null;
            if (skillStageEl) {
                skillStageEl.remove();
                skillStageEl = null;
            }
            ragFab.classList.remove('is-skill-visiting');
            resetIdle();
        };

        const visitSkillCard = (card) => {
            if (!card || isBlockedByOverlay()) return;
            clearSkillTimers();
            isSleeping = false;
            isSkillVisiting = true;
            activeSkillCard = card;
            ragFab.classList.remove('is-sleeping', 'is-yawning');
            ragFab.classList.add('is-skill-visiting');
            clearTimeout(idleSleepTimer);
            clearTimeout(contactNextTimer);
            clearTimeout(dwellTimer);
            hideBubble();

            if (!skillStageEl) {
                skillStageEl = document.createElement('div');
                skillStageEl.className = 'rag-skill-stage';
                skillStageEl.setAttribute('aria-hidden', 'true');
                skillStageEl.innerHTML = buildSkillStageHtml();
                document.body.appendChild(skillStageEl);
            }

            const info = getSkillInfo(card);
            skillStageEl.setAttribute('data-skill-fx', info.fx);
            const b = skillStageEl.querySelector('.rag-skill-bubble');
            if (b) b.textContent = info.msg;

            positionSkillStage();
            skillPosRaf = requestAnimationFrame(() => {
                skillPosRaf = null;
                positionSkillStage();
            });
        };

        skillsSectionEl.addEventListener('mouseover', (e) => {
            if (isTouchOrMobile()) return;
            const card = e.target && e.target.closest ? e.target.closest('.skill-category-v2') : null;
            if (!card) return;
            if (card === activeSkillCard) {
                clearTimeout(skillLeaveTimer);
                return;
            }
            visitSkillCard(card);
        });

        skillsSectionEl.addEventListener('mouseout', (e) => {
            if (isTouchOrMobile()) return;
            const card = e.target && e.target.closest ? e.target.closest('.skill-category-v2') : null;
            if (!card) return;
            const nextCard = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.skill-category-v2') : null;
            if (nextCard === card) return;
            clearTimeout(skillLeaveTimer);
            skillLeaveTimer = setTimeout(() => {
                stopSkillVisit();
            }, 90);
        });

        skillsSectionEl.addEventListener('click', (e) => {
            if (!isTouchOrMobile()) return;
            const card = e.target && e.target.closest ? e.target.closest('.skill-category-v2') : null;
            if (!card) return;
            visitSkillCard(card);
            skillMobileTimer = setTimeout(stopSkillVisit, 4500);
        }, { passive: true });

        window.addEventListener('scroll', positionSkillStage, { passive: true });
        window.addEventListener('resize', positionSkillStage, { passive: true });
        window.addEventListener('portfolio-lang-changed', () => {
            if (!isSkillVisiting || !skillStageEl || !activeSkillCard) return;
            const info = getSkillInfo(activeSkillCard);
            skillStageEl.setAttribute('data-skill-fx', info.fx);
            const b = skillStageEl.querySelector('.rag-skill-bubble');
            if (b) b.textContent = info.msg;
            positionSkillStage();
        });
    }
}


// ============================================================================
// COMPAGNON ROBOT SUR LA PAGE D'OUVERTURE (#simple-splash)
// ============================================================================
(function initSplashCompanion() {
    const splash = document.getElementById('simple-splash');
    const companion = document.getElementById('splashCompanion');
    const enterBtn = document.getElementById('simpleEnter');
    const bubble = document.getElementById('splashCompanionBubble');
    if (!splash || !companion || !enterBtn) return;

    const eyesGroup = companion.querySelector('.splash-robot-eyes');
    const isReduced = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    // Suivi de la souris par les yeux
    const onMouseMove = (e) => {
        if (isReduced() || companion.classList.contains('is-sleeping') || !eyesGroup) return;
        const rect = companion.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.32;
        const dx = Math.max(-2.6, Math.min(2.6, (e.clientX - cx) / 70));
        const dy = Math.max(-1.8, Math.min(1.8, (e.clientY - cy) / 70));
        eyesGroup.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
    };
    splash.addEventListener('mousemove', onMouseMove, { passive: true });

    // Sommeil unifié via le minuteur global (10 s d'inactivité)
    const resetSplashIdle = () => {
        companion.classList.remove('is-sleeping');
        if (typeof window.__resetPortfolioIdle === 'function') {
            window.__resetPortfolioIdle();
        }
    };
    ['mousemove', 'mousedown', 'keydown', 'touchstart'].forEach((evt) => {
        splash.addEventListener(evt, resetSplashIdle, { passive: true });
    });
    resetSplashIdle();

    // 5. Triple clic sur le robot de la page d'ouverture -> Mode Danse / Disco (3 s)
    let discoClicks = 0;
    let discoClickReset = null;
    let discoEndTimer = null;
    let sneezeTimers = [];
    let sneezeRaf = null;
    let sneezeActive = false;
    let thiefSceneActive = false;
    let thiefRescuing = false;
    let forceRestoreFromThief = () => {};
    let lastSneezeTs = 0;
    let sneezeWrappedNodes = [];
    let sneezeTempEls = [];

    const unwrapSneezeChars = () => {
        sneezeWrappedNodes.forEach(({ span, text }) => {
            if (span && span.parentNode) {
                span.parentNode.replaceChild(document.createTextNode(text), span);
            }
        });
        sneezeWrappedNodes = [];
        const h1 = splash.querySelector('h1');
        const sub = splash.querySelector('.simple-splash-text');
        if (h1) h1.normalize();
        if (sub) sub.normalize();
    };

    const splitTextNodesForSneeze = (root) => {
        if (!root) return [];
        const chars = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
            if (node.nodeValue && /\S/.test(node.nodeValue)) {
                textNodes.push(node);
            }
        }
        textNodes.forEach((tn) => {
            const frag = document.createDocumentFragment();
            for (const ch of tn.nodeValue) {
                if (/\s/.test(ch)) {
                    frag.appendChild(document.createTextNode(ch));
                } else {
                    const span = document.createElement('span');
                    span.className = 'splash-fly-char';
                    span.textContent = ch;
                    frag.appendChild(span);
                    sneezeWrappedNodes.push({ span, text: ch });
                    chars.push(span);
                }
            }
            tn.parentNode.replaceChild(frag, tn);
        });
        return chars;
    };

    const getSneezeTargets = () => {
        const targets = [];
        const photoEl = splash.querySelector('.simple-splash-photo');
        const liBtn = splash.querySelector('.simple-splash-socials a[href*="linkedin"]');
        const ghBtn = splash.querySelector('.simple-splash-socials a[href*="github"]');
        const prBtn = splash.querySelector('#splashPresentationBtn');
        [photoEl, enterBtn, liBtn, prBtn, ghBtn].forEach((el) => {
            if (el) targets.push(el);
        });
        return targets;
    };

    const cancelSneeze = () => {
        sneezeTimers.forEach((id) => clearTimeout(id));
        sneezeTimers = [];
        if (sneezeRaf) {
            cancelAnimationFrame(sneezeRaf);
            sneezeRaf = null;
        }
        sneezeActive = false;
        splash.classList.remove('is-sneeze-overflow-lock', 'is-sneeze-shake');
        companion.classList.remove('is-sneeze-prep', 'is-sneeze-boom', 'is-sneeze-oops', 'is-sneeze-inhale');
        if (bubble) bubble.classList.remove('is-sneeze-big-bubble');
        sneezeTempEls.forEach((el) => el.remove());
        sneezeTempEls = [];
        getSneezeTargets().forEach((el) => {
            el.style.transform = '';
            el.style.transition = '';
        });
        unwrapSneezeChars();
    };

    const canSneezeNow = () => {
        if (isReduced() || splash.classList.contains('hide') || splash.style.display === 'none') return false;
        if (document.body.classList.contains('presentation-active')) return false;
        if (sneezeActive || thiefSceneActive) return false;
        if (companion.classList.contains('is-sleeping') ||
            companion.classList.contains('is-tickled') ||
            companion.classList.contains('is-mega-tickled') ||
            companion.classList.contains('is-splash-dancing') ||
            companion.classList.contains('is-admiring')) {
            return false;
        }
        if (ALL_REACTION_CLASSES.some((c) => companion.classList.contains(c))) return false;
        return lastSneezeTs === 0 || Date.now() - lastSneezeTs >= 45000;
    };

    const runSneeze = () => {
        if (!canSneezeNow()) return;
        sneezeActive = true;
        lastSneezeTs = Date.now();
        const en = isEn();
        const mobile = window.innerWidth <= 768;

        // 1. Préparation (1,5 s) : tête x2, rouge, tremble, grande bulle "Ah… Aaah…"
        splash.classList.add('is-sneeze-overflow-lock');
        companion.classList.remove('is-bubble-closed');
        companion.classList.add('is-sneeze-prep');
        if (bubble) {
            bubble.classList.add('is-sneeze-big-bubble');
            bubble.textContent = en ? 'Ah… Aaaah…' : 'Ah… Aaah…';
        }

        // 2. ATCHOUM ! (à 1,5 s) : flash, souffle de vent, secousse écran, tout s'envole
        sneezeTimers.push(setTimeout(() => {
            if (!sneezeActive) return;
            companion.classList.remove('is-sneeze-prep');
            companion.classList.add('is-sneeze-boom');
            splash.classList.add('is-sneeze-shake');
            if (bubble) {
                bubble.classList.remove('is-sneeze-big-bubble');
                bubble.textContent = en ? 'ACHOO!' : 'ATCHOUM !';
            }

            const flash = document.createElement('div');
            flash.className = 'splash-sneeze-flash';
            const wind = document.createElement('div');
            wind.className = 'splash-sneeze-wind';
            const giant = document.createElement('div');
            giant.className = 'splash-sneeze-giant';
            giant.textContent = en ? 'ACHOO!' : 'ATCHOUM !';
            splash.appendChild(flash);
            splash.appendChild(wind);
            splash.appendChild(giant);
            sneezeTempEls.push(flash, wind, giant);

            if (window.STEVE_PRESENTATION_SFX && typeof window.STEVE_PRESENTATION_SFX.playSneezeSfx === 'function') {
                window.STEVE_PRESENTATION_SFX.playSneezeSfx('atchoum');
            }

            const h1Chars = splitTextNodesForSneeze(splash.querySelector('h1'));
            const subChars = splitTextNodesForSneeze(splash.querySelector('.simple-splash-text'));
            const allTargets = [...h1Chars, ...subChars, ...getSneezeTargets()];

            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const speedScale = mobile ? 0.55 : 1;
            const bodies = allTargets.map((el) => {
                const r = el.getBoundingClientRect();
                const angle = Math.random() * Math.PI * 2;
                const speed = (240 + Math.random() * 320) * speedScale;
                return {
                    el,
                    rect: r,
                    x: 0,
                    y: 0,
                    rot: 0,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    vr: (Math.random() - 0.5) * (mobile ? 260 : 480)
                };
            });

            let lastT = performance.now();
            const flyStart = lastT;
            const stepFly = (now) => {
                if (!sneezeActive) return;
                const dt = Math.min(0.032, (now - lastT) / 1000);
                lastT = now;

                bodies.forEach((b) => {
                    b.x += b.vx * dt;
                    b.y += b.vy * dt;
                    b.rot += b.vr * dt;

                    const left = b.rect.left + b.x;
                    const right = b.rect.right + b.x;
                    const top = b.rect.top + b.y;
                    const bottom = b.rect.bottom + b.y;

                    if (left < 8) {
                        b.x += 8 - left;
                        b.vx = Math.abs(b.vx) * 0.85;
                    } else if (right > vw - 8) {
                        b.x -= right - (vw - 8);
                        b.vx = -Math.abs(b.vx) * 0.85;
                    }
                    if (top < 8) {
                        b.y += 8 - top;
                        b.vy = Math.abs(b.vy) * 0.85;
                    } else if (bottom > vh - 8) {
                        b.y -= bottom - (vh - 8);
                        b.vy = -Math.abs(b.vy) * 0.85;
                    }

                    b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.rot.toFixed(1)}deg)`;
                });

                if (now - flyStart < 1450) {
                    sneezeRaf = requestAnimationFrame(stepFly);
                } else {
                    sneezeRaf = null;
                }
            };
            sneezeRaf = requestAnimationFrame(stepFly);

            // 4. Gêné : "Oups désolé !" (à 3,0 s)
            sneezeTimers.push(setTimeout(() => {
                if (!sneezeActive) return;
                splash.classList.remove('is-sneeze-shake');
                companion.classList.remove('is-sneeze-boom');
                companion.classList.add('is-sneeze-oops');
                if (bubble) bubble.textContent = en ? 'Oops sorry!' : 'Oups désolé !';
            }, 1500));

            // 5. Aspire très fort et tout revient à sa place avec un petit rebond (à 3,55 s)
            sneezeTimers.push(setTimeout(() => {
                if (!sneezeActive) return;
                companion.classList.remove('is-sneeze-oops');
                companion.classList.add('is-sneeze-inhale');
                if (bubble) bubble.textContent = en ? 'There, good as new!' : 'Voilà, comme neuf !';

                allTargets.forEach((el) => {
                    el.style.transition = 'transform 0.75s cubic-bezier(0.34, 1.56, 0.64, 1)';
                    el.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
                });
                if (window.STEVE_PRESENTATION_SFX && typeof window.STEVE_PRESENTATION_SFX.playSneezeSfx === 'function') {
                    window.STEVE_PRESENTATION_SFX.playSneezeSfx('pop');
                }
            }, 2050));

            // 6. Nettoyage complet (à 4,45 s) : supprime tous les styles ajoutés
            sneezeTimers.push(setTimeout(() => {
                cancelSneeze();
                if (bubble && !companion.classList.contains('is-tickled')) {
                    bubble.textContent = WELCOME_MSG();
                }
            }, 2950));
        }, 1500));
    };

    // Interruption immédiate si le visiteur bouge vers un bouton ou clique
    ['#simpleEnter', '#splashPresentationBtn', '.simple-splash-socials a'].forEach((sel) => {
        const el = splash.querySelector(sel);
        if (!el) return;
        el.addEventListener('mouseenter', () => { if (sneezeActive) cancelSneeze(); });
        el.addEventListener('pointerdown', () => { if (sneezeActive) cancelSneeze(); });
    });

    setTimeout(() => {
        runSneeze();
    }, 8000);
    setInterval(() => {
        if (lastSneezeTs !== 0 && Date.now() - lastSneezeTs >= 45000) {
            runSneeze();
        }
    }, 5000);

    companion.addEventListener('click', () => {
        cancelSneeze();
        if (splash.classList.contains('hide')) return;
        discoClicks += 1;
        clearTimeout(discoClickReset);
        discoClickReset = setTimeout(() => { discoClicks = 0; }, 650);
        if (discoClicks >= 3) {
            discoClicks = 0;
            clearTimeout(discoEndTimer);
            companion.classList.remove('is-sleeping', 'is-tickled', 'is-mega-tickled');
            companion.classList.add('is-splash-dancing');
            if (bubble) bubble.textContent = isEn() ? "Disco Mode activated! Woohoo!" : "Mode Disco activé ! Youhou !";
            discoEndTimer = setTimeout(() => {
                companion.classList.remove('is-splash-dancing');
                if (bubble && !companion.classList.contains('is-tickled')) {
                    bubble.textContent = WELCOME_MSG();
                }
            }, 3000);
        }
    });

    // Traduction éventuelle de la bulle d'ouverture
    const isEn = () => (typeof currentLang === 'string' && currentLang === 'en') || document.documentElement.lang === 'en';
    const WELCOME_MSG = () => isEn() ? "Welcome! Click Enter, let me show you around." : "Bienvenue ! Cliquez sur Entrer, je vous fais visiter.";
    const IDLE_HINTS_FR = [
        "Bienvenue ! Cliquez sur Entrer, je vous fais visiter.",
        "Psst... survole les lettres de « portfolio » !",
        "Astuce : survole le p, le o ou le r de « portfolio » !",
        "Astuce : appuie sur la touche Espace pour le décor AI Galactique !"
    ];
    const IDLE_HINTS_EN = [
        "Welcome! Click Enter, let me show you around.",
        "Psst... hover over the letters of \"portfolio\"!",
        "Tip: hover over the p, o, or r in \"portfolio\"!",
        "Tip: press the Space key for the AI Galactic decor!"
    ];
    let idleHintIdx = 0;
    const TICKLE_MSGS_FR = [
        "Hihi, ça chatouille !",
        "Arrête, mes circuits rigolent !",
        "Encore ? Je vais bugger de rire !"
    ];
    const TICKLE_MSGS_EN = [
        "Hehe, that tickles!",
        "Stop, my circuits are laughing!",
        "Again? I'm going to glitch from laughing!"
    ];
    const MEGA_TICKLE_MSG = () => isEn() ? "Oh, that tickles, hahahaha!" : "Oh, ça chatouille, hahahaha !";

    if (bubble) {
        bubble.textContent = WELCOME_MSG();
    }

    // Chatouilles au survol (desktop) ou appui/glissement (mobile)
    let tickleCount = 0;
    let tickleMsgIdx = 0;
    let megaTimer = null;
    let calmTimer = null;

    const triggerTickle = () => {
        cancelSneeze();
        clearTimeout(calmTimer);
        if (document.body.classList.contains('presentation-active') || thiefRescuing) return;
        clearAllReactions();
        resetSplashIdle();

        const wasSleeping = companion.classList.contains('is-sleeping');
        companion.classList.remove('is-sleeping');
        if (wasSleeping) {
            companion.classList.add('is-startled');
            setTimeout(() => companion.classList.remove('is-startled'), 320);
        }

        companion.classList.add('is-tickled');
        tickleCount += 1;

        if (tickleCount >= 5) {
            companion.classList.add('is-mega-tickled');
            if (bubble) bubble.textContent = MEGA_TICKLE_MSG();
        } else {
            const list = isEn() ? TICKLE_MSGS_EN : TICKLE_MSGS_FR;
            if (bubble) bubble.textContent = list[tickleMsgIdx % list.length];
            tickleMsgIdx += 1;

            clearTimeout(megaTimer);
            megaTimer = setTimeout(() => {
                if (companion.classList.contains('is-tickled')) {
                    companion.classList.add('is-mega-tickled');
                    if (bubble) bubble.textContent = MEGA_TICKLE_MSG();
                }
            }, 3000);
        }
    };

    const calmDownTickle = () => {
        clearTimeout(megaTimer);
        clearTimeout(calmTimer);
        calmTimer = setTimeout(() => {
            companion.classList.remove('is-tickled', 'is-mega-tickled', 'is-startled');
            if (bubble) bubble.textContent = WELCOME_MSG();
        }, 1000);
    };

    companion.addEventListener('mouseenter', triggerTickle);
    companion.addEventListener('mouseleave', calmDownTickle);
    companion.addEventListener('touchstart', () => {
        triggerTickle();
        calmDownTickle();
    }, { passive: true });
    companion.addEventListener('touchmove', triggerTickle, { passive: true });

    // Réaction au survol / appui sur MA PHOTO
    const photo = splash.querySelector('.simple-splash-photo');
    const stage = splash.querySelector('.splash-photo-stage');
    const PHOTO_MSGS_FR = [
        "Voici Steve, mon créateur !",
        "C'est grâce à lui que je suis là !",
        "Beau sourire, n'est-ce pas ?"
    ];
    const PHOTO_MSGS_EN = [
        "Here is Steve, my creator!",
        "I'm here thanks to him!",
        "Great smile, isn't it?"
    ];
    let photoMsgIdx = 0;
    let photoCalmTimer = null;
    let photoLongHoverTimer = null;
    let photoScanTimers = [];
    let photoScanEls = [];

    const clearPhotoScanCam = () => {
        clearTimeout(photoLongHoverTimer);
        photoLongHoverTimer = null;
        photoScanTimers.forEach((id) => clearTimeout(id));
        photoScanTimers = [];
        photoScanEls.forEach((el) => {
            if (el && el.parentNode) el.remove();
        });
        photoScanEls = [];
        companion.classList.remove('is-photo-scan-cam');
    };

    const runPhotoScanCam = () => {
        if (!stage || isReduced() || splash.classList.contains('hide')) return;
        if (document.body.classList.contains('presentation-active') || thiefRescuing || thiefSceneActive) return;
        const en = isEn();
        companion.classList.add('is-photo-scan-cam');
        if (bubble) bubble.textContent = en ? 'Scanning profile…' : 'Analyse en cours…';

        const scanLine = document.createElement('div');
        scanLine.className = 'splash-photo-scan-line';
        scanLine.setAttribute('aria-hidden', 'true');
        stage.appendChild(scanLine);
        photoScanEls.push(scanLine);

        photoScanTimers.push(setTimeout(() => {
            if (scanLine.parentNode) scanLine.remove();
            if (!photo || !photo.classList.contains('is-photo-hovered')) return;

            const flash = document.createElement('div');
            flash.className = 'splash-photo-flash';
            flash.setAttribute('aria-hidden', 'true');
            stage.appendChild(flash);
            photoScanEls.push(flash);
            photoScanTimers.push(setTimeout(() => {
                if (flash.parentNode) flash.remove();
            }, 420));

            const badge = document.createElement('div');
            badge.className = 'splash-photo-recruit-badge';
            badge.setAttribute('aria-hidden', 'true');
            badge.textContent = en ? '✓ 100% Hireable!' : '✓ 100 % Recrutable !';
            stage.appendChild(badge);
            photoScanEls.push(badge);

            if (bubble) {
                bubble.textContent = en ? 'Click! 100% verified profile!' : 'Clic ! Profil validé à 100 % !';
            }
        }, 1050));
    };

    const spawnFlyingHeart = () => {
        if (!stage) return;
        const existingStatic = isReduced() ? stage.querySelector('.splash-flying-heart') : null;
        if (existingStatic) return;

        const heart = document.createElement('span');
        heart.className = 'splash-flying-heart';
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = '❤';
        stage.appendChild(heart);

        if (!isReduced()) {
            setTimeout(() => heart.remove(), 1400);
        }
    };

    const triggerPhotoAdmire = () => {
        clearTimeout(photoCalmTimer);
        if (document.body.classList.contains('presentation-active') || thiefRescuing) return;
        clearAllReactions();
        resetSplashIdle();
        companion.classList.remove('is-sleeping');
        companion.classList.add('is-admiring');
        if (photo) photo.classList.add('is-photo-hovered');

        const list = isEn() ? PHOTO_MSGS_EN : PHOTO_MSGS_FR;
        if (bubble) bubble.textContent = list[photoMsgIdx % list.length];
        photoMsgIdx += 1;

        spawnFlyingHeart();
        clearPhotoScanCam();
        photoLongHoverTimer = setTimeout(runPhotoScanCam, 3000);
    };

    const stopPhotoAdmire = () => {
        clearTimeout(photoCalmTimer);
        clearPhotoScanCam();
        if (photo) photo.classList.remove('is-photo-hovered');
        if (stage && isReduced()) {
            stage.querySelectorAll('.splash-flying-heart').forEach(h => h.remove());
        }
        photoCalmTimer = setTimeout(() => {
            companion.classList.remove('is-admiring');
            if (bubble && !companion.classList.contains('is-tickled')) {
                bubble.textContent = WELCOME_MSG();
            }
        }, 1000);
    };

    if (photo) {
        photo.addEventListener('mouseenter', triggerPhotoAdmire);
        photo.addEventListener('mouseleave', stopPhotoAdmire);
        photo.addEventListener('touchstart', () => {
            triggerPhotoAdmire();
            stopPhotoAdmire();
        }, { passive: true });
    }

    // 7 réactions supplémentaires sur la page d'ouverture (1 seule à la fois)
    const ALL_REACTION_CLASSES = [
        'is-tickled', 'is-mega-tickled', 'is-startled', 'is-admiring',
        'is-react-enter', 'is-react-linkedin', 'is-react-github',
        'is-react-popcorn',
        'is-react-data', 'is-react-ia', 'is-react-name', 'is-react-dj',
        'is-photo-scan-cam',
        'is-react-dizzy', 'is-react-leaving', 'is-react-back',
        'is-arrow-shield', 'is-arrow-hit'
    ];
    let reactionTimer = null;
    const clearAllReactions = () => {
        cancelSneeze();
        clearPhotoScanCam();
        clearTimeout(reactionTimer);
        companion.classList.remove(...ALL_REACTION_CLASSES);
    };
    const setSplashReaction = (cls, msgFr, msgEn, autoClearMs = 0) => {
        if (thiefRescuing) return;
        resetSplashIdle();
        companion.classList.remove('is-sleeping', 'is-bubble-closed');
        clearAllReactions();
        companion.classList.add(cls);
        if (bubble) bubble.textContent = isEn() ? msgEn : msgFr;
        if (autoClearMs > 0) {
            reactionTimer = setTimeout(() => {
                companion.classList.remove(cls);
                if (bubble) bubble.textContent = WELCOME_MSG();
            }, autoClearMs);
        }
    };
    const endSplashReaction = (cls) => {
        clearTimeout(reactionTimer);
        companion.classList.remove(cls);
        if (bubble && !companion.classList.contains('is-tickled') && !companion.classList.contains('is-admiring')) {
            bubble.textContent = WELCOME_MSG();
        }
    };

    const bindHoverReaction = (selector, cls, msgFr, msgEn) => {
        const el = splash.querySelector(selector);
        if (!el) return;
        el.addEventListener('mouseenter', () => setSplashReaction(cls, msgFr, msgEn));
        el.addEventListener('mouseleave', () => endSplashReaction(cls));
        el.addEventListener('touchstart', () => setSplashReaction(cls, msgFr, msgEn, 1800), { passive: true });
    };

    bindHoverReaction('#simpleEnter', 'is-react-enter', 'Oui, cliquez ! La visite commence !', 'Yes, click! The tour is starting!');
    bindHoverReaction('.simple-splash-socials a[href*="linkedin"]', 'is-react-linkedin', 'Connectez-vous avec Steve !', 'Connect with Steve!');
    bindHoverReaction('.simple-splash-socials a[href*="github"]', 'is-react-github', 'Allez voir son code !', 'Go check out his code!');
    bindHoverReaction('.splash-highlight--data', 'is-react-data', 'Des données, miam !', 'Data, yum!');
    bindHoverReaction('.splash-highlight--ia', 'is-react-ia', 'Ça, c\'est mon domaine !', 'That\'s my specialty!');
    bindHoverReaction('.splash-name-reverence', 'is-react-name', 'Enchanté, voici Steve !', 'Nice to meet you, meet Steve!');
    bindHoverReaction('.splash-first-name', 'is-react-dj', 'Mode DJ activé ! On met le son ! ♪', 'DJ Mode on! Drop the beat! ♪');

    // 6. Souris secouée très vite -> tournis (desktop uniquement)
    const isDesktopPointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let lastX = null;
    let lastDir = 0;
    let shakeChanges = 0;
    let shakeResetTimer = null;

    splash.addEventListener('mousemove', (e) => {
        if (!isDesktopPointer() || splash.classList.contains('hide')) return;
        if (lastX !== null) {
            const dx = e.clientX - lastX;
            if (Math.abs(dx) > 26) {
                const dir = dx > 0 ? 1 : -1;
                if (lastDir !== 0 && dir !== lastDir) {
                    shakeChanges += 1;
                    clearTimeout(shakeResetTimer);
                    shakeResetTimer = setTimeout(() => { shakeChanges = 0; }, 650);
                    if (shakeChanges >= 4) {
                        shakeChanges = 0;
                        setSplashReaction('is-react-dizzy', 'Oh là là, tout tourne !', 'Whoa, everything is spinning!', 2200);
                    }
                }
                lastDir = dir;
            }
        }
        lastX = e.clientX;
    }, { passive: true });

    // 7. Souris quitte / revient dans la fenêtre (desktop uniquement)
    let leftWindow = false;
    document.documentElement.addEventListener('mouseleave', () => {
        if (!isDesktopPointer() || splash.classList.contains('hide')) return;
        leftWindow = true;
        setSplashReaction('is-react-leaving', 'Vous partez déjà ?', 'Leaving already?');
    });
    document.documentElement.addEventListener('mouseenter', () => {
        if (!isDesktopPointer() || splash.classList.contains('hide') || !leftWindow) return;
        leftWindow = false;
        setSplashReaction('is-react-back', 'Vous revoilà !', 'You\'re back!', 2200);
    });

    // Animation secrète : survol / appui sur le "p" de "portfolio" -> hamburger
    const secretP = splash.querySelector('.splash-secret-p');
    const BURGER_MSGS_FR = [
        "Miam, un burger ! Merci !",
        "Délicieux, mes circuits adorent !",
        "Encore un ? Je suis gourmand !"
    ];
    const BURGER_MSGS_EN = [
        "Yum, a burger! Thanks!",
        "Delicious, my circuits love it!",
        "Another one? I'm greedy!"
    ];
    const WATER_MSGS_FR = [
        "Ahh, ça rafraîchit !",
        "Merci, mes circuits avaient chaud !",
        "De l'eau ? Attention aux courts-circuits !"
    ];
    const WATER_MSGS_EN = [
        "Ahh, so refreshing!",
        "Thanks, my circuits were overheating!",
        "Water? Watch out for short circuits!"
    ];
    let burgerCount = 0;
    let waterCount = 0;
    let isBurgerBusy = false;

    const isForcedWater = () => {
        try {
            return new URLSearchParams(window.location.search).get('objet') === 'eau';
        } catch (e) { return false; }
    };

    const spawnGlouAndBubbles = (mx, my) => {
        const glou = document.createElement('span');
        glou.className = 'splash-glou-text';
        glou.textContent = 'Glou glou !';
        glou.style.left = `${mx - 22}px`;
        glou.style.top = `${my - 18}px`;
        splash.appendChild(glou);
        setTimeout(() => glou.remove(), 460);

        [-6, 0, 6].forEach((bx, i) => {
            const b = document.createElement('span');
            b.className = 'splash-water-bubble';
            b.style.left = `${mx + (i - 1) * 4}px`;
            b.style.top = `${my - 4}px`;
            b.style.setProperty('--bx', `${bx}px`);
            splash.appendChild(b);
            setTimeout(() => b.remove(), 660);
        });
    };

    const spawnCrumbsAndCrunch = (mx, my) => {
        const crunch = document.createElement('span');
        crunch.className = 'splash-crunch-text';
        crunch.textContent = 'Crunch !';
        crunch.style.left = `${mx - 18}px`;
        crunch.style.top = `${my - 18}px`;
        splash.appendChild(crunch);
        setTimeout(() => crunch.remove(), 460);

        ['#f59e0b', '#ef4444', '#fde68a'].forEach((col, i) => {
            const crumb = document.createElement('span');
            crumb.className = 'splash-burger-crumb';
            crumb.style.left = `${mx + (i - 1) * 5}px`;
            crumb.style.top = `${my + 4}px`;
            crumb.style.setProperty('--cx', `${(i - 1) * 10}px`);
            crumb.style.backgroundColor = col;
            splash.appendChild(crumb);
            setTimeout(() => crumb.remove(), 660);
        });
    };

    const launchSecretBurger = () => {
        if (isBurgerBusy || splash.classList.contains('hide')) return;
        isBurgerBusy = true;
        resetSplashIdle();
        companion.classList.remove('is-sleeping');
        clearAllReactions();

        const isWater = isForcedWater() || Math.random() < (1 / 3);
        let msg;
        if (isWater) {
            waterCount += 1;
            msg = (isEn() ? WATER_MSGS_EN : WATER_MSGS_FR)[(waterCount - 1) % 3];
        } else {
            burgerCount += 1;
            msg = burgerCount === 5
                ? (isEn() ? "Burp sorry, I'm full!" : "Burp pardon, je n'ai plus faim !")
                : (isEn() ? BURGER_MSGS_EN : BURGER_MSGS_FR)[(burgerCount - 1) % 3];
        }

        if (isReduced()) {
            if (bubble) bubble.textContent = msg;
            setTimeout(() => {
                isBurgerBusy = false;
                if (bubble) bubble.textContent = WELCOME_MSG();
            }, 2500);
            return;
        }

        const pRect = secretP.getBoundingClientRect();
        const startX = pRect.left + pRect.width / 2 - 15;
        const startY = pRect.top - 32;

        const itemEl = document.createElement('div');
        itemEl.className = isWater ? 'splash-water-fly' : 'splash-burger-fly';
        itemEl.setAttribute('aria-hidden', 'true');
        itemEl.style.left = `${startX}px`;
        itemEl.style.top = `${startY}px`;
        itemEl.innerHTML = isWater
            ? `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs><clipPath id="splashGlassClip"><path d="M9 11 L27 11 L25 31 L11 31 Z"/></clipPath></defs>
                <path d="M21 11 L25 3 L29 3" stroke="#f87171" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <rect class="splash-water-level" x="9" y="15" width="18" height="16" fill="#38bdf8" clip-path="url(#splashGlassClip)"/>
                <path d="M9 11 L27 11 L25 31 L11 31 Z" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
               </svg>`
            : `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 16 C6 9, 30 9, 30 16 Z" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2"/>
                <circle cx="13" cy="13" r="1" fill="#fef3c7"/><circle cx="19" cy="12" r="1" fill="#fef3c7"/><circle cx="24" cy="14" r="1" fill="#fef3c7"/>
                <path d="M5 17 Q9 15 13 17 T21 17 T31 17" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/>
                <rect x="6" y="19" width="24" height="4.5" rx="2" fill="#7c2d12"/>
                <path d="M11 19 L15 22 L19 19" fill="#facc15"/>
                <path d="M7 24 L29 24 C29 28, 7 28, 7 24 Z" fill="#d97706" stroke="#ffffff" stroke-width="1.1"/>
               </svg>`;
        splash.appendChild(itemEl);

        // Rebond d'apparition au-dessus du "p"
        itemEl.animate([
            { transform: 'scale(0) translateY(10px)', opacity: 0 },
            { transform: 'scale(1.18) translateY(-6px)', opacity: 1, offset: 0.65 },
            { transform: 'scale(1) translateY(0)', opacity: 1 }
        ], { duration: 320, easing: 'ease-out', fill: 'forwards' });

        // Vol en courbe vers la bouche du robot (le verre ne se renverse pas)
        setTimeout(() => {
            const cRect = companion.getBoundingClientRect();
            const targetX = cRect.left + cRect.width * 0.5 - 15;
            const targetY = cRect.top + cRect.height * 0.62 - 15;
            const ctrlX = (startX + targetX) / 2;
            const ctrlY = Math.min(startY, targetY) - 70;
            const flyStart = performance.now();
            const flyDur = 830;

            const step = (now) => {
                const t = Math.min(1, (now - flyStart) / flyDur);
                const inv = 1 - t;
                const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * targetX;
                const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * targetY;
                itemEl.style.left = `${x.toFixed(1)}px`;
                itemEl.style.top = `${y.toFixed(1)}px`;
                itemEl.style.transform = isWater ? 'rotate(0deg)' : `rotate(${(t * 420).toFixed(0)}deg)`;
                if (t < 1) {
                    window.requestAnimationFrame(step);
                } else {
                    companion.classList.add('is-eating');
                    if (bubble) bubble.textContent = msg;
                    const mx = targetX + 15;
                    const my = targetY + 15;

                    if (isWater) {
                        const waterRect = itemEl.querySelector('.splash-water-level');
                        if (waterRect) waterRect.style.transform = 'scaleY(0.66)';
                        spawnGlouAndBubbles(mx, my);
                        setTimeout(() => {
                            if (waterRect) waterRect.style.transform = 'scaleY(0.32)';
                            spawnGlouAndBubbles(mx, my);
                        }, 350);
                        setTimeout(() => {
                            if (waterRect) waterRect.style.transform = 'scaleY(0.05)';
                            spawnGlouAndBubbles(mx, my);
                        }, 700);
                    } else {
                        itemEl.style.transform = 'scale(0.75)';
                        spawnCrumbsAndCrunch(mx, my);
                        setTimeout(() => {
                            itemEl.style.transform = 'scale(0.45)';
                            spawnCrumbsAndCrunch(mx, my);
                        }, 350);
                        setTimeout(() => {
                            itemEl.style.transform = 'scale(0.2)';
                            spawnCrumbsAndCrunch(mx, my);
                        }, 700);
                    }

                    setTimeout(() => {
                        itemEl.remove();
                        companion.classList.remove('is-eating');
                        isBurgerBusy = false;
                        setTimeout(() => {
                            if (!isBurgerBusy && bubble && !companion.classList.contains('is-tickled')) {
                                bubble.textContent = WELCOME_MSG();
                            }
                        }, 900);
                    }, 1250);
                }
            };
            window.requestAnimationFrame(step);
        }, 320);
    };

    if (secretP) {
        secretP.addEventListener('mouseenter', launchSecretBurger);
        secretP.addEventListener('touchstart', launchSecretBurger, { passive: true });
    }

    // Animation secrète : "o" de portfolio -> coup de tête du robot -> "O" de NELCON
    const secretO = splash.querySelector('.splash-secret-o');
    const goalO = splash.querySelector('.splash-goal-o');
    const GOAL_MSGS_FR = ["BUUUT !", "En pleine lucarne !", "Quel tir !"];
    const GOAL_MSGS_EN = ["GOOOAL!", "Top corner!", "What a shot!"];
    let goalCount = 0;

    const spawnGoalEffects = (oRect) => {
        if (goalO) {
            goalO.classList.add('is-goal-lit');
            if (!goalO.querySelector('.splash-goal-net')) {
                const net = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                net.setAttribute('class', 'splash-goal-net');
                net.setAttribute('viewBox', '0 0 40 40');
                net.innerHTML = '<path d="M5 10 H35 M5 20 H35 M5 30 H35 M12 5 V35 M20 5 V35 M28 5 V35" stroke="rgba(255,255,255,0.65)" stroke-width="1"/>';
                goalO.appendChild(net);
            }
        }
        const cx = oRect.left + oRect.width / 2;
        const cy = oRect.top + oRect.height / 2;
        const colors = ['#fde047', '#ffffff', '#38bdf8', '#4ade80', '#ff4d4d'];
        for (let i = 0; i < 10; i++) {
            const conf = document.createElement('span');
            conf.className = 'splash-goal-confetti';
            const angle = (Math.PI * 2 * i) / 10;
            const dist = 24 + (i % 3) * 14;
            conf.style.left = `${cx}px`;
            conf.style.top = `${cy}px`;
            conf.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
            conf.style.setProperty('--ty', `${(Math.sin(angle) * dist - 10).toFixed(1)}px`);
            conf.style.backgroundColor = colors[i % colors.length];
            splash.appendChild(conf);
            setTimeout(() => conf.remove(), 860);
        }
    };

    const launchSecretGoal = () => {
        if (isBurgerBusy || !secretO || !goalO || splash.classList.contains('hide')) return;
        isBurgerBusy = true;
        resetSplashIdle();
        companion.classList.remove('is-sleeping');
        clearAllReactions();

        if (isReduced()) {
            if (bubble) bubble.textContent = isEn() ? "Goal!" : "But !";
            setTimeout(() => {
                isBurgerBusy = false;
                if (bubble) bubble.textContent = WELCOME_MSG();
            }, 2200);
            return;
        }

        const oRect = secretO.getBoundingClientRect();
        const startX = oRect.left + oRect.width / 2 - 14;
        const startY = oRect.top - 28;

        const ball = document.createElement('div');
        ball.className = 'splash-ball-fly';
        ball.setAttribute('aria-hidden', 'true');
        ball.style.left = `${startX}px`;
        ball.style.top = `${startY}px`;
        ball.innerHTML = `<svg viewBox="0 0 36 36" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="14" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
            <polygon points="18,11 23,15 21,21 15,21 13,15" fill="#0f172a"/>
            <path d="M18 11 V4 M23 15 L30 12 M21 21 L26 28 M15 21 L10 28 M13 15 L6 12" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
        </svg>`;
        splash.appendChild(ball);

        ball.animate([
            { transform: 'scale(0) translateY(10px)', opacity: 0 },
            { transform: 'scale(1.15) translateY(-5px)', opacity: 1, offset: 0.65 },
            { transform: 'scale(1) translateY(0)', opacity: 1 }
        ], { duration: 240, easing: 'ease-out', fill: 'forwards' });

        // 1. Passe vers la tête du robot
        setTimeout(() => {
            const cRect = companion.getBoundingClientRect();
            const headX = cRect.left + cRect.width * 0.45 - 14;
            const headY = cRect.top + cRect.height * 0.28 - 14;
            const midX = (startX + headX) / 2;
            const midY = Math.min(startY, headY) - 45;
            const t0 = performance.now();
            const dur1 = 620;

            const stepPass = (now) => {
                const t = Math.min(1, (now - t0) / dur1);
                const inv = 1 - t;
                const x = inv * inv * startX + 2 * inv * t * midX + t * t * headX;
                const y = inv * inv * startY + 2 * inv * t * midY + t * t * headY;
                ball.style.left = `${x.toFixed(1)}px`;
                ball.style.top = `${y.toFixed(1)}px`;
                ball.style.transform = `rotate(${(t * 360).toFixed(0)}deg)`;
                if (t < 1) {
                    window.requestAnimationFrame(stepPass);
                } else {
                    // 2. Coup de tête vers le O de NELCON
                    companion.classList.add('is-heading');
                    const gRect = goalO.getBoundingClientRect();
                    const isPost = Math.random() < 0.25;
                    const goalX = (isPost ? gRect.left - 8 : gRect.left + gRect.width / 2) - 14;
                    const goalY = (isPost ? gRect.top + 2 : gRect.top + gRect.height / 2) - 14;
                    const ctrlX = (headX + goalX) / 2;
                    const ctrlY = Math.min(headY, goalY) - 55;
                    const t1 = performance.now();
                    const dur2 = 720;

                    const stepShot = (now2) => {
                        const t2 = Math.min(1, (now2 - t1) / dur2);
                        const inv2 = 1 - t2;
                        const x2 = inv2 * inv2 * headX + 2 * inv2 * t2 * ctrlX + t2 * t2 * goalX;
                        const y2 = inv2 * inv2 * headY + 2 * inv2 * t2 * ctrlY + t2 * t2 * goalY;
                        ball.style.left = `${x2.toFixed(1)}px`;
                        ball.style.top = `${y2.toFixed(1)}px`;
                        ball.style.transform = `rotate(${(360 + t2 * 720).toFixed(0)}deg) scale(${(1 - t2 * 0.25).toFixed(2)})`;
                        if (t2 < 1) {
                            window.requestAnimationFrame(stepShot);
                        } else {
                            companion.classList.remove('is-heading');
                            if (isPost) {
                                if (bubble) bubble.textContent = isEn() ? "Oh, off the post!" : "Oh, le poteau !";
                                ball.animate([
                                    { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                                    { transform: 'translate(-28px, 34px) rotate(-180deg)', opacity: 0 }
                                ], { duration: 480, easing: 'ease-out', fill: 'forwards' });
                            } else {
                                goalCount += 1;
                                spawnGoalEffects(gRect);
                                companion.classList.add('is-goal-joy');
                                const gMsg = goalCount === 3
                                    ? (isEn() ? "Hat-trick! Sign me for your team!" : "Triplé ! Recrutez-moi dans votre équipe !")
                                    : (isEn() ? GOAL_MSGS_EN : GOAL_MSGS_FR)[(goalCount - 1) % 3];
                                if (bubble) bubble.textContent = gMsg;
                                ball.animate([
                                    { transform: 'scale(0.75)', opacity: 1 },
                                    { transform: 'scale(0.3)', opacity: 0 }
                                ], { duration: 350, fill: 'forwards' });
                            }

                            setTimeout(() => {
                                ball.remove();
                                companion.classList.remove('is-goal-joy');
                                if (goalO) {
                                    goalO.classList.remove('is-goal-lit');
                                    const net = goalO.querySelector('.splash-goal-net');
                                    if (net) net.remove();
                                }
                                isBurgerBusy = false;
                                setTimeout(() => {
                                    if (!isBurgerBusy && bubble && !companion.classList.contains('is-tickled')) {
                                        bubble.textContent = WELCOME_MSG();
                                    }
                                }, 800);
                            }, 850);
                        }
                    };
                    window.requestAnimationFrame(stepShot);
                }
            };
            window.requestAnimationFrame(stepPass);
        }, 240);
    };

    if (secretO) {
        secretO.addEventListener('mouseenter', launchSecretGoal);
        secretO.addEventListener('touchstart', launchSecretGoal, { passive: true });
    }

    // Animation secrète : survol / appui sur le "r" de "portfolio" -> arc et flèche sur le robot
    const secretR = splash.querySelector('.splash-secret-r');
    const SHIELD_MSGS_FR = [
        "Raté ! Mon bouclier est activé !",
        "Pare-feu opérationnel !"
    ];
    const SHIELD_MSGS_EN = [
        "Missed! My shield is active!",
        "Firewall operational!"
    ];
    const HIT_MSGS_FR = [
        "Aïe ! Touché !",
        "Hé, je suis un gentil robot !"
    ];
    const HIT_MSGS_EN = [
        "Ouch! Hit!",
        "Hey, I'm a friendly robot!"
    ];

    const createArrowSvg = () => `<svg viewBox="0 0 34 16" width="34" height="16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 5 L7 8 L2 11" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M5 5 L10 8 L5 11" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="6" y1="8" x2="26" y2="8" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M25 4.5 C29.5 4.5, 32.5 6.2, 32.5 8 C32.5 9.8, 29.5 11.5, 25 11.5 C26.5 9.5, 26.5 6.5, 25 4.5 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="1"/>
    </svg>`;

    const launchSecretArrow = () => {
        if (isBurgerBusy || !secretR || splash.classList.contains('hide')) return;
        isBurgerBusy = true;
        resetSplashIdle();

        const wasSleeping = companion.classList.contains('is-sleeping');
        companion.classList.remove('is-sleeping');
        clearAllReactions();

        const isShield = Math.random() < 0.5;
        const msgList = isShield
            ? (isEn() ? SHIELD_MSGS_EN : SHIELD_MSGS_FR)
            : (isEn() ? HIT_MSGS_EN : HIT_MSGS_FR);
        const msg = msgList[Math.floor(Math.random() * msgList.length)];

        if (isReduced()) {
            if (wasSleeping) {
                companion.classList.add('is-startled');
                setTimeout(() => companion.classList.remove('is-startled'), 260);
            }
            if (bubble) bubble.textContent = msg;
            setTimeout(() => {
                isBurgerBusy = false;
                if (bubble && !companion.classList.contains('is-tickled')) {
                    bubble.textContent = WELCOME_MSG();
                }
            }, 2500);
            return;
        }

        const startArrowSequence = () => {
            const rRect = secretR.getBoundingClientRect();
            const cRect = companion.getBoundingClientRect();
            const startX = rRect.left + rRect.width / 2;
            const startY = rRect.top + rRect.height / 2;
            const targetX = isShield ? (cRect.left + cRect.width * 0.28) : (cRect.left + cRect.width * 0.48);
            const targetY = isShield ? (cRect.top + cRect.height * 0.52) : (cRect.top + cRect.height * 0.28);
            const angleDeg = Math.atan2(targetY - startY, targetX - startX) * (180 / Math.PI);

            secretR.classList.add('is-bow-active');
            const bowSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            bowSvg.setAttribute('class', 'splash-bow-svg');
            bowSvg.setAttribute('viewBox', '0 0 35 35');
            bowSvg.style.transform = `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg)`;
            bowSvg.innerHTML = `
                <path d="M13 3 C26 9, 26 26, 13 32" stroke="#b45309" stroke-width="3.2" stroke-linecap="round" fill="none"/>
                <path d="M13 3 C25 9, 25 26, 13 32" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round" fill="none"/>
                <path class="splash-bow-string" d="M13 3 L13 17.5 L13 32" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" fill="none"/>
                <g class="splash-bow-nocked">
                    <line x1="12" y1="17.5" x2="29" y2="17.5" stroke="#fef3c7" stroke-width="2" stroke-linecap="round"/>
                    <path d="M28 14.5 C31.5 14.5, 33.5 16, 33.5 17.5 C33.5 19, 31.5 20.5, 28 20.5 Z" fill="#ef4444"/>
                </g>
            `;
            secretR.appendChild(bowSvg);

            const bowString = bowSvg.querySelector('.splash-bow-string');
            const bowNocked = bowSvg.querySelector('.splash-bow-nocked');

            bowSvg.animate([
                { opacity: 0, transform: `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(0.5)` },
                { opacity: 1, transform: `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(1)` }
            ], { duration: 180, easing: 'ease-out', fill: 'forwards' });

            // Tension de la corde
            setTimeout(() => {
                if (bowString) bowString.setAttribute('d', 'M13 3 L4 17.5 L13 32');
                if (bowNocked) {
                    bowNocked.animate([
                        { transform: 'translateX(0px)' },
                        { transform: 'translateX(-8px)' }
                    ], { duration: 280, easing: 'ease-out', fill: 'forwards' });
                }
            }, 180);

            // Tir de la flèche avec traînée
            setTimeout(() => {
                if (bowString) bowString.setAttribute('d', 'M13 3 L13 17.5 L13 32');
                if (bowNocked) bowNocked.style.display = 'none';

                const arrowEl = document.createElement('div');
                arrowEl.className = 'splash-arrow-fly';
                arrowEl.setAttribute('aria-hidden', 'true');
                arrowEl.innerHTML = createArrowSvg();
                arrowEl.style.left = `${startX - 17}px`;
                arrowEl.style.top = `${startY - 8}px`;
                arrowEl.style.transform = `rotate(${angleDeg.toFixed(1)}deg)`;
                splash.appendChild(arrowEl);

                const flyStart = performance.now();
                const flyDur = 440;
                let lastTrailTime = 0;

                const stepFly = (now) => {
                    const t = Math.min(1, (now - flyStart) / flyDur);
                    const easeT = 1 - Math.pow(1 - t, 2);
                    const x = startX + (targetX - startX) * easeT;
                    const y = startY + (targetY - startY) * easeT - Math.sin(t * Math.PI) * 14;
                    arrowEl.style.left = `${(x - 17).toFixed(1)}px`;
                    arrowEl.style.top = `${(y - 8).toFixed(1)}px`;

                    if (now - lastTrailTime > 38 && t < 0.95) {
                        lastTrailTime = now;
                        const trail = document.createElement('span');
                        trail.className = 'splash-arrow-trail';
                        trail.style.left = `${(x - 3).toFixed(1)}px`;
                        trail.style.top = `${(y - 1.5).toFixed(1)}px`;
                        trail.style.transform = `rotate(${angleDeg.toFixed(1)}deg)`;
                        splash.appendChild(trail);
                        setTimeout(() => trail.remove(), 330);
                    }

                    if (t < 1) {
                        window.requestAnimationFrame(stepFly);
                    } else if (isShield) {
                        companion.classList.add('is-arrow-shield');
                        if (bubble) bubble.textContent = msg;

                        arrowEl.animate([
                            { transform: `rotate(${angleDeg.toFixed(1)}deg) translate(0, 0)`, opacity: 1 },
                            { transform: `rotate(${(angleDeg - 135).toFixed(1)}deg) translate(-28px, 48px)`, opacity: 0 }
                        ], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

                        setTimeout(() => {
                            arrowEl.remove();
                            companion.classList.remove('is-arrow-shield');
                            bowSvg.remove();
                            secretR.classList.remove('is-bow-active');
                            isBurgerBusy = false;
                            setTimeout(() => {
                                if (!isBurgerBusy && bubble && !companion.classList.contains('is-tickled')) {
                                    bubble.textContent = WELCOME_MSG();
                                }
                            }, 700);
                        }, 1350);
                    } else {
                        companion.classList.add('is-arrow-hit');
                        if (bubble) bubble.textContent = msg;

                        arrowEl.className = 'splash-arrow-stuck';
                        arrowEl.style.left = `${(targetX - 13).toFixed(1)}px`;
                        arrowEl.style.top = `${(targetY - 10).toFixed(1)}px`;
                        arrowEl.animate([
                            { transform: `rotate(${angleDeg.toFixed(1)}deg) scale(1)` },
                            { transform: `rotate(${(angleDeg + 8).toFixed(1)}deg) translate(5px, -3px)` },
                            { transform: `rotate(${angleDeg.toFixed(1)}deg) translate(4px, -2px)` }
                        ], { duration: 350, easing: 'ease-out', fill: 'forwards' });

                        setTimeout(() => {
                            const pop = document.createElement('span');
                            pop.className = 'splash-pop-text';
                            pop.textContent = 'Pop !';
                            pop.style.left = `${(targetX - 10).toFixed(1)}px`;
                            pop.style.top = `${(targetY - 22).toFixed(1)}px`;
                            splash.appendChild(pop);
                            setTimeout(() => pop.remove(), 490);

                            arrowEl.animate([
                                { transform: `rotate(${angleDeg.toFixed(1)}deg) translate(4px, -2px)`, opacity: 1 },
                                { transform: `rotate(${(angleDeg + 55).toFixed(1)}deg) translate(16px, 54px)`, opacity: 0 }
                            ], { duration: 480, easing: 'ease-in', fill: 'forwards' });

                            setTimeout(() => {
                                arrowEl.remove();
                                companion.classList.remove('is-arrow-hit');
                                bowSvg.remove();
                                secretR.classList.remove('is-bow-active');
                                isBurgerBusy = false;
                                setTimeout(() => {
                                    if (!isBurgerBusy && bubble && !companion.classList.contains('is-tickled')) {
                                        bubble.textContent = WELCOME_MSG();
                                    }
                                }, 700);
                            }, 520);
                        }, 850);
                    }
                };
                window.requestAnimationFrame(stepFly);
            }, 480);
        };

        if (wasSleeping) {
            companion.classList.add('is-startled');
            setTimeout(() => {
                companion.classList.remove('is-startled');
                startArrowSequence();
            }, 260);
        } else {
            startArrowSequence();
        }
    };

    if (secretR) {
        secretR.addEventListener('mouseenter', launchSecretArrow);
        secretR.addEventListener('touchstart', launchSecretArrow, { passive: true });
    }

    // 5 animations secrètes sur les lettres de "ANTON" (délai 0.3s au survol, appui mobile)
    const isDarkTheme = () => document.body.classList.contains('dark-theme') || document.documentElement.getAttribute('data-theme') === 'dark';
    const getAntonAccent = () => isDarkTheme() ? '#38bdf8' : '#ff4d4d';

    const bindDelayedLetterTrigger = (el, handler) => {
        if (!el) return;
        let hoverTimer = null;
        el.addEventListener('mouseenter', () => {
            clearTimeout(hoverTimer);
            hoverTimer = setTimeout(handler, 300);
        });
        el.addEventListener('mouseleave', () => {
            clearTimeout(hoverTimer);
        });
        el.addEventListener('touchstart', (e) => {
            clearTimeout(hoverTimer);
            handler(e);
        }, { passive: true });
    };

    const wakeAndRun = (cb) => {
        const wasSleeping = companion.classList.contains('is-sleeping');
        companion.classList.remove('is-sleeping');
        clearAllReactions();
        if (wasSleeping && !isReduced()) {
            companion.classList.add('is-startled');
            setTimeout(() => {
                companion.classList.remove('is-startled');
                cb(true);
            }, 220);
        } else {
            cb(false);
        }
    };

    const finishAntonAnimation = () => {
        isBurgerBusy = false;
        setTimeout(() => {
            if (!isBurgerBusy && bubble && !companion.classList.contains('is-tickled')) {
                bubble.textContent = WELCOME_MSG();
            }
        }, 700);
    };

    const createLetterCopy = (el, char) => {
        const rect = el.getBoundingClientRect();
        const cs = window.getComputedStyle(el);
        const copy = document.createElement('div');
        copy.className = 'splash-anton-copy';
        copy.setAttribute('aria-hidden', 'true');
        copy.textContent = char;
        copy.style.left = `${rect.left}px`;
        copy.style.top = `${rect.top}px`;
        copy.style.fontSize = cs.fontSize;
        copy.style.lineHeight = cs.lineHeight;
        splash.appendChild(copy);
        return { copy, rect };
    };

    // 1. "A", la fusée : décolle avec des flammes, le robot s'accroche, ils montent puis redescendent
    const letterA = splash.querySelector('.splash-anton-a');
    const launchAntonA = () => {
        if (isBurgerBusy || !letterA || splash.classList.contains('hide')) return;
        isBurgerBusy = true;
        resetSplashIdle();

        const msg = isEn() ? "Off to a permanent contract!" : "Direction le CDI !";
        if (isReduced()) {
            wakeAndRun(() => {
                if (bubble) bubble.textContent = msg;
                setTimeout(finishAntonAnimation, 2400);
            });
            return;
        }

        wakeAndRun(() => {
            letterA.classList.add('is-anton-hidden');
            const { copy, rect } = createLetterCopy(letterA, 'A');
            const flames = document.createElement('div');
            flames.className = 'splash-rocket-flames';
            flames.innerHTML = `<svg viewBox="0 0 18 20" width="18" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 20 C3 14, 3 6, 9 1 C15 6, 15 14, 9 20 Z" fill="#f97316"/>
                <path d="M9 17 C6 13, 6 7, 9 3 C12 7, 12 13, 9 17 Z" fill="#fde047"/>
            </svg>`;
            copy.appendChild(flames);

            const cRect = companion.getBoundingClientRect();
            const dockX = cRect.left - rect.width * 0.65 - rect.left;
            const dockY = (cRect.top + cRect.height * 0.35) - rect.top;

            if (bubble) bubble.textContent = msg;

            copy.animate([
                { transform: 'translate(0px, 0px) rotate(0deg)' },
                { transform: `translate(${dockX.toFixed(1)}px, ${dockY.toFixed(1)}px) rotate(-8deg)`, offset: 0.25 },
                { transform: `translate(${dockX.toFixed(1)}px, ${(dockY - 42).toFixed(1)}px) rotate(0deg)`, offset: 0.55 },
                { transform: `translate(${dockX.toFixed(1)}px, ${dockY.toFixed(1)}px) rotate(4deg)`, offset: 0.8 },
                { transform: 'translate(0px, 0px) rotate(0deg)' }
            ], { duration: 2050, easing: 'ease-in-out', fill: 'forwards' });

            setTimeout(() => {
                companion.animate([
                    { transform: 'translateY(0px)' },
                    { transform: 'translateY(-42px)', offset: 0.45 },
                    { transform: 'translateY(0px)' }
                ], { duration: 1150, easing: 'ease-in-out' });
            }, 500);

            setTimeout(() => {
                copy.remove();
                letterA.classList.remove('is-anton-hidden');
                finishAntonAnimation();
            }, 2100);
        });
    };
    bindDelayedLetterTrigger(letterA, launchAntonA);

    // 3. "T", le parapluie : pluie de 0 et 1, le T devient parapluie et abrite le robot
    const letterT = splash.querySelector('.splash-anton-t');
    const launchAntonT = () => {
        if (isBurgerBusy || !letterT || splash.classList.contains('hide')) return;
        isBurgerBusy = true;
        resetSplashIdle();

        const msg = isEn() ? "Thanks, I'm afraid of bugs!" : "Merci, je crains les bugs !";
        if (isReduced()) {
            wakeAndRun(() => {
                if (bubble) bubble.textContent = msg;
                setTimeout(finishAntonAnimation, 2400);
            });
            return;
        }

        wakeAndRun(() => {
            const tRect = letterT.getBoundingClientRect();
            const cRect = companion.getBoundingClientRect();
            const accent = getAntonAccent();
            letterT.classList.add('is-anton-hidden');

            const startX = tRect.left + tRect.width / 2 - 24;
            const startY = tRect.top + tRect.height / 2 - 22;
            const dx = (cRect.left + cRect.width / 2 - 24) - startX;
            const dy = (cRect.top - 34) - startY;

            const umbrella = document.createElement('div');
            umbrella.className = 'splash-umbrella-t';
            umbrella.setAttribute('aria-hidden', 'true');
            umbrella.style.left = `${startX.toFixed(1)}px`;
            umbrella.style.top = `${startY.toFixed(1)}px`;
            umbrella.innerHTML = `<svg viewBox="0 0 48 44" width="48" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 22 C8 8, 40 8, 44 22 Q37 19 31 22 Q24 19 17 22 Q11 19 4 22 Z" fill="${accent}" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M24 6 V35 C24 39, 19 39, 19 35" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none"/>
            </svg>`;
            splash.appendChild(umbrella);

            if (bubble) bubble.textContent = msg;

            umbrella.animate([
                { transform: 'translate(0px, 0px) scale(0.55)', opacity: 0.9 },
                { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.06)`, opacity: 1, offset: 0.25 },
                { transform: `translate(${dx.toFixed(1)}px, ${(dy + 3).toFixed(1)}px) scale(1)`, opacity: 1, offset: 0.78 },
                { transform: 'translate(0px, 0px) scale(0.55)', opacity: 0.85 }
            ], { duration: 2100, easing: 'ease-in-out', fill: 'forwards' });

            const rainDrops = [];
            const rainTimer = setInterval(() => {
                const drop = document.createElement('span');
                drop.className = 'splash-binary-rain';
                drop.textContent = Math.random() < 0.5 ? '0' : '1';
                drop.style.left = `${(cRect.left - 18 + Math.random() * (cRect.width + 36)).toFixed(1)}px`;
                drop.style.top = `${(cRect.top - 52 + Math.random() * 14).toFixed(1)}px`;
                splash.appendChild(drop);
                rainDrops.push(drop);
                setTimeout(() => drop.remove(), 960);
            }, 110);

            setTimeout(() => {
                clearInterval(rainTimer);
                umbrella.remove();
                letterT.classList.remove('is-anton-hidden');
                rainDrops.forEach((d) => d.remove());
                finishAntonAnimation();
            }, 2150);
        });
    };
    bindDelayedLetterTrigger(letterT, launchAntonT);

    // 4. "O", le portail : s'illumine et tourne, le robot plonge dedans et ressort par le "O" de "NELCON"
    const letterO = splash.querySelector('.splash-anton-o');
    const launchAntonO = () => {
        if (isBurgerBusy || !letterO || !goalO || splash.classList.contains('hide')) return;
        isBurgerBusy = true;
        resetSplashIdle();

        const msg = isEn() ? "Teleportation successful!" : "Téléportation réussie !";
        if (isReduced()) {
            wakeAndRun(() => {
                if (bubble) bubble.textContent = msg;
                setTimeout(finishAntonAnimation, 2400);
            });
            return;
        }

        wakeAndRun(() => {
            const oRect = letterO.getBoundingClientRect();
            const gRect = goalO.getBoundingClientRect();
            const cRect = companion.getBoundingClientRect();

            const cCenterX = cRect.left + cRect.width / 2;
            const cCenterY = cRect.top + cRect.height / 2;
            const oCenterX = oRect.left + oRect.width / 2;
            const oCenterY = oRect.top + oRect.height / 2;
            const gCenterX = gRect.left + gRect.width / 2;
            const gCenterY = gRect.top + gRect.height / 2;

            const dxIn = oCenterX - cCenterX;
            const dyIn = oCenterY - cCenterY;
            const dxOut = gCenterX - cCenterX;
            const dyOut = gCenterY - cCenterY;

            const portalIn = document.createElement('div');
            portalIn.className = 'splash-portal-ring';
            portalIn.setAttribute('aria-hidden', 'true');
            portalIn.style.left = `${(oCenterX - 19).toFixed(1)}px`;
            portalIn.style.top = `${(oCenterY - 19).toFixed(1)}px`;
            splash.appendChild(portalIn);

            const portalOut = document.createElement('div');
            portalOut.className = 'splash-portal-ring';
            portalOut.setAttribute('aria-hidden', 'true');
            portalOut.style.left = `${(gCenterX - 19).toFixed(1)}px`;
            portalOut.style.top = `${(gCenterY - 19).toFixed(1)}px`;
            portalOut.style.opacity = '0';
            splash.appendChild(portalOut);

            const anim = companion.animate([
                { transform: 'translate(0px, 0px) scale(1) rotate(0deg)', opacity: 1 },
                { transform: `translate(${dxIn.toFixed(1)}px, ${dyIn.toFixed(1)}px) scale(0.18) rotate(200deg)`, opacity: 0, offset: 0.34 },
                { transform: `translate(${dxOut.toFixed(1)}px, ${dyOut.toFixed(1)}px) scale(0.18) rotate(-140deg)`, opacity: 0, offset: 0.42 },
                { transform: `translate(${dxOut.toFixed(1)}px, ${(dyOut - 24).toFixed(1)}px) scale(1.06) rotate(0deg)`, opacity: 1, offset: 0.68 },
                { transform: 'translate(0px, 0px) scale(1) rotate(0deg)', opacity: 1 }
            ], { duration: 2050, easing: 'ease-in-out' });

            setTimeout(() => {
                portalOut.style.transition = 'opacity 0.2s ease';
                portalOut.style.opacity = '1';
                if (bubble) bubble.textContent = msg;
            }, 720);

            anim.onfinish = () => {
                portalIn.remove();
                portalOut.remove();
                finishAntonAnimation();
            };
        });
    };
    bindDelayedLetterTrigger(letterO, launchAntonO);

    let galaxyBubbleLockUntil = 0;

    // Rotation douce des astuces dans la bulle quand le robot est au repos
    const splashHintTimer = setInterval(() => {
        if (document.body.classList.contains('presentation-active') || !bubble || splash.classList.contains('hide') || isBurgerBusy || thiefSceneActive || companion.classList.contains('is-sleeping') || companion.classList.contains('is-bubble-closed') || Date.now() < galaxyBubbleLockUntil) return;
        const hasActiveReaction = ALL_REACTION_CLASSES.some((cls) => companion.classList.contains(cls));
        if (hasActiveReaction) return;
        idleHintIdx = (idleHintIdx + 1) % IDLE_HINTS_FR.length;
        const hints = isEn() ? IDLE_HINTS_EN : IDLE_HINTS_FR;
        bubble.textContent = hints[idleHintIdx];
    }, 4500);

    // Au survol de Entrer, il prépare sa fumée (blanche -> jaune -> orange/feu après 5 s)
    let prepSmokeTimer = null;
    let prepStartTime = 0;
    const startEnterPrepSmoke = () => {
        if (enterBtn.disabled || isReduced() || splash.classList.contains('hide')) return;
        companion.classList.add('is-enter-prepping');
        prepStartTime = performance.now();
        clearInterval(prepSmokeTimer);
        const spawnSmoke = () => {
            if (enterBtn.disabled || splash.classList.contains('hide')) return;
            const elapsed = performance.now() - prepStartTime;
            const r = companion.getBoundingClientRect();
            const sm = document.createElement('span');
            sm.className = 'splash-enter-prep-smoke';
            sm.setAttribute('aria-hidden', 'true');
            sm.style.left = `${(r.left + r.width / 2 - 5 + (Math.random() - 0.5) * 14).toFixed(1)}px`;
            sm.style.top = `${(r.top + r.height * 0.78).toFixed(1)}px`;
            sm.style.setProperty('--px', `${((Math.random() - 0.5) * 26).toFixed(1)}px`);

            if (elapsed >= 5000) {
                const hotCols = ['#f97316', '#fde047', '#ef4444'];
                const col = hotCols[Math.floor(Math.random() * hotCols.length)];
                sm.style.setProperty('background', col, 'important');
                sm.style.setProperty('box-shadow', `0 0 10px ${col}`, 'important');
                if (bubble) bubble.textContent = isEn() ? "Overheating! Click fast!" : "Surchauffe ! Cliquez vite !";
            } else if (elapsed >= 2500) {
                const warmCols = ['#fde047', '#fef08a', '#fbbf24'];
                const col = warmCols[Math.floor(Math.random() * warmCols.length)];
                sm.style.setProperty('background', col, 'important');
                sm.style.setProperty('box-shadow', '0 0 8px rgba(253, 224, 71, 0.7)', 'important');
                if (bubble) bubble.textContent = isEn() ? "Engines warming up!" : "Moteurs en chauffe !";
            }

            document.body.appendChild(sm);
            setTimeout(() => sm.remove(), 880);
        };
        spawnSmoke();
        prepSmokeTimer = setInterval(spawnSmoke, 160);
    };
    const stopEnterPrepSmoke = () => {
        clearInterval(prepSmokeTimer);
        prepSmokeTimer = null;
        companion.classList.remove('is-enter-prepping');
        if (bubble && !splash.classList.contains('hide') && !companion.classList.contains('is-tickled')) {
            bubble.textContent = WELCOME_MSG();
        }
    };
    enterBtn.addEventListener('mouseenter', startEnterPrepSmoke);
    enterBtn.addEventListener('focus', startEnterPrepSmoke);
    enterBtn.addEventListener('mouseleave', stopEnterPrepSmoke);
    enterBtn.addEventListener('blur', stopEnterPrepSmoke);

    // ========================================================================
    // SCÈNE : LE VOLEUR DE PHOTO (8 s après l'endormissement du robot, ?voleur=1 -> 2 s)
    // ========================================================================
    (function initPhotoThiefScene() {
        if (!photo || !stage) return;

        const isTestVoleur = new URLSearchParams(window.location.search).get('voleur') === '1';
        let thiefHasPlayed = false;
        let thiefWaitTimer = null;
        let thiefHasSwapped = false;
        let thiefFleeing = false;
        let thiefTimers = [];
        let thiefAnims = [];
        let thiefEl = null;
        let thiefBubbleEl = null;
        let emptySlotEl = null;
        let drawnPhotoEl = null;
        let tempEls = [];

        const isPhotoLoaded = () => photo.complete && photo.naturalWidth > 0;

        const runWhenPhotoLoaded = (cb) => {
            if (isPhotoLoaded()) {
                cb();
                return;
            }
            const onLoad = () => {
                photo.removeEventListener('load', onLoad);
                cb();
            };
            photo.addEventListener('load', onLoad, { once: true });
        };

        const clearThiefTimers = () => {
            thiefTimers.forEach((id) => clearTimeout(id));
            thiefTimers = [];
        };

        const cancelThiefAnims = () => {
            thiefAnims.forEach((a) => {
                try { a.cancel(); } catch (_) {}
            });
            thiefAnims = [];
        };

        const removeTempEls = () => {
            tempEls.forEach((el) => {
                if (el && el.parentNode) el.remove();
            });
            tempEls = [];
        };

        const cleanupAllThief = () => {
            clearTimeout(thiefWaitTimer);
            thiefWaitTimer = null;
            clearThiefTimers();
            cancelThiefAnims();
            removeTempEls();
            removeTempEls();
            if (thiefEl && thiefEl.parentNode) thiefEl.remove();
            thiefEl = null;
            thiefBubbleEl = null;
            if (emptySlotEl && emptySlotEl.parentNode) emptySlotEl.remove();
            emptySlotEl = null;
            if (drawnPhotoEl && drawnPhotoEl.parentNode) drawnPhotoEl.remove();
            drawnPhotoEl = null;
            photo.classList.remove('is-thief-stolen');
            photo.style.opacity = '';
            photo.style.visibility = '';
            companion.classList.remove('is-thief-rescue', 'is-startled', 'is-thief-panic');
            thiefSceneActive = false;
            thiefRescuing = false;
            thiefFleeing = false;
            thiefHasSwapped = false;
        };

        forceRestoreFromThief = () => {
            cleanupAllThief();
            if (bubble && !splash.classList.contains('hide')) {
                bubble.textContent = WELCOME_MSG();
            }
        };

        const canStartThiefScene = () => {
            if (thiefHasPlayed || thiefSceneActive || isReduced() || document.hidden) return false;
            if (splash.classList.contains('hide') || splash.style.display === 'none') return false;
            if (document.body.classList.contains('presentation-active')) return false;
            if (!isPhotoLoaded()) return false;
            return companion.classList.contains('is-sleeping');
        };

        const createThiefElement = () => {
            const el = document.createElement('div');
            el.className = 'splash-thief';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `
                <div class="splash-thief-bubble"></div>
                <div class="splash-thief-body">
                    <svg class="splash-thief-svg" viewBox="0 0 118 112" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <!-- Sac du voleur (flottant à son côté, avec coin de photo qui dépasse) -->
                        <g class="splash-thief-sack">
                            <path d="M84 56 C100 56, 112 70, 110 88 C108 100, 96 105, 84 103 C74 101, 71 90, 74 76 C76 66, 79 60, 84 56 Z" fill="#92400e" stroke="#fef3c7" stroke-width="2.2"/>
                            <path d="M80 58 Q87 50 94 58" stroke="#fde68a" stroke-width="2.6" stroke-linecap="round"/>
                            <g class="splash-thief-sack-loot">
                                <rect x="85" y="60" width="18" height="16" rx="2.5" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.6" transform="rotate(-16 94 68)"/>
                                <circle cx="93" cy="67" r="4.5" fill="#ef4444" opacity="0.85"/>
                            </g>
                        </g>

                        <!-- Tête arrondie identique au robot de base + bonnet rayé + masque noir (sans corps) -->
                        <g class="splash-thief-head">
                            <rect x="26" y="22" width="64" height="44" rx="16" fill="#1e293b" stroke="#ffffff" stroke-width="2.4"/>
                            <!-- Écran sombre du robot de base -->
                            <rect x="33" y="29" width="50" height="30" rx="10" fill="#090d16"/>

                            <!-- Bonnet rayé posé sur le sommet de la tête -->
                            <path d="M27 28 C27 8, 89 8, 89 28 Z" fill="#0f172a" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
                            <path d="M32 20 H84" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-opacity="0.9"/>
                            <path d="M39 14 H77" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/>
                            <rect x="24" y="24" width="68" height="7" rx="3.5" fill="#334155" stroke="#ffffff" stroke-width="2"/>
                            <circle cx="58" cy="8" r="4.5" fill="#334155" stroke="#ffffff" stroke-width="1.8"/>

                            <!-- Masque noir de bandit sur l'écran -->
                            <path d="M32 37 Q45 30 58 37 Q71 30 84 37 L84 47 Q71 52 58 46 Q45 52 32 47 Z" fill="#020617" stroke="#94a3b8" stroke-width="1.4"/>

                            <!-- Yeux pilules blancs du robot de base -->
                            <g class="splash-thief-eyes">
                                <rect x="42.5" y="36.5" width="7.5" height="10" rx="3.75" fill="#ffffff"/>
                                <rect class="splash-thief-eye-right" x="66" y="36.5" width="7.5" height="10" rx="3.75" fill="#ffffff"/>
                                <path class="splash-thief-wink-right" d="M64.5 41.5 Q69.75 35.5 75 41.5" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
                            </g>
                            <g class="splash-thief-panic-eyes">
                                <circle cx="46" cy="41.5" r="5" fill="#ffffff"/>
                                <circle cx="46" cy="41.5" r="2" fill="#020617"/>
                                <circle cx="70" cy="41.5" r="5" fill="#ffffff"/>
                                <circle cx="70" cy="41.5" r="2" fill="#020617"/>
                            </g>

                            <!-- Bouche flottante malicieuse -->
                            <path d="M50 72 Q58 76 66 72" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.9"/>
                        </g>

                        <!-- Deux mains flottantes (sans corps, style robot de base) -->
                        <g class="splash-thief-arm-left">
                            <path d="M24 54 Q16 60 15 68" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round"/>
                            <circle cx="15" cy="70" r="5.5" fill="#1e293b" stroke="#ffffff" stroke-width="2.2"/>
                        </g>
                        <g class="splash-thief-arm-right">
                            <path d="M92 54 Q100 60 101 68" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round"/>
                            <circle cx="101" cy="70" r="5.5" fill="#1e293b" stroke="#ffffff" stroke-width="2.2"/>
                        </g>

                        <!-- Étoiles d'admiration -->
                        <g class="splash-thief-admire-sparkles">
                            <text x="8" y="20" fill="#fde047" font-size="14" font-weight="800">✦</text>
                            <text x="96" y="24" fill="#ffffff" font-size="13" font-weight="800">✦</text>
                        </g>
                    </svg>
                </div>
                <div class="splash-thief-shadow"></div>
            `;
            return el;
        };

        const createDrawnPortrait = () => {
            const el = document.createElement('div');
            el.className = 'splash-thief-drawn-photo';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = `
                <svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
                    <rect width="140" height="140" fill="#fefce8"/>
                    <path d="M12 24 H128 M12 46 H128 M12 68 H128 M12 90 H128 M12 112 H128" stroke="#e2e8f0" stroke-width="1"/>
                    <g transform="translate(22, 18)">
                        <rect x="20" y="34" width="56" height="44" rx="15" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
                        <rect x="26" y="40" width="44" height="30" rx="9" fill="#090d16"/>
                        <path d="M21 38 C21 12, 75 12, 75 38 Z" fill="#0f172a" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
                        <path d="M27 26 H69" stroke="#f8fafc" stroke-width="3.2" stroke-linecap="round"/>
                        <rect x="18" y="33" width="60" height="8" rx="4" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
                        <circle cx="48" cy="12" r="5" fill="#334155" stroke="#0f172a" stroke-width="2.2"/>
                        <path d="M25 50 Q36 43 48 50 Q60 43 71 50 L71 59 Q60 63 48 58 Q36 63 25 59 Z" fill="#020617" stroke="#64748b" stroke-width="1.5"/>
                        <rect x="34" y="49" width="6.5" height="9" rx="3.2" fill="#ffffff"/>
                        <path d="M54 54 Q59 48 64 54" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none"/>
                        <path d="M38 83 Q48 89 58 83" stroke="#0f172a" stroke-width="3" stroke-linecap="round" fill="none"/>
                        <text x="48" y="103" text-anchor="middle" fill="#0f172a" font-family="cursive, sans-serif" font-size="13" font-weight="800">★ MOI ★</text>
                    </g>
                </svg>
            `;
            return el;
        };

        const setThiefBubble = (text) => {
            if (!thiefBubbleEl) return;
            thiefBubbleEl.textContent = text;
            thiefBubbleEl.classList.add('is-visible');
        };

        const fleeBeforeSwap = () => {
            if (!thiefSceneActive || thiefHasSwapped || thiefFleeing || !thiefEl) return;
            thiefFleeing = true;
            clearThiefTimers();
            cancelThiefAnims();
            removeTempEls();
            if (thiefBubbleEl) thiefBubbleEl.classList.remove('is-visible');
            thiefEl.classList.remove('is-looking', 'is-tiptoeing', 'is-grabbing', 'is-pulling', 'is-holding-up', 'is-hanging', 'is-winking', 'is-proud');
            thiefEl.classList.add('is-panicking');

            const r = thiefEl.getBoundingClientRect();
            const fleeAnim = thiefEl.animate([
                { transform: `translate3d(${r.left.toFixed(1)}px, ${r.top.toFixed(1)}px, 0)`, opacity: 1 },
                { transform: `translate3d(-150px, ${r.top.toFixed(1)}px, 0)`, opacity: 0 }
            ], { duration: 400, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
            thiefAnims.push(fleeAnim);

            fleeAnim.onfinish = () => {
                cleanupAllThief();
            };
        };

        const rescueAfterSwap = () => {
            if (!thiefSceneActive || !thiefHasSwapped || thiefRescuing) return;
            thiefRescuing = true;
            clearThiefTimers();
            cancelThiefAnims();
            removeTempEls();

            const en = isEn();
            const mobile = window.innerWidth <= 768;
            const photoRect = photo.getBoundingClientRect();
            const compRect = companion.getBoundingClientRect();

            companion.classList.remove('is-sleeping', 'is-bubble-closed');
            companion.classList.add('is-startled', 'is-thief-rescue');
            if (bubble) {
                bubble.textContent = en ? 'Hey! Stop, thief!' : 'Hé ! Au voleur !';
            }

            const thiefStillHere = Boolean(thiefEl);
            if (!thiefStillHere) {
                // Le voleur est déjà parti : la vraie photo reste STRICTEMENT cachée jusqu'à ce que la police arrive et la raccroche !
                photo.classList.add('is-thief-stolen');
                photo.style.opacity = '0';
                photo.style.visibility = 'hidden';
                photo.style.opacity = '0';
                photo.style.visibility = 'hidden';
                companion.classList.add('is-thief-panic');
                if (bubble) {
                    bubble.textContent = en ? 'Hey! Stop, thief! He got away!' : "Hé ! Au voleur ! Il s'est enfui !";
                }

                // 1. (900 ms) Il appelle les policiers au téléphone (la fausse photo du voleur reste en place, la vraie reste cachée)
                let phoneEl = null;
                thiefTimers.push(setTimeout(() => {
                    if (!thiefRescuing) return;
                    if (bubble) {
                        bubble.textContent = en ? "Hello, police? Steve's been stolen!" : 'Allô la police ? On a volé Steve !';
                    }
                    phoneEl = document.createElement('div');
                    phoneEl.className = 'splash-thief-phone-call';
                    phoneEl.setAttribute('aria-hidden', 'true');
                    phoneEl.style.left = `${(compRect.left - 18).toFixed(1)}px`;
                    phoneEl.style.top = `${(compRect.top + 8).toFixed(1)}px`;
                    phoneEl.innerHTML = `
                        <svg viewBox="0 0 36 36" width="34" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M8 10 C8 7, 13 6, 15 9 L17 13 C18 15, 16 17, 15 18 C16.5 21, 19 23.5, 22 25 C23 24, 25 22, 27 23 L31 25 C34 27, 33 32, 30 32 C19 32, 8 21, 8 10 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
                            <path d="M22 7 Q28 7 29 13" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
                            <path d="M23 3 Q32 3 33 13" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-opacity="0.75"/>
                        </svg>
                    `;
                    document.body.appendChild(phoneEl);
                    tempEls.push(phoneEl);
                }, 900));

                // 2. (2000 ms) Le robot policier arrive avec la VRAIE photo dans sa main !
                let policeEl = null;
                let heldPhotoEl = null;
                thiefTimers.push(setTimeout(() => {
                    if (!thiefRescuing) return;
                    if (phoneEl && phoneEl.parentNode) phoneEl.remove();

                    const policeW = mobile ? 82 : 112;
                    const policeH = mobile ? 78 : 104;
                    const policeY = Math.max(24, photoRect.top + photoRect.height / 2 - policeH / 2 + 6);
                    const policeTargetX = Math.max(12, photoRect.left - policeW - (mobile ? 6 : 14));

                    policeEl = document.createElement('div');
                    policeEl.className = 'splash-thief-police';
                    policeEl.setAttribute('aria-hidden', 'true');
                    policeEl.innerHTML = `
                        <div class="splash-thief-police-bubble">${en ? 'Photo recovered!' : 'Photo récupérée !'}</div>
                        <div class="splash-thief-police-body" style="position:relative;">
                            <svg class="splash-thief-svg" viewBox="0 0 112 104" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <!-- Gyrophare rouge & bleu -->
                                <rect x="42" y="10" width="14" height="8" rx="3" fill="#ef4444" class="splash-police-siren-red"/>
                                <rect x="56" y="10" width="14" height="8" rx="3" fill="#3b82f6" class="splash-police-siren-blue"/>
                                <!-- Casquette de police -->
                                <path d="M26 28 C26 15, 86 15, 86 28 Z" fill="#1e3a8a" stroke="#ffffff" stroke-width="2.2"/>
                                <rect x="23" y="26" width="66" height="6" rx="3" fill="#0f172a" stroke="#ffffff" stroke-width="1.8"/>
                                <circle cx="56" cy="21" r="3.5" fill="#fde047"/>
                                <!-- Tête robot de base version police -->
                                <rect x="24" y="30" width="64" height="44" rx="16" fill="#1e293b" stroke="#ffffff" stroke-width="2.4"/>
                                <rect x="31" y="37" width="50" height="30" rx="10" fill="#090d16"/>
                                <rect x="40.5" y="45" width="7.5" height="10" rx="3.75" fill="#93c5fd"/>
                                <rect x="64" y="45" width="7.5" height="10" rx="3.75" fill="#93c5fd"/>
                                <path d="M48 79 Q56 83 64 79" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
                                <!-- Bras droit qui tient la vraie photo -->
                                <path d="M88 58 Q96 62 98 66" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
                            </svg>
                            <div class="splash-police-held-photo" style="position:absolute;right:${mobile ? '-8px' : '-10px'};top:${mobile ? '42px' : '54px'};width:${mobile ? '30px' : '38px'};height:${mobile ? '30px' : '38px'};border-radius:50%;overflow:hidden;border:2.5px solid #fde047;box-shadow:0 4px 12px rgba(0,0,0,0.5);">
                                <img src="${photo.currentSrc || 'PhotoSteveIA.jpg'}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">
                            </div>
                        </div>
                        <div class="splash-thief-shadow"></div>
                    `;
                    document.body.appendChild(policeEl);
                    tempEls.push(policeEl);
                    heldPhotoEl = policeEl.querySelector('.splash-police-held-photo');

                    const flyInAnim = policeEl.animate([
                        { transform: `translate3d(-150px, ${policeY.toFixed(1)}px, 0)`, opacity: 0.4 },
                        { transform: `translate3d(${policeTargetX.toFixed(1)}px, ${policeY.toFixed(1)}px, 0)`, opacity: 1 }
                    ], { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
                    thiefAnims.push(flyInAnim);
                }, 2000));

                // 3. (3100 ms) La police accroche la vraie photo depuis sa main dans le cercle
                thiefTimers.push(setTimeout(() => {
                    if (!thiefRescuing) return;
                    const pRect = photo.getBoundingClientRect();
                    if (heldPhotoEl) {
                        const hRect = heldPhotoEl.getBoundingClientRect();
                        heldPhotoEl.style.opacity = '0';

                        const hangingReal = document.createElement('div');
                        hangingReal.className = 'splash-thief-flying-photo';
                        hangingReal.style.width = `${pRect.width.toFixed(1)}px`;
                        hangingReal.style.height = `${pRect.height.toFixed(1)}px`;
                        hangingReal.innerHTML = `<img src="${photo.currentSrc || 'PhotoSteveIA.jpg'}" alt="">`;
                        document.body.appendChild(hangingReal);
                        tempEls.push(hangingReal);

                        const startScale = hRect.width / Math.max(1, pRect.width);
                        const startDx = (hRect.left + hRect.width / 2) - (pRect.left + pRect.width / 2);
                        const startDy = (hRect.top + hRect.height / 2) - (pRect.top + pRect.height / 2);

                        const hangRealAnim = hangingReal.animate([
                            { transform: `translate3d(${(pRect.left + startDx).toFixed(1)}px, ${(pRect.top + startDy).toFixed(1)}px, 0) scale(${startScale.toFixed(3)})`, opacity: 1 },
                            { transform: `translate3d(${pRect.left.toFixed(1)}px, ${pRect.top.toFixed(1)}px, 0) scale(1.06)`, opacity: 1, offset: 0.78 },
                            { transform: `translate3d(${pRect.left.toFixed(1)}px, ${pRect.top.toFixed(1)}px, 0) scale(1)`, opacity: 1 }
                        ], { duration: 650, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' });
                        thiefAnims.push(hangRealAnim);
                    }

                    if (drawnPhotoEl) {
                        const fadeDrawn = drawnPhotoEl.animate([
                            { transform: 'scale(1) rotate(0deg)', opacity: 1 },
                            { transform: 'scale(0.5) rotate(16deg)', opacity: 0 }
                        ], { duration: 350, easing: 'ease-in', fill: 'forwards' });
                        thiefAnims.push(fadeDrawn);
                    }
                    if (emptySlotEl && emptySlotEl.parentNode) {
                        emptySlotEl.remove();
                        emptySlotEl = null;
                    }
                }, 3100));

                // 4. (3800 ms) Tour de magie + vraie photo restaurée + départ de la police
                thiefTimers.push(setTimeout(() => {
                    if (!thiefRescuing) return;
                    companion.classList.remove('is-thief-panic');
                    if (bubble) {
                        bubble.textContent = en ? 'Thanks! And there you go, the real Steve!' : 'Merci ! Et voilà, le vrai Steve !';
                    }

                    const magic = document.createElement('div');
                    magic.className = 'splash-thief-magic';
                    magic.setAttribute('aria-hidden', 'true');
                    magic.style.left = `${(photoRect.left + photoRect.width / 2 - 80).toFixed(1)}px`;
                    magic.style.top = `${(photoRect.top + photoRect.height / 2 - 80).toFixed(1)}px`;
                    magic.innerHTML = `
                        <svg viewBox="0 0 160 160" width="160" height="160" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="80" cy="80" r="62" stroke="#fde047" stroke-width="3" stroke-dasharray="10 8"/>
                            <path d="M80 6 L85 22 L101 27 L85 32 L80 48 L75 32 L59 27 L75 22 Z" fill="#fde047"/>
                            <path d="M132 62 L135 72 L145 75 L135 78 L132 88 L129 78 L119 75 L129 72 Z" fill="#ffffff"/>
                            <path d="M28 92 L31 102 L41 105 L31 108 L28 118 L25 108 L15 105 L25 102 Z" fill="#38bdf8"/>
                        </svg>
                    `;
                    document.body.appendChild(magic);
                    tempEls.push(magic);

                    const magicAnim = magic.animate([
                        { transform: 'scale(0.4) rotate(0deg)', opacity: 0 },
                        { transform: 'scale(1.1) rotate(90deg)', opacity: 1, offset: 0.45 },
                        { transform: 'scale(1.35) rotate(180deg)', opacity: 0 }
                    ], { duration: 900, easing: 'ease-out', fill: 'forwards' });
                    thiefAnims.push(magicAnim);

                    photo.classList.remove('is-thief-stolen');
                    photo.style.opacity = '';
                    photo.style.visibility = '';

                    if (policeEl) {
                        const cur = policeEl.getBoundingClientRect();
                        const flyOutAnim = policeEl.animate([
                            { transform: `translate3d(${cur.left.toFixed(1)}px, ${cur.top.toFixed(1)}px, 0)`, opacity: 1 },
                            { transform: `translate3d(-170px, ${cur.top.toFixed(1)}px, 0)`, opacity: 0 }
                        ], { duration: 750, delay: 350, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
                        thiefAnims.push(flyOutAnim);
                    }
                }, 3800));

                thiefTimers.push(setTimeout(() => {
                    cleanupAllThief();
                    if (bubble && !splash.classList.contains('hide')) {
                        bubble.textContent = WELCOME_MSG();
                    }
                }, 5100));
                return;
            }

            if (thiefStillHere) {
                thiefEl.classList.remove('is-looking', 'is-tiptoeing', 'is-grabbing', 'is-pulling', 'is-holding-up', 'is-hanging', 'is-winking', 'is-proud');
                thiefEl.classList.add('is-panicking');
                if (thiefBubbleEl) thiefBubbleEl.classList.remove('is-visible');

                const thiefRect = thiefEl.getBoundingClientRect();
                const compCx = compRect.left + compRect.width * 0.25;
                const compCy = compRect.top + compRect.height * 0.5;
                const sackX = thiefRect.left + thiefRect.width * 0.78;
                const sackY = thiefRect.top + thiefRect.height * 0.72;
                const dx = compCx - sackX;
                const dy = compCy - sackY;
                const dist = Math.max(70, Math.hypot(dx, dy));
                const angleDeg = (Math.atan2(sackY - compCy, sackX - compCx) * 180) / Math.PI;
                const totalW = dist + 28;
                const baseRot = angleDeg - 180;

                // 1. Petit moulinet du lasso au-dessus du gentil robot avant le lancer
                const windup = document.createElement('div');
                windup.className = 'splash-thief-lasso';
                windup.setAttribute('aria-hidden', 'true');
                windup.style.width = '44px';
                windup.style.height = '44px';
                windup.style.left = `${(compCx - 22).toFixed(1)}px`;
                windup.style.top = `${(compCy - 36).toFixed(1)}px`;
                windup.style.transformOrigin = 'center center';
                windup.innerHTML = `
                    <svg viewBox="0 0 44 44" width="44" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <ellipse cx="22" cy="22" rx="16" ry="9" stroke="#d97706" stroke-width="4.5"/>
                        <ellipse cx="22" cy="22" rx="16" ry="9" stroke="#fde047" stroke-width="2.2"/>
                        <circle cx="38" cy="22" r="3" fill="#fef08a" stroke="#b45309" stroke-width="1.4"/>
                    </svg>
                `;
                document.body.appendChild(windup);
                tempEls.push(windup);
                const windupAnim = windup.animate([
                    { transform: 'scale(0.5) rotate(0deg)', opacity: 0.9 },
                    { transform: 'scale(1.1) rotate(360deg)', opacity: 1, offset: 0.75 },
                    { transform: 'scale(0.75) rotate(520deg)', opacity: 0 }
                ], { duration: 280, easing: 'ease-out', fill: 'forwards' });
                thiefAnims.push(windupAnim);

                // 2. Lancer en fouet + boucle tressée qui tourne, attrape et serre le sac
                const lasso = document.createElement('div');
                lasso.className = 'splash-thief-lasso';
                lasso.setAttribute('aria-hidden', 'true');
                lasso.style.width = `${totalW.toFixed(1)}px`;
                lasso.style.height = '60px';
                lasso.style.left = `${(compCx - totalW).toFixed(1)}px`;
                lasso.style.top = `${(compCy - 30).toFixed(1)}px`;
                lasso.style.opacity = '0';

                const ropeMid1X = (totalW * 0.35).toFixed(0);
                const ropeMid2X = (totalW * 0.7).toFixed(0);
                const ropeEnd = (totalW - 4).toFixed(0);
                const ropeD = `M 34 30 Q ${ropeMid1X} 16, ${ropeMid2X} 38 T ${ropeEnd} 30`;

                lasso.innerHTML = `
                    <svg viewBox="0 0 ${totalW.toFixed(0)} 60" width="100%" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="${ropeD}" stroke="#b45309" stroke-width="5.5" stroke-linecap="round"/>
                        <path d="${ropeD}" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>
                        <path d="${ropeD}" stroke="#fef9c3" stroke-width="1.3" stroke-dasharray="5 5" stroke-linecap="round"/>
                        <g class="splash-lasso-loop" style="transform-origin: 20px 30px;">
                            <ellipse cx="18" cy="30" rx="15" ry="11" stroke="#b45309" stroke-width="5.2"/>
                            <ellipse cx="18" cy="30" rx="15" ry="11" stroke="#fde047" stroke-width="2.6"/>
                            <ellipse cx="18" cy="30" rx="15" ry="11" stroke="#fef9c3" stroke-width="1.1" stroke-dasharray="4 4"/>
                            <circle cx="33" cy="30" r="3.6" fill="#facc15" stroke="#92400e" stroke-width="1.5"/>
                        </g>
                    </svg>
                `;
                document.body.appendChild(lasso);
                tempEls.push(lasso);

                const loopEl = lasso.querySelector('.splash-lasso-loop');
                if (loopEl) {
                    const loopAnim = loopEl.animate([
                        { transform: 'scale(0.65) rotate(-35deg)' },
                        { transform: 'scale(1.25) rotate(180deg)', offset: 0.36 },
                        { transform: 'scale(0.58) rotate(360deg)', offset: 0.52 },
                        { transform: 'scale(0.55) rotate(360deg)' }
                    ], { duration: 1050, delay: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
                    thiefAnims.push(loopAnim);
                }

                const lassoAnim = lasso.animate([
                    { transform: `rotate(${(baseRot - 12).toFixed(1)}deg) scaleX(0.12) translateY(-8px)`, opacity: 0.95 },
                    { transform: `rotate(${(baseRot - 5).toFixed(1)}deg) scaleX(1.04) translateY(-14px)`, opacity: 1, offset: 0.32 },
                    { transform: `rotate(${baseRot.toFixed(1)}deg) scaleX(1) translateY(0px)`, opacity: 1, offset: 0.48 },
                    { transform: `rotate(${(baseRot + 2).toFixed(1)}deg) scaleX(0.96) translateY(2px)`, opacity: 1, offset: 0.62 },
                    { transform: `rotate(${baseRot.toFixed(1)}deg) scaleX(0.08) translateY(0px)`, opacity: 0 }
                ], { duration: 1050, delay: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
                thiefAnims.push(lassoAnim);

                thiefTimers.push(setTimeout(() => {
                    if (!thiefRescuing) return;
                    if (thiefEl) thiefEl.classList.remove('has-loot');

                    const returnedPhoto = document.createElement('div');
                    returnedPhoto.className = 'splash-thief-flying-photo';
                    returnedPhoto.style.width = '34px';
                    returnedPhoto.style.height = '34px';
                    returnedPhoto.style.transform = `translate3d(${sackX.toFixed(1)}px, ${sackY.toFixed(1)}px, 0)`;
                    returnedPhoto.innerHTML = `<img src="${photo.currentSrc || 'PhotoSteveIA.jpg'}" alt="">`;
                    document.body.appendChild(returnedPhoto);
                    tempEls.push(returnedPhoto);

                    const pullAnim = returnedPhoto.animate([
                        { transform: `translate3d(${sackX.toFixed(1)}px, ${sackY.toFixed(1)}px, 0) scale(0.9) rotate(0deg)`, opacity: 1 },
                        { transform: `translate3d(${compCx.toFixed(1)}px, ${compCy.toFixed(1)}px, 0) scale(1.18) rotate(-18deg)`, opacity: 1, offset: 0.65 },
                        { transform: `translate3d(${(photoRect.left + photoRect.width / 2 - 17).toFixed(1)}px, ${(photoRect.top + photoRect.height / 2 - 17).toFixed(1)}px, 0) scale(1.4) rotate(0deg)`, opacity: 0 }
                    ], { duration: 820, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
                    thiefAnims.push(pullAnim);
                }, 620));

                thiefTimers.push(setTimeout(() => {
                    if (!thiefRescuing || !thiefEl) return;
                    const cur = thiefEl.getBoundingClientRect();
                    const runAnim = thiefEl.animate([
                        { transform: `translate3d(${cur.left.toFixed(1)}px, ${cur.top.toFixed(1)}px, 0)`, opacity: 1 },
                        { transform: `translate3d(-170px, ${cur.top.toFixed(1)}px, 0)`, opacity: 0 }
                    ], { duration: 550, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
                    thiefAnims.push(runAnim);
                }, 780));
            }

            thiefTimers.push(setTimeout(() => {
                if (!thiefRescuing) return;
                if (bubble) {
                    bubble.textContent = en ? 'And there you go, the real Steve!' : 'Et voilà, le vrai Steve !';
                }

                const magic = document.createElement('div');
                magic.className = 'splash-thief-magic';
                magic.setAttribute('aria-hidden', 'true');
                magic.style.left = `${(photoRect.left + photoRect.width / 2 - 80).toFixed(1)}px`;
                magic.style.top = `${(photoRect.top + photoRect.height / 2 - 80).toFixed(1)}px`;
                magic.innerHTML = `
                    <svg viewBox="0 0 160 160" width="160" height="160" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="80" cy="80" r="62" stroke="#fde047" stroke-width="3" stroke-dasharray="10 8"/>
                        <path d="M80 6 L85 22 L101 27 L85 32 L80 48 L75 32 L59 27 L75 22 Z" fill="#fde047"/>
                        <path d="M132 62 L135 72 L145 75 L135 78 L132 88 L129 78 L119 75 L129 72 Z" fill="#ffffff"/>
                        <path d="M28 92 L31 102 L41 105 L31 108 L28 118 L25 108 L15 105 L25 102 Z" fill="#38bdf8"/>
                    </svg>
                `;
                document.body.appendChild(magic);
                tempEls.push(magic);

                const magicAnim = magic.animate([
                    { transform: 'scale(0.4) rotate(0deg)', opacity: 0 },
                    { transform: 'scale(1.1) rotate(90deg)', opacity: 1, offset: 0.45 },
                    { transform: 'scale(1.35) rotate(180deg)', opacity: 0 }
                ], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
                thiefAnims.push(magicAnim);

                if (drawnPhotoEl) {
                    const fadeDrawn = drawnPhotoEl.animate([
                        { transform: 'scale(1) rotate(0deg)', opacity: 1 },
                        { transform: 'scale(0.5) rotate(16deg)', opacity: 0 }
                    ], { duration: 350, easing: 'ease-in', fill: 'forwards' });
                    thiefAnims.push(fadeDrawn);
                }
                if (emptySlotEl && emptySlotEl.parentNode) {
                    emptySlotEl.remove();
                    emptySlotEl = null;
                }

                photo.classList.remove('is-thief-stolen');
                const popReal = photo.animate([
                    { transform: 'scale(0.75)', opacity: 0.4 },
                    { transform: 'scale(1.06)', opacity: 1, offset: 0.65 },
                    { transform: 'scale(1)', opacity: 1 }
                ], { duration: 500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
                thiefAnims.push(popReal);
            }, 1350));

            thiefTimers.push(setTimeout(() => {
                cleanupAllThief();
                if (bubble && !splash.classList.contains('hide')) {
                    bubble.textContent = WELCOME_MSG();
                }
            }, 3000));
        };

        const startThiefScene = () => {
            if (!canStartThiefScene()) return;
            thiefHasPlayed = true;
            thiefSceneActive = true;
            thiefHasSwapped = false;
            thiefFleeing = false;
            thiefRescuing = false;

            const en = isEn();
            const mobile = window.innerWidth <= 768;
            const thiefW = mobile ? 82 : 120;
            const thiefH = mobile ? 90 : 132;
            const photoRect = photo.getBoundingClientRect();
            const targetY = Math.max(24, photoRect.top + photoRect.height / 2 - thiefH / 2 + (mobile ? 8 : 10));
            const startX = -(thiefW * 0.42);
            const peekX = mobile ? 4 : 12;
            // Position devant le bord gauche de la photo pour que ses deux mains puissent saisir les bords
            const stealX = Math.max(peekX + 24, photoRect.left - thiefW * 0.46);
            const admireX = Math.max(peekX + 10, photoRect.left - thiefW - (mobile ? 6 : 12));

            thiefEl = createThiefElement();
            thiefBubbleEl = thiefEl.querySelector('.splash-thief-bubble');
            thiefEl.style.transform = `translate3d(${startX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
            document.body.appendChild(thiefEl);

            // 1. Dépasse du bord gauche de l'écran et regarde autour de lui (0 -> 1,4 s)
            thiefEl.classList.add('is-looking');
            const peekAnim = thiefEl.animate([
                { transform: `translate3d(${startX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`, opacity: 0.45 },
                { transform: `translate3d(${peekX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`, opacity: 1 }
            ], { duration: 500, easing: 'ease-out', fill: 'forwards' });
            thiefAnims.push(peekAnim);

            // 2. Marche pas à pas depuis le bord gauche jusqu'à la photo (1,4 s -> 5,8 s)
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing) return;
                thiefEl.classList.remove('is-looking');
                thiefEl.classList.add('is-tiptoeing');
                setThiefBubble(en ? "Shh, he's sleeping!" : 'Chut il dort !');

                const walkAnim = thiefEl.animate([
                    { transform: `translate3d(${peekX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)` },
                    { transform: `translate3d(${stealX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)` }
                ], { duration: 4400, easing: 'linear', fill: 'forwards' });
                thiefAnims.push(walkAnim);
            }, 1400));

            // 3. LE VOL (~4 s, lentement) :
            //    3a (5,8 s) : ses deux mains saisissent les bords de la photo
            let flyingPhoto = null;
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing) return;
                thiefEl.classList.remove('is-tiptoeing');
                thiefEl.classList.add('is-grabbing');
            }, 5800));

            //    3b (6,6 s) : il tire, la photo résiste, s'étire un peu, puis "pop !" elle se détache
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing) return;
                thiefEl.classList.remove('is-grabbing');
                thiefEl.classList.add('is-pulling');

                const pRect = photo.getBoundingClientRect();
                emptySlotEl = document.createElement('div');
                emptySlotEl.className = 'splash-thief-empty-slot';
                emptySlotEl.setAttribute('aria-hidden', 'true');
                emptySlotEl.textContent = '?';
                stage.appendChild(emptySlotEl);

                flyingPhoto = document.createElement('div');
                flyingPhoto.className = 'splash-thief-flying-photo';
                flyingPhoto.style.width = `${pRect.width.toFixed(1)}px`;
                flyingPhoto.style.height = `${pRect.height.toFixed(1)}px`;
                flyingPhoto.style.transform = `translate3d(${pRect.left.toFixed(1)}px, ${pRect.top.toFixed(1)}px, 0)`;
                flyingPhoto.innerHTML = `<img src="${photo.currentSrc || 'PhotoSteveIA.jpg'}" alt="">`;
                document.body.appendChild(flyingPhoto);
                tempEls.push(flyingPhoto);

                photo.classList.add('is-thief-stolen');
                photo.style.opacity = '0';
                photo.style.visibility = 'hidden';

                const tugAnim = flyingPhoto.animate([
                    { transform: `translate3d(${pRect.left.toFixed(1)}px, ${pRect.top.toFixed(1)}px, 0) scale(1, 1)` },
                    { transform: `translate3d(${(pRect.left - 8).toFixed(1)}px, ${(pRect.top + 2).toFixed(1)}px, 0) scale(1.08, 0.92)`, offset: 0.35 },
                    { transform: `translate3d(${(pRect.left - 12).toFixed(1)}px, ${(pRect.top - 2).toFixed(1)}px, 0) scale(1.12, 0.89)`, offset: 0.72 },
                    { transform: `translate3d(${(pRect.left - 18).toFixed(1)}px, ${(pRect.top - 16).toFixed(1)}px, 0) scale(0.95, 0.95)` }
                ], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' });
                thiefAnims.push(tugAnim);
            }, 6600));

            //    3c (7,7 s) : il la tient au-dessus de sa tête, bien visible ("Elle est à moi !"), cercle VIDE avec "?"
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing || !flyingPhoto) return;
                thiefEl.classList.remove('is-pulling');
                thiefEl.classList.add('is-holding-up');
                setThiefBubble(en ? "It's mine now!" : 'Elle est à moi !');

                const pRect = photo.getBoundingClientRect();
                const tRect = thiefEl.getBoundingClientRect();
                const headHoldX = tRect.left + tRect.width * 0.5 - pRect.width * 0.36;
                const headHoldY = tRect.top - pRect.height * 0.45;

                const liftAnim = flyingPhoto.animate([
                    { transform: `translate3d(${(pRect.left - 18).toFixed(1)}px, ${(pRect.top - 16).toFixed(1)}px, 0) scale(0.95)` },
                    { transform: `translate3d(${headHoldX.toFixed(1)}px, ${headHoldY.toFixed(1)}px, 0) scale(0.72)` }
                ], { duration: 520, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' });
                thiefAnims.push(liftAnim);
            }, 7700));

            //    3d (8,9 s) : il la glisse dans son sac, où un coin de la photo dépasse
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing || !flyingPhoto) return;
                thiefEl.classList.remove('is-holding-up');

                const pRect = photo.getBoundingClientRect();
                const tRect = thiefEl.getBoundingClientRect();
                const headHoldX = tRect.left + tRect.width * 0.5 - pRect.width * 0.36;
                const headHoldY = tRect.top - pRect.height * 0.45;
                const sackInX = tRect.left + tRect.width * 0.72 - pRect.width * 0.25;
                const sackInY = tRect.top + tRect.height * 0.55 - pRect.height * 0.25;

                const bagAnim = flyingPhoto.animate([
                    { transform: `translate3d(${headHoldX.toFixed(1)}px, ${headHoldY.toFixed(1)}px, 0) scale(0.72)`, opacity: 1 },
                    { transform: `translate3d(${sackInX.toFixed(1)}px, ${sackInY.toFixed(1)}px, 0) scale(0.24) rotate(18deg)`, opacity: 0 }
                ], { duration: 850, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
                thiefAnims.push(bagAnim);

                thiefTimers.push(setTimeout(() => {
                    if (!thiefSceneActive) return;
                    if (flyingPhoto && flyingPhoto.parentNode) flyingPhoto.remove();
                    flyingPhoto = null;
                    thiefEl.classList.add('has-loot');
                    thiefHasSwapped = true;
                }, 650));
            }, 8900));

            // 4. (9,8 s) Il sort sa propre photo masquée et l'accroche dans le cercle avec ses mains : "Voilà qui est mieux !"
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing) return;
                thiefHasSwapped = true;
                thiefEl.classList.add('is-hanging');
                setThiefBubble(en ? "Now that's better!" : 'Voilà qui est mieux !');

                const pRect = photo.getBoundingClientRect();
                const tRect = thiefEl.getBoundingClientRect();
                const handFromX = tRect.left + tRect.width * 0.48 - pRect.left;
                const handFromY = tRect.top + tRect.height * 0.28 - pRect.top;

                drawnPhotoEl = createDrawnPortrait();
                stage.appendChild(drawnPhotoEl);

                const hangAnim = drawnPhotoEl.animate([
                    { transform: `translate3d(${handFromX.toFixed(1)}px, ${handFromY.toFixed(1)}px, 0) scale(0.45) rotate(-14deg)`, opacity: 0.2 },
                    { transform: 'translate3d(0, 0, 0) scale(1.06) rotate(3deg)', opacity: 1, offset: 0.75 },
                    { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 }
                ], { duration: 800, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' });
                thiefAnims.push(hangAnim);

                thiefTimers.push(setTimeout(() => {
                    if (!thiefSceneActive) return;
                    if (emptySlotEl && emptySlotEl.parentNode) {
                        emptySlotEl.remove();
                        emptySlotEl = null;
                    }
                    thiefEl.classList.remove('is-hanging');
                    thiefEl.classList.add('is-winking');
                }, 800));
            }, 9800));

            // 5. (11,3 s) Il recule un peu, admire son portrait, puis s'enfuit avant que le robot ne l'attrape
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing) return;
                thiefEl.classList.remove('is-winking');
                thiefEl.classList.add('is-proud');
                const stepBackAnim = thiefEl.animate([
                    { transform: `translate3d(${stealX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)` },
                    { transform: `translate3d(${admireX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)` }
                ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
                thiefAnims.push(stepBackAnim);
            }, 11300));

            // 6. (13,8 s) Il file discrètement vers la gauche pour ne pas se faire attraper
            thiefTimers.push(setTimeout(() => {
                if (!thiefSceneActive || thiefFleeing || thiefRescuing || !thiefEl) return;
                thiefEl.classList.remove('is-proud');
                if (thiefBubbleEl) thiefBubbleEl.classList.remove('is-visible');
                const escapeAnim = thiefEl.animate([
                    { transform: `translate3d(${admireX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`, opacity: 1 },
                    { transform: `translate3d(-170px, ${targetY.toFixed(1)}px, 0)`, opacity: 0 }
                ], { duration: 750, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
                thiefAnims.push(escapeAnim);
                escapeAnim.onfinish = () => {
                    if (thiefEl && thiefEl.parentNode) thiefEl.remove();
                    thiefEl = null;
                    thiefBubbleEl = null;
                };
            }, 13800));
        };

        const scheduleThiefArrival = () => {
            if (thiefWaitTimer || thiefHasPlayed || thiefSceneActive || isReduced() || document.hidden) return;
            if (splash.classList.contains('hide') || splash.style.display === 'none') return;
            if (document.body.classList.contains('presentation-active')) return;
            thiefWaitTimer = setTimeout(() => {
                thiefWaitTimer = null;
                runWhenPhotoLoaded(startThiefScene);
            }, 8000);
        };

        const cancelThiefWait = () => {
            if (thiefWaitTimer) {
                clearTimeout(thiefWaitTimer);
                thiefWaitTimer = null;
            }
        };

        const sleepObserver = new MutationObserver(() => {
            if (companion.classList.contains('is-sleeping')) {
                scheduleThiefArrival();
            } else {
                cancelThiefWait();
            }
        });
        sleepObserver.observe(companion, { attributes: true, attributeFilter: ['class'] });

        const onUserActivityForThief = (e) => {
            cancelThiefWait();
            if (!thiefSceneActive) return;
            if (e && e.target && enterBtn && (e.target === enterBtn || enterBtn.contains(e.target))) {
                return;
            }
            if (!thiefHasSwapped) {
                fleeBeforeSwap();
            } else {
                rescueAfterSwap();
            }
        };

        ['mousemove', 'mousedown', 'keydown', 'touchstart', 'pointerdown', 'wheel', 'scroll'].forEach((evt) => {
            window.addEventListener(evt, onUserActivityForThief, { passive: true });
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelThiefWait();
                if (thiefSceneActive) {
                    forceRestoreFromThief();
                }
            }
        });

        if (isTestVoleur) {
            setTimeout(() => {
                if (thiefHasPlayed || thiefSceneActive || isReduced() || document.hidden) return;
                if (splash.classList.contains('hide') || splash.style.display === 'none') return;
                runWhenPhotoLoaded(() => {
                    companion.classList.add('is-sleeping');
                    startThiefScene();
                });
            }, 2000);
        } else if (companion.classList.contains('is-sleeping')) {
            scheduleThiefArrival();
        }
    })();

    // Décor Galaxie IA : déclenché uniquement avec la touche Espace, onde depuis le robot (2 s), étoiles en réseau de neurones,
    // carte en verre transparent, robot en casque d'astronaute, puis retour en douceur après 10 s.
    const galaxyCanvas = document.getElementById('splashGalaxyCanvas');
    let exitGalaxyTimer = null;
    let galaxyFadeOutTimer = null;
    let galaxyRaf = null;
    let galaxyRunning = false;
    let galaxyAllowShooting = false;

    const setWaveOriginFromRobot = () => {
        const spRect = splash.getBoundingClientRect();
        const rRect = companion.getBoundingClientRect();
        if (spRect.width > 0 && spRect.height > 0 && rRect.width > 0) {
            const wx = (((rRect.left + rRect.width / 2) - spRect.left) / spRect.width) * 100;
            const wy = (((rRect.top + rRect.height * 0.42) - spRect.top) / spRect.height) * 100;
            splash.style.setProperty('--wave-x', `${wx.toFixed(2)}%`);
            splash.style.setProperty('--wave-y', `${wy.toFixed(2)}%`);
        } else {
            splash.style.setProperty('--wave-x', '62%');
            splash.style.setProperty('--wave-y', '28%');
        }
    };

    const spawnGalaxyWave = (isReturn = false) => {
        if (isReduced()) return;
        const oldWave = splash.querySelector('.splash-galaxy-wave');
        if (oldWave) oldWave.remove();
        const wave = document.createElement('div');
        wave.className = isReturn ? 'splash-galaxy-wave splash-galaxy-wave--return' : 'splash-galaxy-wave';
        wave.setAttribute('aria-hidden', 'true');
        splash.appendChild(wave);
        setTimeout(() => wave.remove(), 2100);
    };

    const stopGalaxyCanvas = () => {
        galaxyRunning = false;
        galaxyAllowShooting = false;
        if (galaxyRaf) {
            cancelAnimationFrame(galaxyRaf);
            galaxyRaf = null;
        }
        window.removeEventListener('resize', resizeGalaxyCanvas);
        splash.removeEventListener('mousemove', onGalaxyMouseMove);
        splash.removeEventListener('mouseleave', onGalaxyMouseLeave);
        splash.removeEventListener('click', onGalaxySkyClick);
        gMouseX = -9999;
        gMouseY = -9999;
        if (galaxyCanvas) {
            const ctx = galaxyCanvas.getContext('2d');
            if (ctx) ctx.clearRect(0, 0, galaxyCanvas.width, galaxyCanvas.height);
        }
    };

    let gWidth = 0;
    let gHeight = 0;
    let gStars = [];
    let gDust = [];
    let gShooting = [];
    let gPulses = [];
    let gNodeFlashes = [];
    let gNextShootTs = 0;
    let gNextPulseTs = 0;
    let gMouseX = -9999;
    let gMouseY = -9999;

    const onGalaxyMouseMove = (e) => {
        const rect = splash.getBoundingClientRect();
        gMouseX = e.clientX - rect.left;
        gMouseY = e.clientY - rect.top;
    };
    const onGalaxyMouseLeave = () => {
        gMouseX = -9999;
        gMouseY = -9999;
    };
    const onGalaxySkyClick = (e) => {
        if (!splash.classList.contains('is-galaxy-mode') || isReduced()) return;
        if (e.target.closest('button, a, .splash-galaxy-tech, .splash-companion, .simple-splash-photo')) return;
        const rect = splash.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const angle = (Math.random() - 0.5) * 0.9 + 0.35;
        const speed = 13 + Math.random() * 5;
        gShooting.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            len: 120 + Math.random() * 60,
            life: 0,
            maxLife: 42,
            pal: { mid: 'rgba(125, 211, 252, ', head: 'rgba(255, 255, 255, ' }
        });
        gNodeFlashes.push({ x: cx, y: cy, life: 0, maxLife: 28, r: 24 });
    };

    function resizeGalaxyCanvas() {
        if (!galaxyCanvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        gWidth = splash.clientWidth || window.innerWidth;
        gHeight = splash.clientHeight || window.innerHeight;
        galaxyCanvas.width = Math.floor(gWidth * dpr);
        galaxyCanvas.height = Math.floor(gHeight * dpr);
        const ctx = galaxyCanvas.getContext('2d');
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const initGalaxyStars = () => {
        const starColors = ['#ffffff', '#e0f2fe', '#bae6fd', '#7dd3fc', '#93c5fd'];
        const count = Math.min(72, Math.max(46, Math.floor((gWidth * gHeight) / 22000)));
        gStars = [];
        for (let i = 0; i < count; i++) {
            gStars.push({
                x: Math.random() * gWidth,
                y: Math.random() * gHeight,
                vx: (Math.random() - 0.5) * 0.24,
                vy: (Math.random() - 0.5) * 0.24,
                r: 1.1 + Math.random() * 1.9,
                phase: Math.random() * Math.PI * 2,
                color: starColors[i % starColors.length]
            });
        }
        gShooting = [];
        gPulses = [];
        gNodeFlashes = [];
        gDust = [];
        const dustCount = Math.min(95, Math.max(55, Math.floor((gWidth * gHeight) / 16000)));
        for (let i = 0; i < dustCount; i++) {
            gDust.push({
                x: Math.random() * gWidth,
                y: Math.random() * gHeight,
                r: 0.45 + Math.random() * 0.95,
                phase: Math.random() * Math.PI * 2,
                depth: 0.4 + Math.random() * 0.8
            });
        }
    };

    const spawnSynapsePulse = () => {
        if (isReduced() || gStars.length < 2) return;
        const maxDistSq = 142 * 142;
        const i = Math.floor(Math.random() * gStars.length);
        const a = gStars[i];
        for (let tries = 0; tries < 8; tries++) {
            const j = Math.floor(Math.random() * gStars.length);
            if (i === j) continue;
            const b = gStars[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (dx * dx + dy * dy < maxDistSq) {
                gPulses.push({
                    a,
                    b,
                    t: 0,
                    speed: 0.02 + Math.random() * 0.022,
                    color: Math.random() < 0.5 ? '#7dd3fc' : '#60a5fa'
                });
                break;
            }
        }
    };

    const spawnShootingStar = () => {
        if (!galaxyAllowShooting || !gWidth || !gHeight) return;
        const palettes = [
            { mid: 'rgba(125, 211, 252, ', head: 'rgba(255, 255, 255, ' },
            { mid: 'rgba(96, 165, 250, ', head: 'rgba(240, 249, 255, ' },
            { mid: 'rgba(186, 230, 253, ', head: 'rgba(255, 255, 255, ' }
        ];
        const pal = palettes[Math.floor(Math.random() * palettes.length)];
        const fromLeft = Math.random() < 0.65;
        const startX = fromLeft ? Math.random() * gWidth * 0.55 : gWidth * (0.45 + Math.random() * 0.48);
        const startY = Math.random() * gHeight * 0.45;
        const angle = fromLeft ? (0.32 + Math.random() * 0.36) : (Math.PI - 0.32 - Math.random() * 0.36);
        const speed = 11 + Math.random() * 6;
        gShooting.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            len: 110 + Math.random() * 75,
            life: 0,
            maxLife: 44 + Math.floor(Math.random() * 20),
            pal
        });
    };

    const drawGalaxyFrame = (ts) => {
        if (!galaxyRunning || !galaxyCanvas) return;
        const ctx = galaxyCanvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, gWidth, gHeight);

        // Poussière d'étoiles profonde avec léger parallaxe souris
        const pxOffset = gMouseX > -500 ? ((gMouseX - gWidth / 2) / gWidth) * 14 : 0;
        const pyOffset = gMouseY > -500 ? ((gMouseY - gHeight / 2) / gHeight) * 14 : 0;
        for (let i = 0; i < gDust.length; i++) {
            const d = gDust[i];
            const tw = isReduced() ? 0.45 : (0.2 + 0.45 * Math.abs(Math.sin(ts * 0.0018 + d.phase)));
            ctx.globalAlpha = tw;
            ctx.fillStyle = i % 3 === 0 ? '#bae6fd' : '#ffffff';
            ctx.beginPath();
            ctx.arc(d.x - pxOffset * d.depth, d.y - pyOffset * d.depth, d.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        const maxDist = 142;
        const maxDistSq = maxDist * maxDist;

        // Mouvement doux des étoiles
        if (!isReduced()) {
            for (let i = 0; i < gStars.length; i++) {
                const s = gStars[i];
                s.x += s.vx;
                s.y += s.vy;
                if (s.x < -10) s.x = gWidth + 10;
                else if (s.x > gWidth + 10) s.x = -10;
                if (s.y < -10) s.y = gHeight + 10;
                else if (s.y > gHeight + 10) s.y = -10;
            }
        }

        // Liens en réseau de neurones entre les étoiles
        ctx.lineWidth = 1;
        for (let i = 0; i < gStars.length; i++) {
            const a = gStars[i];
            for (let j = i + 1; j < gStars.length; j++) {
                const b = gStars[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const dSq = dx * dx + dy * dy;
                if (dSq < maxDistSq) {
                    const ratio = 1 - Math.sqrt(dSq) / maxDist;
                    const pulse = 0.72 + 0.28 * Math.sin(ts * 0.0022 + i * 0.7 + j * 0.3);
                    ctx.strokeStyle = (i + j) % 3 === 0
                        ? `rgba(125, 211, 252, ${(ratio * 0.38 * pulse).toFixed(3)})`
                        : `rgba(96, 165, 250, ${(ratio * 0.34 * pulse).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }

        // Connexions interactives douces vers la souris
        if (gMouseX > -500 && gMouseY > -500) {
            const mouseDist = 165;
            const mouseDistSq = mouseDist * mouseDist;
            for (let i = 0; i < gStars.length; i++) {
                const s = gStars[i];
                const dx = s.x - gMouseX;
                const dy = s.y - gMouseY;
                const dSq = dx * dx + dy * dy;
                if (dSq < mouseDistSq) {
                    const ratio = 1 - Math.sqrt(dSq) / mouseDist;
                    ctx.strokeStyle = `rgba(125, 211, 252, ${(ratio * 0.42).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(gMouseX, gMouseY);
                    ctx.stroke();
                }
            }
        }

        // Impulsions synaptiques IA le long des connexions
        if (!isReduced()) {
            if (galaxyAllowShooting && ts >= gNextPulseTs) {
                spawnSynapsePulse();
                gNextPulseTs = ts + 450 + Math.random() * 550;
            }
            for (let i = gPulses.length - 1; i >= 0; i--) {
                const p = gPulses[i];
                p.t += p.speed;
                if (p.t >= 1) {
                    gNodeFlashes.push({ x: p.b.x, y: p.b.y, life: 0, maxLife: 22, r: 12 });
                    gPulses.splice(i, 1);
                    continue;
                }
                const px = p.a.x + (p.b.x - p.a.x) * p.t;
                const py = p.a.y + (p.b.y - p.a.y) * p.t;
                ctx.globalAlpha = Math.sin(p.t * Math.PI);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(px, py, 2.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = Math.sin(p.t * Math.PI) * 0.35;
                ctx.beginPath();
                ctx.arc(px, py, 5.2, 0, Math.PI * 2);
                ctx.fill();
            }
            for (let i = gNodeFlashes.length - 1; i >= 0; i--) {
                const f = gNodeFlashes[i];
                f.life++;
                const prog = f.life / f.maxLife;
                ctx.globalAlpha = Math.max(0, 1 - prog) * 0.7;
                ctx.strokeStyle = '#7dd3fc';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(f.x, f.y, 2 + prog * f.r, 0, Math.PI * 2);
                ctx.stroke();
                if (f.life >= f.maxLife) {
                    gNodeFlashes.splice(i, 1);
                }
            }
            ctx.globalAlpha = 1;
        }

        // Étoiles scintillantes (noeuds)
        for (let i = 0; i < gStars.length; i++) {
            const s = gStars[i];
            const twinkle = isReduced() ? 0.85 : (0.55 + 0.45 * Math.sin(ts * 0.0032 + s.phase));
            ctx.globalAlpha = twinkle;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();

            if (s.r > 2.2) {
                ctx.globalAlpha = twinkle * 0.28;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;

        // Étoiles filantes
        if (!isReduced()) {
            if (galaxyAllowShooting && ts >= gNextShootTs) {
                spawnShootingStar();
                if (Math.random() < 0.35) {
                    setTimeout(spawnShootingStar, 260);
                }
                gNextShootTs = ts + 1000 + Math.random() * 1100;
            }
            for (let i = gShooting.length - 1; i >= 0; i--) {
                const st = gShooting[i];
                st.x += st.vx;
                st.y += st.vy;
                st.life++;
                const progress = st.life / st.maxLife;
                const alpha = progress < 0.18 ? progress / 0.18 : Math.max(0, 1 - (progress - 0.18) / 0.82);
                const spd = Math.hypot(st.vx, st.vy) || 1;
                const tailX = st.x - (st.vx / spd) * st.len;
                const tailY = st.y - (st.vy / spd) * st.len;

                const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
                grad.addColorStop(0, 'rgba(167, 139, 250, 0)');
                grad.addColorStop(0.55, `${st.pal.mid}${(alpha * 0.72).toFixed(3)})`);
                grad.addColorStop(1, `${st.pal.head}${alpha.toFixed(3)})`);

                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.6;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(tailX, tailY);
                ctx.lineTo(st.x, st.y);
                ctx.stroke();

                ctx.fillStyle = `${st.pal.mid}${(alpha * 0.35).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(st.x, st.y, 4.8, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `${st.pal.head}${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(st.x, st.y, 2.2, 0, Math.PI * 2);
                ctx.fill();

                if (st.life >= st.maxLife) {
                    gShooting.splice(i, 1);
                }
            }
        }

        galaxyRaf = requestAnimationFrame(drawGalaxyFrame);
    };

    const startGalaxyCanvas = () => {
        if (!galaxyCanvas) return;
        stopGalaxyCanvas();
        resizeGalaxyCanvas();
        initGalaxyStars();
        window.addEventListener('resize', resizeGalaxyCanvas);
        splash.addEventListener('mousemove', onGalaxyMouseMove, { passive: true });
        splash.addEventListener('mouseleave', onGalaxyMouseLeave, { passive: true });
        splash.addEventListener('click', onGalaxySkyClick);
        galaxyRunning = true;
        galaxyAllowShooting = true;
        gNextShootTs = performance.now() + 450;
        setTimeout(spawnShootingStar, 850);
        setTimeout(spawnShootingStar, 1450);
        gNextPulseTs = performance.now() + 500;
        galaxyRaf = requestAnimationFrame(drawGalaxyFrame);
    };

    const miniBots = Array.from(splash.querySelectorAll('.splash-mini-bot'));
    let miniBotTimers = [];

    const placeMiniBotRandomAroundCard = (bot, idx) => {
        const card = splash.querySelector('.simple-splash-content');
        if (!card || !bot) return;
        const w = card.offsetWidth || 520;
        const h = card.offsetHeight || 420;
        const edge = Math.floor(Math.random() * 4);
        const pad = 18;
        let x = 0;
        let y = 0;
        if (edge === 0) {
            x = Math.random() * (w - 30) - 10;
            y = -pad - Math.random() * 18;
        } else if (edge === 1) {
            x = w - 22 + Math.random() * 18;
            y = Math.random() * (h - 30) - 10;
        } else if (edge === 2) {
            x = Math.random() * (w - 30) - 10;
            y = h - 22 + Math.random() * 18;
        } else {
            x = -pad - Math.random() * 18;
            y = Math.random() * (h - 30) - 10;
        }
        const rot = ((Math.random() - 0.5) * 18).toFixed(1);
        bot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot}deg)`;
    };

    const startMiniBotsRoaming = () => {
        miniBotTimers.forEach((t) => clearInterval(t));
        miniBotTimers = [];
        miniBots.forEach((bot, idx) => {
            placeMiniBotRandomAroundCard(bot, idx);
            if (!isReduced()) {
                const interval = 6200 + idx * 850 + Math.random() * 1800;
                const timer = setInterval(() => {
                    if (!splash.classList.contains('is-galaxy-mode') || splash.classList.contains('hide')) return;
                    placeMiniBotRandomAroundCard(bot, idx);
                }, interval);
                miniBotTimers.push(timer);
            }
        });
    };

    const stopMiniBotsRoaming = () => {
        miniBotTimers.forEach((t) => clearInterval(t));
        miniBotTimers = [];
    };

    const exitGalaxyMode = () => {
        if (splash.classList.contains('hide')) return;
        setWaveOriginFromRobot();
        spawnGalaxyWave(true);
        splash.classList.remove('is-galaxy-mode');
        companion.classList.remove('is-astronaut');
        stopMiniBotsRoaming();
        galaxyAllowShooting = false;
        clearTimeout(galaxyFadeOutTimer);
        galaxyFadeOutTimer = setTimeout(stopGalaxyCanvas, 2000);
        if (bubble && !companion.classList.contains('is-sleeping') && !companion.classList.contains('is-bubble-closed')) {
            bubble.textContent = isEn() ? "Back to Earth!" : "Retour sur Terre !";
            galaxyBubbleLockUntil = Date.now() + 3500;
        }
    };

    const enterGalaxyMode = () => {
        if (splash.classList.contains('hide') || splash.classList.contains('is-galaxy-mode')) return;
        setWaveOriginFromRobot();
        spawnGalaxyWave();
        splash.classList.add('is-galaxy-mode');
        companion.classList.add('is-astronaut');
        startGalaxyCanvas();
        startMiniBotsRoaming();
        if (bubble && !companion.classList.contains('is-bubble-closed')) {
            bubble.textContent = isEn() ? "New decor!" : "Nouveau décor !";
            galaxyBubbleLockUntil = Date.now() + 5000;
        }
        clearTimeout(exitGalaxyTimer);
        exitGalaxyTimer = setTimeout(exitGalaxyMode, 10000);
    };

    const onGalaxySpaceKeyDown = (e) => {
        if (e.code !== 'Space' && e.key !== ' ') return;
        if (e.repeat) return;
        if (splash.classList.contains('hide') || splash.style.display === 'none') return;
        if (document.body.classList.contains('presentation-active')) return;
        if (e.target && e.target.closest('button, a, input, textarea, select, [contenteditable]')) return;
        e.preventDefault();
        enterGalaxyMode();
    };

    const cleanupGalaxyMode = () => {
        clearTimeout(exitGalaxyTimer);
        clearTimeout(galaxyFadeOutTimer);
        stopMiniBotsRoaming();
        document.removeEventListener('keydown', onGalaxySpaceKeyDown);
        splash.removeEventListener('mousemove', onGalaxyMouseMove);
        splash.removeEventListener('mouseleave', onGalaxyMouseLeave);
        splash.removeEventListener('click', onGalaxySkyClick);
        stopGalaxyCanvas();
        splash.classList.remove('is-galaxy-mode');
        companion.classList.remove('is-astronaut');
        const oldWave = splash.querySelector('.splash-galaxy-wave');
        if (oldWave) oldWave.remove();
    };

    document.addEventListener('keydown', onGalaxySpaceKeyDown);

    // Animation interactive quand on touche / survole / clique les logos du décor Galaxie IA
    const techBadges = splash.querySelectorAll('.splash-galaxy-tech');
    const triggerTechBurst = (badge, intense = false) => {
        if (!splash.classList.contains('is-galaxy-mode') || isReduced()) return;
        const spRect = splash.getBoundingClientRect();
        const bRect = badge.getBoundingClientRect();
        const cx = bRect.left + bRect.width / 2 - spRect.left;
        const cy = bRect.top + bRect.height / 2 - spRect.top;

        // Onde lumineuse autour du logo
        const ring = document.createElement('span');
        ring.className = 'splash-tech-pulse-ring';
        ring.style.left = `${cx.toFixed(1)}px`;
        ring.style.top = `${cy.toFixed(1)}px`;
        splash.appendChild(ring);
        setTimeout(() => ring.remove(), 700);

        // Éclats d'étoiles autour du logo
        const sparkCount = intense ? 10 : 6;
        const colors = ['#7dd3fc', '#60a5fa', '#bae6fd', '#ffffff'];
        for (let i = 0; i < sparkCount; i++) {
            const sp = document.createElement('span');
            sp.className = 'splash-tech-spark';
            const ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
            const dist = (intense ? 44 : 30) + Math.random() * 20;
            const col = colors[i % colors.length];
            sp.style.left = `${cx.toFixed(1)}px`;
            sp.style.top = `${cy.toFixed(1)}px`;
            sp.style.backgroundColor = col;
            sp.style.color = col;
            sp.style.setProperty('--tx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
            sp.style.setProperty('--ty', `${(Math.sin(ang) * dist).toFixed(1)}px`);
            splash.appendChild(sp);
            setTimeout(() => sp.remove(), 680);
        }

        // Rotation 360° de l'icône
        const icon = badge.querySelector('img, svg, i');
        if (icon && typeof icon.animate === 'function') {
            icon.animate([
                { transform: 'rotate(0deg) scale(1)' },
                { transform: 'rotate(360deg) scale(1.25)', offset: 0.6 },
                { transform: 'rotate(360deg) scale(1.12)' }
            ], { duration: 580, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
        }

        if (intense) {
            badge.classList.add('is-tech-touched');
            setTimeout(() => badge.classList.remove('is-tech-touched'), 420);
        }
    };

    techBadges.forEach((badge) => {
        badge.addEventListener('mouseenter', () => triggerTechBurst(badge, false));
        badge.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerTechBurst(badge, true);
        });
    });

    // Au clic sur Entrer, il s'approche vers le visiteur en fusée avec "Youuuhouuu, c'est parti !"
    enterBtn.addEventListener('click', () => {
        cleanupGalaxyMode();
        forceRestoreFromThief();
        cancelSneeze();
        stopEnterPrepSmoke();
        clearInterval(splashHintTimer);
        const goMsg = isEn() ? "Woohoo, let's go!" : "Youuuhouuu, c'est parti !";
        if (bubble) {
            bubble.textContent = goMsg;
            bubble.style.opacity = '1';
        }
        if (isReduced()) return;

        const compRect = companion.getBoundingClientRect();
        const centerX = window.innerWidth / 2 - (compRect.left + compRect.width / 2);
        const centerY = window.innerHeight / 2 - (compRect.top + compRect.height / 2);

        // Détacher sur document.body pour que le fondu du splash ne coupe pas l'envol
        companion.style.position = 'fixed';
        companion.style.left = `${compRect.left}px`;
        companion.style.top = `${compRect.top}px`;
        companion.style.margin = '0';
        companion.style.zIndex = '100010';
        companion.style.pointerEvents = 'none';
        companion.classList.remove('is-sleeping', 'is-startled');
        companion.classList.add('is-flying-out', 'is-tickled');
        document.body.appendChild(companion);

        const bob = companion.querySelector('.splash-robot-bob');
        if (bob && !bob.querySelector('.splash-enter-rocket-flames')) {
            const flames = document.createElement('div');
            flames.className = 'splash-enter-rocket-flames';
            flames.setAttribute('aria-hidden', 'true');
            flames.innerHTML = `<svg viewBox="0 0 34 36" width="34" height="36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 35 C4 24, 4 9, 17 1 C30 9, 30 24, 17 35 Z" fill="#f97316"/>
                <path d="M17 29 C9 20, 9 10, 17 4 C25 10, 25 20, 17 29 Z" fill="#fde047"/>
                <path d="M17 22 C13 17, 13 11, 17 7 C21 11, 21 17, 17 22 Z" fill="#ffffff"/>
            </svg>`;
            bob.appendChild(flames);
        }

        // Étincelles au décollage
        const sparkCols = ['#fde047', '#ff4d4d', '#38bdf8', '#ffffff'];
        for (let i = 0; i < 10; i++) {
            const sp = document.createElement('span');
            sp.className = 'splash-enter-spark';
            const ang = (Math.PI * 2 * i) / 10;
            const dist = 36 + (i % 3) * 18;
            sp.style.left = `${(compRect.left + compRect.width / 2).toFixed(1)}px`;
            sp.style.top = `${(compRect.top + compRect.height * 0.75).toFixed(1)}px`;
            sp.style.backgroundColor = sparkCols[i % sparkCols.length];
            sp.style.setProperty('--sx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
            sp.style.setProperty('--sy', `${(Math.sin(ang) * dist + 14).toFixed(1)}px`);
            document.body.appendChild(sp);
            setTimeout(() => sp.remove(), 980);
        }

        const anim = companion.animate([
            { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 },
            { transform: 'translate3d(0, 6px, 0) scale(0.9) rotate(-4deg)', opacity: 1, offset: 0.16 },
            { transform: `translate3d(${(centerX * 0.7).toFixed(1)}px, ${(centerY * 0.7).toFixed(1)}px, 0) scale(2.05) rotate(4deg)`, opacity: 1, offset: 0.74 },
            { transform: `translate3d(${centerX.toFixed(1)}px, ${(centerY - 24).toFixed(1)}px, 0) scale(3.0) rotate(0deg)`, opacity: 0 }
        ], { duration: 2400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

        anim.onfinish = () => {
            companion.remove();
        };
    });
})();

// ============================================================================
// MINI SALLE DE CINÉMA AU SURVOL DES BOUTONS PRÉSENTATION VIDÉO
// ============================================================================
(function initMiniCinemaPreview() {
    const btns = [
        document.getElementById('splashPresentationBtn'),
        document.getElementById('heroPresentationBtn')
    ].filter(Boolean);
    if (!btns.length) return;

    const isDesktop = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const isReduced = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');
    const isEn = () => (typeof currentLang === 'string' && currentLang === 'en') || document.documentElement.lang === 'en';

    let cinemaEl = null;
    let activeBtn = null;
    let slideTimer = null;
    let closeGraceTimer = null;
    let removeTimer = null;
    let isHoveringBtn = false;
    let isHoveringCinema = false;

    const activateSplashPopcorn = () => {
        const comp = document.getElementById('splashCompanion');
        const bub = document.getElementById('splashCompanionBubble');
        if (!comp) return;
        comp.classList.remove('is-sleeping', 'is-bubble-closed');
        comp.classList.add('is-react-popcorn');
        if (bub) bub.textContent = isEn() ? 'Yesss!' : 'Yesss !';
    };

    const deactivateSplashPopcorn = () => {
        const comp = document.getElementById('splashCompanion');
        if (!comp) return;
        comp.classList.remove('is-react-popcorn');
        comp.classList.add('is-bubble-closed');
    };

    const destroyCinemaImmediate = () => {
        clearInterval(slideTimer);
        clearTimeout(closeGraceTimer);
        clearTimeout(removeTimer);
        slideTimer = null;
        if (activeBtn && activeBtn.id === 'splashPresentationBtn') {
            deactivateSplashPopcorn();
        }
        if (cinemaEl && cinemaEl.parentNode) cinemaEl.remove();
        cinemaEl = null;
        activeBtn = null;
        isHoveringBtn = false;
        isHoveringCinema = false;
    };

    const closeCinema = () => {
        if (!cinemaEl) return;
        clearInterval(slideTimer);
        slideTimer = null;
        if (activeBtn && activeBtn.id === 'splashPresentationBtn') {
            deactivateSplashPopcorn();
        }
        cinemaEl.classList.remove('is-open');
        cinemaEl.classList.add('is-closing');
        const elToRemove = cinemaEl;
        clearTimeout(removeTimer);
        removeTimer = setTimeout(() => {
            if (elToRemove && elToRemove.parentNode) elToRemove.remove();
            if (cinemaEl === elToRemove) {
                cinemaEl = null;
                activeBtn = null;
            }
        }, 400);
    };

    const scheduleClose = () => {
        clearTimeout(closeGraceTimer);
        closeGraceTimer = setTimeout(() => {
            if (!isHoveringBtn && !isHoveringCinema) {
                closeCinema();
            }
        }, 60);
    };

    const createCinemaElement = () => {
        const en = isEn();
        const el = document.createElement('div');
        el.className = 'mini-cinema-stage';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `
            <div class="mini-cinema-screen">
                <div class="mini-cinema-slides">
                    <!-- 1. Portrait -->
                    <div class="mini-cinema-slide is-active">
                        <img class="mini-cinema-portrait-img" src="PhotoSteveIA.jpg" alt="">
                        <div class="mini-cinema-slide-title">Steve ANTON NELCON</div>
                        <div class="mini-cinema-slide-sub">${en ? 'Big Data & AI Student' : 'Étudiant Big Data & IA'}</div>
                    </div>
                    <!-- 2. Carte -->
                    <div class="mini-cinema-slide">
                        <svg viewBox="0 0 180 76" width="170" height="72" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom:6px;">
                            <path d="M18 52 Q68 20 112 38 T162 24" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
                            <circle cx="18" cy="52" r="5" fill="#fde047"/>
                            <circle cx="112" cy="38" r="5" fill="#ef4444"/>
                            <circle cx="162" cy="24" r="6" fill="#22c55e" stroke="#ffffff" stroke-width="1.5"/>
                        </svg>
                        <div class="mini-cinema-slide-title">${en ? 'Paris 8 & Île-de-France' : 'Paris 8 & Île-de-France'}</div>
                        <div class="mini-cinema-slide-sub">${en ? 'Academic & Career Path' : 'Parcours & Mobilité'}</div>
                    </div>
                    <!-- 3. Thales -->
                    <div class="mini-cinema-slide">
                        <img class="mini-cinema-thales-logo" src="Thales.png" alt="">
                        <div class="mini-cinema-slide-title">Thales — ${en ? 'Apprenticeship' : 'Alternance'}</div>
                        <div class="mini-cinema-slide-sub">${en ? 'Data Engineering & AI' : 'Data Engineering & IA'}</div>
                    </div>
                    <!-- 4. Projets -->
                    <div class="mini-cinema-slide">
                        <div class="mini-cinema-proj-grid">
                            <span class="mini-cinema-proj-card">Agent IA RAG</span>
                            <span class="mini-cinema-proj-card">CNN</span>
                            <span class="mini-cinema-proj-card">Power BI</span>
                        </div>
                        <div class="mini-cinema-slide-title">${en ? 'Data & AI Projects' : 'Projets Data & IA'}</div>
                        <div class="mini-cinema-slide-sub">${en ? 'Interactive Demos' : 'Démos interactives'}</div>
                    </div>
                    <!-- 5. Contact -->
                    <div class="mini-cinema-slide">
                        <div class="mini-cinema-slide-title" style="font-size:1rem;color:#fde047;margin-bottom:4px;">${en ? "Let's Connect!" : 'Entrons en contact !'}</div>
                        <div class="mini-cinema-slide-sub">LinkedIn • GitHub • CV</div>
                    </div>
                </div>
                <div class="mini-cinema-curtain mini-cinema-curtain--left"></div>
                <div class="mini-cinema-curtain mini-cinema-curtain--right"></div>
                <div class="mini-cinema-play-btn"><i class="fa-solid fa-play"></i></div>
            </div>
            <!-- 3 petits robots assis de dos sur des fauteuils rouges -->
            <div class="mini-cinema-audience">
                <svg viewBox="0 0 280 54" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Fauteuils rouges -->
                    <rect x="28" y="24" width="48" height="28" rx="9" fill="#991b1b" stroke="#fecaca" stroke-width="1.4"/>
                    <rect x="116" y="24" width="48" height="28" rx="9" fill="#991b1b" stroke="#fecaca" stroke-width="1.4"/>
                    <rect x="204" y="24" width="48" height="28" rx="9" fill="#991b1b" stroke="#fecaca" stroke-width="1.4"/>

                    <!-- Robot 1 (gauche) : mange du pop-corn -->
                    <g>
                        <line x1="52" y1="14" x2="52" y2="8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="52" cy="7" r="2.2" fill="#ffffff"/>
                        <rect x="37" y="14" width="30" height="22" rx="8" fill="#1e293b" stroke="#ffffff" stroke-width="1.8"/>
                        <g class="mini-cinema-popcorn-arm">
                            <polygon points="62,22 74,22 72,34 64,34" fill="#ffffff" stroke="#090d16" stroke-width="1"/>
                            <rect x="65" y="22" width="3" height="12" fill="#dc2626"/>
                            <circle cx="66" cy="20" r="2.5" fill="#fde047"/>
                            <circle cx="70" cy="19.5" r="2.5" fill="#fef08a"/>
                        </g>
                    </g>

                    <!-- Robot 2 (centre) : boit à la paille -->
                    <g class="mini-cinema-straw-head">
                        <line x1="140" y1="14" x2="140" y2="8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="140" cy="7" r="2.2" fill="#ffffff"/>
                        <rect x="125" y="14" width="30" height="22" rx="8" fill="#1e293b" stroke="#ffffff" stroke-width="1.8"/>
                        <rect x="152" y="23" width="9" height="12" rx="2" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2"/>
                        <path d="M156 23 L156 17 L149 15" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>

                    <!-- Robot 3 (droite) : réagit ("Waouh !") -->
                    <g>
                        <line x1="228" y1="14" x2="228" y2="8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="228" cy="7" r="2.2" fill="#ffffff"/>
                        <rect x="213" y="14" width="30" height="22" rx="8" fill="#1e293b" stroke="#ffffff" stroke-width="1.8"/>
                        <g class="mini-cinema-wow">
                            <rect x="226" y="-4" width="48" height="18" rx="8" fill="#0f172a" stroke="#fde047" stroke-width="1.3"/>
                            <text x="250" y="8" text-anchor="middle" fill="#fde047" font-size="8.5" font-weight="800">${en ? 'Wow!' : 'Waouh !'}</text>
                        </g>
                    </g>
                </svg>
            </div>
        `;

        el.addEventListener('mouseenter', () => {
            isHoveringCinema = true;
            clearTimeout(closeGraceTimer);
        });
        el.addEventListener('mouseleave', () => {
            isHoveringCinema = false;
            scheduleClose();
        });
        el.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const targetBtn = activeBtn;
            destroyCinemaImmediate();
            if (targetBtn) targetBtn.click();
        });

        return el;
    };

    const openCinemaFor = (btn) => {
        if (!isDesktop() || document.body.classList.contains('presentation-active')) return;
        clearTimeout(closeGraceTimer);
        clearTimeout(removeTimer);

        if (cinemaEl && activeBtn === btn) {
            cinemaEl.classList.remove('is-closing');
            cinemaEl.classList.add('is-open');
            return;
        }

        destroyCinemaImmediate();
        activeBtn = btn;
        cinemaEl = createCinemaElement();
        document.body.appendChild(cinemaEl);

        const rect = btn.getBoundingClientRect();
        const stageW = 268;
        const stageH = 182;
        const left = Math.max(12, Math.min(window.innerWidth - stageW - 12, rect.left + rect.width / 2 - stageW / 2));
        let top = rect.top - 58;

        if (btn.id === 'splashPresentationBtn') {
            activateSplashPopcorn();
            const enterEl = document.getElementById('simpleEnter');
            if (enterEl) {
                const enterRect = enterEl.getBoundingClientRect();
                top = Math.max(enterRect.bottom + 8, top);
            }
        }
        top = Math.max(12, Math.min(window.innerHeight - stageH - 12, top));

        cinemaEl.style.left = `${left.toFixed(1)}px`;
        cinemaEl.style.top = `${top.toFixed(1)}px`;

        requestAnimationFrame(() => {
            if (cinemaEl) cinemaEl.classList.add('is-open');
        });

        if (!isReduced()) {
            const slides = Array.from(cinemaEl.querySelectorAll('.mini-cinema-slide'));
            let idx = 0;
            slideTimer = setInterval(() => {
                if (!cinemaEl || slides.length < 2) return;
                slides[idx].classList.remove('is-active');
                idx = (idx + 1) % slides.length;
                slides[idx].classList.add('is-active');
            }, 1600);
        }
    };

    btns.forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
            if (!isDesktop()) return;
            isHoveringBtn = true;
            openCinemaFor(btn);
        });
        btn.addEventListener('mouseleave', () => {
            if (!isDesktop()) return;
            isHoveringBtn = false;
            scheduleClose();
        });
        btn.addEventListener('click', () => {
            destroyCinemaImmediate();
        });
    });

    window.addEventListener('scroll', () => {
        if (cinemaEl) destroyCinemaImmediate();
    }, { passive: true });
    window.addEventListener('resize', () => {
        if (cinemaEl) destroyCinemaImmediate();
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cinemaEl) destroyCinemaImmediate();
    });
})();

// ============================================================================
// MENU DE NAVIGATION FLOTTANT (#floatingSectionsBtn / #floatingSectionsPanel)
// ============================================================================
(() => {
    const btn = document.getElementById('floatingSectionsBtn');
    const panel = document.getElementById('floatingSectionsPanel');
    if (!btn || !panel) return;

    const tooltip = document.getElementById('floatingSectionsTooltip');
    const links = Array.from(panel.querySelectorAll('.floating-sections-link'));
    let clickCloseTimer = null;
    const isOpen = () => !panel.classList.contains('hidden');
    const isReduced = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    const hideTooltip = () => {
        if (!tooltip) return;
        tooltip.classList.remove('is-visible');
        tooltip.setAttribute('aria-hidden', 'true');
    };

    const showTooltipFor = (link) => {
        if (!tooltip || !link) return;
        const text = link.getAttribute('data-tooltip') || link.getAttribute('aria-label') || '';
        if (!text) return;
        tooltip.textContent = text;
        const panelRect = panel.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        if (panelRect.height > 0 && linkRect.height > 0) {
            tooltip.style.top = `${Math.round(linkRect.top - panelRect.top + linkRect.height / 2)}px`;
        }
        tooltip.classList.add('is-visible');
        tooltip.setAttribute('aria-hidden', 'false');
    };

    const spawnClickFx = (link, event) => {
        if (isReduced()) return;
        link.classList.remove('is-clicked');
        void link.offsetWidth;
        link.classList.add('is-clicked');

        const rect = link.getBoundingClientRect();
        const cx = (event && typeof event.clientX === 'number' && event.clientX > 0)
            ? event.clientX - rect.left
            : rect.width / 2;
        const cy = (event && typeof event.clientY === 'number' && event.clientY > 0)
            ? event.clientY - rect.top
            : rect.height / 2;

        const ripple = document.createElement('span');
        ripple.className = 'fs-click-ripple';
        ripple.style.left = `${cx}px`;
        ripple.style.top = `${cy}px`;
        link.appendChild(ripple);
        setTimeout(() => ripple.remove(), 320);

        const angles = [-135, -75, -15, 45, 115, 165];
        angles.forEach((deg) => {
            const rad = (deg * Math.PI) / 180;
            const dist = 14 + Math.random() * 6;
            const spark = document.createElement('span');
            spark.className = 'fs-click-spark';
            spark.style.left = `${cx}px`;
            spark.style.top = `${cy}px`;
            spark.style.setProperty('--sx', `${(Math.cos(rad) * dist).toFixed(1)}px`);
            spark.style.setProperty('--sy', `${(Math.sin(rad) * dist).toFixed(1)}px`);
            link.appendChild(spark);
            setTimeout(() => spark.remove(), 320);
        });
    };

    const syncLabels = () => {
        const lang = (document.documentElement.lang || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
        const dict = (typeof translations !== 'undefined' && translations[lang]) ? translations[lang] : null;
        btn.setAttribute(
            'aria-label',
            isOpen()
                ? (lang === 'en' ? 'Close sections menu' : 'Fermer le menu des sections')
                : (lang === 'en' ? 'Open sections menu' : 'Ouvrir le menu des sections')
        );
        links.forEach((link) => {
            const key = link.getAttribute('data-translate-label');
            const label = (dict && key && dict[key]) ? dict[key] : (link.getAttribute('data-tooltip') || '');
            if (label) {
                link.setAttribute('data-tooltip', label);
                link.setAttribute('aria-label', label);
            }
        });
    };

    const setActiveSection = (sectionId) => {
        if (!sectionId) return;
        links.forEach((link) => {
            const active = link.getAttribute('data-section') === sectionId;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    };

    const openPanel = () => {
        clearTimeout(clickCloseTimer);
        panel.classList.remove('hidden');
        btn.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        syncLabels();
    };

    const closePanel = (restoreFocus = false) => {
        clearTimeout(clickCloseTimer);
        if (!isOpen()) return;
        hideTooltip();
        panel.classList.add('hidden');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        syncLabels();
        if (restoreFocus) btn.focus();
    };

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isOpen()) closePanel(false);
        else openPanel();
    });

    document.addEventListener('click', (e) => {
        if (!isOpen()) return;
        if (!panel.contains(e.target) && !btn.contains(e.target)) {
            closePanel(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen()) {
            closePanel(true);
        }
    });

    links.forEach((link) => {
        link.addEventListener('mouseenter', () => showTooltipFor(link));
        link.addEventListener('focus', () => showTooltipFor(link));
        link.addEventListener('mouseleave', hideTooltip);
        link.addEventListener('blur', hideTooltip);

        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href') || '';
            const sectionId = link.getAttribute('data-section') || href.replace('#', '');
            const label = link.getAttribute('aria-label') || link.getAttribute('data-tooltip') || '';
            setActiveSection(sectionId);
            spawnClickFx(link, e);
            clearTimeout(clickCloseTimer);
            const delay = isReduced() ? 0 : 300;
            clickCloseTimer = setTimeout(() => {
                closePanel(false);
                if (href) {
                    window.dispatchEvent(new CustomEvent('portfolio:skate', {
                        detail: { label, href }
                    }));
                }
            }, delay);
        });
    });

    const sectionEls = links
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sectionEls.length) {
        const observer = new IntersectionObserver((entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (visible && visible.target.id) {
                setActiveSection(visible.target.id);
            }
        }, { rootMargin: '-20% 0px -65% 0px', threshold: [0, 0.15, 0.4, 0.7] });

        sectionEls.forEach((sec) => observer.observe(sec));
    }

    const langBtn = document.getElementById('languageToggle');
    if (langBtn) {
        langBtn.addEventListener('click', () => setTimeout(syncLabels, 360));
    }
    syncLabels();
})();

// ============================================================================
// PASTILLE GLISSANTE DANS LA BARRE DE NAVIGATION (#navSlidingPill)
// ============================================================================
(() => {
    const nav = document.getElementById('primaryNavigation');
    const pill = document.getElementById('navSlidingPill');
    if (!nav || !pill) return;

    const links = Array.from(nav.querySelectorAll('a[href^="#"]:not(.nav-logo-wrap)'));
    if (!links.length) return;

    const getActiveLink = () =>
        links.find((a) => a.classList.contains('is-active') || a.getAttribute('aria-current') === 'location') || links[0];

    const movePillTo = (link) => {
        if (!link || window.innerWidth <= 768) {
            pill.classList.remove('is-ready');
            return;
        }
        const navRect = nav.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        if (linkRect.width <= 0 || linkRect.height <= 0) return;
        const x = linkRect.left - navRect.left;
        const y = linkRect.top - navRect.top;
        pill.style.width = `${Math.round(linkRect.width)}px`;
        pill.style.height = `${Math.round(linkRect.height)}px`;
        pill.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        pill.classList.add('is-ready');
    };

    links.forEach((link) => {
        link.addEventListener('mouseenter', () => movePillTo(link));
        link.addEventListener('focus', () => movePillTo(link));
    });

    nav.addEventListener('mouseleave', () => movePillTo(getActiveLink()));
    window.addEventListener('resize', () => movePillTo(getActiveLink()), { passive: true });
    window.addEventListener('scroll', () => movePillTo(getActiveLink()), { passive: true });

    const langBtn = document.getElementById('languageToggle');
    if (langBtn) {
        langBtn.addEventListener('click', () => setTimeout(() => movePillTo(getActiveLink()), 380));
    }

    const observer = new MutationObserver(() => movePillTo(getActiveLink()));
    links.forEach((link) => observer.observe(link, { attributes: true, attributeFilter: ['class', 'aria-current'] }));

    setTimeout(() => movePillTo(getActiveLink()), 120);
})();
