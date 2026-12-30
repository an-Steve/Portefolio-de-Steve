(() => {
    const data = window.STEVE_PRESENTATION_DATA;
    const SFX = window.STEVE_PRESENTATION_SFX;
    if (!data || !Array.isArray(data.scenes) || !data.scenes.length) return;

    const getLang = () => {
        if (typeof currentLang === 'string' && (currentLang === 'en' || currentLang === 'fr')) {
            return currentLang;
        }
        try {
            const saved = localStorage.getItem('language');
            if (saved === 'en' || saved === 'fr') return saved;
        } catch (e) {}
        return document.documentElement.lang === 'en' ? 'en' : 'fr';
    };

    const isReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.classList.contains('a11y-reduced-motion');

    const overlay = document.getElementById('stevePresentationOverlay');
    const openBtn = document.getElementById('splashPresentationBtn');
    if (!overlay || !openBtn) return;

    const stage = document.getElementById('presStage');
    const transitionStage = document.getElementById('presTransitionStage');
    const robotWrap = document.getElementById('presRobotWrap');
    const orbitLayer = document.getElementById('presOrbitLayer');
    const ribbonRain = document.getElementById('presRibbonRain');
    const robotMiniBubble = document.getElementById('presRobotMiniBubble');
    const robotEyes = robotWrap ? robotWrap.querySelector('.pres-robot-eyes') : null;
    const visualStage = document.getElementById('presVisualStage');
    const chipsEl = document.getElementById('presChips');
    const subtitleEl = document.getElementById('presSubtitle');
    const actionsEl = document.getElementById('presEndActions');
    const progressTrack = document.getElementById('presProgressTrack');
    const progressFill = document.getElementById('presProgressFill');
    const progressChapters = document.getElementById('presProgressChapters');
    const sceneCounter = document.getElementById('presSceneCounter');
    const timeCounter = document.getElementById('presTimeCounter');
    const timelineBadge = document.getElementById('presTimelineBadge');

    const closeBtn = document.getElementById('presCloseBtn');
    const prevBtn = document.getElementById('presPrevBtn');
    const playPauseBtn = document.getElementById('presPlayPauseBtn');
    const nextBtn = document.getElementById('presNextBtn');
    const replayBtn = document.getElementById('presReplayBtn');
    const soundBtn = document.getElementById('presSoundBtn');

    const downloadCvBtn = document.getElementById('presDownloadCvBtn');
    const sendEmailBtn = document.getElementById('presSendEmailBtn');
    const viewProjectsBtn = document.getElementById('presViewProjectsBtn');
    const copyLinkBtn = document.getElementById('presCopyLinkBtn');
    const enterPortfolioBtn = document.getElementById('presEnterPortfolioBtn');
    const chaptersBtn = document.getElementById('presChaptersBtn');
    const chaptersDrawer = document.getElementById('presChaptersDrawer');
    const chaptersList = document.getElementById('presChaptersList');

    const TRANSITION_MS = 2500;

    const STREAMVISION_TOOLS = [
        { name: 'HTML', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
        { name: 'CSS', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg' },
        { name: 'JavaScript', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
        { name: 'VS Code', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' },
        { name: 'Git', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' }
    ];

    const TIQTEC_TOOLS = [
        { name: 'VS Code', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' },
        { name: 'Kotlin', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg' },
        { name: 'WordPress', icon: 'fa-brands fa-wordpress' },
        { name: 'Android Studio', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/androidstudio/androidstudio-original.svg' },
        { name: 'Git', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' },
        { name: 'SQL', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg' },
        { name: 'PHP', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg' },
        { name: 'Python', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
        { name: 'Laragon', img: 'https://laragon.org/favicon.ico', fallbackIcon: 'fa-solid fa-laptop-code' },
        { name: 'WampServer', img: 'https://www.wampserver.com/favicon.ico', fallbackIcon: 'fa-solid fa-server' }
    ];

    const COMPANY_ORBIT_TOOLS = {
        6: [
            { name: 'VS Code', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' },
            { name: 'Python', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
            { name: 'C++', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg' },
            { name: 'OpenAI', icon: 'fa-solid fa-robot' },
            { name: 'Git', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' },
            { name: 'Jira', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jira/jira-original.svg' },
            { name: 'RAG', icon: 'fa-solid fa-diagram-project' },
            { name: 'MCP', icon: 'fa-solid fa-plug' },
            { name: 'Big Data', icon: 'fa-solid fa-database' },
            { name: 'IA générative', icon: 'fa-solid fa-wand-magic-sparkles' },
            { name: 'LLM', icon: 'fa-solid fa-comments' },
            { name: 'Mistral AI', icon: 'fa-solid fa-brain' }
        ],
        7: [
            { name: 'Power Platform', icon: 'fa-solid fa-layer-group' },
            { name: 'Power BI', img: 'https://upload.wikimedia.org/wikipedia/commons/c/cf/New_Power_BI_Logo.svg' },
            { name: 'Power Automate', icon: 'fa-solid fa-gears' },
            { name: 'Excel', img: 'LogoExcel.png' },
            { name: 'Copilot', icon: 'fa-brands fa-github' },
            { name: 'Base de données', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg' },
            { name: 'Python', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' }
        ],
        8: STREAMVISION_TOOLS
    };

    const escapeHtml = (str) =>
        String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

    const stripBrackets = (text) => String(text || '').replace(/\[([^\]]+)\]/g, '$1');

    const formatBracketedHtml = (text) => {
        if (!text) return '';
        return escapeHtml(text).replace(/\[([^\]]+)\]/g, '<span class="pres-hl">$1</span>');
    };

    const setSubtitleText = (text, animate = false) => {
        if (!subtitleEl) return;
        subtitleEl.classList.remove('pres-subtitle-enter');
        subtitleEl.innerHTML = formatBracketedHtml(text);
        if (animate && !isReducedMotion()) {
            void subtitleEl.offsetWidth;
            subtitleEl.classList.add('pres-subtitle-enter');
        }
    };

    const renderOrbitRing = (tools, ringClass, startIndex) => {
        const count = tools.length;
        return `
            <div class="pres-orbit-ring ${ringClass}">
                ${tools.map((tool, idx) => {
                    const angle = ((360 / count) * idx).toFixed(2);
                    const globalIdx = startIndex + idx;
                    const fallback = tool.fallbackIcon || 'fa-solid fa-code';
                    const media = tool.img
                        ? `<img src="${tool.img}" alt="${escapeHtml(tool.name)}" onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='inline-block';"><i class="${fallback}" aria-hidden="true" style="display:none"></i>`
                        : `<i class="${tool.icon}" aria-hidden="true"></i>`;
                    return `
                        <div class="pres-orbit-slot" style="--angle:${angle}deg">
                            <div class="pres-orbit-counter">
                                <div class="pres-orbit-badge" style="--tool-i:${globalIdx}">
                                    <span class="pres-orbit-icon">${media}</span>
                                    <span class="pres-orbit-name">${escapeHtml(tool.name)}</span>
                                </div>
                            </div>
                        </div>`;
                }).join('')}
            </div>`;
    };

    const buildOrbitMarkup = (tools) => {
        if (!tools || !tools.length) return '';
        if (tools.length <= 8) {
            return renderOrbitRing(tools, 'pres-orbit-ring--single', 0);
        }
        const innerCount = Math.ceil(tools.length * 0.42);
        const innerTools = tools.slice(0, innerCount);
        const outerTools = tools.slice(innerCount);
        return `
            ${renderOrbitRing(innerTools, 'pres-orbit-ring--inner', 0)}
            ${renderOrbitRing(outerTools, 'pres-orbit-ring--outer', innerCount)}
        `;
    };

    let isOpen = false;
    let isPlaying = false;
    let soundEnabled = true;
    let currentIndex = 0;
    let isInTransition = false;
    let cachedVoices = [];

    const refreshVoices = () => {
        if (!('speechSynthesis' in window)) return;
        try {
            const list = window.speechSynthesis.getVoices();
            if (list && list.length) cachedVoices = list;
        } catch (e) {}
    };
    if ('speechSynthesis' in window) {
        refreshVoices();
        if (typeof window.speechSynthesis.addEventListener === 'function') {
            window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
        } else {
            window.speechSynthesis.onvoiceschanged = refreshVoices;
        }
    }

    const pickFriendlyVoice = (lang) => {
        refreshVoices();
        if (!cachedVoices.length) return null;
        const prefix = lang === 'en' ? 'en' : 'fr';
        const matching = cachedVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
        if (!matching.length) return null;

        const scoreVoice = (v) => {
            const name = (v.name || '').toLowerCase();
            let score = 0;
            if (name.includes('natural') || name.includes('neural')) score += 100;
            if (name.includes('online')) score += 60;
            if (name.includes('google')) score += 50;
            if (name.includes('denise') || name.includes('henri') || name.includes('vivienne') || name.includes('remy')) score += 45;
            if (name.includes('thomas') || name.includes('amelie') || name.includes('audrey')) score += 35;
            if (name.includes('aria') || name.includes('jenny') || name.includes('guy')) score += 35;
            if (name.includes('eloise') || name.includes('paul')) score += 25;
            if (!v.localService) score += 20;
            if (name.includes('espeak') || name.includes('compact')) score -= 80;
            return score;
        };

        return matching.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
    };

    let elapsedInterval = null;
    let elapsedStartTs = 0;
    let elapsedAccumMs = 0;

    let transitionTimer = null;
    let voyageSafetyTimer = null;
    let digRevealTimer = null;
    let orbitSwapTimer = null;
    let typewriterTimer = null;
    let advanceTimer = null;
    let speechFallbackTimer = null;
    let speechPollTimer = null;
    let progressRafId = null;
    let sceneStartTs = 0;
    let sceneEstMs = 5000;
    let activeUtterance = null;

    const formatMs = (ms) => {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const min = Math.floor(totalSec / 60);
        const sec = totalSec % 60;
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    };

    const stopSpeech = () => {
        if (activeUtterance) {
            activeUtterance.onend = null;
            activeUtterance.onerror = null;
            activeUtterance = null;
        }
        if (SFX) SFX.setSpeaking(false);
        if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            } catch (e) {}
        }
    };

    const clearPendingTimers = () => {
        clearTimeout(transitionTimer);
        clearTimeout(voyageSafetyTimer);
        clearTimeout(digRevealTimer);
        clearTimeout(orbitSwapTimer);
        clearInterval(typewriterTimer);
        clearTimeout(advanceTimer);
        clearTimeout(speechFallbackTimer);
        clearInterval(speechPollTimer);
        if (progressRafId !== null) {
            cancelAnimationFrame(progressRafId);
            progressRafId = null;
        }
        transitionTimer = null;
        voyageSafetyTimer = null;
        digRevealTimer = null;
        orbitSwapTimer = null;
        typewriterTimer = null;
        advanceTimer = null;
        speechFallbackTimer = null;
        speechPollTimer = null;
        isInTransition = false;
        if (stage) stage.classList.remove('is-transitioning');
        if (robotMiniBubble) robotMiniBubble.hidden = true;
        if (transitionStage) {
            transitionStage.hidden = true;
            transitionStage.innerHTML = '';
            transitionStage.className = 'pres-transition-stage';
        }
        if (SFX) SFX.stopAll();
        stopSpeech();
    };

    const startElapsedClock = () => {
        clearInterval(elapsedInterval);
        elapsedStartTs = Date.now();
        const renderClock = () => {
            if (!isOpen || !isPlaying) return;
            const totalMs = elapsedAccumMs + (Date.now() - elapsedStartTs);
            if (timeCounter) timeCounter.textContent = formatMs(totalMs);
        };
        renderClock();
        elapsedInterval = setInterval(renderClock, 250);
    };

    const pauseElapsedClock = () => {
        if (elapsedStartTs) {
            elapsedAccumMs += Date.now() - elapsedStartTs;
            elapsedStartTs = 0;
        }
        clearInterval(elapsedInterval);
        elapsedInterval = null;
    };

    const getTransitionHatTheme = (sceneId) => {
        switch (sceneId) {
            case 2: return 'portrait';
            case 3: return 'explorer';
            case 4: return 'gradcap';
            case 5: return 'tophat';
            case 6: return 'headset';
            case 7: return 'tie';
            case 8: return 'coder';
            case 9: return 'hardhat';
            case 10: return 'heart';
            case 11: return 'coder';
            case 12: return 'medal';
            case 13: return 'neurons';
            case 14: return 'globe';
            case 15: return 'hobby';
            case 16: return 'tophat';
            default: return 'tie';
        }
    };

    const buildMiniBotHatMarkup = (theme) => {
        switch (theme) {
            case 'portrait':
                return `
                    <ellipse cx="32" cy="14" rx="14" ry="4.5" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.3" />
                    <line x1="32" y1="9.5" x2="34" y2="7" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
                    <rect x="44" y="38" width="15" height="11" rx="2.5" fill="#334155" stroke="#ffffff" stroke-width="1.2" />
                    <circle cx="51.5" cy="43.5" r="3.2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />`;
            case 'explorer':
                return `
                    <path d="M18 16 C18 7 46 7 46 16 Z" fill="#b45309" stroke="#fef3c7" stroke-width="1.3" />
                    <ellipse cx="32" cy="16.5" rx="20" ry="3.8" fill="#d97706" stroke="#fef3c7" stroke-width="1.2" />
                    <path d="M21 14 H43" stroke="#78350f" stroke-width="2" />`;
            case 'gradcap':
                return `
                    <polygon points="32,4 50,11 32,18 14,11" fill="#1e293b" stroke="#fde047" stroke-width="1.4" stroke-linejoin="round" />
                    <line x1="47" y1="12" x2="47" y2="20" stroke="#fde047" stroke-width="1.6" stroke-linecap="round" />
                    <circle cx="47" cy="21" r="1.8" fill="#fde047" />`;
            case 'tophat':
                return `
                    <rect x="20" y="4" width="24" height="12" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                    <rect x="20" y="12.5" width="24" height="2.8" fill="var(--pres-accent, #ef4444)" />
                    <rect x="14" y="15" width="36" height="3.2" rx="1.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.2" />`;
            case 'headset':
                return `
                    <path d="M11 30 C11 16 53 16 53 30" stroke="#38bdf8" stroke-width="2.4" fill="none" />
                    <rect x="8" y="26" width="5" height="10" rx="2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                    <rect x="51" y="26" width="5" height="10" rx="2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />`;
            case 'coder':
                return `
                    <rect x="20" y="25" width="11" height="9" rx="2.5" stroke="var(--pres-accent, #ef4444)" stroke-width="2" fill="rgba(9,13,22,0.55)" />
                    <rect x="33" y="25" width="11" height="9" rx="2.5" stroke="var(--pres-accent, #ef4444)" stroke-width="2" fill="rgba(9,13,22,0.55)" />
                    <line x1="31" y1="29.5" x2="33" y2="29.5" stroke="var(--pres-accent, #ef4444)" stroke-width="2" />`;
            case 'hardhat':
                return `
                    <path d="M14 18 C14 7 50 7 50 18 Z" fill="#facc15" stroke="#ffffff" stroke-width="1.4" />
                    <rect x="11" y="16.5" width="42" height="3.2" rx="1.5" fill="#eab308" stroke="#ffffff" stroke-width="1" />`;
            case 'heart':
                return `
                    <ellipse cx="32" cy="14.5" rx="14" ry="4.5" fill="#991b1b" stroke="#ffffff" stroke-width="1.2" />
                    <path d="M54 46 C50 42.5 50 38.5 52.5 38.5 C53.8 38.5 54.4 39.5 54.4 39.5 C54.4 39.5 55 38.5 56.3 38.5 C58.8 38.5 58.8 42.5 54 46 Z" fill="#f43f5e" stroke="#ffffff" stroke-width="0.9" />`;
            case 'medal':
                return `
                    <path d="M27 46 L32 54 L37 46" stroke="#38bdf8" stroke-width="2.2" fill="none" />
                    <circle cx="32" cy="56" r="4.2" fill="#facc15" stroke="#ffffff" stroke-width="1.2" />`;
            case 'neurons':
                return `
                    <line x1="6" y1="20" x2="18" y2="12" stroke="#ffffff" stroke-width="1.4" />
                    <line x1="46" y1="12" x2="58" y2="20" stroke="#ffffff" stroke-width="1.4" />
                    <circle cx="6" cy="20" r="2.4" fill="#ffffff" />
                    <circle cx="18" cy="12" r="2.4" fill="var(--pres-accent, #ef4444)" />
                    <circle cx="46" cy="12" r="2.4" fill="var(--pres-accent, #ef4444)" />
                    <circle cx="58" cy="20" r="2.4" fill="#ffffff" />`;
            case 'globe':
                return `
                    <ellipse cx="32" cy="14.5" rx="14" ry="4.5" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.2" />
                    <circle cx="54" cy="18" r="6" fill="#0ea5e9" stroke="#ffffff" stroke-width="1.2" />
                    <line x1="48" y1="18" x2="60" y2="18" stroke="#bae6fd" stroke-width="0.9" />`;
            case 'hobby':
                return `
                    <path d="M16 17 C16 8 48 8 48 17 Z" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.3" />
                    <path d="M46 16 H56" stroke="var(--pres-accent, #ef4444)" stroke-width="3" stroke-linecap="round" />
                    <rect x="20" y="48" width="24" height="12" rx="5" fill="#1e293b" stroke="#ffffff" stroke-width="1.3" />
                    <circle cx="38" cy="54" r="1.4" fill="#fde047" />`;
            case 'tie':
            default:
                return `
                    <polygon points="32,48 29,52 32,61 35,52" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.1" />`;
        }
    };

    const buildTransitionCardMarkup = (targetScene, lang) => {
        const title = targetScene ? (lang === 'en' ? (targetScene.cardTitleEn || targetScene.titleEn) : (targetScene.cardTitleFr || targetScene.titleFr)) : '';
        const sub = targetScene ? (lang === 'en' ? targetScene.transitionEn : targetScene.transitionFr) : '';
        const theme = getTransitionHatTheme(targetScene ? targetScene.id : 1);
        const hatMarkup = buildMiniBotHatMarkup(theme);
        const miniBotSvg = `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
                <circle cx="32" cy="6" r="2.8" fill="#ffffff" />
                <rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
                <rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" />
                <rect x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <rect x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <path d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
                ${hatMarkup}
            </svg>`;
        return `
            <div class="pres-tr-card">
                <div class="pres-tr-mini-bot mb-1" style="--mb-i:0">${miniBotSvg}<span class="pres-tr-qmark">?</span></div>
                <div class="pres-tr-mini-bot mb-2" style="--mb-i:1">${miniBotSvg}<span class="pres-tr-qmark">?</span></div>
                <div class="pres-tr-mini-bot mb-3" style="--mb-i:2">${miniBotSvg}<span class="pres-tr-qmark">?</span></div>
                <div class="pres-tr-mini-bot mb-4" style="--mb-i:3">${miniBotSvg}<span class="pres-tr-qmark">?</span></div>
                <div class="pres-tr-card-title">${escapeHtml(title)}</div>
                ${sub ? `<p class="pres-tr-card-sub">${escapeHtml(sub)}</p>` : ''}
            </div>`;
    };

    const buildTransitionMarkup = (fromId, toId) => {
        const pair = `${fromId}-${toId}`;
        switch (pair) {
            case '2-3':
                return `
                    <div class="pres-tr-box pres-tr-photo-to-pin">
                        <img src="PhotoSteveIA.jpg" alt="" class="pres-tr-photo">
                        <div class="pres-tr-pin"><i class="fa-solid fa-location-dot"></i></div>
                    </div>`;
            case '3-4':
                return `
                    <div class="pres-tr-box pres-tr-pin-to-cap">
                        <div class="pres-tr-pin-rise"><i class="fa-solid fa-location-dot"></i></div>
                        <div class="pres-tr-cap-morph"><i class="fa-solid fa-graduation-cap"></i></div>
                    </div>`;
            case '5-6':
                return `
                    <div class="pres-tr-box pres-tr-rocket-to-sea">
                        <div class="pres-tr-sky-arc">
                            <svg class="pres-tr-rocket-svg pres-tr-rocket-grand" viewBox="0 0 280 220" fill="none">
                                <g class="pres-tr-rocket-body">
                                    <path d="M140 22 C162 50 166 90 162 132 H118 C114 90 118 50 140 22 Z" fill="#f8fafc" stroke="#ffffff" stroke-width="2.5" />
                                    <path d="M140 22 C151 38 156 50 157 58 H123 C124 50 129 38 140 22 Z" class="pres-accent-fill" />
                                    <rect x="106" y="96" width="12" height="36" rx="5" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.5" />
                                    <rect x="162" y="96" width="12" height="36" rx="5" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.5" />
                                    <circle cx="140" cy="84" r="14" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
                                    <rect x="131" y="77" width="18" height="14" rx="4.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.5" />
                                    <rect x="135" y="81" width="3" height="4.5" rx="1" fill="#ffffff" />
                                    <rect x="142" y="81" width="3" height="4.5" rx="1" fill="#ffffff" />
                                    <path d="M118 112 L94 138 L118 132 Z" class="pres-accent-fill" />
                                    <path d="M162 112 L186 138 L162 132 Z" class="pres-accent-fill" />
                                    <path class="pres-rocket-flame" d="M126 134 Q140 176 154 134 Z" fill="#f97316" />
                                    <path class="pres-rocket-flame" d="M132 134 Q140 162 148 134 Z" fill="#fde047" />
                                </g>
                            </svg>
                        </div>
                        <div class="pres-tr-sea-wave">
                            <svg class="pres-tr-sea-ship-svg pres-tr-ship-grand" viewBox="0 0 260 120" fill="none">
                                <g class="pres-tr-robot-disembark">
                                    <rect x="114" y="2" width="24" height="18" rx="6" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                                    <rect x="120" y="7" width="3.5" height="4.5" rx="1.2" fill="#ffffff" />
                                    <rect x="128.5" y="7" width="3.5" height="4.5" rx="1.2" fill="#ffffff" />
                                </g>
                                <path d="M36 68 H224 L200 98 H56 Z" fill="#1e293b" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                <rect x="82" y="38" width="76" height="30" rx="5" fill="#334155" stroke="#ffffff" stroke-width="2" />
                                <rect x="104" y="20" width="32" height="18" rx="3" class="pres-accent-fill" />
                                <rect x="94" y="46" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                <rect x="116" y="46" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                <path d="M10 104 Q38 92 66 104 T122 104 T178 104 T250 104" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
                            </svg>
                        </div>
                    </div>`;
            case '6-7':
                return `
                    <div class="pres-tr-box pres-tr-dock-to-gears">
                        <div class="pres-tr-ship-dock"><i class="fa-solid fa-ship"></i></div>
                        <div class="pres-tr-conveyor"><span></span><span></span><span></span></div>
                        <div class="pres-tr-gears-wait"><i class="fa-solid fa-gear"></i></div>
                    </div>`;
            case '7-8':
                return `
                    <div class="pres-tr-box pres-tr-jump-screen">
                        <div class="pres-tr-jump-bot"><i class="fa-solid fa-robot"></i></div>
                        <div class="pres-tr-screen-portal"><i class="fa-solid fa-desktop"></i></div>
                    </div>`;
            case '8-9':
                return `
                    <div class="pres-tr-box pres-tr-drive-out">
                        <div class="pres-tr-screen-exit"><i class="fa-solid fa-desktop"></i></div>
                        <div class="pres-tr-forklift-drive"><i class="fa-solid fa-truck-ramp-box"></i></div>
                    </div>`;
            case '9-10':
                return `
                    <div class="pres-tr-box pres-tr-boxes-to-board">
                        <div class="pres-tr-stack-box b1"><i class="fa-solid fa-box"></i></div>
                        <div class="pres-tr-stack-box b2"><i class="fa-solid fa-box"></i></div>
                        <div class="pres-tr-board-appear"><i class="fa-solid fa-chalkboard-user"></i></div>
                    </div>`;
            case '10-11':
                return `
                    <div class="pres-tr-box pres-tr-chalk-to-cards">
                        <div class="pres-tr-chalk-stroke"></div>
                        <div class="pres-tr-proj-icons">
                            <i class="fa-solid fa-file-lines"></i>
                            <i class="fa-solid fa-globe"></i>
                            <i class="fa-solid fa-scale-balanced"></i>
                        </div>
                    </div>`;
            case '11-12':
                return `
                    <div class="pres-tr-box pres-tr-cards-to-medals">
                        <div class="pres-tr-morph-item m1"><i class="fa-solid fa-award"></i></div>
                        <div class="pres-tr-morph-item m2"><i class="fa-solid fa-medal"></i></div>
                        <div class="pres-tr-morph-item m3"><i class="fa-solid fa-trophy"></i></div>
                    </div>`;
            case '12-13':
                return `
                    <div class="pres-tr-box pres-tr-cards-to-medals">
                        <div class="pres-tr-morph-item m1"><i class="fa-solid fa-code"></i></div>
                        <div class="pres-tr-morph-item m2"><i class="fa-solid fa-brain"></i></div>
                        <div class="pres-tr-morph-item m3"><i class="fa-solid fa-database"></i></div>
                    </div>`;
            case '13-14':
                return `
                    <div class="pres-tr-box pres-tr-balloon-flags">
                        <div class="pres-tr-balloon-lift">
                            <i class="fa-solid fa-balloon"></i>
                            <div class="pres-tr-hanging-flags">FR · TA · EN · ES</div>
                        </div>
                    </div>`;
            case '14-15':
                return `
                    <div class="pres-tr-box pres-tr-balloon-land">
                        <div class="pres-tr-gamepad-spot"><i class="fa-solid fa-gamepad"></i></div>
                    </div>`;
            case '15-16':
                return `
                    <div class="pres-tr-box pres-tr-center-wave">
                        <div class="pres-tr-center-glow"><i class="fa-solid fa-hand-sparkles"></i></div>
                    </div>`;
            default:
                return `
                    <div class="pres-tr-box pres-tr-gentle">
                        <div class="pres-tr-dot"></div>
                    </div>`;
        }
    };

    const buildSceneVisual = (scene, lang) => {
        const transClass = `pres-trans-${scene.transition || 'rise'}`;
        switch (scene.id) {
            case 1:
                return `<div class="pres-visual ${transClass} pres-scene-1" aria-hidden="true"></div>`;
            case 2:
                return `
                    <div class="pres-visual ${transClass} pres-scene-2" aria-hidden="true">
                        <div class="pres-photo-orbit">
                            <span class="pres-orbit-tag t1"><i class="fa-solid fa-brain"></i> IA</span>
                            <span class="pres-orbit-tag t2"><i class="fa-solid fa-database"></i> Data</span>
                            <span class="pres-orbit-tag t3">01</span>
                            <span class="pres-orbit-tag t4"><i class="fa-solid fa-chart-line"></i> ML</span>
                            <div class="pres-photo-card">
                                <img src="PhotoSteveIA.jpg" alt="Steve ANTON NELCON" class="pres-photo-img">
                            </div>
                        </div>
                    </div>`;
            case 3:
                return `
                    <div class="pres-visual ${transClass} pres-scene-3" aria-hidden="true">
                        <svg class="pres-svg" viewBox="0 0 240 220" fill="none">
                            <path class="pres-france-map" d="M114 22 L145 34 L168 58 L194 68 L186 96 L196 124 L178 154 L184 180 L146 192 L118 182 L94 192 L64 176 L58 148 L34 118 L24 88 L56 76 L72 52 L96 34 Z" stroke-width="3" stroke-linejoin="round" />
                            <g class="pres-paris-pin">
                                <circle class="pres-pin-pulse" cx="122" cy="76" r="16" />
                                <path d="M122 44 C112 44 104 52 104 62 C104 74 122 92 122 92 C122 92 140 74 140 62 C140 52 132 44 122 44 Z" class="pres-accent-fill" />
                                <circle cx="122" cy="61" r="6" fill="#ffffff" />
                            </g>
                            <text x="122" y="114" text-anchor="middle" class="pres-svg-label">Paris / Île-de-France</text>
                        </svg>
                    </div>`;
            case 4:
                return `
                    <div class="pres-visual ${transClass} pres-scene-4" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg pres-svg-theater" viewBox="0 0 280 185" fill="none">
                                <!-- Fond scène et projecteur -->
                                <rect x="16" y="12" width="248" height="148" rx="12" fill="#170b18" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" />
                                <polygon points="140,14 68,146 212,146" fill="rgba(253, 224, 71, 0.12)" />
                                <!-- Rideaux rouges gauche et droite + cantonnière -->
                                <path d="M16 12 H76 C66 64 74 106 58 148 H16 Z" fill="#991b1b" stroke="#dc2626" stroke-width="1.5" />
                                <path d="M264 12 H204 C214 64 206 106 222 148 H264 Z" fill="#991b1b" stroke="#dc2626" stroke-width="1.5" />
                                <path d="M16 12 H264 V28 Q210 38 140 28 Q70 38 16 28 Z" fill="#b91c1c" />
                                <!-- Public qui applaudit en bas de scène -->
                                <g class="pres-audience">
                                    <circle cx="52" cy="140" r="7" fill="#0f172a" />
                                    <path d="M40 160 C40 148 64 148 64 160" fill="#1e293b" />
                                    <circle cx="86" cy="138" r="7.5" fill="#0f172a" />
                                    <path d="M73 160 C73 147 99 147 99 160" fill="#334155" />
                                    <circle cx="122" cy="141" r="7" fill="#0f172a" />
                                    <path d="M110 160 C110 149 134 149 134 160" fill="#1e293b" />
                                    <circle cx="158" cy="138" r="7.5" fill="#0f172a" />
                                    <path d="M145 160 C145 147 171 147 171 160" fill="#334155" />
                                    <circle cx="194" cy="141" r="7" fill="#0f172a" />
                                    <path d="M182 160 C182 149 206 149 206 160" fill="#1e293b" />
                                    <circle cx="228" cy="139" r="7" fill="#0f172a" />
                                    <path d="M216 160 C216 148 240 148 240 160" fill="#334155" />
                                </g>
                                <!-- Toque centrale sur la scène -->
                                <g class="pres-grad-cap">
                                    <polygon points="140,46 196,68 140,90 84,68" class="pres-accent-fill" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                    <path d="M108 79 V104 C108 114 172 114 172 104 V79" fill="#0f172a" stroke="#ffffff" stroke-width="2.5" />
                                    <line x1="188" y1="71" x2="188" y2="104" stroke="#fde047" stroke-width="3" stroke-linecap="round" />
                                    <circle cx="188" cy="108" r="4.5" fill="#fde047" />
                                </g>
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="univ8.png" alt="Université Paris 8">
                                    <span>Master 2 IA · Paris 8</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 5:
                return `
                    <div class="pres-visual ${transClass} pres-scene-5" aria-hidden="true">
                        <svg class="pres-svg pres-svg-rocket" viewBox="0 0 280 220" fill="none">
                            <!-- Étoiles spatiales -->
                            <g class="pres-space-stars">
                                <circle cx="38" cy="36" r="2" fill="#ffffff" />
                                <circle cx="82" cy="22" r="1.5" fill="#fde047" />
                                <circle cx="230" cy="40" r="2.2" fill="#38bdf8" />
                                <circle cx="252" cy="96" r="1.6" fill="#ffffff" />
                                <circle cx="48" cy="112" r="1.8" fill="#fde047" />
                            </g>
                            <!-- Objectif Planète / Cible CDI -->
                            <g class="pres-target-planet">
                                <circle cx="216" cy="42" r="18" class="pres-accent-fill" fill-opacity="0.25" stroke="var(--pres-accent)" stroke-width="2" />
                                <ellipse cx="216" cy="42" rx="26" ry="7" transform="rotate(-18 216 42)" stroke="#fde047" stroke-width="1.6" fill="none" />
                                <text x="216" y="45" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="800">2027</text>
                            </g>
                            <!-- Base de lancement et fumée -->
                            <rect x="74" y="176" width="132" height="8" rx="4" fill="#334155" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" />
                            <g class="pres-rocket-smoke">
                                <circle cx="116" cy="172" r="10" fill="rgba(255,255,255,0.35)" />
                                <circle cx="140" cy="170" r="13" fill="rgba(255,255,255,0.45)" />
                                <circle cx="164" cy="172" r="10" fill="rgba(255,255,255,0.35)" />
                            </g>
                            <!-- Fusée multi-étages avec boosters -->
                            <g class="pres-rocket">
                                <path d="M140 22 C162 50 166 90 162 132 H118 C114 90 118 50 140 22 Z" fill="#f8fafc" stroke="#ffffff" stroke-width="2.5" />
                                <path d="M140 22 C151 38 156 50 157 58 H123 C124 50 129 38 140 22 Z" class="pres-accent-fill" />
                                <rect x="106" y="96" width="12" height="36" rx="5" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.5" />
                                <rect x="162" y="96" width="12" height="36" rx="5" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.5" />
                                <circle cx="140" cy="84" r="12" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
                                <circle cx="140" cy="84" r="5" fill="#38bdf8" fill-opacity="0.45" />
                                <path d="M118 112 L94 138 L118 132 Z" class="pres-accent-fill" />
                                <path d="M162 112 L186 138 L162 132 Z" class="pres-accent-fill" />
                                <path class="pres-rocket-flame" d="M126 134 Q140 176 154 134 Z" fill="#f97316" />
                                <path class="pres-rocket-flame" d="M132 134 Q140 162 148 134 Z" fill="#fde047" />
                            </g>
                            <text x="140" y="206" text-anchor="middle" class="pres-svg-label">Objectif CDI · Octobre 2027</text>
                        </svg>
                    </div>`;
            case 6: {
                const missions = (lang === 'en' ? scene.missionsEn : scene.missionsFr) || [];
                return `
                    <div class="pres-visual ${transClass} pres-scene-6" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 280 170" fill="none">
                                <g class="pres-radar">
                                    <circle cx="212" cy="52" r="34" stroke="rgba(56,189,248,0.28)" stroke-width="2" />
                                    <circle cx="212" cy="52" r="20" stroke="rgba(56,189,248,0.38)" stroke-width="1.6" />
                                    <circle cx="212" cy="52" r="4" class="pres-accent-fill" />
                                    <circle class="pres-radar-blip" cx="226" cy="38" r="3.5" fill="#fde047" />
                                    <line class="pres-radar-sweep" x1="212" y1="52" x2="212" y2="18" stroke-width="3" stroke-linecap="round" />
                                </g>
                                <g class="pres-ship">
                                    <path d="M26 116 H222 L198 144 H44 Z" fill="#1e293b" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                    <path d="M40 124 H206" stroke="rgba(56,189,248,0.5)" stroke-width="2" stroke-linecap="round" />
                                    <rect x="64" y="84" width="84" height="32" rx="5" fill="#334155" stroke="#ffffff" stroke-width="2" />
                                    <rect x="88" y="62" width="40" height="22" rx="3.5" class="pres-accent-fill" stroke="#ffffff" stroke-width="1.5" />
                                    <line x1="108" y1="62" x2="108" y2="42" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                                    <circle cx="108" cy="40" r="3.5" fill="#38bdf8" />
                                    <rect x="74" y="92" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                    <rect x="94" y="92" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                    <rect x="114" y="92" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                </g>
                                <path class="pres-waves" d="M14 148 Q38 138 62 148 T110 148 T158 148 T206 148 T264 148" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
                                <path class="pres-waves-back" d="M20 158 Q46 150 72 158 T124 158 T176 158 T228 158 T268 158" stroke="rgba(186,230,253,0.5)" stroke-width="2" stroke-linecap="round" />
                            </svg>
                            <div class="pres-mission-list">
                                ${missions.map((m, idx) => `<div class="pres-mission-item" style="--m-i:${idx}"><i class="fa-solid fa-check"></i><span>${m}</span></div>`).join('')}
                            </div>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="Thales.png" alt="Thales">
                                    <span>Thales · Data &amp; IA</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            }
            case 7: {
                const missions = (lang === 'en' ? scene.missionsEn : scene.missionsFr) || [];
                return `
                    <div class="pres-visual ${transClass} pres-scene-7" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 260 155" fill="none">
                                <!-- Flux Data & IA -->
                                <path class="pres-workflow-line" d="M36 128 H224" stroke="rgba(56,189,248,0.45)" stroke-width="3" stroke-dasharray="6 5" />
                                <circle class="pres-workflow-pulse" cx="44" cy="128" r="5" fill="#fde047" />
                                <!-- 3 engrenages imbriqués -->
                                <g class="pres-gear pres-gear-1">
                                    <circle cx="88" cy="66" r="28" class="pres-accent-stroke" stroke-width="10" stroke-dasharray="11 7" />
                                    <circle cx="88" cy="66" r="14" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                </g>
                                <g class="pres-gear pres-gear-2">
                                    <circle cx="146" cy="86" r="22" stroke="#ffffff" stroke-width="8" stroke-dasharray="9 6" />
                                    <circle cx="146" cy="86" r="9" class="pres-accent-fill" />
                                </g>
                                <g class="pres-gear pres-gear-3">
                                    <circle cx="192" cy="54" r="16" stroke="#38bdf8" stroke-width="7" stroke-dasharray="8 5" />
                                    <circle cx="192" cy="54" r="7" fill="#0f172a" stroke="#ffffff" stroke-width="2" />
                                </g>
                            </svg>
                            <div class="pres-mission-list">
                                ${missions.map((m, idx) => `<div class="pres-mission-item" style="--m-i:${idx}"><i class="fa-solid fa-bolt"></i><span>${m}</span></div>`).join('')}
                            </div>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="capgemini.png" alt="Capgemini">
                                    <span>Capgemini · 2026</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            }
            case 8:
                return `
                    <div class="pres-visual ${transClass} pres-scene-8" aria-hidden="true">
                        <div class="pres-stage-stack pres-scene-8-pc">
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 260 165" fill="none">
                                <!-- Écran TV d'affichage dynamique (StreamVision · JO 2024) -->
                                <rect x="26" y="16" width="208" height="108" rx="10" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                <rect x="36" y="26" width="188" height="88" rx="5" fill="#172554" />
                                <!-- Bandeau LIVE JO 2024 -->
                                <rect x="44" y="33" width="44" height="15" rx="4" fill="#ef4444" />
                                <text x="66" y="44" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800">LIVE</text>
                                <text x="158" y="44" text-anchor="middle" fill="#fde047" font-size="10" font-weight="800">PARIS 2024</text>
                                <!-- Compte à rebours central -->
                                <rect x="48" y="55" width="164" height="32" rx="6" fill="rgba(15, 23, 42, 0.78)" stroke="#38bdf8" stroke-width="1.5" />
                                <text x="130" y="76" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800" letter-spacing="1.5">00 : 24 : 15</text>
                                <!-- Barre ticker en bas de l'écran -->
                                <rect x="44" y="94" width="172" height="12" rx="3" fill="rgba(56, 189, 248, 0.22)" />
                                <line class="pres-code-line" x1="52" y1="100" x2="188" y2="100" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
                                <!-- Pied TV -->
                                <line x1="130" y1="124" x2="130" y2="138" stroke="#ffffff" stroke-width="4" />
                                <line x1="94" y1="138" x2="166" y2="138" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="streamvision.jpg" alt="StreamVision">
                                    <span>BTS · StreamVision</span>
                                </div>
                            </div>
                        </div>
                        <div class="pres-stage-stack pres-scene-8-devices" hidden>
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 300 165" fill="none">
                                <!-- PC Portable (Site Web WordPress) -->
                                <rect x="14" y="24" width="132" height="82" rx="6" fill="#0f172a" stroke="#ffffff" stroke-width="2.4" />
                                <rect x="22" y="32" width="116" height="66" rx="3" fill="#1e293b" />
                                <rect x="26" y="36" width="108" height="12" rx="2" fill="#38bdf8" fill-opacity="0.28" />
                                <text x="34" y="45" fill="#ffffff" font-size="7.5" font-weight="800">WEB · WP</text>
                                <rect x="26" y="52" width="50" height="40" rx="3" class="pres-accent-fill" fill-opacity="0.82" />
                                <rect x="82" y="52" width="52" height="17" rx="3" fill="rgba(255,255,255,0.16)" />
                                <rect x="82" y="74" width="52" height="18" rx="3" fill="rgba(56,189,248,0.28)" />
                                <!-- Base clavier du PC portable -->
                                <path d="M4 108 H156 L148 118 H12 Z" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round" />
                                <rect x="64" y="111" width="32" height="4" rx="1.5" fill="#475569" />

                                <!-- Tablette (Interface & Base SQL) -->
                                <rect x="166" y="26" width="70" height="94" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2.4" />
                                <rect x="173" y="34" width="56" height="76" rx="3" fill="#1e293b" />
                                <rect x="178" y="40" width="46" height="14" rx="2.5" fill="#38bdf8" fill-opacity="0.35" />
                                <rect x="180" y="60" width="10" height="24" rx="2" class="pres-accent-fill" />
                                <rect x="195" y="66" width="10" height="18" rx="2" fill="#38bdf8" />
                                <rect x="210" y="56" width="10" height="28" rx="2" fill="#fde047" />
                                <line x1="178" y1="94" x2="222" y2="94" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
                                <line x1="178" y1="102" x2="212" y2="102" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" />
                                <circle cx="201" cy="115" r="2.2" fill="#94a3b8" />

                                <!-- Smartphone Android (App Kotlin) -->
                                <rect x="248" y="46" width="40" height="74" rx="8" fill="#0f172a" stroke="#22c55e" stroke-width="2.2" />
                                <rect x="253" y="54" width="30" height="56" rx="3" fill="#1e293b" />
                                <rect x="256" y="57" width="24" height="10" rx="2" fill="#22c55e" fill-opacity="0.85" />
                                <text x="268" y="64.5" text-anchor="middle" fill="#090d16" font-size="6.5" font-weight="900">APP</text>
                                <rect x="257" y="72" width="22" height="14" rx="3" class="pres-accent-fill" />
                                <line x1="257" y1="93" x2="279" y2="93" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                                <line x1="257" y1="100" x2="274" y2="100" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" />
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="Tiq tec.png" alt="TiqTec">
                                    <span>Licence 3 · TiqTec</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 9:
                return `
                    <div class="pres-visual ${transClass} pres-scene-9" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg" viewBox="0 0 260 178" fill="none">
                                <defs>
                                    <clipPath id="presSkyClip">
                                        <rect x="18" y="10" width="224" height="92" rx="14" />
                                    </clipPath>
                                </defs>
                                <g clip-path="url(#presSkyClip)">
                                    <rect class="pres-sky-dusk" x="18" y="10" width="224" height="92" fill="#ea580c" />
                                    <rect class="pres-sky-night" x="18" y="10" width="224" height="92" fill="#0f172a" />
                                    <circle class="pres-sun-set" cx="76" cy="54" r="16" fill="#fbbf24" />
                                    <g class="pres-stars">
                                        <circle cx="48" cy="28" r="1.8" fill="#ffffff" />
                                        <circle cx="106" cy="24" r="1.5" fill="#fde047" />
                                        <circle cx="144" cy="36" r="2" fill="#ffffff" />
                                        <circle cx="218" cy="26" r="1.6" fill="#ffffff" />
                                        <circle cx="182" cy="20" r="1.4" fill="#fde047" />
                                    </g>
                                    <g class="pres-moon-rise">
                                        <circle cx="192" cy="44" r="14" fill="#fef08a" />
                                        <circle cx="198" cy="40" r="12" fill="#0f172a" />
                                    </g>
                                </g>
                                <rect x="18" y="10" width="224" height="92" rx="14" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" />
                                <g class="pres-forklift">
                                    <rect x="54" y="102" width="66" height="38" rx="6" class="pres-accent-fill" stroke="#ffffff" stroke-width="2.5" />
                                    <path d="M68 102 V72 H108 L118 102" stroke="#ffffff" stroke-width="3" fill="rgba(255,255,255,0.08)" />
                                    <!-- Robot conducteur dans le chariot -->
                                    <g class="pres-forklift-driver">
                                        <rect x="78" y="80" width="18" height="14" rx="5" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" />
                                        <rect x="82" y="84" width="3" height="4" rx="1" fill="#ffffff" />
                                        <rect x="89" y="84" width="3" height="4" rx="1" fill="#ffffff" />
                                        <path d="M78 81 C78 75 96 75 96 81 Z" fill="#facc15" />
                                    </g>
                                    <rect x="134" y="56" width="6" height="88" rx="2" fill="#e2e8f0" />
                                    <path d="M140 132 H190" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" />
                                    <!-- Plusieurs cartons empilés sur les fourches -->
                                    <g class="pres-pallet-box">
                                        <rect x="144" y="106" width="24" height="22" rx="2.5" fill="#d97706" stroke="#ffffff" stroke-width="1.6" />
                                        <line x1="156" y1="106" x2="156" y2="114" stroke="#fef3c7" stroke-width="2.5" />
                                        <rect x="168" y="108" width="20" height="20" rx="2.5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.6" />
                                        <line x1="178" y1="108" x2="178" y2="115" stroke="#fef3c7" stroke-width="2.2" />
                                        <rect x="150" y="84" width="26" height="22" rx="2.5" fill="#fbbf24" stroke="#ffffff" stroke-width="1.6" />
                                        <line x1="163" y1="84" x2="163" y2="92" stroke="#fef3c7" stroke-width="2.5" />
                                    </g>
                                    <circle cx="70" cy="146" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                    <circle cx="110" cy="146" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                </g>
                                <!-- Pile de cartons sur palette à droite -->
                                <g class="pres-warehouse-boxes">
                                    <rect x="198" y="148" width="48" height="6" rx="1.5" fill="#92400e" stroke="#fde68a" stroke-width="1" />
                                    <rect x="200" y="126" width="22" height="22" rx="2.5" fill="#b45309" stroke="#ffffff" stroke-width="1.5" />
                                    <line x1="211" y1="126" x2="211" y2="133" stroke="#fef3c7" stroke-width="2" />
                                    <rect x="222" y="128" width="22" height="20" rx="2.5" fill="#d97706" stroke="#ffffff" stroke-width="1.5" />
                                    <line x1="233" y1="128" x2="233" y2="134" stroke="#fef3c7" stroke-width="2" />
                                    <rect x="208" y="106" width="24" height="20" rx="2.5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5" />
                                    <line x1="220" y1="106" x2="220" y2="112" stroke="#fef3c7" stroke-width="2" />
                                </g>
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="carrefour.jpg" alt="Carrefour">
                                    <span>Carrefour · Samedis soir</span>
                                </div>
                                <div class="pres-logo-pill">
                                    <img src="caces.png" alt="CACES">
                                    <span>CACES 2022</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 10:
                return `
                    <div class="pres-visual ${transClass} pres-scene-10" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg" viewBox="0 0 250 170" fill="none">
                                <rect x="44" y="18" width="162" height="84" rx="8" fill="#14532d" stroke="#d97706" stroke-width="5" />
                                <line class="pres-chalk-line" x1="68" y1="44" x2="148" y2="44" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" />
                                <line class="pres-chalk-line" x1="68" y1="64" x2="180" y2="64" stroke="rgba(255,255,255,0.75)" stroke-width="3" stroke-linecap="round" />
                                <line class="pres-chalk-line" x1="68" y1="82" x2="128" y2="82" stroke="rgba(255,255,255,0.65)" stroke-width="3" stroke-linecap="round" />
                                <g class="pres-students">
                                    <circle cx="76" cy="124" r="10" fill="#fde047" />
                                    <path d="M62 148 C62 136 90 136 90 148" class="pres-accent-fill" />
                                    <circle cx="125" cy="120" r="11" fill="#ffffff" />
                                    <path d="M109 148 C109 134 141 134 141 148" class="pres-accent-fill" />
                                    <circle cx="174" cy="124" r="10" fill="#38bdf8" />
                                    <path d="M160 148 C160 136 188 136 188 148" class="pres-accent-fill" />
                                </g>
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="diocese.png" alt="Diocèse de Saint-Denis">
                                    <span>${lang === 'en' ? 'Youth Leader · Since 2024' : 'Animateur · Depuis 2024'}</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 11: {
                const projs = lang === 'en' ? scene.projectsEn : scene.projectsFr;
                const icons = ['fa-file-lines', 'fa-globe', 'fa-scale-balanced', 'fa-heart-pulse', 'fa-face-smile', 'fa-chart-line'];
                const thumbs = ['AnalyseCV-Steve.png', 'DashboardAstronomie.png', '', 'DashboardSanté.png', 'cnn.png', ''];
                return `
                    <div class="pres-visual ${transClass} pres-scene-11" aria-hidden="true">
                        <div class="pres-project-cards pres-project-grid-6">
                            ${projs.map((p, idx) => `
                                <div class="pres-project-card" style="--card-i: ${idx}">
                                    ${thumbs[idx]
                                        ? `<div class="pres-project-thumb"><img src="${thumbs[idx]}" alt="${p.name}"></div>`
                                        : `<div class="pres-project-thumb pres-project-thumb-icon"><i class="fa-solid ${icons[idx]}"></i></div>`
                                    }
                                    <span class="pres-project-title">${p.name}</span>
                                    <small class="pres-project-tag">${p.tag}</small>
                                </div>
                            `).join('')}
                        </div>
                    </div>`;
            }
            case 12:
                return `
                    <div class="pres-visual ${transClass} pres-scene-12" aria-hidden="true">
                        <div class="pres-medals pres-medals-6">
                            <div class="pres-medal" style="--medal-i: 0">
                                <div class="pres-medal-disc"><img src="AgentIA.png" alt="Agent IA" class="pres-medal-img"></div>
                                <span>Agent IA</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 1">
                                <div class="pres-medal-disc"><i class="fa-solid fa-award"></i></div>
                                <span>Claude</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 2">
                                <div class="pres-medal-disc"><img src="Power BI.png" alt="Power BI" class="pres-medal-img"></div>
                                <span>Power BI</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 3">
                                <div class="pres-medal-disc"><img src="toiec.png" alt="TOEIC" class="pres-medal-img"></div>
                                <span>TOEIC</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 4">
                                <div class="pres-medal-disc"><img src="cambridge_ket.png" alt="Cambridge KET" class="pres-medal-img"></div>
                                <span>Cambridge KET</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 5">
                                <div class="pres-medal-disc"><i class="fa-solid fa-shield-heart"></i></div>
                                <span>${lang === 'en' ? 'Child Protection' : "Protéger l'enfance"}</span>
                            </div>
                        </div>
                    </div>`;
            case 13:
                return `
                    <div class="pres-visual ${transClass} pres-scene-13-skills" aria-hidden="true">
                        <div class="pres-skills-grid pres-skills-grid-9">
                            <div class="pres-skill-card" style="--sk-i: 0">
                                <i class="fa-solid fa-laptop-code"></i>
                                <span>VS Code (IDE)</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 1">
                                <i class="fa-brands fa-linux"></i>
                                <span>Windows &amp; Linux</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 2">
                                <i class="fa-brands fa-python"></i>
                                <span>Python &amp; C++</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 3">
                                <i class="fa-solid fa-code"></i>
                                <span>HTML · CSS · JS</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 4">
                                <i class="fa-solid fa-robot"></i>
                                <span>RAG · LLM · MCP</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 5">
                                <i class="fa-solid fa-brain"></i>
                                <span>ML &amp; Deep Learning</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 6">
                                <i class="fa-solid fa-chart-pie"></i>
                                <span>Power BI &amp; Tableau Public</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 7">
                                <i class="fa-solid fa-database"></i>
                                <span>SQL &amp; Power Platform</span>
                            </div>
                            <div class="pres-skill-card" style="--sk-i: 8">
                                <i class="fa-solid fa-diagram-project"></i>
                                <span>Jira · Gantt · Git</span>
                            </div>
                        </div>
                    </div>`;
            case 14:
                return `
                    <div class="pres-visual ${transClass} pres-scene-13" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <div class="pres-lang-greetings">
                                <span class="pres-greet-pill" style="--g-i: 0">Bonjour !</span>
                                <span class="pres-greet-pill" style="--g-i: 1">Vanakkam !</span>
                                <span class="pres-greet-pill" style="--g-i: 2">Hello !</span>
                                <span class="pres-greet-pill" style="--g-i: 3">¡Hola!</span>
                            </div>
                            <div class="pres-flags">
                                <div class="pres-flag-card" style="--flag-i: 0; --lvl: 100%">
                                    <svg class="pres-country-flag" viewBox="0 0 36 24" aria-hidden="true">
                                        <rect width="12" height="24" x="0" fill="#2563eb"/>
                                        <rect width="12" height="24" x="12" fill="#ffffff"/>
                                        <rect width="12" height="24" x="24" fill="#dc2626"/>
                                    </svg>
                                    <div class="pres-flag-info">
                                        <span>${lang === 'en' ? 'French (Native)' : 'Français (Natif)'}</span>
                                        <div class="pres-flag-gauge"><span></span></div>
                                    </div>
                                </div>
                                <div class="pres-flag-card" style="--flag-i: 1; --lvl: 100%">
                                    <svg class="pres-country-flag" viewBox="0 0 36 24" aria-hidden="true">
                                        <rect width="36" height="24" fill="#facc15"/>
                                        <rect x="2" y="2" width="5" height="20" fill="#15803d"/>
                                        <rect x="7" y="2" width="5" height="20" fill="#ea580c"/>
                                        <rect x="13.5" y="2" width="20.5" height="20" fill="#991b1b"/>
                                        <circle cx="24" cy="12" r="4.5" fill="#facc15"/>
                                    </svg>
                                    <div class="pres-flag-info">
                                        <span>${lang === 'en' ? 'Tamil (Native)' : 'Tamoul (Natif)'}</span>
                                        <div class="pres-flag-gauge"><span></span></div>
                                    </div>
                                </div>
                                <div class="pres-flag-card" style="--flag-i: 2; --lvl: 65%">
                                    <svg class="pres-country-flag" viewBox="0 0 36 24" aria-hidden="true">
                                        <rect width="36" height="24" fill="#1e3a8a"/>
                                        <path d="M0 0 L36 24 M36 0 L0 24" stroke="#ffffff" stroke-width="4"/>
                                        <path d="M0 0 L36 24 M36 0 L0 24" stroke="#dc2626" stroke-width="2"/>
                                        <path d="M18 0 V24 M0 12 H36" stroke="#ffffff" stroke-width="6"/>
                                        <path d="M18 0 V24 M0 12 H36" stroke="#dc2626" stroke-width="3.5"/>
                                    </svg>
                                    <div class="pres-flag-info">
                                        <span>${lang === 'en' ? 'English B1' : 'Anglais B1'}</span>
                                        <div class="pres-flag-gauge"><span></span></div>
                                    </div>
                                </div>
                                <div class="pres-flag-card" style="--flag-i: 3; --lvl: 30%">
                                    <svg class="pres-country-flag" viewBox="0 0 36 24" aria-hidden="true">
                                        <rect width="36" height="6" y="0" fill="#dc2626"/>
                                        <rect width="36" height="12" y="6" fill="#facc15"/>
                                        <rect width="36" height="6" y="18" fill="#dc2626"/>
                                    </svg>
                                    <div class="pres-flag-info">
                                        <span>${lang === 'en' ? 'Spanish A1' : 'Espagnol A1'}</span>
                                        <div class="pres-flag-gauge"><span></span></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 15:
                return `
                    <div class="pres-visual ${transClass} pres-scene-14" aria-hidden="true">
                        <svg class="pres-svg pres-svg-hobby" viewBox="0 0 320 205" fill="none">
                            <!-- Court de tennis en arrière-plan -->
                            <rect x="20" y="14" width="280" height="96" rx="12" fill="rgba(21, 128, 61, 0.38)" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" />
                            <line x1="160" y1="18" x2="160" y2="106" stroke="rgba(255,255,255,0.65)" stroke-width="2.5" stroke-dasharray="4 3" />
                            <!-- Joueur robot gauche -->
                            <g class="pres-tennis-p1">
                                <rect x="40" y="54" width="22" height="17" rx="6" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" />
                                <rect x="45" y="59" width="4" height="5" rx="1.5" fill="#ffffff" />
                                <rect x="53" y="59" width="4" height="5" rx="1.5" fill="#ffffff" />
                                <ellipse class="pres-racket-swing-l" cx="72" cy="56" rx="8" ry="12" transform="rotate(20 72 56)" fill="rgba(255,255,255,0.12)" stroke="#fde047" stroke-width="2" />
                            </g>
                            <!-- Joueur robot adversaire droite -->
                            <g class="pres-tennis-p2">
                                <rect x="258" y="54" width="22" height="17" rx="6" fill="#334155" stroke="#38bdf8" stroke-width="1.6" />
                                <rect x="263" y="59" width="4" height="5" rx="1.5" fill="#38bdf8" />
                                <rect x="271" y="59" width="4" height="5" rx="1.5" fill="#38bdf8" />
                                <ellipse class="pres-racket-swing-r" cx="248" cy="56" rx="8" ry="12" transform="rotate(-20 248 56)" fill="rgba(255,255,255,0.12)" stroke="#38bdf8" stroke-width="2" />
                            </g>
                            <!-- Balle de tennis qui rebondit entre les deux robots -->
                            <circle class="pres-tennis-ball" cx="82" cy="54" r="5.5" fill="#bef264" stroke="#ffffff" stroke-width="1.2" />

                            <!-- Piste Mario Kart améliorée au premier plan -->
                            <defs>
                                <clipPath id="presKartTrackClip">
                                    <rect x="20" y="118" width="280" height="62" rx="12" />
                                </clipPath>
                            </defs>
                            <g clip-path="url(#presKartTrackClip)">
                                <rect x="20" y="118" width="280" height="62" fill="#1e293b" />
                                <!-- Bordures rouge et blanc façon circuit -->
                                <rect x="20" y="118" width="280" height="5" fill="#ef4444" />
                                <path d="M20 120.5 H300" stroke="#ffffff" stroke-width="5" stroke-dasharray="14 14" />
                                <rect x="20" y="175" width="280" height="5" fill="#ef4444" />
                                <path d="M20 177.5 H300" stroke="#ffffff" stroke-width="5" stroke-dasharray="14 14" />
                                <!-- Ligne médiane -->
                                <line x1="26" y1="149" x2="270" y2="149" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-dasharray="10 8" />
                                <!-- Accélérateur Turbo (chevrons) -->
                                <path d="M128 131 L136 137 L128 143 M137 131 L145 137 L137 143" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                                <path d="M188 156 L196 162 L188 168 M197 156 L205 162 L197 168" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                                <!-- Boîte Objet "?" -->
                                <g transform="translate(222 128)">
                                    <rect width="14" height="14" rx="3" fill="#facc15" stroke="#ffffff" stroke-width="1.3" />
                                    <text x="7" y="11" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="900">?</text>
                                </g>
                                <!-- Ligne d'arrivée à damier -->
                                <rect x="276" y="123" width="6" height="52" fill="#ffffff" />
                                <rect x="282" y="123" width="6" height="52" fill="#090d16" />
                                <path d="M279 123 V175" stroke="#090d16" stroke-width="6" stroke-dasharray="6.5 6.5" />
                                <path d="M285 129.5 V175" stroke="#ffffff" stroke-width="6" stroke-dasharray="6.5 6.5" />
                                <!-- Kart 1 (rouge + aileron + flamme turbo + casquette) -->
                                <g class="pres-kart-1">
                                    <path d="M26 135 Q18 137 26 139 L34 137 Z" fill="#f97316" />
                                    <path d="M29 135.5 Q24 137 29 138.5 L34 137 Z" fill="#fde047" />
                                    <rect x="33" y="127" width="4" height="10" rx="1" fill="#991b1b" stroke="#ffffff" stroke-width="0.9" />
                                    <path d="M36 131 H66 L74 136 V142 H36 Z" fill="#ef4444" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round" />
                                    <rect x="46" y="122" width="13" height="10" rx="3.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.1" />
                                    <path d="M46 123 C46 118 59 118 59 123 Z" fill="#ef4444" stroke="#ffffff" stroke-width="0.9" />
                                    <rect x="49" y="125" width="2.5" height="3" rx="0.8" fill="#ffffff" />
                                    <rect x="54" y="125" width="2.5" height="3" rx="0.8" fill="#ffffff" />
                                    <circle cx="43" cy="143" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.3" />
                                    <circle cx="65" cy="143" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.3" />
                                </g>
                                <!-- Kart 2 (bleu/or + aileron + flamme) -->
                                <g class="pres-kart-2">
                                    <path d="M68 159 Q60 161 68 163 L76 161 Z" fill="#38bdf8" />
                                    <rect x="75" y="151" width="4" height="10" rx="1" fill="#1e40af" stroke="#fde047" stroke-width="0.9" />
                                    <path d="M78 155 H108 L116 160 V166 H78 Z" fill="#3b82f6" stroke="#fde047" stroke-width="1.3" stroke-linejoin="round" />
                                    <rect x="88" y="146" width="13" height="10" rx="3.5" fill="#1e293b" stroke="#fde047" stroke-width="1.1" />
                                    <path d="M88 147 C88 142 101 142 101 147 Z" fill="#2563eb" stroke="#fde047" stroke-width="0.9" />
                                    <rect x="91" y="149" width="2.5" height="3" rx="0.8" fill="#fde047" />
                                    <rect x="96" y="149" width="2.5" height="3" rx="0.8" fill="#fde047" />
                                    <circle cx="85" cy="167" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.3" />
                                    <circle cx="107" cy="167" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.3" />
                                </g>
                            </g>
                            <rect x="20" y="118" width="280" height="62" rx="12" stroke="rgba(255,255,255,0.28)" stroke-width="1.6" />
                            <text x="160" y="197" text-anchor="middle" class="pres-svg-label">Mario Kart · Tennis · Badminton</text>
                        </svg>
                    </div>`;
            case 16:
            default: {
                const summary = lang === 'en' ? scene.summaryEn : scene.summaryFr;
                return `
                    <div class="pres-visual ${transClass} pres-scene-15">
                        <div class="pres-recruiter-card">
                            <div class="pres-recruiter-badge">
                                <i class="fa-solid fa-star"></i>
                                <span>${lang === 'en' ? 'Ready for your AI & Data team' : 'Prêt pour votre équipe Data & IA'}</span>
                            </div>
                            <p class="pres-recruiter-summary">${summary || ''}</p>
                            <div class="pres-contact-links">
                                <a href="https://www.linkedin.com/in/ansteve" target="_blank" rel="noopener noreferrer" class="pres-contact-chip">
                                    <i class="fa-brands fa-linkedin"></i>
                                    <span>LinkedIn</span>
                                </a>
                                <a href="https://github.com/an-Steve" target="_blank" rel="noopener noreferrer" class="pres-contact-chip">
                                    <i class="fa-brands fa-github"></i>
                                    <span>GitHub</span>
                                </a>
                                <a href="mailto:antonsteve05@gmail.com" class="pres-contact-chip">
                                    <i class="fa-solid fa-envelope"></i>
                                    <span>antonsteve05@gmail.com</span>
                                </a>
                            </div>
                        </div>
                    </div>`;
            }
        }
    };

    const buildProgressChapters = () => {
        if (!progressChapters) return;
        const lang = getLang();
        const widthPct = 100 / data.scenes.length;
        progressChapters.innerHTML = data.scenes.map((scene, idx) => {
            const title = lang === 'en' ? scene.titleEn : scene.titleFr;
            return `<span class="pres-chapter-seg" data-scene-idx="${idx}" style="width:${widthPct.toFixed(3)}%" title="${idx + 1}. ${title}"></span>`;
        }).join('');
    };

    const syncLabels = () => {
        const lang = getLang();
        const ui = data.ui[lang] || data.ui.fr;

        openBtn.setAttribute('aria-label', ui.openButtonLabel);
        openBtn.removeAttribute('title');
        const openBtnFull = openBtn.querySelector('.splash-pres-label-full');
        const openBtnShort = openBtn.querySelector('.splash-pres-label-short');
        if (openBtnFull) openBtnFull.textContent = ui.openButtonLabel;
        if (openBtnShort) openBtnShort.textContent = ui.openButtonShortLabel;

        overlay.setAttribute('aria-label', ui.dialogLabel);

        if (closeBtn) closeBtn.setAttribute('aria-label', ui.closeLabel);
        if (prevBtn) prevBtn.setAttribute('aria-label', ui.prevLabel);
        if (nextBtn) nextBtn.setAttribute('aria-label', ui.nextLabel);
        if (replayBtn) {
            replayBtn.setAttribute('aria-label', ui.replayLabel);
            const span = replayBtn.querySelector('span');
            if (span) span.textContent = ui.replayLabel;
        }
        if (progressTrack) progressTrack.setAttribute('aria-label', ui.progressLabel);
        if (downloadCvBtn) {
            const span = downloadCvBtn.querySelector('span');
            if (span) span.textContent = ui.downloadCv;
        }
        if (sendEmailBtn) {
            const span = sendEmailBtn.querySelector('span');
            if (span) span.textContent = ui.sendEmail;
        }
        if (viewProjectsBtn) {
            const span = viewProjectsBtn.querySelector('span');
            if (span) span.textContent = ui.viewProjects;
        }
        if (copyLinkBtn) {
            const span = copyLinkBtn.querySelector('span');
            if (span) span.textContent = ui.copyLink;
        }
        if (chaptersBtn) {
            chaptersBtn.setAttribute('aria-label', ui.chaptersLabel);
            const span = chaptersBtn.querySelector('span');
            if (span) span.textContent = ui.chaptersLabel;
        }
        if (chaptersList) {
            chaptersList.innerHTML = data.scenes.map((scene, idx) => {
                const title = lang === 'en' ? scene.titleEn : scene.titleFr;
                const activeCls = idx === currentIndex ? ' is-active' : '';
                return `<button type="button" class="pres-chapter-item${activeCls}" data-scene-idx="${idx}"><span>${idx + 1}. ${title}</span></button>`;
            }).join('');
        }
        if (enterPortfolioBtn) {
            const span = enterPortfolioBtn.querySelector('span');
            if (span) span.textContent = ui.enterPortfolio;
        }
        buildProgressChapters();
        updatePlayPauseUi();
        updateSoundUi();
    };

    const updatePlayPauseUi = () => {
        if (!playPauseBtn) return;
        const lang = getLang();
        const ui = data.ui[lang] || data.ui.fr;
        const icon = playPauseBtn.querySelector('i');
        if (isPlaying) {
            playPauseBtn.setAttribute('aria-label', ui.pauseLabel);
            if (icon) icon.className = 'fa-solid fa-pause';
        } else {
            playPauseBtn.setAttribute('aria-label', ui.playLabel);
            if (icon) icon.className = 'fa-solid fa-play';
        }
    };

    const updateSoundUi = () => {
        if (!soundBtn) return;
        const lang = getLang();
        const ui = data.ui[lang] || data.ui.fr;
        const icon = soundBtn.querySelector('i');
        const label = soundBtn.querySelector('span');
        if (soundEnabled) {
            soundBtn.setAttribute('aria-label', ui.soundOnLabel);
            soundBtn.setAttribute('aria-pressed', 'true');
            soundBtn.classList.add('is-sound-on');
            if (icon) icon.className = 'fa-solid fa-volume-high';
            if (label) label.textContent = ui.soundOnText;
        } else {
            soundBtn.setAttribute('aria-label', ui.soundOffLabel);
            soundBtn.setAttribute('aria-pressed', 'false');
            soundBtn.classList.remove('is-sound-on');
            if (icon) icon.className = 'fa-solid fa-volume-xmark';
            if (label) label.textContent = ui.soundOffText;
        }
    };

    const updateProgressUi = (intraProgress = 0) => {
        const clampedIntra = Math.max(0, Math.min(0.98, intraProgress));
        const pct = currentIndex >= data.scenes.length - 1 && !isPlaying
            ? 100
            : ((currentIndex + clampedIntra) / data.scenes.length) * 100;
        if (progressFill) progressFill.style.width = `${pct.toFixed(2)}%`;
        if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    };

    const startProgressRaf = () => {
        if (progressRafId !== null) cancelAnimationFrame(progressRafId);
        const step = () => {
            if (!isOpen || !isPlaying) {
                progressRafId = null;
                return;
            }
            const elapsed = Date.now() - sceneStartTs;
            const intra = Math.min(0.98, elapsed / Math.max(1500, sceneEstMs));
            updateProgressUi(intra);
            progressRafId = requestAnimationFrame(step);
        };
        progressRafId = requestAnimationFrame(step);
    };

    const finishPresentation = () => {
        isPlaying = false;
        pauseElapsedClock();
        updateProgressUi(1);
        updatePlayPauseUi();
    };

    const scheduleNextAdvance = () => {
        clearTimeout(advanceTimer);
        if (!isOpen || !isPlaying) return;
        if (currentIndex >= data.scenes.length - 1) {
            finishPresentation();
            return;
        }
        advanceTimer = setTimeout(() => {
            if (!isOpen || !isPlaying) return;
            runTransitionTo(currentIndex + 1);
        }, 350);
    };

    const speakAndSchedule = (text, onFinished = null) => {
        if (!isOpen || !isPlaying) return;
        const plainText = stripBrackets(text);
        setSubtitleText(text, true);

        const doneCallback = typeof onFinished === 'function' ? onFinished : scheduleNextAdvance;

        if (soundEnabled && 'speechSynthesis' in window) {
            stopSpeech();
            try {
                const lang = getLang();
                const utter = new SpeechSynthesisUtterance(plainText);
                utter.lang = lang === 'en' ? 'en-US' : 'fr-FR';
                utter.rate = 1.08;
                utter.pitch = 1.06;
                utter.volume = 1.0;
                const bestVoice = pickFriendlyVoice(lang);
                if (bestVoice) utter.voice = bestVoice;

                activeUtterance = utter;
                if (SFX) SFX.setSpeaking(true);

                let settled = false;
                let hasStartedSpeaking = false;
                const onSpeechDone = () => {
                    if (settled || activeUtterance !== utter) return;
                    settled = true;
                    clearTimeout(speechFallbackTimer);
                    clearInterval(speechPollTimer);
                    speechPollTimer = null;
                    activeUtterance = null;
                    if (SFX) SFX.setSpeaking(false);
                    doneCallback();
                };

                utter.onstart = () => {
                    hasStartedSpeaking = true;
                };
                utter.onend = onSpeechDone;
                utter.onerror = onSpeechDone;

                const fallbackMs = Math.max(4500, plainText.length * 85 + 1500);
                speechFallbackTimer = setTimeout(onSpeechDone, fallbackMs);

                window.speechSynthesis.speak(utter);

                // Surveille la fin réelle uniquement une fois que la voix a commencé à parler
                clearInterval(speechPollTimer);
                speechPollTimer = setInterval(() => {
                    if (settled || activeUtterance !== utter) {
                        clearInterval(speechPollTimer);
                        speechPollTimer = null;
                        return;
                    }
                    if (window.speechSynthesis.speaking) {
                        hasStartedSpeaking = true;
                        return;
                    }
                    if (hasStartedSpeaking && !window.speechSynthesis.pending) {
                        onSpeechDone();
                    }
                }, 150);
                return;
            } catch (e) {
                if (SFX) SFX.setSpeaking(false);
            }
        }

        // Mode sans son : apparition avec zoom doux (0.5s) puis lecture immobile
        const readDelayMs = Math.max(2400, plainText.length * 46 + 400);
        advanceTimer = setTimeout(() => {
            if (!isOpen || !isPlaying) return;
            if (typeof onFinished === 'function') {
                onFinished();
            } else if (currentIndex >= data.scenes.length - 1) {
                finishPresentation();
            } else {
                runTransitionTo(currentIndex + 1);
            }
        }, readDelayMs);
    };

    const renderScene = (index, startSpeech = true) => {
        clearPendingTimers();
        currentIndex = Math.max(0, Math.min(data.scenes.length - 1, index));
        const scene = data.scenes[currentIndex];
        const lang = getLang();
        const ui = data.ui[lang] || data.ui.fr;
        const text = lang === 'en' ? scene.en : scene.fr;
        const part2Text = lang === 'en' ? scene.enPart2 : scene.frPart2;
        const plainText = stripBrackets(text);
        const plainPart2 = stripBrackets(part2Text || '');
        const chips = (lang === 'en' ? scene.chipsEn : scene.chipsFr) || [];
        const hasOrbit = Boolean(COMPANY_ORBIT_TOOLS[scene.id]);

        sceneStartTs = Date.now();
        sceneEstMs = Math.max(2600, (plainText.length + plainPart2.length) * 42 + (isReducedMotion() ? 0 : TRANSITION_MS));

        if (overlay) {
            overlay.setAttribute('data-scene', String(scene.id));
        }
        if (stage) {
            stage.setAttribute('data-scene', String(scene.id));
            stage.classList.toggle('is-orbit-scene', hasOrbit);
        }
        if (robotWrap) {
            const accClasses = (scene.accessory || 'none').split(/\s+/).filter(Boolean).map((a) => `acc-${a}`).join(' ');
            robotWrap.className = `pres-robot-wrap pose-${scene.robotPose} ${accClasses}${hasOrbit ? ' has-orbit' : ''}`;
        }
        if (orbitLayer) {
            orbitLayer.innerHTML = buildOrbitMarkup(COMPANY_ORBIT_TOOLS[scene.id]);
        }
        if (visualStage) {
            visualStage.innerHTML = buildSceneVisual(scene, lang);
        }
        if (chipsEl) {
            chipsEl.innerHTML = chips.map((c) => `<span class="pres-chip">${c}</span>`).join('');
        }
        if (timelineBadge) {
            if (scene.year) {
                timelineBadge.textContent = scene.year;
                timelineBadge.hidden = false;
            } else {
                timelineBadge.hidden = true;
            }
        }
        if (sceneCounter) {
            sceneCounter.textContent = `${ui.sceneCounterPrefix} ${currentIndex + 1} / ${data.scenes.length}`;
        }
        if (actionsEl) {
            const isLast = currentIndex === data.scenes.length - 1;
            actionsEl.hidden = !isLast;
            actionsEl.classList.toggle('is-visible', isLast);
        }

        if (chaptersList) {
            chaptersList.querySelectorAll('.pres-chapter-item').forEach((btn, idx) => {
                btn.classList.toggle('is-active', idx === currentIndex);
            });
        }

        if (robotMiniBubble) {
            if (scene.id === 11) {
                const projs = (lang === 'en' ? scene.projectsEn : scene.projectsFr) || [];
                robotMiniBubble.textContent = lang === 'en' ? 'Digging...' : 'Je fouille...';
                robotMiniBubble.hidden = false;
                if (projs.length) {
                    const picked = projs[Math.floor(Math.random() * projs.length)];
                    digRevealTimer = setTimeout(() => {
                        if (!isOpen || currentIndex !== 10) return;
                        if (robotWrap) {
                            robotWrap.classList.remove('acc-digging');
                            robotWrap.classList.add('acc-diamond', 'is-admiring-diamond');
                        }
                        robotMiniBubble.textContent = lang === 'en' ? `Found! ${picked.name}` : `Trouvé ! ${picked.name}`;
                    }, 3400);
                }
            } else {
                const sceneBubble = lang === 'en' ? scene.bubbleEn : scene.bubbleFr;
                if (sceneBubble) {
                    robotMiniBubble.textContent = sceneBubble;
                    robotMiniBubble.hidden = false;
                } else {
                    robotMiniBubble.hidden = true;
                }
            }
        }

        if (ribbonRain) {
            if (scene.id === 12) {
                const colors = ['#a855f7', '#facc15', '#c084fc', '#fde047'];
                ribbonRain.innerHTML = Array.from({ length: 14 }, (_, i) => {
                    const left = 6 + ((i * 7) % 88);
                    const delay = ((i % 5) * 0.28).toFixed(2);
                    const dur = (1.7 + (i % 4) * 0.25).toFixed(2);
                    const color = colors[i % colors.length];
                    return `<span class="pres-ribbon" style="left:${left}%;background:${color};animation-delay:${delay}s;animation-duration:${dur}s"></span>`;
                }).join('');
                ribbonRain.hidden = false;
            } else {
                ribbonRain.hidden = true;
                ribbonRain.innerHTML = '';
            }
        }

        updateProgressUi(0);

        if (startSpeech && isPlaying) {
            startProgressRaf();
            if (SFX && soundEnabled) SFX.playScene(scene.id);
            if (scene.id === 8 && part2Text) {
                speakAndSchedule(text, () => {
                    if (!isOpen || !isPlaying || currentIndex !== 7) return;
                    // 1 seconde de pause après la phrase de StreamVision
                    orbitSwapTimer = setTimeout(() => {
                        if (!isOpen || !isPlaying || currentIndex !== 7) return;
                        const pcEl = visualStage ? visualStage.querySelector('.pres-scene-8-pc') : null;
                        const devEl = visualStage ? visualStage.querySelector('.pres-scene-8-devices') : null;
                        if (pcEl) pcEl.classList.add('is-sliding-out');
                        if (subtitleEl) {
                            subtitleEl.classList.remove('pres-subtitle-enter');
                            subtitleEl.innerHTML = '';
                        }
                        // Transition (~0.5s sortie + 0.5s entrée = ~1s)
                        orbitSwapTimer = setTimeout(() => {
                            if (!isOpen || !isPlaying || currentIndex !== 7) return;
                            if (pcEl) pcEl.hidden = true;
                            if (devEl) {
                                devEl.hidden = false;
                                devEl.classList.add('is-sliding-in');
                            }
                            if (orbitLayer) {
                                orbitLayer.innerHTML = buildOrbitMarkup(TIQTEC_TOOLS);
                            }
                            if (chipsEl) {
                                const chips2 = (lang === 'en' ? scene.chipsEnPart2 : scene.chipsFrPart2) || [];
                                chipsEl.innerHTML = chips2.map((c) => `<span class="pres-chip">${c}</span>`).join('');
                            }
                            orbitSwapTimer = setTimeout(() => {
                                if (!isOpen || !isPlaying || currentIndex !== 7) return;
                                speakAndSchedule(part2Text);
                            }, isReducedMotion() ? 50 : 480);
                        }, isReducedMotion() ? 50 : 460);
                    }, 1000);
                });
            } else {
                speakAndSchedule(text);
            }
        } else {
            setSubtitleText(text, false);
        }
    };

    const runRocketToThalesVoyage = (targetIdx) => {
        clearPendingTimers();
        isInTransition = true;
        const lang = getLang();

        if (stage) stage.classList.add('is-transitioning');
        if (subtitleEl) {
            subtitleEl.classList.remove('pres-subtitle-enter');
            subtitleEl.innerHTML = '';
        }

        const targetScene = data.scenes[targetIdx];
        transitionStage.innerHTML = buildTransitionCardMarkup(targetScene, lang);
        transitionStage.className = 'pres-transition-stage is-active pres-tr-pair-5-6';
        transitionStage.hidden = false;

        if (SFX && soundEnabled) {
            SFX.playTransition(5, 6);
        }

        transitionTimer = setTimeout(() => {
            if (!isOpen) return;
            isInTransition = false;
            if (transitionStage) {
                transitionStage.hidden = true;
                transitionStage.innerHTML = '';
                transitionStage.className = 'pres-transition-stage';
            }
            if (stage) stage.classList.remove('is-transitioning');
            renderScene(targetIdx, isPlaying);
        }, TRANSITION_MS);
    };

    const runTransitionTo = (nextIdx) => {
        const targetIdx = Math.max(0, Math.min(data.scenes.length - 1, nextIdx));
        const fromId = currentIndex + 1;
        const toId = targetIdx + 1;

        if (isReducedMotion() || !transitionStage || toId !== fromId + 1) {
            renderScene(targetIdx, isPlaying);
            return;
        }

        if (fromId === 5 && toId === 6) {
            runRocketToThalesVoyage(targetIdx);
            return;
        }

        clearPendingTimers();
        isInTransition = true;

        if (stage) stage.classList.add('is-transitioning');
        if (subtitleEl) {
            subtitleEl.classList.remove('pres-subtitle-enter');
            subtitleEl.innerHTML = '';
        }

        const targetScene = data.scenes[targetIdx];
        const lang = getLang();
        transitionStage.innerHTML = buildTransitionCardMarkup(targetScene, lang);
        transitionStage.className = `pres-transition-stage is-active pres-tr-pair-${fromId}-${toId}`;
        transitionStage.hidden = false;

        if (SFX && soundEnabled) {
            SFX.playTransition(fromId, toId);
        }

        transitionTimer = setTimeout(() => {
            if (!isOpen) return;
            isInTransition = false;
            if (transitionStage) {
                transitionStage.hidden = true;
                transitionStage.innerHTML = '';
                transitionStage.className = 'pres-transition-stage';
            }
            if (stage) stage.classList.remove('is-transitioning');
            renderScene(targetIdx, isPlaying);
        }, TRANSITION_MS);
    };

    const silenceCompanion = () => {
        const comp = document.getElementById('splashCompanion');
        if (comp) {
            comp.classList.remove(
                'is-sleeping',
                'is-tickled',
                'is-startled',
                'is-mega-tickled',
                'is-splash-dancing',
                'is-react-popcorn',
                'is-bubble-closed',
                'is-react-dizzy',
                'is-react-leaving'
            );
        }
        const ragFab = document.getElementById('ragAgentFab');
        if (ragFab) {
            ragFab.classList.remove('is-sleeping', 'is-yawning');
        }
    };

    const openPresentation = () => {
        if (isOpen) return;
        isOpen = true;
        soundEnabled = true;
        if (SFX) {
            SFX.setEnabled(true);
            if (typeof SFX.unlock === 'function') SFX.unlock();
            if (typeof SFX.startBgm === 'function') SFX.startBgm();
        }
        isPlaying = true;
        currentIndex = 0;
        elapsedAccumMs = 0;
        if (timeCounter) timeCounter.textContent = '0:00';

        document.body.classList.add('presentation-active');
        silenceCompanion();
        syncLabels();

        overlay.hidden = false;
        overlay.classList.add('is-open');

        startElapsedClock();
        renderScene(0, true);
        updatePlayPauseUi();

        if (closeBtn) closeBtn.focus();
    };

    const closePresentation = () => {
        if (!isOpen) return;
        isOpen = false;
        isPlaying = false;
        pauseElapsedClock();
        clearPendingTimers();
        if (SFX && typeof SFX.stopBgm === 'function') SFX.stopBgm();
        if (chaptersDrawer) chaptersDrawer.hidden = true;
        if (chaptersBtn) chaptersBtn.setAttribute('aria-expanded', 'false');

        overlay.classList.remove('is-open');
        overlay.hidden = true;
        document.body.classList.remove('presentation-active');

        if (typeof window.__resetPortfolioIdle === 'function') {
            window.__resetPortfolioIdle();
        }
        openBtn.focus();
    };

    const exitToPortfolio = (scrollSelector = '') => {
        closePresentation();
        const simpleEnter = document.getElementById('simpleEnter');
        if (simpleEnter) {
            simpleEnter.disabled = false;
            simpleEnter.click();
        }
        if (scrollSelector) {
            setTimeout(() => {
                const target = document.querySelector(scrollSelector);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }, 500);
        }
    };

    const goToScene = (index) => {
        const clamped = Math.max(0, Math.min(data.scenes.length - 1, index));
        renderScene(clamped, isPlaying);
    };

    openBtn.addEventListener('click', openPresentation);
    if (closeBtn) closeBtn.addEventListener('click', closePresentation);

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToScene(currentIndex > 0 ? currentIndex - 1 : 0);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentIndex < data.scenes.length - 1) {
                goToScene(currentIndex + 1);
            }
        });
    }

    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', () => {
            if (!isPlaying && currentIndex === data.scenes.length - 1) {
                elapsedAccumMs = 0;
                if (timeCounter) timeCounter.textContent = '0:00';
                isPlaying = true;
                updatePlayPauseUi();
                startElapsedClock();
                renderScene(0, true);
                return;
            }
            isPlaying = !isPlaying;
            updatePlayPauseUi();
            if (isPlaying) {
                startElapsedClock();
                if (SFX && soundEnabled && typeof SFX.startBgm === 'function') SFX.startBgm();
                renderScene(currentIndex, true);
            } else {
                pauseElapsedClock();
                if (SFX && typeof SFX.stopBgm === 'function') SFX.stopBgm();
                clearPendingTimers();
                const lang = getLang();
                const scene = data.scenes[currentIndex];
                const text = lang === 'en' ? scene.en : scene.fr;
                setSubtitleText(text, false);
            }
        });
    }

    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            elapsedAccumMs = 0;
            if (timeCounter) timeCounter.textContent = '0:00';
            isPlaying = true;
            updatePlayPauseUi();
            startElapsedClock();
            renderScene(0, true);
        });
    }

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            if (SFX) {
                SFX.setEnabled(soundEnabled);
                if (soundEnabled && typeof SFX.unlock === 'function') SFX.unlock();
                if (soundEnabled && isPlaying && typeof SFX.startBgm === 'function') SFX.startBgm();
                if (!soundEnabled && typeof SFX.stopBgm === 'function') SFX.stopBgm();
            }
            updateSoundUi();
            if (isPlaying && !isInTransition) {
                clearPendingTimers();
                const lang = getLang();
                const scene = data.scenes[currentIndex];
                if (soundEnabled && SFX) SFX.playScene(scene.id);
                speakAndSchedule(lang === 'en' ? scene.en : scene.fr);
            } else if (!soundEnabled) {
                stopSpeech();
                if (SFX) SFX.stopAll();
            }
        });
    }

    if (progressTrack) {
        progressTrack.addEventListener('click', (e) => {
            const rect = progressTrack.getBoundingClientRect();
            if (!rect.width) return;
            const ratio = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
            const targetIdx = Math.floor(ratio * data.scenes.length);
            goToScene(targetIdx);
        });
    }

    if (enterPortfolioBtn) {
        enterPortfolioBtn.addEventListener('click', () => exitToPortfolio());
    }

    if (viewProjectsBtn) {
        viewProjectsBtn.addEventListener('click', () => exitToPortfolio('#projects'));
    }

    if (copyLinkBtn) {
        copyLinkBtn.addEventListener('click', () => {
            const url = `${window.location.origin}${window.location.pathname}#presentation`;
            const lang = getLang();
            const ui = data.ui[lang] || data.ui.fr;
            const span = copyLinkBtn.querySelector('span');
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                navigator.clipboard.writeText(url).catch(() => {});
            }
            if (span) {
                span.textContent = ui.linkCopied;
                setTimeout(() => {
                    span.textContent = ui.copyLink;
                }, 2000);
            }
        });
    }

    if (chaptersBtn && chaptersDrawer) {
        chaptersBtn.addEventListener('click', () => {
            const willOpen = chaptersDrawer.hidden;
            chaptersDrawer.hidden = !willOpen;
            chaptersBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });
    }

    if (chaptersList && chaptersDrawer) {
        chaptersList.addEventListener('click', (e) => {
            const btn = e.target.closest('.pres-chapter-item');
            if (!btn) return;
            const idx = Number(btn.getAttribute('data-scene-idx'));
            if (!Number.isNaN(idx)) {
                chaptersDrawer.hidden = true;
                if (chaptersBtn) chaptersBtn.setAttribute('aria-expanded', 'false');
                goToScene(idx);
            }
        });
    }

    let pokeIdx = 0;
    let pokeTimer = null;
    if (robotWrap) {
        const triggerRobotPoke = () => {
            if (!isOpen) return;
            const lang = getLang();
            const ui = data.ui[lang] || data.ui.fr;
            const phrases = ui.robotPokes || ['Coucou !'];
            const msg = phrases[pokeIdx % phrases.length];
            pokeIdx += 1;

            robotWrap.classList.remove('is-robot-poked');
            void robotWrap.offsetWidth;
            robotWrap.classList.add('is-robot-poked');

            if (robotMiniBubble) {
                robotMiniBubble.textContent = msg;
                robotMiniBubble.hidden = false;
            }
            if (SFX && soundEnabled) SFX.playScene(1);

            clearTimeout(pokeTimer);
            pokeTimer = setTimeout(() => {
                robotWrap.classList.remove('is-robot-poked');
                if (robotMiniBubble) robotMiniBubble.hidden = true;
            }, 2200);
        };

        robotWrap.addEventListener('click', triggerRobotPoke);
        robotWrap.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerRobotPoke();
            }
        });
    }

    overlay.addEventListener('mousemove', (e) => {
        if (!isOpen || !robotEyes || !robotWrap || isReducedMotion()) return;
        const rect = robotWrap.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.36;
        const dx = Math.max(-2.8, Math.min(2.8, (e.clientX - cx) / 90));
        const dy = Math.max(-2, Math.min(2, (e.clientY - cy) / 90));
        robotEyes.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
    }, { passive: true });

    const checkAutoOpenFromUrl = () => {
        try {
            const params = new URLSearchParams(window.location.search);
            if (window.location.hash === '#presentation' || params.get('presentation') === '1') {
                setTimeout(openPresentation, 250);
            }
        } catch (e) {}
    };
    checkAutoOpenFromUrl();

    document.addEventListener('keydown', (e) => {
        if (!isOpen) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closePresentation();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (currentIndex < data.scenes.length - 1) goToScene(currentIndex + 1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goToScene(currentIndex > 0 ? currentIndex - 1 : 0);
        } else if (e.key === ' ') {
            const activeTag = document.activeElement ? document.activeElement.tagName : '';
            if (activeTag !== 'BUTTON' && activeTag !== 'A') {
                e.preventDefault();
                if (playPauseBtn) playPauseBtn.click();
            }
        }
    });

    if (typeof MutationObserver !== 'undefined') {
        const langObserver = new MutationObserver(() => syncLabels());
        langObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['lang']
        });
    }

    syncLabels();
})();
