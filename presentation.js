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
    const robotGithubCta = document.getElementById('presRobotGithubCta');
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
        { name: 'VS Code', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' }
    ];

    const TIQTEC_TOOLS = [
        { name: 'VS Code', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' },
        { name: 'Kotlin', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg' },
        { name: 'WordPress', icon: 'fa-brands fa-wordpress' },
        { name: 'Android Studio', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/androidstudio/androidstudio-original.svg' },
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
    let pendingTransitionIndex = null;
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
    let langBubbleTimer = null;
    let contactBubbleTimers = [];
    let scene13Timers = [];
    let scene13BubbleTimer = null;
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
        clearInterval(langBubbleTimer);
        contactBubbleTimers.forEach((id) => clearTimeout(id));
        contactBubbleTimers = [];
        scene13Timers.forEach((id) => clearTimeout(id));
        scene13Timers = [];
        clearInterval(scene13BubbleTimer);
        scene13BubbleTimer = null;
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
        langBubbleTimer = null;
        typewriterTimer = null;
        advanceTimer = null;
        speechFallbackTimer = null;
        speechPollTimer = null;
        isInTransition = false;
        if (stage) stage.classList.remove('is-transitioning', 'is-s1-portal-zoom', 'is-s1-fade');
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

    const getTransitionBotRoles = (sceneId) => {
        switch (sceneId) {
            case 2: return ['beret-camera', 'photo-frame', 'happy-sparkles', 'wave-hand'];
            case 3: return ['explorer-loupe', 'map-folded', 'backpack', 'red-pin'];
            case 4: return ['gradcap', 'schoolbag', 'laptop', 'diploma'];
            case 5: return ['tophat-tie', 'briefcase', 'mini-rocket', 'star-target'];
            case 6: return ['headset', 'radar', 'laptop', 'neurons'];
            case 7: return ['tie', 'gear', 'chart', 'bolt'];
            case 8: return ['coder', 'phone', 'laptop', 'tablet'];
            case 9: return ['hardhat', 'box', 'scanner', 'vest'];
            case 10: return ['heart-sweater', 'book', 'dance-happy', 'star-target'];
            case 11: return ['pickaxe', 'diamond', 'coder', 'chart'];
            case 12: return ['medal', 'diploma', 'gradcap', 'shield'];
            case 13: return ['wrench', 'gear', 'neurons', 'laptop'];
            case 14: return ['beret-camera', 'globe', 'headset', 'speech-hi'];
            case 15: return ['racket-ball', 'gamepad', 'music-dance', 'kart-cap'];
            case 16: return ['suit-tie', 'suit-tie', 'suit-tie', 'suit-tie'];
            case 17: return ['phone-ring', 'mail-env', 'github-badge', 'tie-wave'];
            default: return ['tie', 'laptop', 'neurons', 'star-target'];
        }
    };

    const buildMiniBotRoleMarkup = (role) => {
        switch (role) {
            case 'beret-camera':
                return `
                    <ellipse cx="32" cy="14" rx="14" ry="4.5" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.3" />
                    <line x1="32" y1="9.5" x2="34" y2="7" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
                    <rect x="44" y="38" width="15" height="11" rx="2.5" fill="#334155" stroke="#ffffff" stroke-width="1.2" />
                    <circle cx="51.5" cy="43.5" r="3.2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />`;
            case 'photo-frame':
                return `
                    <rect x="42" y="36" width="18" height="20" rx="2.5" fill="#f8fafc" stroke="#ffffff" stroke-width="1.1" />
                    <rect x="45" y="39" width="12" height="11" rx="1.5" fill="#38bdf8" />
                    <circle cx="51" cy="44" r="2.6" fill="#0f172a" />`;
            case 'happy-sparkles':
                return `
                    <path d="M51 12 L52.5 15.5 L56 17 L52.5 18.5 L51 22 L49.5 18.5 L46 17 L49.5 15.5 Z" fill="#fde047" />
                    <circle cx="21" cy="36" r="2.5" fill="#fda4af" />
                    <circle cx="43" cy="36" r="2.5" fill="#fda4af" />`;
            case 'wave-hand':
            case 'tie-wave':
                return `
                    <path d="M51 36 Q59 30 57 20" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" fill="none" />
                    <circle cx="57" cy="19" r="2.8" fill="#ffffff" />
                    <polygon points="32,48 29,52 32,61 35,52" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.1" />`;
            case 'explorer-loupe':
                return `
                    <path d="M18 16 C18 7 46 7 46 16 Z" fill="#b45309" stroke="#fef3c7" stroke-width="1.3" />
                    <ellipse cx="32" cy="16.5" rx="20" ry="3.8" fill="#d97706" stroke="#fef3c7" stroke-width="1.2" />
                    <circle cx="52" cy="40" r="6" fill="rgba(56,189,248,0.28)" stroke="#fde047" stroke-width="1.8" />
                    <line x1="56.5" y1="44.5" x2="61" y2="50" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" />`;
            case 'map-folded':
                return `
                    <polygon points="41,38 47,35 53,38 59,35 59,51 53,54 47,51 41,54" fill="#fef3c7" stroke="#d97706" stroke-width="1.2" />
                    <path d="M44 43 Q50 41 56 46" stroke="#ef4444" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />`;
            case 'backpack':
                return `
                    <rect x="4" y="24" width="9" height="20" rx="4" fill="#b45309" stroke="#fef3c7" stroke-width="1.2" />
                    <rect x="5" y="28" width="7" height="6" rx="1.5" fill="#d97706" />`;
            case 'red-pin':
                return `
                    <path d="M53 30 C48.5 30 45 33.5 45 38 C45 43.5 53 51 53 51 C53 51 61 43.5 61 38 C61 33.5 57.5 30 53 30 Z" fill="#ef4444" stroke="#ffffff" stroke-width="1.1" />
                    <circle cx="53" cy="37.5" r="2.4" fill="#ffffff" />`;
            case 'gradcap':
                return `
                    <polygon points="32,4 50,11 32,18 14,11" fill="#1e293b" stroke="#fde047" stroke-width="1.4" stroke-linejoin="round" />
                    <line x1="47" y1="12" x2="47" y2="20" stroke="#fde047" stroke-width="1.6" stroke-linecap="round" />
                    <circle cx="47" cy="21" r="1.8" fill="#fde047" />`;
            case 'schoolbag':
                return `
                    <rect x="43" y="38" width="16" height="15" rx="3" fill="#92400e" stroke="#fde68a" stroke-width="1.2" />
                    <path d="M43 43 H59" stroke="#fde68a" stroke-width="1.3" />
                    <rect x="49" y="42" width="4" height="3.5" rx="0.8" fill="#fde047" />`;
            case 'laptop':
                return `
                    <rect x="42" y="38" width="18" height="12" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1.2" />
                    <line x1="45" y1="42.5" x2="53" y2="42.5" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round" />
                    <line x1="45" y1="46" x2="56" y2="46" stroke="#fde047" stroke-width="1.4" stroke-linecap="round" />
                    <path d="M39 51 H63 L61 54 H41 Z" fill="#cbd5e1" />`;
            case 'diploma':
                return `
                    <rect x="43" y="40" width="16" height="6" rx="2.5" transform="rotate(-18 51 43)" fill="#fef9c3" stroke="#ffffff" stroke-width="1" />
                    <rect x="49.5" y="40" width="3" height="6.5" rx="1" transform="rotate(-18 51 43)" fill="#dc2626" />`;
            case 'tophat-tie':
                return `
                    <rect x="20" y="4" width="24" height="12" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                    <rect x="20" y="12.5" width="24" height="2.8" fill="var(--pres-accent, #ef4444)" />
                    <rect x="14" y="15" width="36" height="3.2" rx="1.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.2" />
                    <polygon points="32,48 29,52 32,61 35,52" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.1" />`;
            case 'briefcase':
                return `
                    <rect x="43" y="40" width="17" height="13" rx="2.5" fill="#78350f" stroke="#fde68a" stroke-width="1.2" />
                    <path d="M48 40 V37 H55 V40" stroke="#fde68a" stroke-width="1.3" fill="none" />
                    <rect x="50" y="45" width="3" height="2.5" fill="#fde047" />`;
            case 'mini-rocket':
                return `
                    <path d="M53 28 C57 34 57 42 56 48 H50 C49 42 49 34 53 28 Z" fill="#f8fafc" stroke="#ffffff" stroke-width="1.1" />
                    <path d="M50 48 Q53 55 56 48 Z" fill="#f97316" />`;
            case 'star-target':
                return `
                    <path d="M53 34 L55.2 39 L60.5 39.5 L56.5 43 L57.8 48.2 L53 45.4 L48.2 48.2 L49.5 43 L45.5 39.5 L50.8 39 Z" fill="#fde047" stroke="#ffffff" stroke-width="1" />`;
            case 'headset':
                return `
                    <path d="M11 30 C11 16 53 16 53 30" stroke="#38bdf8" stroke-width="2.4" fill="none" />
                    <rect x="8" y="26" width="5" height="10" rx="2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                    <rect x="51" y="26" width="5" height="10" rx="2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />`;
            case 'radar':
                return `
                    <circle cx="53" cy="44" r="8" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3" />
                    <line x1="53" y1="44" x2="58.5" y2="38.5" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />`;
            case 'gear':
                return `
                    <circle cx="53" cy="44" r="6.5" fill="#1e293b" stroke="#fde047" stroke-width="2.5" stroke-dasharray="3 2" />
                    <circle cx="53" cy="44" r="2.5" fill="var(--pres-accent, #ef4444)" />`;
            case 'chart':
                return `
                    <rect x="43" y="36" width="18" height="16" rx="2.5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />
                    <rect x="46" y="45" width="3" height="5" fill="#ef4444" />
                    <rect x="50.5" y="42" width="3" height="8" fill="#38bdf8" />
                    <rect x="55" y="39" width="3" height="11" fill="#fde047" />`;
            case 'bolt':
                return `
                    <polygon points="54,32 47,43 52,43 50,53 59,41 53,41" fill="#fde047" stroke="#ffffff" stroke-width="1" stroke-linejoin="round" />`;
            case 'coder':
                return `
                    <rect x="20" y="25" width="11" height="9" rx="2.5" stroke="var(--pres-accent, #ef4444)" stroke-width="2" fill="rgba(9,13,22,0.55)" />
                    <rect x="33" y="25" width="11" height="9" rx="2.5" stroke="var(--pres-accent, #ef4444)" stroke-width="2" fill="rgba(9,13,22,0.55)" />
                    <line x1="31" y1="29.5" x2="33" y2="29.5" stroke="var(--pres-accent, #ef4444)" stroke-width="2" />`;
            case 'phone':
                return `
                    <rect x="45" y="34" width="13" height="22" rx="3" fill="#0f172a" stroke="#22c55e" stroke-width="1.4" />
                    <rect x="47.5" y="37" width="8" height="14" rx="1" fill="#1e293b" />
                    <rect x="48.5" y="39" width="6" height="4" rx="1" fill="#22c55e" />`;
            case 'tablet':
                return `
                    <rect x="42" y="35" width="17" height="20" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3" />
                    <rect x="45" y="38" width="11" height="13" rx="1" fill="#1e293b" />
                    <rect x="46.5" y="40" width="8" height="4" rx="1" fill="#38bdf8" />`;
            case 'hardhat':
                return `
                    <path d="M14 18 C14 7 50 7 50 18 Z" fill="#facc15" stroke="#ffffff" stroke-width="1.4" />
                    <rect x="11" y="16.5" width="42" height="3.2" rx="1.5" fill="#eab308" stroke="#ffffff" stroke-width="1" />`;
            case 'box':
                return `
                    <rect x="44" y="40" width="16" height="14" rx="2" fill="#d97706" stroke="#ffffff" stroke-width="1.2" />
                    <line x1="52" y1="40" x2="52" y2="46" stroke="#fef3c7" stroke-width="2" />`;
            case 'scanner':
                return `
                    <rect x="44" y="36" width="14" height="18" rx="2.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.2" />
                    <line x1="47" y1="41" x2="55" y2="41" stroke="#38bdf8" stroke-width="1.5" />
                    <line x1="47" y1="45" x2="54" y2="45" stroke="#fde047" stroke-width="1.5" />
                    <line x1="47" y1="49" x2="52" y2="49" stroke="#ffffff" stroke-width="1.5" />`;
            case 'vest':
                return `
                    <path d="M16 46 L48 46 L52 61 L12 61 Z" fill="#facc15" stroke="#ffffff" stroke-width="1.2" />
                    <line x1="16" y1="53" x2="48" y2="53" stroke="#ffffff" stroke-width="2" />`;
            case 'heart-sweater':
                return `
                    <ellipse cx="32" cy="14.5" rx="14" ry="4.5" fill="#991b1b" stroke="#ffffff" stroke-width="1.2" />
                    <path d="M54 46 C50 42.5 50 38.5 52.5 38.5 C53.8 38.5 54.4 39.5 54.4 39.5 C54.4 39.5 55 38.5 56.3 38.5 C58.8 38.5 58.8 42.5 54 46 Z" fill="#f43f5e" stroke="#ffffff" stroke-width="0.9" />`;
            case 'book':
                return `
                    <rect x="43" y="37" width="16" height="18" rx="2" fill="#2563eb" stroke="#ffffff" stroke-width="1.2" />
                    <line x1="47" y1="42" x2="56" y2="42" stroke="#ffffff" stroke-width="1.4" />
                    <line x1="47" y1="46" x2="54" y2="46" stroke="#fde047" stroke-width="1.4" />`;
            case 'dance-happy':
                return `
                    <path d="M10 34 Q4 26 8 18" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" fill="none" />
                    <path d="M54 34 Q60 26 56 18" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" fill="none" />
                    <circle cx="8" cy="17" r="2.4" fill="#fde047" />
                    <circle cx="56" cy="17" r="2.4" fill="#fde047" />`;
            case 'pickaxe':
                return `
                    <line x1="45" y1="53" x2="58" y2="34" stroke="#b45309" stroke-width="2.4" stroke-linecap="round" />
                    <path d="M49 32 Q57 32 61 40" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round" fill="none" />`;
            case 'diamond':
                return `
                    <polygon points="52,28 59,34 52,44 45,34" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" />
                    <polyline points="45,34 52,36 59,34" stroke="#bae6fd" stroke-width="1" fill="none" />`;
            case 'medal':
                return `
                    <path d="M27 46 L32 54 L37 46" stroke="#38bdf8" stroke-width="2.2" fill="none" />
                    <circle cx="32" cy="56" r="4.2" fill="#facc15" stroke="#ffffff" stroke-width="1.2" />`;
            case 'shield':
                return `
                    <path d="M53 33 L60 36 V43 C60 48 53 52 53 52 C53 52 46 48 46 43 V36 Z" fill="#22c55e" stroke="#ffffff" stroke-width="1.2" />
                    <path d="M50 42 L52.2 44.5 L56.5 39.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
            case 'wrench':
                return `
                    <rect x="46" y="34" width="3.8" height="14" rx="1.8" transform="rotate(-32 48 41)" fill="#cbd5e1" stroke="#ffffff" stroke-width="0.9" />
                    <circle cx="53" cy="46" r="4" fill="#cbd5e1" stroke="#ffffff" stroke-width="0.9" />
                    <circle cx="54.5" cy="47.5" r="1.8" fill="#0f172a" />`;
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
                    <circle cx="54" cy="36" r="7" fill="#0ea5e9" stroke="#ffffff" stroke-width="1.2" />
                    <ellipse cx="54" cy="36" rx="3" ry="7" stroke="#bae6fd" stroke-width="0.9" fill="none" />
                    <line x1="47" y1="36" x2="61" y2="36" stroke="#bae6fd" stroke-width="0.9" />`;
            case 'speech-hi':
                return `
                    <rect x="42" y="28" width="19" height="12" rx="5" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.1" />
                    <text x="51.5" y="36.5" text-anchor="middle" fill="#ffffff" font-size="6.5" font-weight="800">HI!</text>`;
            case 'racket-ball':
                return `
                    <ellipse cx="52" cy="36" rx="6" ry="8.5" transform="rotate(20 52 36)" fill="rgba(255,255,255,0.16)" stroke="#fde047" stroke-width="1.6" />
                    <line x1="49" y1="43" x2="45" y2="52" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
                    <circle cx="58" cy="25" r="3" fill="#bef264" stroke="#ffffff" stroke-width="0.8" />`;
            case 'gamepad':
                return `
                    <rect x="19" y="47" width="26" height="13" rx="5.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.3" />
                    <path d="M24 53.5 H29 M26.5 51 V56" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
                    <circle cx="37.5" cy="52" r="1.4" fill="var(--pres-accent, #ef4444)" />
                    <circle cx="40.5" cy="55" r="1.4" fill="#fde047" />`;
            case 'music-dance':
                return `
                    <path d="M10 34 Q4 26 8 18" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" />
                    <path d="M54 34 Q60 26 56 18" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" />
                    <circle cx="50" cy="14" r="2.6" fill="#fde047" />
                    <line x1="52.2" y1="14" x2="52.2" y2="6" stroke="#fde047" stroke-width="1.6" />
                    <line x1="52.2" y1="6" x2="57" y2="8" stroke="#fde047" stroke-width="1.6" />`;
            case 'kart-cap':
                return `
                    <path d="M16 17 C16 8 48 8 48 17 Z" fill="#ef4444" stroke="#ffffff" stroke-width="1.3" />
                    <path d="M46 16 H56" stroke="#ef4444" stroke-width="3" stroke-linecap="round" />
                    <circle cx="32" cy="12" r="3" fill="#ffffff" />`;
            case 'phone-ring':
                return `
                    <rect x="45" y="34" width="13" height="21" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1.4" />
                    <path d="M41 34 Q38 38 41 42 M61 34 Q64 38 61 42" stroke="#fde047" stroke-width="1.4" stroke-linecap="round" fill="none" />`;
            case 'mail-env':
                return `
                    <rect x="42" y="37" width="18" height="13" rx="2" fill="#f8fafc" stroke="#ffffff" stroke-width="1.1" />
                    <polyline points="42,38 51,45 60,38" stroke="#ef4444" stroke-width="1.5" fill="none" />`;
            case 'github-badge':
                return `
                    <circle cx="52" cy="42" r="8" fill="#0f172a" stroke="#ffffff" stroke-width="1.3" />
                    <text x="52" y="44.5" text-anchor="middle" fill="#38bdf8" font-size="7" font-weight="900">&lt;/&gt;</text>`;
            case 'suit-tie':
                return `
                    <path d="M16 46 L48 46 L52 62 L12 62 Z" fill="#0f172a" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round" />
                    <polygon points="26,46 32,56 38,46" fill="#ffffff" />
                    <polygon points="32,48 29.5,52 32,61 34.5,52" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="0.9" />`;
            case 'tie':
            default:
                return `
                    <polygon points="32,48 29,52 32,61 35,52" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.1" />`;
        }
    };

    const buildTransitionCardMarkup = (targetScene, lang) => {
        const title = targetScene ? (lang === 'en' ? (targetScene.cardTitleEn || targetScene.titleEn) : (targetScene.cardTitleFr || targetScene.titleFr)) : '';
        const sub = targetScene ? (lang === 'en' ? targetScene.transitionEn : targetScene.transitionFr) : '';
        const roles = getTransitionBotRoles(targetScene ? targetScene.id : 1);
        const makeMiniBotSvg = (role) => `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="32" y1="15" x2="32" y2="7" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
                <circle cx="32" cy="6" r="2.8" fill="#ffffff" />
                <rect x="12" y="16" width="40" height="30" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
                <rect x="17" y="21" width="30" height="19" rx="6.5" fill="#090d16" />
                <rect x="23" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <rect x="35.5" y="27" width="5.5" height="7" rx="2.75" fill="#ffffff" />
                <path d="M25 50 L39 50" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
                ${buildMiniBotRoleMarkup(role)}
            </svg>`;
        return `
            <div class="pres-tr-card">
                ${roles.map((role, idx) => `<div class="pres-tr-mini-bot mb-${idx + 1}" style="--mb-i:${idx}">${makeMiniBotSvg(role)}<span class="pres-tr-qmark">?</span></div>`).join('')}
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
            case '16-17':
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

    const P13_ICONS = {
        tableau: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v5M9.5 4.5h5M12 17v5M9.5 19.5h5M2 12h5M4.5 9.5v5M17 12h5M19.5 9.5v5" stroke="#e97627" stroke-width="2" stroke-linecap="round"/><path d="M12 8.5v7M8.5 12h7" stroke="#4e79a7" stroke-width="2.2" stroke-linecap="round"/><circle cx="6.5" cy="6.5" r="1.4" fill="#59a14f"/><circle cx="17.5" cy="6.5" r="1.4" fill="#e15759"/><circle cx="6.5" cy="17.5" r="1.4" fill="#f28e2b"/><circle cx="17.5" cy="17.5" r="1.4" fill="#76b7b2"/></svg>',
        openai: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="#10a37f" stroke-width="1.6"/><path d="M12 5.2l4.8 2.8v5.5L12 16.3l-4.8-2.8V8l4.8-2.8z" stroke="#34d399" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="10.8" r="2.2" fill="#10a37f"/></svg>',
        ollama: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#ffffff"/><path d="M8.5 7.5v3c0 .6.4 1 1 1h5c.6 0 1-.4 1-1v-3c0-.9-.7-1.5-1.3-1.5-.4 0-.8.3-.9.7l-.3 1.1h-2l-.3-1.1c-.1-.4-.5-.7-.9-.7-.6 0-1.3.6-1.3 1.5z" fill="#0f172a"/><circle cx="10.2" cy="13.5" r="1.1" fill="#0f172a"/><circle cx="13.8" cy="13.5" r="1.1" fill="#0f172a"/><path d="M9.5 16.5c1.5 1 3.5 1 5 0" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/></svg>',
        qwen: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#6366f1" fill-opacity="0.2" stroke="#818cf8" stroke-width="1.6"/><path d="M12 5.5l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2 2-4.5z" fill="#a5b4fc"/></svg>',
        mistral: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="3.5" height="3.5" fill="#ffd800"/><rect x="17.5" y="5" width="3.5" height="3.5" fill="#ffd800"/><rect x="3" y="8.8" width="7" height="3.5" fill="#ffaf00"/><rect x="14" y="8.8" width="7" height="3.5" fill="#ffaf00"/><rect x="3" y="12.6" width="18" height="3.5" fill="#ff8205"/><rect x="3" y="16.4" width="3.5" height="3.5" fill="#fa500f"/><rect x="10.25" y="16.4" width="3.5" height="3.5" fill="#fa500f"/><rect x="17.5" y="16.4" width="3.5" height="3.5" fill="#fa500f"/></svg>',
        claude: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#d97757" fill-opacity="0.2" stroke="#d97757" stroke-width="1.5"/><path d="M12 4.5v15M4.5 12h15M6.7 6.7l10.6 10.6M17.3 6.7L6.7 17.3" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/></svg>',
        huggingface: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#ffbe0b"/><circle cx="9.2" cy="10" r="1.2" fill="#1e293b"/><circle cx="14.8" cy="10" r="1.2" fill="#1e293b"/><path d="M8.5 13.8c1.2 1.8 5.8 1.8 7 0" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="15.5" r="2.2" fill="#fb8500"/><circle cx="17" cy="15.5" r="2.2" fill="#fb8500"/></svg>',
        langgraph: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 7l6-3 6 3v10l-6 3-6-3V7z" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="4" r="2.2" fill="#fde047"/><circle cx="6" cy="17" r="2.2" fill="#38bdf8"/><circle cx="18" cy="17" r="2.2" fill="#22c55e"/><path d="M12 6v5m0 0l-4.5 4.5M12 11l4.5 4.5" stroke="#94a3b8" stroke-width="1.4"/></svg>',
        gantt: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><line x1="4" y1="5" x2="4" y2="19" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/><rect x="6" y="6" width="8" height="3" rx="1.2" fill="#38bdf8"/><rect x="9" y="10.5" width="10" height="3" rx="1.2" fill="#facc15"/><rect x="12" y="15" width="8" height="3" rx="1.2" fill="#22c55e"/></svg>',
        htmlcssjs: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2" y="5" width="6" height="14" rx="1.5" fill="#e34f26"/><rect x="9" y="5" width="6" height="14" rx="1.5" fill="#1572b6"/><rect x="16" y="5" width="6" height="14" rx="1.5" fill="#f7df1e"/><text x="5" y="14.5" text-anchor="middle" fill="#fff" font-size="5" font-weight="800">H</text><text x="12" y="14.5" text-anchor="middle" fill="#fff" font-size="5" font-weight="800">C</text><text x="19" y="14.5" text-anchor="middle" fill="#111" font-size="5" font-weight="800">J</text></svg>',
        fallbackDb: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><ellipse cx="12" cy="6.5" rx="7" ry="2.8" fill="#38bdf8" fill-opacity="0.3" stroke="#38bdf8" stroke-width="1.6"/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11" stroke="#38bdf8" stroke-width="1.6"/><path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" stroke="#38bdf8" stroke-width="1.4"/></svg>',
        fallbackCode: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/><path d="M9.5 9l-3 3 3 3M14.5 9l3 3-3 3" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    const renderP13LogoMedia = (item) => {
        if (item.svg) {
            return `<span class="pres-p13-logo-ico">${item.svg}</span>`;
        }
        const fb = item.fallbackSvg || P13_ICONS.fallbackCode;
        return `<span class="pres-p13-logo-ico"><img src="${item.img}" alt="${escapeHtml(item.name)}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';"><span class="pres-p13-ico-fb" style="display:none">${fb}</span></span>`;
    };

    const buildScene13Pipeline = (lang, transClass) => {
        const isEn = lang === 'en';
        const planLogos = [
            { name: 'Gantt', svg: P13_ICONS.gantt },
            { name: 'Jira', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jira/jira-original.svg' }
        ];
        const codeLogos = [
            { name: 'VS Code', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg' },
            { name: 'Windows', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/windows8/windows8-original.svg' },
            { name: 'Linux', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg' },
            { name: 'Python', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
            { name: 'C++', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg' },
            { name: 'Git', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' }
        ];
        const dataLogos = [
            { name: 'SQL', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', fallbackSvg: P13_ICONS.fallbackDb },
            { name: 'Power BI', img: 'https://upload.wikimedia.org/wikipedia/commons/c/cf/New_Power_BI_Logo.svg' },
            { name: 'Tableau Public', svg: P13_ICONS.tableau }
        ];
        const aiOrbitLogos = [
            { name: 'OpenAI', svg: P13_ICONS.openai },
            { name: 'Ollama', svg: P13_ICONS.ollama },
            { name: 'Qwen', svg: P13_ICONS.qwen },
            { name: 'Mistral AI', svg: P13_ICONS.mistral },
            { name: 'Claude', svg: P13_ICONS.claude },
            { name: 'Hugging Face', svg: P13_ICONS.huggingface },
            { name: 'LangGraph', svg: P13_ICONS.langgraph },
            { name: 'TensorFlow', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg' },
            { name: 'PyTorch', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg' }
        ];
        const aiTags = ['RAG', 'LLM', 'MCP', isEn ? 'AI Agents' : 'Agents IA'];
        const appLogos = [
            { name: 'FastAPI', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg' },
            { name: 'Streamlit', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/streamlit/streamlit-original.svg' },
            { name: 'React', img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
            { name: 'HTML/CSS/JS', svg: P13_ICONS.htmlcssjs }
        ];
        const friseSteps = [
            { id: 1, label: isEn ? 'Plan' : 'Planifier' },
            { id: 2, label: isEn ? 'Code' : 'Coder' },
            { id: 3, label: isEn ? 'Data' : 'Données' },
            { id: 4, label: isEn ? 'AI Brain' : 'Cerveau IA' },
            { id: 5, label: 'Application' }
        ];

        const W = 396;
        const H = 296;
        const cx = W / 2;
        const cy = H / 2;
        const rx = 148;
        const ry = 114;
        const hw = 43;
        const hh = 13;

        const clipRayToBox = (ux, uy, padW, padH) =>
            Math.min(padW / Math.max(Math.abs(ux), 1e-6), padH / Math.max(Math.abs(uy), 1e-6));

        const neuralNodes = aiOrbitLogos.map((item, idx) => {
            const theta = (2 * Math.PI * idx) / aiOrbitLogos.length - Math.PI / 2;
            const x = cx + rx * Math.cos(theta);
            const y = cy + ry * Math.sin(theta);
            return { item, idx, x, y };
        });

        const ringEdgesSvg = neuralNodes.map((a, idx) => {
            const b = neuralNodes[(idx + 1) % neuralNodes.length];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy);
            const ux = dx / len;
            const uy = dy / len;
            const tA = clipRayToBox(ux, uy, hw + 5, hh + 4);
            const tB = clipRayToBox(ux, uy, hw + 5, hh + 4);
            if (len <= tA + tB + 4) return '';
            const x1 = (a.x + ux * tA).toFixed(1);
            const y1 = (a.y + uy * tA).toFixed(1);
            const x2 = (b.x - ux * tB).toFixed(1);
            const y2 = (b.y - uy * tB).toFixed(1);
            return `<line class="pres-p13-ring-edge" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
        }).join('');

        const spokesAndImpulsesSvg = neuralNodes.map((n) => {
            const dx = cx - n.x;
            const dy = cy - n.y;
            const len = Math.hypot(dx, dy);
            const ux = dx / len;
            const uy = dy / len;
            const tStart = clipRayToBox(ux, uy, hw + 4, hh + 3);
            const sx = n.x + ux * tStart;
            const sy = n.y + uy * tStart;
            const ex = cx - ux * 42;
            const ey = cy - uy * 42;
            const impDx = (ex - sx).toFixed(1);
            const impDy = (ey - sy).toFixed(1);
            return `
                <line class="pres-p13-spoke" x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" />
                <circle class="pres-p13-impulse" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.2" style="--p13-ni:${n.idx};--imp-dx:${impDx}px;--imp-dy:${impDy}px" />`;
        }).join('');

        const orbitNodesHtml = neuralNodes.map((n) => {
            const leftPct = ((n.x / W) * 100).toFixed(2);
            const topPct = ((n.y / H) * 100).toFixed(2);
            return `
                <div class="pres-p13-node-pill" style="left:${leftPct}%;top:${topPct}%;--p13-ni:${n.idx}">
                    ${renderP13LogoMedia(n.item)}
                    <span>${escapeHtml(n.item.name)}</span>
                </div>`;
        }).join('');

        return `
            <div class="pres-visual ${transClass} pres-scene-13-pipeline" aria-hidden="true">
                <!-- Frise en haut sous la phrase -->
                <div class="pres-p13-frise">
                    <div class="pres-p13-frise-items">
                        ${friseSteps.map((st, idx) => `
                            ${idx > 0 ? `<span class="pres-p13-frise-link" data-p13-flink="${idx}"><i class="fa-solid fa-arrow-right"></i></span>` : ''}
                            <div class="pres-p13-frise-pill" data-p13-frise="${st.id}">
                                <span class="pres-p13-frise-num">${st.id}</span>
                                <span class="pres-p13-frise-lbl">${escapeHtml(st.label)}</span>
                            </div>`).join('')}
                    </div>
                    <div class="pres-p13-e2e-pill">
                        <i class="fa-solid fa-arrows-spin"></i>
                        <span>${isEn ? 'End to end' : 'De bout en bout'}</span>
                    </div>
                </div>

                <!-- Zone principale : petit robot guide + bulle (15px) à côté de l'étape -->
                <div class="pres-p13-stage-row">
                    <div class="pres-p13-guide" data-p13-guide>
                        <div class="pres-p13-guide-bubble" data-p13-bubble>
                            ${escapeHtml(isEn ? 'First, I plan the tasks with Gantt and Jira.' : "D'abord, je planifie les tâches avec Gantt et Jira.")}
                        </div>
                        <div class="pres-p13-guide-robot" data-p13-acc="notebook">
                            <svg class="pres-p13-guide-svg" viewBox="0 0 96 108" fill="none">
                                <!-- Antenne -->
                                <line x1="48" y1="20" x2="48" y2="10" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
                                <circle cx="48" cy="8" r="3.5" fill="#fde047"/>
                                <!-- Tête -->
                                <rect x="24" y="20" width="48" height="32" rx="11" fill="#1e293b" stroke="#ffffff" stroke-width="2.2"/>
                                <rect x="30" y="26" width="36" height="19" rx="6" fill="#090d16"/>
                                <g class="pres-p13-g-eyes">
                                    <rect x="37" y="31" width="6" height="8" rx="3" fill="#38bdf8"/>
                                    <rect x="53" y="31" width="6" height="8" rx="3" fill="#38bdf8"/>
                                </g>
                                <g class="pres-p13-g-happy-eyes">
                                    <path d="M35 36 Q40 30 45 36" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
                                    <path d="M51 36 Q56 30 61 36" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
                                </g>
                                <!-- Bras -->
                                <path d="M25 60 Q14 66 13 80" stroke="#cbd5e1" stroke-width="5.5" stroke-linecap="round" fill="none"/>
                                <circle cx="13" cy="82" r="4.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
                                <path d="M71 60 Q82 66 83 80" stroke="#cbd5e1" stroke-width="5.5" stroke-linecap="round" fill="none"/>
                                <circle cx="83" cy="82" r="4.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
                                <!-- Torse -->
                                <rect x="26" y="55" width="44" height="34" rx="10" fill="#1e293b" stroke="#ffffff" stroke-width="2.2"/>
                                <circle cx="48" cy="72" r="8" fill="#0f172a" stroke="#facc15" stroke-width="1.8"/>
                                <circle cx="48" cy="72" r="3.5" fill="#facc15"/>
                                <!-- Ombre -->
                                <ellipse cx="48" cy="98" rx="22" ry="4" fill="#000000" fill-opacity="0.38"/>

                                <!-- Accessoire 1 : Carnet -->
                                <g class="pres-p13-acc pres-p13-acc-notebook">
                                    <rect x="72" y="64" width="18" height="22" rx="3" fill="#fef9c3" stroke="#f59e0b" stroke-width="1.5"/>
                                    <line x1="76" y1="70" x2="86" y2="70" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
                                    <line x1="76" y1="75" x2="86" y2="75" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
                                    <line x1="76" y1="80" x2="83" y2="80" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>
                                </g>
                                <!-- Accessoire 2 : Lunettes -->
                                <g class="pres-p13-acc pres-p13-acc-glasses">
                                    <rect x="33" y="29" width="13" height="11" rx="3" fill="rgba(56,189,248,0.18)" stroke="#fde047" stroke-width="2"/>
                                    <rect x="50" y="29" width="13" height="11" rx="3" fill="rgba(56,189,248,0.18)" stroke="#fde047" stroke-width="2"/>
                                    <line x1="46" y1="34.5" x2="50" y2="34.5" stroke="#fde047" stroke-width="2"/>
                                </g>
                                <!-- Accessoire 3 : Loupe -->
                                <g class="pres-p13-acc pres-p13-acc-loupe">
                                    <circle cx="82" cy="68" r="8" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>
                                    <line x1="87.5" y1="73.5" x2="93" y2="80" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
                                </g>
                                <!-- Accessoire 4 : Casque -->
                                <g class="pres-p13-acc pres-p13-acc-headset">
                                    <path d="M22 36 C22 14 74 14 74 36" stroke="#38bdf8" stroke-width="3" fill="none"/>
                                    <rect x="18" y="30" width="6" height="14" rx="3" fill="#fde047"/>
                                    <rect x="72" y="30" width="6" height="14" rx="3" fill="#fde047"/>
                                    <path d="M75 40 Q76 48 64 48" stroke="#94a3b8" stroke-width="1.8" fill="none"/>
                                </g>
                                <!-- Accessoire 5 : Fusée -->
                                <g class="pres-p13-acc pres-p13-acc-rocket">
                                    <path d="M84 52 C89 60 90 70 88 78 L80 78 C78 70 79 60 84 52 Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.5"/>
                                    <circle cx="84" cy="64" r="2.5" fill="#0ea5e9"/>
                                    <polygon points="80,75 76,80 80,79" fill="#ef4444"/>
                                    <polygon points="88,75 92,80 88,79" fill="#ef4444"/>
                                    <path d="M81 79 Q84 87 87 79 Z" fill="#fde047"/>
                                </g>
                                <!-- Étoile fin -->
                                <g class="pres-p13-acc pres-p13-acc-done">
                                    <path d="M82 14 L84 19 L89 21 L84 23 L82 28 L80 23 L75 21 L80 19 Z" fill="#fde047"/>
                                </g>
                            </svg>
                        </div>
                    </div>

                    <!-- Scène séquentielle des 5 étapes + transitions -->
                    <div class="pres-p13-deck">
                    <!-- ÉTAPE 1 : PLANIFIER -->
                    <section class="pres-p13-step-card pres-p13-step-1" data-p13-step="1">
                        <header class="pres-p13-stage-head">
                            <span class="pres-p13-step-num">1</span>
                            <h4>${isEn ? 'PLAN' : 'PLANIFIER'}</h4>
                        </header>
                        <div class="pres-p13-plan-visual">
                            <!-- Diagramme de Gantt -->
                            <div class="pres-p13-gantt-box">
                                <div class="pres-p13-mini-title">${isEn ? 'Gantt Chart' : 'Diagramme de Gantt'}</div>
                                <svg viewBox="0 0 180 86" fill="none" class="pres-p13-gantt-svg">
                                    <line x1="14" y1="10" x2="14" y2="76" stroke="#475569" stroke-width="1.5"/>
                                    <line x1="14" y1="76" x2="170" y2="76" stroke="#475569" stroke-width="1.5"/>
                                    <rect x="22" y="16" width="52" height="10" rx="4" fill="#38bdf8"/>
                                    <rect x="52" y="32" width="64" height="10" rx="4" fill="#facc15"/>
                                    <rect x="88" y="48" width="56" height="10" rx="4" fill="#a855f7"/>
                                    <rect x="120" y="62" width="44" height="10" rx="4" fill="#22c55e"/>
                                </svg>
                            </div>
                            <!-- Tableau Jira -->
                            <div class="pres-p13-jira-box">
                                <div class="pres-p13-mini-title">${isEn ? 'Jira Board' : 'Tableau Jira'}</div>
                                <div class="pres-p13-jira-cols">
                                    <div class="pres-p13-jira-col">
                                        <span>${isEn ? 'To do' : 'À faire'}</span>
                                        <div class="pres-p13-jira-card is-highlight">${isEn ? 'To code' : 'À coder'}</div>
                                        <div class="pres-p13-jira-card muted">API</div>
                                    </div>
                                    <div class="pres-p13-jira-col">
                                        <span>${isEn ? 'Doing' : 'En cours'}</span>
                                        <div class="pres-p13-jira-card muted">Specs</div>
                                    </div>
                                    <div class="pres-p13-jira-col">
                                        <span>${isEn ? 'Done' : 'Fait'}</span>
                                        <div class="pres-p13-jira-card done">Init</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="pres-p13-logo-row">
                            ${planLogos.map((item) => `
                                <div class="pres-p13-logo-badge">
                                    ${renderP13LogoMedia(item)}
                                    <span>${escapeHtml(item.name)}</span>
                                </div>`).join('')}
                        </div>
                    </section>

                    <!-- ÉTAPE 2 : CODER -->
                    <section class="pres-p13-step-card pres-p13-step-2" data-p13-step="2">
                        <header class="pres-p13-stage-head">
                            <span class="pres-p13-step-num">2</span>
                            <h4>${isEn ? 'CODE' : 'CODER'}</h4>
                        </header>
                        <div class="pres-p13-vsc-window">
                            <div class="pres-p13-vsc-titlebar">
                                <div class="pres-p13-vsc-dots"><span></span><span></span><span></span></div>
                                <div class="pres-p13-vsc-tab">
                                    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" alt="VS Code">
                                    <span>pipeline_ia.py — VS Code</span>
                                </div>
                                <span class="pres-p13-os-pill">Windows · Linux</span>
                            </div>
                            <div class="pres-p13-vsc-body">
                                <div class="pres-p13-vsc-logo">
                                    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" alt="VS Code">
                                </div>
                                <pre class="pres-p13-vsc-code"><code class="pres-p13-code-line l1"><span class="kw">import</span> pandas <span class="kw">as</span> pd</code><code class="pres-p13-code-line l2"><span class="kw">from</span> langgraph <span class="kw">import</span> StateGraph</code><code class="pres-p13-code-line l3">engine = CppCore().optimize()</code><code class="pres-p13-code-line l4">git.commit(<span class="str">"feat: AI pipeline"</span>)</code></pre>
                            </div>
                        </div>
                        <div class="pres-p13-logo-row">
                            ${codeLogos.map((item) => `
                                <div class="pres-p13-logo-badge">
                                    ${renderP13LogoMedia(item)}
                                    <span>${escapeHtml(item.name)}</span>
                                </div>`).join('')}
                        </div>
                    </section>

                    <!-- ÉTAPE 3 : DONNÉES -->
                    <section class="pres-p13-step-card pres-p13-step-3" data-p13-step="3">
                        <header class="pres-p13-stage-head">
                            <span class="pres-p13-step-num">3</span>
                            <h4>${isEn ? 'DATA' : 'DONNÉES'}</h4>
                        </header>
                        <div class="pres-p13-stage-art">
                            <svg class="pres-p13-data-svg" viewBox="0 0 220 118" fill="none">
                                <g class="pres-p13-file pres-p13-file-1">
                                    <rect x="12" y="10" width="44" height="48" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
                                    <line x1="20" y1="24" x2="48" y2="24" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>
                                    <line x1="20" y1="33" x2="44" y2="33" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
                                    <line x1="20" y1="42" x2="38" y2="42" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
                                    <text x="34" y="53" text-anchor="middle" fill="#38bdf8" font-size="7" font-weight="800">CSV</text>
                                </g>
                                <g class="pres-p13-file pres-p13-file-2">
                                    <rect x="18" y="66" width="50" height="40" rx="6" fill="#0f172a" stroke="#a78bfa" stroke-width="1.8"/>
                                    <line x1="18" y1="78" x2="68" y2="78" stroke="#a78bfa" stroke-width="1.5"/>
                                    <line x1="35" y1="66" x2="35" y2="106" stroke="#a78bfa" stroke-width="1.2" stroke-opacity="0.7"/>
                                    <line x1="51" y1="66" x2="51" y2="106" stroke="#a78bfa" stroke-width="1.2" stroke-opacity="0.7"/>
                                </g>
                                <path class="pres-p13-inflow-path" d="M62 34 C96 34 108 52 134 54" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="4 4"/>
                                <path class="pres-p13-inflow-path" d="M72 86 C100 86 110 68 134 64" stroke="#a78bfa" stroke-width="2.2" stroke-dasharray="4 4"/>
                                <circle class="pres-p13-inflow-dot d1" cx="62" cy="34" r="4" fill="#fde047"/>
                                <circle class="pres-p13-inflow-dot d2" cx="72" cy="86" r="4" fill="#38bdf8"/>
                                <g class="pres-p13-db" transform="translate(140 22)">
                                    <ellipse cx="30" cy="15" rx="26" ry="9" fill="#0ea5e9" fill-opacity="0.28" stroke="#38bdf8" stroke-width="2"/>
                                    <path d="M4 15 V62 C4 69 56 69 56 62 V15" fill="#0f172a" fill-opacity="0.88" stroke="#38bdf8" stroke-width="2"/>
                                    <ellipse cx="30" cy="15" rx="26" ry="9" fill="#38bdf8" fill-opacity="0.22" stroke="#38bdf8" stroke-width="2"/>
                                    <path d="M4 31 C4 38 56 38 56 31" stroke="#38bdf8" stroke-width="1.6" stroke-opacity="0.8" fill="none"/>
                                    <path d="M4 47 C4 54 56 54 56 47" stroke="#38bdf8" stroke-width="1.6" stroke-opacity="0.8" fill="none"/>
                                    <circle cx="44" cy="24" r="2.5" fill="#22c55e"/>
                                    <circle cx="44" cy="40" r="2.5" fill="#fde047"/>
                                </g>
                            </svg>
                        </div>
                        <div class="pres-p13-logo-row">
                            ${dataLogos.map((item) => `
                                <div class="pres-p13-logo-badge">
                                    ${renderP13LogoMedia(item)}
                                    <span>${escapeHtml(item.name)}</span>
                                </div>`).join('')}
                        </div>
                    </section>

                    <!-- ÉTAPE 4 : CERVEAU IA (TOILE EXACTEMENT INCHANGÉE) -->
                    <section class="pres-p13-step-card pres-p13-step-4 pres-p13-stage-ai" data-p13-step="4">
                        <header class="pres-p13-stage-head">
                            <span class="pres-p13-step-num">4</span>
                            <h4>${isEn ? 'AI BRAIN' : 'CERVEAU IA'}</h4>
                        </header>
                        <div class="pres-p13-brain-arena">
                            <svg class="pres-p13-neural-svg" viewBox="0 0 396 296" fill="none">
                                <g class="pres-p13-ring-edges">${ringEdgesSvg}</g>
                                <g class="pres-p13-spokes">${spokesAndImpulsesSvg}</g>
                            </svg>

                            <div class="pres-p13-robot-center">
                                <svg class="pres-p13-robot-svg" viewBox="0 0 120 132" fill="none">
                                    <line x1="60" y1="20" x2="60" y2="10" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
                                    <circle cx="60" cy="8" r="4" fill="#fde047"/>
                                    <rect x="34" y="20" width="52" height="36" rx="13" fill="#1e293b" stroke="#ffffff" stroke-width="2.5"/>
                                    <rect x="41" y="27" width="38" height="22" rx="7" fill="#090d16"/>
                                    <rect x="48" y="33" width="7" height="9" rx="3.5" fill="#38bdf8"/>
                                    <rect x="65" y="33" width="7" height="9" rx="3.5" fill="#38bdf8"/>
                                    <path d="M53 50 Q60 54 67 50" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none"/>
                                    <rect x="53" y="56" width="14" height="6" rx="2" fill="#475569"/>
                                    <path d="M35 68 Q18 72 15 92" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round" fill="none"/>
                                    <circle cx="15" cy="94" r="5.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.8"/>
                                    <path d="M85 68 Q102 72 105 92" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round" fill="none"/>
                                    <circle cx="105" cy="94" r="5.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.8"/>
                                    <rect x="35" y="62" width="50" height="40" rx="12" fill="#1e293b" stroke="#ffffff" stroke-width="2.5"/>
                                    <circle cx="60" cy="82" r="11" fill="#0f172a" stroke="#facc15" stroke-width="2"/>
                                    <circle cx="60" cy="82" r="5" fill="#facc15"/>
                                    <rect x="43" y="102" width="12" height="14" rx="5" fill="#334155" stroke="#ffffff" stroke-width="2"/>
                                    <rect x="65" y="102" width="12" height="14" rx="5" fill="#334155" stroke="#ffffff" stroke-width="2"/>
                                    <ellipse cx="60" cy="122" rx="26" ry="4.5" fill="#000000" fill-opacity="0.4"/>
                                </svg>
                            </div>

                            <div class="pres-p13-nodes-layer">
                                ${orbitNodesHtml}
                            </div>
                        </div>

                        <div class="pres-p13-ai-tags">
                            ${aiTags.map((t) => `<span class="pres-p13-ai-tag">${escapeHtml(t)}</span>`).join('')}
                        </div>
                    </section>

                    <!-- ÉTAPE 5 : APPLICATION -->
                    <section class="pres-p13-step-card pres-p13-step-5" data-p13-step="5">
                        <header class="pres-p13-stage-head">
                            <span class="pres-p13-step-num">5</span>
                            <h4>APPLICATION</h4>
                        </header>
                        <div class="pres-p13-stage-art">
                            <svg class="pres-p13-app-svg" viewBox="0 0 210 116" fill="none">
                                <g class="pres-p13-screen">
                                    <rect x="12" y="12" width="118" height="78" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
                                    <rect x="19" y="19" width="104" height="62" rx="4" fill="#111827"/>
                                    <rect x="26" y="25" width="60" height="13" rx="6" fill="#334155"/>
                                    <rect x="50" y="42" width="66" height="15" rx="6" fill="#0ea5e9"/>
                                    <rect x="26" y="63" width="90" height="12" rx="6" fill="#1e293b" stroke="#475569" stroke-width="1"/>
                                    <circle cx="109" cy="69" r="3.2" fill="#22c55e"/>
                                    <rect x="62" y="90" width="18" height="8" fill="#475569"/>
                                    <rect x="49" y="97" width="44" height="4.5" rx="2" fill="#94a3b8"/>
                                </g>
                                <g class="pres-p13-phone">
                                    <rect x="146" y="20" width="50" height="82" rx="10" fill="#0f172a" stroke="#facc15" stroke-width="2"/>
                                    <rect x="151" y="29" width="40" height="62" rx="4" fill="#111827"/>
                                    <rect x="165" y="24" width="12" height="2.4" rx="1.2" fill="#64748b"/>
                                    <rect x="156" y="36" width="24" height="9" rx="4.5" fill="#334155"/>
                                    <rect x="160" y="49" width="26" height="11" rx="4.5" fill="#22c55e"/>
                                    <rect x="156" y="64" width="26" height="9" rx="4.5" fill="#0ea5e9"/>
                                    <rect x="156" y="78" width="30" height="7" rx="3.5" fill="#1e293b" stroke="#475569" stroke-width="0.9"/>
                                </g>
                            </svg>
                        </div>
                        <div class="pres-p13-logo-row">
                            ${appLogos.map((item) => `
                                <div class="pres-p13-logo-badge">
                                    ${renderP13LogoMedia(item)}
                                    <span>${escapeHtml(item.name)}</span>
                                </div>`).join('')}
                        </div>
                    </section>

                    <!-- TRANSITION 1 -> 2 : Carte Jira "À coder" s'envole et s'ouvre en VS Code -->
                    <div class="pres-p13-fx pres-p13-fx-12" data-p13-fx="12">
                        <div class="pres-p13-fx-jira-fly">
                            <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jira/jira-original.svg" alt="Jira">
                            <span>${isEn ? 'To code' : 'À coder'}</span>
                        </div>
                        <i class="fa-solid fa-arrow-right pres-p13-fx-arrow"></i>
                        <div class="pres-p13-fx-vsc-open">
                            <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" alt="VS Code">
                            <span>VS Code</span>
                        </div>
                    </div>

                    <!-- TRANSITION 2 -> 3 : Lignes de code -> points de données -> base -->
                    <div class="pres-p13-fx pres-p13-fx-23" data-p13-fx="23">
                        <div class="pres-p13-fx-code-bits">
                            <span>01</span><span>df</span><span>SQL</span>
                        </div>
                        <div class="pres-p13-fx-stream">
                            <span class="pres-p13-fx-dot d1"></span>
                            <span class="pres-p13-fx-dot d2"></span>
                            <span class="pres-p13-fx-dot d3"></span>
                        </div>
                        <div class="pres-p13-fx-db-target">
                            <i class="fa-solid fa-database"></i>
                        </div>
                    </div>

                    <!-- TRANSITION 3 -> 4 : Points coulent vers le cerveau et allument les neurones -->
                    <div class="pres-p13-fx pres-p13-fx-34" data-p13-fx="34">
                        <div class="pres-p13-fx-stream">
                            <span class="pres-p13-fx-dot d1"></span>
                            <span class="pres-p13-fx-dot d2"></span>
                            <span class="pres-p13-fx-dot d3"></span>
                        </div>
                        <div class="pres-p13-fx-brain-spark">
                            <i class="fa-solid fa-brain"></i>
                        </div>
                    </div>

                    <!-- TRANSITION 4 -> 5 : Robot lance une impulsion qui dessine écran & téléphone -->
                    <div class="pres-p13-fx pres-p13-fx-45" data-p13-fx="45">
                        <div class="pres-p13-fx-pulse-ring"></div>
                        <div class="pres-p13-fx-stream">
                            <span class="pres-p13-fx-dot d1"></span>
                            <span class="pres-p13-fx-dot d2"></span>
                        </div>
                        <div class="pres-p13-fx-devices-outline">
                            <i class="fa-solid fa-desktop"></i>
                            <i class="fa-solid fa-mobile-screen-button"></i>
                        </div>
                    </div>
                </div>
                </div>
            </div>`;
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
                        <div class="pres-stage-stack">
                            <svg class="pres-svg pres-svg-france" viewBox="0 0 240 206" fill="none">
                                <defs>
                                    <clipPath id="presFranceFrame">
                                        <rect x="8" y="6" width="224" height="192" rx="16" />
                                    </clipPath>
                                </defs>
                                <rect x="8" y="6" width="224" height="192" rx="16" fill="rgba(15, 23, 42, 0.45)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
                                <g clip-path="url(#presFranceFrame)">
                                    <g class="pres-france-zoom-group">
                                        <!-- Silhouette détaillée de la France + Corse -->
                                        <path class="pres-france-map" d="M122 18 L138 22 L148 34 L166 42 L188 54 L194 68 L184 82 L188 96 L178 112 L186 128 L194 144 L182 158 L166 162 L154 174 L138 174 L126 184 L106 184 L84 178 L66 172 L68 152 L62 128 L52 106 L34 98 L24 88 L36 78 L54 74 L68 62 L66 50 L82 48 L96 40 L108 26 Z" stroke-width="2.5" stroke-linejoin="round" />
                                        <path class="pres-france-corse" d="M206 164 L213 158 L217 172 L212 186 L205 178 Z" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.65)" stroke-width="1.8" stroke-linejoin="round" />
                                        <!-- Région Île-de-France mise en évidence -->
                                        <circle class="pres-idf-zone" cx="126" cy="64" r="14" fill="var(--pres-accent-soft)" stroke="var(--pres-accent)" stroke-width="1.5" stroke-dasharray="3 2" />
                                        <!-- Mini Tour Eiffel à gauche de l'épingle dans Paris -->
                                        <g class="pres-eiffel-tower">
                                            <line x1="114" y1="45" x2="114" y2="48.5" stroke="#fde047" stroke-width="1" stroke-linecap="round" />
                                            <path d="M114 48.5 L111.5 58.5 L109 64 H111 Q114 60.5 117 64 H119 L116.5 58.5 Z" fill="#fde047" stroke="#ffffff" stroke-width="0.65" stroke-linejoin="round" />
                                            <line x1="111" y1="57" x2="117" y2="57" stroke="#0f172a" stroke-width="0.8" />
                                            <line x1="112.3" y1="53" x2="115.7" y2="53" stroke="#0f172a" stroke-width="0.75" />
                                        </g>
                                        <!-- Épingle animée dont la pointe arrive au centre (126, 64) -->
                                        <g class="pres-paris-pin">
                                            <circle class="pres-pin-pulse" cx="126" cy="64" r="13" />
                                            <path d="M126 24 C117 24 110 31 110 40 C110 50 126 64 126 64 C126 64 142 50 142 40 C142 31 135 24 126 24 Z" class="pres-accent-fill" stroke="#ffffff" stroke-width="1.4" />
                                            <circle cx="126" cy="39" r="4.8" fill="#ffffff" />
                                        </g>
                                    </g>
                                </g>
                            </svg>
                            <div class="pres-logo-row" style="margin-top: -6px;">
                                <div class="pres-logo-pill">
                                    <i class="fa-solid fa-location-dot" style="color: var(--pres-accent)"></i>
                                    <span>Paris · Île-de-France</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 4:
                return `
                    <div class="pres-visual ${transClass} pres-scene-4" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg pres-svg-theater" viewBox="0 0 280 185" fill="none">
                                <defs>
                                    <clipPath id="presTheaterClip">
                                        <rect x="16" y="12" width="248" height="148" rx="12" />
                                    </clipPath>
                                </defs>
                                <!-- Fond scène et projecteur -->
                                <rect x="16" y="12" width="248" height="148" rx="12" fill="#170b18" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" />
                                <g clip-path="url(#presTheaterClip)">
                                    <polygon points="140,14 68,146 212,146" fill="rgba(253, 224, 71, 0.12)" />
                                    <!-- Public en bas de scène -->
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
                                    <!-- Toque centrale avec Bac+5 -->
                                    <g class="pres-grad-cap">
                                        <polygon points="140,46 196,68 140,90 84,68" class="pres-accent-fill" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                        <text x="140" y="72" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900">Bac+5</text>
                                        <path d="M108 79 V104 C108 114 172 114 172 104 V79" fill="#0f172a" stroke="#ffffff" stroke-width="2.5" />
                                        <line x1="188" y1="71" x2="188" y2="104" stroke="#fde047" stroke-width="3" stroke-linecap="round" />
                                        <circle cx="188" cy="108" r="4.5" fill="#fde047" />
                                    </g>
                                    <!-- Rideaux fermés au début puis qui s'ouvrent -->
                                    <path class="pres-curtain-left" d="M16 12 H142 V160 H16 Z" fill="#991b1b" stroke="#dc2626" stroke-width="1.5" />
                                    <path class="pres-curtain-right" d="M138 12 H264 V160 H138 Z" fill="#991b1b" stroke="#dc2626" stroke-width="1.5" />
                                    <path d="M16 12 H264 V28 Q210 38 140 28 Q70 38 16 28 Z" fill="#b91c1c" />
                                </g>
                            </svg>
                            <div class="pres-diploma-steps">
                                <span class="pres-diploma-step" style="--step-i: 0">Brevet</span>
                                <i class="fa-solid fa-arrow-right pres-step-arrow" aria-hidden="true"></i>
                                <span class="pres-diploma-step" style="--step-i: 1">Bac STI2D</span>
                                <i class="fa-solid fa-arrow-right pres-step-arrow" aria-hidden="true"></i>
                                <span class="pres-diploma-step" style="--step-i: 2">BTS SNIR</span>
                                <i class="fa-solid fa-arrow-right pres-step-arrow" aria-hidden="true"></i>
                                <span class="pres-diploma-step" style="--step-i: 3">Licence 3</span>
                                <i class="fa-solid fa-arrow-right pres-step-arrow" aria-hidden="true"></i>
                                <span class="pres-diploma-step is-current" style="--step-i: 4">Master</span>
                            </div>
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
                                <circle class="pres-planet-land-ring" cx="216" cy="42" r="18" fill="none" stroke="#fde047" stroke-width="2" />
                                <circle cx="216" cy="42" r="18" class="pres-accent-fill" fill-opacity="0.25" stroke="var(--pres-accent)" stroke-width="2" />
                                <ellipse cx="216" cy="42" rx="26" ry="7" transform="rotate(-18 216 42)" stroke="#fde047" stroke-width="1.6" fill="none" />
                                <text x="216" y="45" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="800">2027</text>
                            </g>
                            <!-- Trajectoire vers la planète 2027 -->
                            <path class="pres-rocket-trail" d="M140 128 Q166 76 204 48" stroke="#fde047" stroke-width="2" stroke-dasharray="5 5" stroke-opacity="0.7" fill="none" />
                            <!-- Planète de départ Bac+5 et fumée de décollage -->
                            <g class="pres-origin-planet">
                                <circle cx="140" cy="196" r="34" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />
                                <ellipse cx="140" cy="196" rx="48" ry="10" transform="rotate(-10 140 196)" stroke="#38bdf8" stroke-width="1.4" stroke-opacity="0.55" fill="none" />
                                <text x="140" y="198" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">Bac+5</text>
                            </g>
                            <g class="pres-rocket-smoke">
                                <circle cx="116" cy="166" r="10" fill="rgba(255,255,255,0.35)" />
                                <circle cx="140" cy="164" r="13" fill="rgba(255,255,255,0.45)" />
                                <circle cx="164" cy="166" r="10" fill="rgba(255,255,255,0.35)" />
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
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 270 155" fill="none">
                                <!-- Pipeline Capgemini : Données -> Automatisation IA -> Base sécurisée -->
                                <path class="pres-workflow-line" d="M46 122 H224" stroke="rgba(56,189,248,0.45)" stroke-width="3" stroke-dasharray="6 5" />
                                <circle class="pres-workflow-pulse" cx="46" cy="122" r="5" fill="#fde047" />
                                <circle class="pres-workflow-pulse p2" cx="46" cy="122" r="4" fill="#38bdf8" />
                                <!-- Nœud source : Fichiers / Données -->
                                <g transform="translate(18 102)">
                                    <rect width="34" height="36" rx="7" fill="#0f172a" stroke="#94a3b8" stroke-width="1.8" />
                                    <line x1="9" y1="12" x2="25" y2="12" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                                    <line x1="9" y1="19" x2="22" y2="19" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" />
                                    <line x1="9" y1="26" x2="19" y2="26" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" />
                                </g>
                                <!-- 3 engrenages Power Platform & IA imbriqués -->
                                <g class="pres-gear pres-gear-1">
                                    <circle cx="94" cy="58" r="27" stroke="#0ea5e9" stroke-width="10" stroke-dasharray="10 6" />
                                    <circle cx="94" cy="58" r="17" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5" />
                                    <line x1="82" y1="58" x2="106" y2="58" stroke="#38bdf8" stroke-width="2" />
                                    <line x1="94" y1="46" x2="94" y2="70" stroke="#38bdf8" stroke-width="2" />
                                    <circle cx="94" cy="58" r="6" fill="#38bdf8" />
                                </g>
                                <g class="pres-gear pres-gear-2">
                                    <circle cx="144" cy="80" r="22" stroke="#ffffff" stroke-width="8" stroke-dasharray="8 5.5" />
                                    <circle cx="144" cy="80" r="14" fill="#0f172a" stroke="#fde047" stroke-width="2" />
                                    <polygon points="145,71 139,80 144,80 142,89 150,79 145,79" fill="#fde047" />
                                </g>
                                <g class="pres-gear pres-gear-3">
                                    <circle cx="186" cy="48" r="17" stroke="var(--pres-accent, #ef4444)" stroke-width="7" stroke-dasharray="7 5" />
                                    <circle cx="186" cy="48" r="10" fill="#0f172a" stroke="#ffffff" stroke-width="2" />
                                    <circle cx="186" cy="48" r="4" fill="#ffffff" />
                                </g>
                                <!-- Nœud cible : Base de données sécurisée -->
                                <g class="pres-cap-db" transform="translate(216 98)">
                                    <rect width="38" height="40" rx="8" fill="#0f172a" stroke="#22c55e" stroke-width="2" />
                                    <ellipse cx="19" cy="14" rx="10" ry="4" fill="#22c55e" fill-opacity="0.3" stroke="#22c55e" stroke-width="1.6" />
                                    <path d="M9 14 V26 C9 29 29 29 29 26 V14" stroke="#22c55e" stroke-width="1.6" fill="none" />
                                    <path d="M9 20 C9 23 29 23 29 20" stroke="#22c55e" stroke-width="1.4" fill="none" />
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
                                <!-- Écran TV JO 2024 : 1) HTML (texte) -> 2) CSS (couleurs) -> 3) JS (animations) -->
                                <rect x="26" y="16" width="208" height="108" rx="10" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                <!-- Fond brut puis couleur CSS -->
                                <rect x="36" y="26" width="188" height="88" rx="5" fill="#1e293b" />
                                <rect class="pres-jo-css-bg" x="36" y="26" width="188" height="88" rx="5" fill="#172554" />
                                <!-- Étape 1 : Texte HTML brut -->
                                <text x="66" y="44" text-anchor="middle" fill="#cbd5e1" font-size="8.5" font-weight="700">LIVE</text>
                                <text x="158" y="44" text-anchor="middle" fill="#e2e8f0" font-size="10" font-weight="700">PARIS 2024</text>
                                <rect x="48" y="55" width="164" height="32" rx="6" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
                                <text x="130" y="76" text-anchor="middle" fill="#e2e8f0" font-size="16" font-weight="700" letter-spacing="1.5">00 : 24 : 15</text>
                                <line x1="52" y1="100" x2="188" y2="100" stroke="rgba(255,255,255,0.35)" stroke-width="3" stroke-linecap="round" />
                                <!-- Étape 2 : Couleurs CSS -->
                                <g class="pres-jo-css-layer">
                                    <rect x="44" y="33" width="44" height="15" rx="4" fill="#ef4444" />
                                    <text x="66" y="44" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800">LIVE</text>
                                    <text x="158" y="44" text-anchor="middle" fill="#fde047" font-size="10" font-weight="800">PARIS 2024</text>
                                    <rect x="48" y="55" width="164" height="32" rx="6" fill="rgba(15, 23, 42, 0.78)" stroke="#38bdf8" stroke-width="1.5" />
                                    <rect x="44" y="94" width="172" height="12" rx="3" fill="rgba(56, 189, 248, 0.22)" />
                                </g>
                                <!-- Étape 3 : Animations JS (point live, compteur & ticker) -->
                                <g class="pres-jo-js-layer">
                                    <circle class="pres-jo-live-dot" cx="50" cy="40.5" r="2.5" fill="#ffffff" />
                                    <text class="pres-jo-countdown" x="130" y="76" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800" letter-spacing="1.5">00 : 24 : 15</text>
                                    <line class="pres-jo-ticker" x1="52" y1="100" x2="188" y2="100" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
                                </g>
                                <!-- Badges d'étapes HTML -> CSS -> JS -->
                                <g class="pres-jo-step-tag s-html">
                                    <rect x="40" y="130" width="44" height="15" rx="7.5" fill="#e34f26" />
                                    <text x="62" y="140.5" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800">HTML</text>
                                </g>
                                <g class="pres-jo-step-tag s-css">
                                    <rect x="108" y="130" width="44" height="15" rx="7.5" fill="#2563eb" />
                                    <text x="130" y="140.5" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800">CSS</text>
                                </g>
                                <g class="pres-jo-step-tag s-js">
                                    <rect x="176" y="130" width="44" height="15" rx="7.5" fill="#facc15" />
                                    <text x="198" y="140.5" text-anchor="middle" fill="#0f172a" font-size="7.5" font-weight="900">JS</text>
                                </g>
                                <!-- Pied TV -->
                                <line x1="130" y1="124" x2="130" y2="130" stroke="#ffffff" stroke-width="4" />
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="streamvision.jpg" alt="StreamVision">
                                    <span>BTS · StreamVision</span>
                                </div>
                            </div>
                        </div>
                        <div class="pres-stage-stack pres-scene-8-devices" hidden>
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 300 172" fill="none">
                                <!-- Étape 1 : PC Portable (WordPress · Laragon) -->
                                <g class="pres-tiq-pc-layer">
                                    <rect x="14" y="18" width="132" height="82" rx="6" fill="#0f172a" stroke="#ffffff" stroke-width="2.4" />
                                    <rect x="22" y="26" width="116" height="66" rx="3" fill="#1e293b" />
                                    <rect x="26" y="30" width="108" height="12" rx="2" fill="#38bdf8" fill-opacity="0.28" />
                                    <text x="34" y="39" fill="#ffffff" font-size="7.5" font-weight="800">WEB · WP</text>
                                    <rect x="26" y="46" width="50" height="40" rx="3" class="pres-accent-fill" fill-opacity="0.82" />
                                    <rect x="82" y="46" width="52" height="17" rx="3" fill="rgba(255,255,255,0.16)" />
                                    <rect x="82" y="68" width="52" height="18" rx="3" fill="rgba(56,189,248,0.28)" />
                                    <path d="M4 102 H156 L148 112 H12 Z" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round" />
                                    <rect x="64" y="105" width="32" height="4" rx="1.5" fill="#475569" />
                                </g>

                                <!-- Étape 2 : Tablette (Base SQL · PHP) -->
                                <g class="pres-tiq-tab-layer">
                                    <rect x="166" y="20" width="70" height="94" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2.4" />
                                    <rect x="173" y="28" width="56" height="76" rx="3" fill="#1e293b" />
                                    <rect x="178" y="34" width="46" height="14" rx="2.5" fill="#38bdf8" fill-opacity="0.35" />
                                    <rect x="180" y="54" width="10" height="24" rx="2" class="pres-accent-fill" />
                                    <rect x="195" y="60" width="10" height="18" rx="2" fill="#38bdf8" />
                                    <rect x="210" y="50" width="10" height="28" rx="2" fill="#fde047" />
                                    <line x1="178" y1="88" x2="222" y2="88" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
                                    <line x1="178" y1="96" x2="212" y2="96" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" />
                                    <circle cx="201" cy="109" r="2.2" fill="#94a3b8" />
                                </g>

                                <!-- Étape 3 : Smartphone Android (App Kotlin) -->
                                <g class="pres-tiq-phone-layer">
                                    <g class="pres-tiqtec-phone">
                                        <rect x="248" y="40" width="40" height="74" rx="8" fill="#0f172a" stroke="#22c55e" stroke-width="2.2" />
                                        <rect x="253" y="48" width="30" height="56" rx="3" fill="#1e293b" />
                                        <rect x="256" y="51" width="24" height="10" rx="2" fill="#22c55e" fill-opacity="0.85" />
                                        <text x="268" y="58.5" text-anchor="middle" fill="#090d16" font-size="6.5" font-weight="900">APP</text>
                                        <rect class="pres-tiqtec-app-card pres-accent-fill" x="257" y="66" width="22" height="14" rx="3" />
                                        <line x1="257" y1="87" x2="279" y2="87" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                                        <line x1="257" y1="94" x2="274" y2="94" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" />
                                        <circle class="pres-tiqtec-ping" cx="283" cy="44" r="4" fill="#22c55e" stroke="#ffffff" stroke-width="1" />
                                    </g>
                                </g>

                                <!-- Badges d'étapes WordPress/Laragon -> SQL/PHP -> Kotlin -->
                                <g class="pres-tiq-step-tag s-wp">
                                    <rect x="22" y="132" width="88" height="16" rx="8" fill="#2563eb" />
                                    <text x="66" y="143" text-anchor="middle" fill="#ffffff" font-size="7" font-weight="800">WP · Laragon</text>
                                </g>
                                <g class="pres-tiq-step-tag s-sql">
                                    <rect x="122" y="132" width="76" height="16" rx="8" fill="#0ea5e9" />
                                    <text x="160" y="143" text-anchor="middle" fill="#ffffff" font-size="7" font-weight="800">SQL · PHP</text>
                                </g>
                                <g class="pres-tiq-step-tag s-kotlin">
                                    <rect x="210" y="132" width="68" height="16" rx="8" fill="#22c55e" />
                                    <text x="244" y="143" text-anchor="middle" fill="#090d16" font-size="7.5" font-weight="900">Kotlin</text>
                                </g>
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
                                    <g class="pres-fork-lift-group">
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
                                    </g>
                                    <circle cx="70" cy="146" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                    <circle cx="110" cy="146" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                </g>
                                <!-- Palette à droite avec cartons posés par le chariot -->
                                <g class="pres-warehouse-boxes">
                                    <rect x="198" y="148" width="52" height="6" rx="1.5" fill="#92400e" stroke="#fde68a" stroke-width="1" />
                                    <rect x="200" y="126" width="22" height="22" rx="2.5" fill="#b45309" stroke="#ffffff" stroke-width="1.5" />
                                    <line x1="211" y1="126" x2="211" y2="133" stroke="#fef3c7" stroke-width="2" />
                                    <rect x="222" y="128" width="22" height="20" rx="2.5" fill="#d97706" stroke="#ffffff" stroke-width="1.5" />
                                    <line x1="233" y1="128" x2="233" y2="134" stroke="#fef3c7" stroke-width="2" />
                                    <g class="pres-placed-boxes">
                                        <rect x="204" y="104" width="24" height="22" rx="2.5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5" />
                                        <line x1="216" y1="104" x2="216" y2="111" stroke="#fef3c7" stroke-width="2" />
                                        <rect x="228" y="108" width="18" height="20" rx="2.5" fill="#fbbf24" stroke="#ffffff" stroke-width="1.5" />
                                        <line x1="237" y1="108" x2="237" y2="114" stroke="#fef3c7" stroke-width="2" />
                                    </g>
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
                            <svg class="pres-svg" viewBox="0 0 260 175" fill="none">
                                <!-- Tableau vert avec cadre bois et rebord à craies -->
                                <rect x="34" y="14" width="192" height="86" rx="8" fill="#14532d" stroke="#b45309" stroke-width="5" />
                                <rect x="28" y="98" width="204" height="7" rx="3" fill="#d97706" stroke="#92400e" stroke-width="1" />
                                <rect x="172" y="95" width="14" height="3.5" rx="1" fill="#ffffff" />
                                <rect x="190" y="95" width="12" height="3.5" rx="1" fill="#fde047" />
                                <rect x="208" y="93" width="18" height="5.5" rx="1.5" fill="#475569" />
                                <!-- Mots à la craie sur le tableau -->
                                <text x="130" y="36" text-anchor="middle" fill="#fde047" font-size="10.5" font-weight="800" opacity="0.95">${lang === 'en' ? 'Middle School Chaplaincy' : 'Aumônerie des collèges'}</text>
                                <text class="pres-chalk-line" x="52" y="54" fill="#ffffff" font-size="9" font-weight="700" opacity="0.92">${lang === 'en' ? '• Listening &amp; Kindness' : '• Écoute &amp; Bienveillance'}</text>
                                <text class="pres-chalk-line" x="52" y="70" fill="rgba(255,255,255,0.85)" font-size="9" font-weight="700">${lang === 'en' ? '• Games &amp; Sharing' : '• Jeux, Débats &amp; Entraide'}</text>
                                <text class="pres-chalk-line" x="52" y="86" fill="#bae6fd" font-size="9" font-weight="700">${lang === 'en' ? '• Community &amp; Joy' : '• Partage &amp; Vivre ensemble'}</text>
                                <!-- Cœur dessiné à la craie à droite du tableau -->
                                <path d="M196 80 C186 72 186 62 192 62 C195 62 196 65 196 65 C196 65 197 62 200 62 C206 62 206 72 196 80 Z" stroke="#fda4af" stroke-width="2" fill="rgba(253,164,175,0.18)" />

                                <!-- Élève 1 (gauche) : lève la main avec enthousiasme -->
                                <g class="pres-student pres-student-1">
                                    <path class="pres-hand-raise" d="M52 142 Q44 126 48 110" stroke="#fde047" stroke-width="4" stroke-linecap="round" fill="none" />
                                    <circle class="pres-hand-raise" cx="48" cy="108" r="3.5" fill="#fde047" />
                                    <circle cx="72" cy="126" r="11" fill="#fde047" stroke="#ffffff" stroke-width="1.4" />
                                    <circle cx="68.5" cy="125" r="1.4" fill="#0f172a" />
                                    <circle cx="75.5" cy="125" r="1.4" fill="#0f172a" />
                                    <path d="M68 129.5 Q72 133 76 129.5" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" fill="none" />
                                    <path d="M56 156 C56 141 88 141 88 156 Z" class="pres-accent-fill" stroke="#ffffff" stroke-width="1.4" />
                                    <text class="pres-kid-bubble b1" x="42" y="102" fill="#fde047" font-size="11" font-weight="900">!</text>
                                </g>

                                <!-- Élève 2 (centre) : rigole de bon cœur -->
                                <g class="pres-student pres-student-2">
                                    <circle cx="130" cy="123" r="12" fill="#ffffff" stroke="#fde047" stroke-width="1.5" />
                                    <path d="M124 121 Q126.5 118 129 121" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round" fill="none" />
                                    <path d="M131 121 Q133.5 118 136 121" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round" fill="none" />
                                    <path d="M125 126 Q130 132 135 126 Z" fill="#ef4444" />
                                    <path d="M112 156 C112 139 148 139 148 156 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="1.4" />
                                    <text class="pres-kid-bubble b2" x="150" y="114" fill="#ffffff" font-size="9" font-weight="800">Haha!</text>
                                </g>

                                <!-- Élève 3 (droite) : lève les mains et sourit -->
                                <g class="pres-student pres-student-3">
                                    <path class="pres-hand-wave" d="M204 142 Q212 128 208 114" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" fill="none" />
                                    <circle class="pres-hand-wave" cx="208" cy="112" r="3.5" fill="#38bdf8" />
                                    <circle cx="188" cy="126" r="11" fill="#38bdf8" stroke="#ffffff" stroke-width="1.4" />
                                    <circle cx="184.5" cy="125" r="1.4" fill="#0f172a" />
                                    <circle cx="191.5" cy="125" r="1.4" fill="#0f172a" />
                                    <path d="M184 129.5 Q188 133 192 129.5" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" fill="none" />
                                    <path d="M172 156 C172 141 204 141 204 156 Z" fill="#a855f7" stroke="#ffffff" stroke-width="1.4" />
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
                const icons = ['fa-file-lines', 'fa-globe', 'fa-scale-balanced', 'fa-heart-pulse', 'fa-face-smile', 'fa-chart-line', 'fa-store', 'fa-mobile-screen-button'];
                const thumbs = ['AnalyseCV-Steve.png', 'DashboardAstronomie.png', '', 'DashboardSanté.png', 'cnn.png', '', 'siteparfum.png', ''];
                return `
                    <div class="pres-visual ${transClass} pres-scene-11" aria-hidden="true">
                        <div class="pres-project-cards pres-project-grid-8">
                            ${projs.map((p, idx) => `
                                <div class="pres-project-card pres-project-burst" style="--card-i: ${idx}">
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
                return buildScene13Pipeline(lang, transClass);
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
            case 16: {
                const isEn = lang === 'en';
                const makeMiniBot = (x, y, opts = {}) => {
                    const eyeColor = opts.eyeColor || '#ffffff';
                    const bodyColor = opts.bodyColor || '#0f172a';
                    const accent = opts.accent || 'var(--pres-accent, #ef4444)';
                    const cls = opts.cls ? ` ${opts.cls}` : '';
                    const extra = opts.extra || '';
                    const eyes = opts.zen
                        ? `<path d="M9 12 Q12 9 15 12" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" />
                           <path d="M19 12 Q22 9 25 12" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" />`
                        : opts.panic
                            ? `<circle cx="12" cy="12.5" r="3" fill="#ffffff" /><circle cx="12" cy="12.5" r="1.2" fill="#090d16" />
                               <circle cx="22" cy="12.5" r="3" fill="#ffffff" /><circle cx="22" cy="12.5" r="1.2" fill="#090d16" />`
                            : `<rect x="10.5" y="10.5" width="3.2" height="4.2" rx="1" fill="${eyeColor}" />
                               <rect x="20.3" y="10.5" width="3.2" height="4.2" rx="1" fill="${eyeColor}" />`;
                    const arms = opts.armsUp
                        ? `<path d="M7 26 Q2 18 5 11" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" />
                           <circle cx="5" cy="10.5" r="2.2" fill="#ffffff" />
                           <path d="M27 26 Q32 18 29 11" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" />
                           <circle cx="29" cy="10.5" r="2.2" fill="#ffffff" />`
                        : `<path d="M7 26 Q2 31 5 35" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" fill="none" />
                           <circle cx="5" cy="35.5" r="2" fill="#ffffff" />
                           <path d="M27 26 Q32 31 29 35" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" fill="none" />
                           <circle cx="29" cy="35.5" r="2" fill="#ffffff" />`;
                    return `
                        <g class="pres-mini-full${cls}" transform="translate(${x}, ${y})">
                            <line x1="17" y1="4" x2="17" y2="0" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
                            <circle cx="17" cy="-1" r="1.8" fill="#fde047" />
                            <rect x="4" y="4" width="26" height="19" rx="6.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.7" />
                            <rect x="8" y="8" width="18" height="9.5" rx="3" fill="#090d16" />
                            ${eyes}
                            ${arms}
                            <rect x="8" y="23.5" width="18" height="14" rx="4" fill="${bodyColor}" stroke="#ffffff" stroke-width="1.4" />
                            <polygon points="17,24.5 15,28 17,35 19,28" fill="${accent}" />
                            ${extra}
                        </g>`;
                };

                const confettiMarkup = `
                    <g class="pres-why-confetti">
                        <rect x="65" y="28" width="5" height="5" rx="1" fill="#fde047" />
                        <circle cx="115" cy="20" r="3" fill="#38bdf8" />
                        <rect x="172" y="18" width="5" height="5" rx="1" fill="#22c55e" />
                        <circle cx="228" cy="24" r="3" fill="#f43f5e" />
                        <rect x="275" y="32" width="5" height="5" rx="1" fill="#a855f7" />
                        <circle cx="92" cy="42" r="2.5" fill="#22c55e" />
                        <circle cx="252" cy="40" r="2.5" fill="#fde047" />
                    </g>`;

                return `
                    <div class="pres-visual ${transClass} pres-scene-16" aria-hidden="true">
                        <!-- Étape 1 : Hélicoptère + banderole TRÈS PONCTUEL (ligne flex, O = montre) -->
                        <div class="pres-why-step pres-why-step-1 is-active">
                            <div class="pres-heli-stage">
                                <div class="pres-heli-fly-wrap">
                                    <div class="pres-punctual-banner">
                                        <span class="pres-punctual-kicker">${isEn ? 'ALWAYS' : 'TRÈS'}</span>
                                        <div class="pres-punctual-word">
                                            ${isEn
                                                ? `<span>PUNCTUAL</span><span class="pres-watch-letter" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" fill="#ffffff" stroke="var(--pres-accent, #ef4444)" stroke-width="2.6"/><line class="pres-watch-hour" x1="14" y1="14" x2="14" y2="8.5" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/><line class="pres-watch-min" x1="14" y1="14" x2="19.5" y2="11" stroke="var(--pres-accent, #ef4444)" stroke-width="1.8" stroke-linecap="round"/><circle cx="14" cy="14" r="1.6" fill="#0f172a"/></svg></span>`
                                                : `<span>P</span><span class="pres-watch-letter" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" fill="#ffffff" stroke="var(--pres-accent, #ef4444)" stroke-width="2.6"/><line class="pres-watch-hour" x1="14" y1="14" x2="14" y2="8.5" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/><line class="pres-watch-min" x1="14" y1="14" x2="19.5" y2="11" stroke="var(--pres-accent, #ef4444)" stroke-width="1.8" stroke-linecap="round"/><circle cx="14" cy="14" r="1.6" fill="#0f172a"/></svg></span><span>NCTUEL</span>`
                                            }
                                        </div>
                                    </div>
                                    <svg class="pres-heli-svg" viewBox="0 0 132 96" fill="none">
                                        <line x1="0" y1="54" x2="22" y2="54" stroke="#e2e8f0" stroke-width="2.2" stroke-dasharray="4 3" />
                                        <g class="pres-heli-craft">
                                            <line x1="36" y1="14" x2="114" y2="14" class="pres-heli-rotor" stroke="#fde047" stroke-width="3.4" stroke-linecap="round" />
                                            <line x1="75" y1="14" x2="75" y2="25" stroke="#ffffff" stroke-width="2.6" />
                                            <path d="M36 48 L14 44 L10 34" stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round" fill="none" />
                                            <circle cx="10" cy="33" r="5" stroke="#fde047" stroke-width="1.8" fill="none" />
                                            <ellipse cx="74" cy="48" rx="36" ry="22" fill="#1e293b" stroke="#ffffff" stroke-width="2.2" />
                                            <path d="M56 30 C82 28 104 36 106 50 H56 Z" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.7" />
                                            <!-- Mini robot pilote avec corps et bras -->
                                            <rect x="64" y="32" width="18" height="14" rx="4.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                                            <rect x="69" y="36" width="3" height="4" rx="1" fill="#ffffff" />
                                            <rect x="76" y="36" width="3" height="4" rx="1" fill="#ffffff" />
                                            <rect x="67" y="46" width="12" height="7" rx="2" fill="#0f172a" stroke="#ffffff" stroke-width="1" />
                                            <line x1="79" y1="49" x2="88" y2="47" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
                                            <path d="M52 74 H96 M60 66 L56 74 M88 66 L92 74" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round" />
                                        </g>
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <!-- Étape 2 : La montre se détache, grandit au centre, aiguilles accélèrent, cadran -> tourbillon, robot jaillit vers l'équipe -->
                        <div class="pres-why-step pres-why-step-2" hidden>
                            <svg class="pres-svg pres-svg-why" viewBox="0 0 340 190" fill="none">
                                <line x1="16" y1="166" x2="324" y2="166" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-linecap="round" />
                                <!-- Montre qui grandit et devient tourbillon-portail -->
                                <g class="pres-morph-watch" transform="translate(64, 86)">
                                    <circle class="pres-vortex-ring" cx="0" cy="0" r="34" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="3" />
                                    <circle class="pres-vortex-swirl" cx="0" cy="0" r="24" fill="rgba(168,85,247,0.28)" stroke="var(--pres-accent, #ef4444)" stroke-width="2.5" stroke-dasharray="7 5" />
                                    <circle class="pres-watch-face" cx="0" cy="0" r="18" fill="#ffffff" stroke="var(--pres-accent, #ef4444)" stroke-width="2.5" />
                                    <line class="pres-watch-hour-fast" x1="0" y1="0" x2="0" y2="-9" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" />
                                    <line class="pres-watch-min-fast" x1="0" y1="0" x2="10" y2="-5" stroke="var(--pres-accent, #ef4444)" stroke-width="1.8" stroke-linecap="round" />
                                </g>
                                <!-- 4e mini robot qui jaillit du tourbillon et atterrit près de la table -->
                                ${makeMiniBot(106, 122, { cls: ' pres-tele-bot', armsUp: true })}
                                <!-- Table de l'équipe + 3 mini robots avec corps et bras -->
                                <g class="pres-team-group">
                                    ${makeMiniBot(166, 72, { eyeColor: '#38bdf8' })}
                                    ${makeMiniBot(216, 66, { eyeColor: '#fde047' })}
                                    ${makeMiniBot(268, 72, { eyeColor: '#22c55e' })}
                                    <rect x="154" y="114" width="154" height="12" rx="4" fill="#334155" stroke="#ffffff" stroke-width="1.6" />
                                    <line x1="172" y1="126" x2="172" y2="166" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" />
                                    <line x1="290" y1="126" x2="290" y2="166" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" />
                                    <rect x="166" y="94" width="26" height="16" rx="2.5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5" />
                                    <rect x="208" y="96" width="30" height="15" rx="2" fill="#fef9c3" stroke="#d97706" stroke-width="1.2" />
                                    <line x1="213" y1="103" x2="233" y2="103" stroke="#0f172a" stroke-width="1.5" />
                                    <g class="pres-team-puzzle" transform="translate(254, 95)">
                                        <rect class="pres-puz-a" x="0" y="2" width="14" height="14" rx="2.5" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.2" />
                                        <rect class="pres-puz-b" x="14" y="2" width="14" height="14" rx="2.5" fill="#22c55e" stroke="#ffffff" stroke-width="1.2" />
                                    </g>
                                </g>
                            </svg>
                        </div>

                        <!-- Étape 3 : Chef + tableau 3 colonnes À faire / En cours / Terminé + travail + high-five confettis -->
                        <div class="pres-why-step pres-why-step-3" hidden>
                            <svg class="pres-svg pres-svg-why" viewBox="0 0 340 190" fill="none">
                                ${confettiMarkup}
                                <!-- Tableau Kanban 3 colonnes -->
                                <g class="pres-kanban-board" transform="translate(106, 10)">
                                    <rect x="0" y="0" width="218" height="92" rx="8" fill="#0f172a" stroke="#ffffff" stroke-width="1.8" />
                                    <line x1="72" y1="4" x2="72" y2="88" stroke="rgba(255,255,255,0.22)" stroke-width="1.4" />
                                    <line x1="145" y1="4" x2="145" y2="88" stroke="rgba(255,255,255,0.22)" stroke-width="1.4" />
                                    <text x="36" y="16" text-anchor="middle" fill="#cbd5e1" font-size="8" font-weight="800">${isEn ? 'To do' : 'À faire'}</text>
                                    <text x="108" y="16" text-anchor="middle" fill="#38bdf8" font-size="8" font-weight="800">${isEn ? 'Doing' : 'En cours'}</text>
                                    <text x="181" y="16" text-anchor="middle" fill="#22c55e" font-size="8" font-weight="800">${isEn ? 'Done' : 'Terminé'}</text>
                                    <rect class="pres-kcard k1" x="10" y="25" width="52" height="14" rx="3.5" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1" />
                                    <rect class="pres-kcard k2" x="10" y="45" width="52" height="14" rx="3.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                                    <rect class="pres-kcard k3" x="10" y="65" width="52" height="14" rx="3.5" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                                </g>
                                <!-- Chef avec brassard et mégaphone -->
                                ${makeMiniBot(18, 62, {
                                    cls: ' pres-chef-bot',
                                    extra: `<rect x="4" y="26" width="8" height="5" rx="1.5" fill="var(--pres-accent, #ef4444)" stroke="#fde047" stroke-width="1" />
                                            <polygon points="31,14 48,7 48,22 31,16" fill="#fde047" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round" />
                                            <path class="pres-mega-wave" d="M52 10 Q56 15 52 20" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" fill="none" />`
                                })}
                                <!-- 3 robots équipiers : ordinateur, outil, graphique -->
                                ${makeMiniBot(120, 128, {
                                    cls: ' pres-worker-bot',
                                    extra: `<rect x="-2" y="34" width="16" height="10" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3" />`
                                })}
                                ${makeMiniBot(192, 128, {
                                    cls: ' pres-worker-bot',
                                    extra: `<rect x="28" y="26" width="3.5" height="12" rx="1.5" transform="rotate(-25 29 32)" fill="#cbd5e1" />`
                                })}
                                ${makeMiniBot(264, 128, {
                                    cls: ' pres-worker-bot',
                                    armsUp: true,
                                    extra: `<rect x="26" y="32" width="14" height="12" rx="2" fill="#0f172a" stroke="#22c55e" stroke-width="1.2" />
                                            <rect x="29" y="38" width="2.5" height="4" fill="#38bdf8" /><rect x="33" y="35" width="2.5" height="7" fill="#fde047" />`
                                })}
                                <path class="pres-highfive-burst" d="M172 114 L175 121 L182 124 L175 127 L172 134 L169 127 L162 124 L169 121 Z" fill="#fde047" />
                                <path class="pres-highfive-burst" d="M244 114 L247 121 L254 124 L247 127 L244 134 L241 127 L234 124 L241 121 Z" fill="#22c55e" />
                            </svg>
                        </div>

                        <!-- Étape 4 : Alarme + robot qui panique + robot zen avec tasse qui répare tout -->
                        <div class="pres-why-step pres-why-step-4" hidden>
                            <svg class="pres-svg pres-svg-why" viewBox="0 0 340 190" fill="none">
                                <g class="pres-alarm-beacon" transform="translate(152, 14)">
                                    <rect x="4" y="22" width="28" height="8" rx="3" fill="#334155" stroke="#ffffff" stroke-width="1.3" />
                                    <path class="pres-alarm-dome" d="M8 22 C8 8 28 8 28 22 Z" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.4" />
                                    <path class="pres-alarm-wave" d="M-8 10 Q-14 16 -8 22 M44 10 Q50 16 44 22" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" fill="none" />
                                </g>
                                ${makeMiniBot(56, 74, {
                                    cls: ' pres-panic-bot',
                                    panic: true,
                                    armsUp: true,
                                    extra: `<text x="-10" y="6" fill="#ef4444" font-size="16" font-weight="900">!</text>
                                            <text x="36" y="4" fill="#38bdf8" font-size="12" font-weight="900">💧</text>`
                                })}
                                ${makeMiniBot(214, 72, {
                                    cls: ' pres-zen-bot',
                                    zen: true,
                                    extra: `<g class="pres-zen-cup" transform="translate(33, 24)">
                                                <rect x="0" y="6" width="15" height="13" rx="3" fill="#f8fafc" stroke="#0f172a" stroke-width="1.2" />
                                                <path d="M15 9 C20 9 20 15 15 15" stroke="#f8fafc" stroke-width="2" fill="none" />
                                                <path class="pres-cup-steam" d="M5 2 Q3 -3 6 -6 M10 2 Q8 -3 11 -6" stroke="#bae6fd" stroke-width="1.6" stroke-linecap="round" fill="none" />
                                            </g>
                                            <g class="pres-zen-fix" transform="translate(-8, 46)">
                                                <rect x="0" y="0" width="52" height="20" rx="10" fill="#22c55e" />
                                                <text x="26" y="14" text-anchor="middle" fill="#090d16" font-size="10" font-weight="900">✓ OK</text>
                                            </g>`
                                })}
                            </svg>
                        </div>

                        <!-- Étape 5 : Escalier de livres, robot monte, barre de niveau, ampoule + toque -->
                        <div class="pres-why-step pres-why-step-5" hidden>
                            <svg class="pres-svg pres-svg-why" viewBox="0 0 340 190" fill="none">
                                <!-- Barre de niveau XP -->
                                <g transform="translate(26, 18)">
                                    <text x="0" y="10" fill="#fde047" font-size="9.5" font-weight="900">LVL UP</text>
                                    <rect x="46" y="1" width="120" height="11" rx="5.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.4" />
                                    <rect class="pres-xp-fill" x="48" y="3" width="116" height="7" rx="3.5" fill="#22c55e" />
                                </g>
                                <!-- Escalier de 4 livres empilés -->
                                <g class="pres-book-stairs">
                                    <rect x="34" y="142" width="66" height="20" rx="3" fill="#2563eb" stroke="#ffffff" stroke-width="1.5" />
                                    <rect x="96" y="122" width="66" height="20" rx="3" fill="#16a34a" stroke="#ffffff" stroke-width="1.5" />
                                    <rect x="158" y="102" width="66" height="20" rx="3" fill="#d97706" stroke="#ffffff" stroke-width="1.5" />
                                    <rect x="220" y="82" width="80" height="20" rx="3" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.5" />
                                </g>
                                <!-- Robot qui monte marche après marche + ampoule + toque -->
                                ${makeMiniBot(244, 42, {
                                    cls: ' pres-climb-bot',
                                    armsUp: true,
                                    extra: `<g class="pres-climb-bulb" transform="translate(9, -24)">
                                                <circle cx="8" cy="8" r="10" fill="rgba(253,224,71,0.3)" />
                                                <circle cx="8" cy="8" r="6" fill="#fde047" stroke="#ffffff" stroke-width="1.2" />
                                            </g>
                                            <g class="pres-climb-cap" transform="translate(1, -4)">
                                                <polygon points="16,0 32,6 16,12 0,6" fill="#1e293b" stroke="#fde047" stroke-width="1.3" />
                                                <line x1="29" y1="7" x2="29" y2="14" stroke="#fde047" stroke-width="1.4" />
                                            </g>`
                                })}
                            </svg>
                        </div>

                        <!-- Étape 6 : Béret + chevalet avec grand tableau + pinceau qui peint dedans -> fusée, app, réseau de neurones -->
                        <div class="pres-why-step pres-why-step-6" hidden>
                            <svg class="pres-svg pres-svg-why" viewBox="0 0 340 190" fill="none">
                                <defs>
                                    <clipPath id="presCanvasClip">
                                        <rect x="98" y="22" width="212" height="120" rx="5" />
                                    </clipPath>
                                </defs>
                                <!-- Chevalet & grand tableau juste à côté du robot -->
                                <g class="pres-easel-board">
                                    <line x1="138" y1="142" x2="122" y2="178" stroke="#b45309" stroke-width="4.5" stroke-linecap="round" />
                                    <line x1="270" y1="142" x2="286" y2="178" stroke="#b45309" stroke-width="4.5" stroke-linecap="round" />
                                    <line x1="204" y1="12" x2="204" y2="174" stroke="#92400e" stroke-width="4" stroke-linecap="round" />
                                    <!-- Cadre & toile -->
                                    <rect x="92" y="16" width="224" height="132" rx="8" fill="#0f172a" stroke="#fde68a" stroke-width="3.5" />
                                    <rect class="pres-canvas-glow" x="98" y="22" width="212" height="120" rx="5" fill="#1e293b" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" />
                                    <!-- Dessins strictement à l'intérieur du cadre -->
                                    <g clip-path="url(#presCanvasClip)">
                                        <path class="pres-paint-stroke" d="M112 96 Q138 42 174 78 T238 66 T288 74" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 4" fill="none" />
                                        <!-- 1. Fusée -->
                                        <g class="pres-paint-obj p1" transform="translate(114, 52)">
                                            <path d="M18 0 C25 10 26 22 24 34 H12 C10 22 11 10 18 0 Z" fill="#f8fafc" stroke="#ffffff" stroke-width="1.5" />
                                            <path d="M13 34 Q18 44 23 34 Z" fill="#f97316" />
                                        </g>
                                        <!-- 2. Application -->
                                        <g class="pres-paint-obj p2" transform="translate(178, 52)">
                                            <rect x="0" y="0" width="36" height="52" rx="6" fill="#090d16" stroke="#22c55e" stroke-width="2" />
                                            <rect x="5" y="9" width="26" height="13" rx="2.5" fill="#38bdf8" />
                                            <line x1="6" y1="30" x2="30" y2="30" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                                            <line x1="6" y1="38" x2="22" y2="38" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" />
                                        </g>
                                        <!-- 3. Réseau de neurones -->
                                        <g class="pres-paint-obj p3" transform="translate(236, 56)">
                                            <line x1="8" y1="14" x2="32" y2="6" stroke="#fde047" stroke-width="1.5" />
                                            <line x1="8" y1="14" x2="32" y2="26" stroke="#fde047" stroke-width="1.5" />
                                            <line x1="8" y1="36" x2="32" y2="26" stroke="#fde047" stroke-width="1.5" />
                                            <line x1="32" y1="6" x2="54" y2="18" stroke="#38bdf8" stroke-width="1.5" />
                                            <line x1="32" y1="26" x2="54" y2="18" stroke="#38bdf8" stroke-width="1.5" />
                                            <circle cx="8" cy="14" r="4.2" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1" />
                                            <circle cx="8" cy="36" r="4.2" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1" />
                                            <circle cx="32" cy="6" r="4.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                                            <circle cx="32" cy="26" r="4.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
                                            <circle cx="54" cy="18" r="4.8" fill="#22c55e" stroke="#ffffff" stroke-width="1" />
                                        </g>
                                    </g>
                                </g>
                                <!-- Robot artiste avec béret + pinceau qui touche la toile -->
                                ${makeMiniBot(32, 92, {
                                    cls: ' pres-artist-bot',
                                    extra: `<ellipse cx="17" cy="4" rx="13" ry="4" fill="var(--pres-accent, #ef4444)" stroke="#ffffff" stroke-width="1.2" />
                                            <g class="pres-paintbrush" transform="translate(28, 18)">
                                                <line x1="0" y1="14" x2="40" y2="-10" stroke="#d97706" stroke-width="3.2" stroke-linecap="round" />
                                                <path d="M38 -12 L47 -17 L42 -7 Z" fill="#fde047" stroke="#ffffff" stroke-width="1" />
                                            </g>`
                                })}
                            </svg>
                        </div>

                        <!-- Étape 7 : Deux grands groupes (CAPGEMINI & THALES) + porte, mallette, badge, passerelle, toit+drapeau, 2 médailles, 3 robots applaudissent -->
                        <div class="pres-why-step pres-why-step-7" hidden>
                            <div class="pres-groups-stage">
                                <div class="pres-groups-sky">
                                    <!-- Immeuble CAPGEMINI -->
                                    <div class="pres-bldg bldg-cap">
                                        <div class="pres-bldg-head">
                                            <img src="capgemini.png" alt="Capgemini" class="pres-bldg-logo">
                                        </div>
                                        <div class="pres-bldg-windows">
                                            <span class="pres-win w-f3"></span><span class="pres-win w-f3"></span>
                                            <span class="pres-win w-f2"></span><span class="pres-win w-f2"></span>
                                            <span class="pres-win w-f1"></span><span class="pres-win w-f1"></span>
                                        </div>
                                        <div class="pres-bldg-fx">
                                            <i class="fa-solid fa-file-lines pres-cap-file" aria-hidden="true"></i>
                                            <i class="fa-solid fa-gear pres-cap-gear" aria-hidden="true"></i>
                                            <i class="fa-solid fa-circle-check pres-cap-check" aria-hidden="true"></i>
                                        </div>
                                        <div class="pres-bldg-door">
                                            <span class="pres-door-leaf d-cap"></span>
                                        </div>
                                    </div>

                                    <!-- Passerelle lumineuse + traînée -->
                                    <div class="pres-skybridge">
                                        <span class="pres-skybridge-trail"></span>
                                    </div>

                                    <!-- Immeuble THALES -->
                                    <div class="pres-bldg bldg-thales">
                                        <!-- Robot sur le toit qui plante un drapeau -->
                                        <div class="pres-roof-celebrate">
                                            <svg class="pres-roof-bot" viewBox="0 0 36 42" fill="none">
                                                ${makeMiniBot(1, 3, { armsUp: true })}
                                            </svg>
                                            <span class="pres-roof-flag"><i class="fa-solid fa-flag"></i></span>
                                        </div>
                                        <div class="pres-bldg-head">
                                            <img src="Thales.png" alt="Thales" class="pres-bldg-logo">
                                        </div>
                                        <div class="pres-bldg-windows">
                                            <span class="pres-win w-f3"></span><span class="pres-win w-f3"></span>
                                            <span class="pres-win w-f2"></span><span class="pres-win w-f2"></span>
                                            <span class="pres-win w-f1"></span><span class="pres-win w-f1"></span>
                                        </div>
                                        <div class="pres-bldg-fx">
                                            <i class="fa-solid fa-satellite-dish pres-thales-radar" aria-hidden="true"></i>
                                            <i class="fa-solid fa-diagram-project pres-thales-nn" aria-hidden="true"></i>
                                        </div>
                                        <div class="pres-bldg-door">
                                            <span class="pres-door-leaf d-thales"></span>
                                        </div>
                                    </div>

                                    <!-- Mini robot voyageur avec mallette puis badge -->
                                    <svg class="pres-groups-traveler" viewBox="0 0 42 44" fill="none">
                                        ${makeMiniBot(2, 3, {
                                            extra: `<rect class="pres-traveler-case" x="28" y="28" width="11" height="9" rx="2" fill="#92400e" stroke="#fde68a" stroke-width="1" />
                                                    <rect class="pres-traveler-badge" x="19" y="25" width="7" height="5" rx="1" fill="#22c55e" stroke="#ffffff" stroke-width="0.9" />`
                                        })}
                                    </svg>

                                    <!-- 2 médailles Expérience + confettis -->
                                    <div class="pres-exp-medals">
                                        <span class="pres-exp-medal m1"><i class="fa-solid fa-medal"></i> ${isEn ? 'Experience' : 'Expérience'}</span>
                                        <span class="pres-exp-medal m2"><i class="fa-solid fa-medal"></i> ${isEn ? 'Experience' : 'Expérience'}</span>
                                    </div>
                                    <div class="pres-groups-confetti" aria-hidden="true">
                                        <span class="pgc c1"></span><span class="pgc c2"></span><span class="pgc c3"></span>
                                        <span class="pgc c4"></span><span class="pgc c5"></span><span class="pgc c6"></span>
                                    </div>
                                </div>

                                <!-- 3 autres robots qui applaudissent -->
                                <svg class="pres-groups-crowd" viewBox="0 0 210 46" fill="none">
                                    ${makeMiniBot(22, 4, { cls: ' pres-clap-bot c1', armsUp: true })}
                                    ${makeMiniBot(86, 4, { cls: ' pres-clap-bot c2', armsUp: true })}
                                    ${makeMiniBot(150, 4, { cls: ' pres-clap-bot c3', armsUp: true })}
                                </svg>
                            </div>
                        </div>

                        <!-- Étape 8 : Banderole STEVE, VOTRE PROCHAINE RECRUE ?, tampon EMBAUCHÉ !, confettis, puis enveloppe qui s'envole -->
                        <div class="pres-why-step pres-why-step-8" hidden>
                            <svg class="pres-svg pres-svg-why" viewBox="0 0 340 190" fill="none">
                                ${confettiMarkup}
                                <!-- 4 robots rassemblés avec corps et bras -->
                                ${makeMiniBot(46, 128, { armsUp: true })}
                                ${makeMiniBot(112, 128, { armsUp: true })}
                                ${makeMiniBot(192, 128, { armsUp: true })}
                                ${makeMiniBot(258, 128, { armsUp: true })}
                                <!-- Banderole + Tampon -->
                                <g class="pres-hire-banner-group">
                                    <rect x="20" y="42" width="300" height="58" rx="10" fill="#0f172a" stroke="#ffffff" stroke-width="2.4" />
                                    <text x="170" y="76" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="900" letter-spacing="0.8"><tspan fill="var(--pres-accent, #ef4444)">STEVE</tspan>${isEn ? ', YOUR NEXT HIRE?' : ', VOTRE PROCHAINE RECRUE ?'}</text>
                                    <g class="pres-hire-stamp" transform="translate(170, 72) rotate(-10)">
                                        <rect x="-74" y="-20" width="148" height="40" rx="6" fill="rgba(239,68,68,0.18)" stroke="var(--pres-accent, #ef4444)" stroke-width="3.5" />
                                        <text x="0" y="7" text-anchor="middle" fill="var(--pres-accent, #ef4444)" font-size="20" font-weight="900" letter-spacing="2">${isEn ? 'HIRED!' : 'EMBAUCHÉ !'}</text>
                                    </g>
                                </g>
                                <!-- Enveloppe finale qui se forme et s'envole vers Contact -->
                                <g class="pres-hire-envelope" transform="translate(122, 46)">
                                    <rect x="0" y="0" width="96" height="62" rx="8" fill="#f8fafc" stroke="var(--pres-accent, #ef4444)" stroke-width="2.5" />
                                    <polyline points="2,4 48,38 94,4" stroke="var(--pres-accent, #ef4444)" stroke-width="2.6" fill="none" />
                                </g>
                            </svg>
                        </div>
                    </div>`;
            }
            case 17:
            default: {
                const summary = lang === 'en' ? scene.summaryEn : scene.summaryFr;
                return `
                    <div class="pres-visual ${transClass} pres-scene-15">
                        <div class="pres-stage-stack">
                            <div class="pres-contact-notifs">
                                <a href="tel:+33652045992" class="pres-notif-item notif-phone" style="--n-i: 0">
                                    <span class="pres-notif-icon">
                                        <i class="fa-solid fa-phone-volume" aria-hidden="true"></i>
                                        <span class="pres-notif-ring-wave" aria-hidden="true"></span>
                                    </span>
                                    <span class="pres-notif-bubble">06 52 04 59 92</span>
                                </a>
                                <a href="mailto:antonsteve05@gmail.com" class="pres-notif-item notif-mail" style="--n-i: 1">
                                    <span class="pres-notif-icon">
                                        <i class="fa-solid fa-envelope" aria-hidden="true"></i>
                                        <span class="pres-notif-badge" aria-hidden="true">1</span>
                                    </span>
                                    <span class="pres-notif-bubble">antonsteve05@gmail.com</span>
                                </a>
                                <a href="https://github.com/an-Steve" target="_blank" rel="noopener noreferrer" class="pres-notif-item notif-github" style="--n-i: 2">
                                    <span class="pres-notif-icon">
                                        <i class="fa-brands fa-github" aria-hidden="true"></i>
                                        <span class="pres-notif-badge" aria-hidden="true">1</span>
                                    </span>
                                    <span class="pres-notif-bubble">github.com/an-Steve</span>
                                </a>
                            </div>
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
                                </div>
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
        }, 400);
    };

    const speakAndSchedule = (text, onFinished = null, minDurationMs = 0) => {
        if (!isOpen || !isPlaying) return;
        const plainText = stripBrackets(text);
        setSubtitleText(text, true);
        const stepStartTs = Date.now();

        const rawDone = typeof onFinished === 'function' ? onFinished : scheduleNextAdvance;
        const doneCallback = () => {
            const elapsed = Date.now() - stepStartTs;
            const remaining = Math.max(0, minDurationMs - elapsed);
            if (remaining > 50) {
                advanceTimer = setTimeout(() => {
                    if (!isOpen || !isPlaying) return;
                    rawDone();
                }, remaining);
            } else {
                rawDone();
            }
        };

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
        const readDelayMs = Math.max(minDurationMs || 2400, plainText.length * 46 + 400);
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

        pendingTransitionIndex = null;
        sceneStartTs = Date.now();
        sceneEstMs = scene.id === 16
            ? 31600
            : scene.id === 13
                ? 32600
                : Math.max(2600, (plainText.length + plainPart2.length) * 42 + (isReducedMotion() ? 0 : TRANSITION_MS));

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
            if (scene.id === 13) {
                chipsEl.innerHTML = '';
                chipsEl.hidden = true;
            } else {
                chipsEl.hidden = false;
                chipsEl.innerHTML = chips.map((c) => `<span class="pres-chip">${c}</span>`).join('');
            }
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
            } else if (scene.id === 14) {
                const greetings = ['Bonjour !', 'Vanakkam !', 'Hello !', '¡Hola!'];
                let gIdx = 0;
                robotMiniBubble.textContent = greetings[0];
                robotMiniBubble.hidden = false;
                if (!isReducedMotion()) {
                    langBubbleTimer = setInterval(() => {
                        if (!isOpen || currentIndex !== 13) {
                            clearInterval(langBubbleTimer);
                            langBubbleTimer = null;
                            return;
                        }
                        gIdx = (gIdx + 1) % greetings.length;
                        robotMiniBubble.textContent = greetings[gIdx];
                    }, 850);
                }
            } else if (scene.id === 16 || scene.id === 17) {
                robotMiniBubble.hidden = true;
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

        if (robotGithubCta) {
            const isGithubScene = scene.id === 11;
            robotGithubCta.hidden = !isGithubScene;
            const ctaText = robotGithubCta.querySelector('.pres-github-cta-text');
            if (ctaText) {
                ctaText.textContent = lang === 'en' ? 'Click here · github.com/an-Steve' : 'Clique ici · github.com/an-Steve';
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
            if (scene.id === 16) {
                const steps = (lang === 'en' ? scene.stepsEn : scene.stepsFr) || [text];
                const showWhyStep = (stepIdx) => {
                    if (!isOpen || !isPlaying || currentIndex !== 15) return;
                    if (visualStage) {
                        const allSteps = visualStage.querySelectorAll('.pres-why-step');
                        allSteps.forEach((el, i) => {
                            const active = i === stepIdx;
                            el.hidden = !active;
                            el.classList.toggle('is-active', active);
                        });
                    }
                    if (stepIdx > 0 && SFX && soundEnabled && typeof SFX.playWhyStep === 'function') {
                        SFX.playWhyStep(stepIdx + 1);
                    }
                    const nextCb = stepIdx < steps.length - 1
                        ? () => showWhyStep(stepIdx + 1)
                        : () => renderScene(currentIndex + 1, isPlaying);
                    const minStepMs = stepIdx === 6 ? 6800 : 3500;
                    speakAndSchedule(steps[stepIdx], nextCb, minStepMs);
                };
                showWhyStep(0);
            } else if (scene.id === 8 && part2Text) {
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
            } else if (scene.id === 13) {
                const pipelineEl = visualStage ? visualStage.querySelector('.pres-scene-13-pipeline') : null;
                const guideRobot = pipelineEl ? pipelineEl.querySelector('.pres-p13-guide-robot') : null;
                const bubbleEl = pipelineEl ? pipelineEl.querySelector('[data-p13-bubble]') : null;
                const isEn = lang === 'en';
                const bubbles = {
                    1: isEn ? 'First, I plan the tasks with Gantt and Jira.' : "D'abord, je planifie les tâches avec Gantt et Jira.",
                    2: isEn ? 'Then I code in VS Code with Python and C++, and version with Git.' : "Puis je code dans VS Code, en Python et C++, et je versionne avec Git.",
                    3: isEn ? 'I prepare the data with SQL and visualize it with Tableau Public.' : "Je prépare les données avec SQL et je les visualise avec Tableau Public.",
                    4: isEn ? 'I add intelligence: LLM, RAG, and AI agents.' : "J'ajoute l'intelligence : LLM, RAG et agents IA.",
                    5: isEn ? 'Finally, I deliver an application people can use.' : "Enfin, je livre une application que l'on peut utiliser.",
                    done: isEn ? 'And there you have it, an end-to-end project!' : "Et voilà, un projet de bout en bout !"
                };
                const accByStep = { 1: 'notebook', 2: 'glasses', 3: 'loupe', 4: 'headset', 5: 'rocket', done: 'done' };

                // Ne lit pas les bulles à voix haute : seule la phrase du haut est lue une fois
                speakAndSchedule(text, null, 32600);
                const hlWords = subtitleEl ? Array.from(subtitleEl.querySelectorAll('.pres-hl')) : [];

                const setGuideBubble = (key, instant = false) => {
                    const msg = bubbles[key] || '';
                    if (guideRobot) {
                        guideRobot.setAttribute('data-p13-acc', accByStep[key] || 'notebook');
                        if (!instant && !isReducedMotion()) {
                            guideRobot.classList.remove('is-gliding');
                            void guideRobot.offsetWidth;
                            guideRobot.classList.add('is-gliding');
                        }
                    }
                    if (!bubbleEl) return;
                    clearInterval(scene13BubbleTimer);
                    scene13BubbleTimer = null;
                    if (instant || isReducedMotion()) {
                        bubbleEl.textContent = msg;
                        return;
                    }
                    bubbleEl.textContent = '';
                    let charIdx = 0;
                    const stepMs = Math.max(12, Math.floor(1050 / Math.max(1, msg.length)));
                    scene13BubbleTimer = setInterval(() => {
                        if (!isOpen || !isPlaying || currentIndex !== 12) {
                            clearInterval(scene13BubbleTimer);
                            scene13BubbleTimer = null;
                            return;
                        }
                        charIdx += 1;
                        bubbleEl.textContent = msg.slice(0, charIdx);
                        if (charIdx >= msg.length) {
                            clearInterval(scene13BubbleTimer);
                            scene13BubbleTimer = null;
                        }
                    }, stepMs);
                };

                const showStep = (stepNum, wordIdx = null, startBubble = false) => {
                    if (!isOpen || !isPlaying || currentIndex !== 12 || !pipelineEl) return;
                    pipelineEl.querySelectorAll('[data-p13-fx]').forEach((el) => el.classList.remove('is-active'));
                    pipelineEl.querySelectorAll('[data-p13-step]').forEach((el) => {
                        const n = Number(el.getAttribute('data-p13-step'));
                        el.classList.toggle('is-active', n === stepNum);
                    });
                    pipelineEl.querySelectorAll('[data-p13-frise]').forEach((el) => {
                        const n = Number(el.getAttribute('data-p13-frise'));
                        el.classList.toggle('is-active', n === stepNum);
                        el.classList.toggle('is-done', n < stepNum);
                    });
                    pipelineEl.querySelectorAll('[data-p13-flink]').forEach((el) => {
                        const n = Number(el.getAttribute('data-p13-flink'));
                        el.classList.toggle('is-done', n < stepNum);
                    });
                    if (wordIdx !== null && hlWords[wordIdx]) {
                        hlWords[wordIdx].classList.add('is-p13-word-lit');
                    }
                    if (startBubble) {
                        setGuideBubble(stepNum, false);
                    }
                };

                const showFx = (fxId, doneUpTo, nextStepForBubble) => {
                    if (!isOpen || !isPlaying || currentIndex !== 12 || !pipelineEl) return;
                    pipelineEl.querySelectorAll('[data-p13-step]').forEach((el) => el.classList.remove('is-active'));
                    pipelineEl.querySelectorAll('[data-p13-fx]').forEach((el) => {
                        el.classList.toggle('is-active', el.getAttribute('data-p13-fx') === fxId);
                    });
                    pipelineEl.querySelectorAll('[data-p13-frise]').forEach((el) => {
                        const n = Number(el.getAttribute('data-p13-frise'));
                        el.classList.remove('is-active');
                        el.classList.toggle('is-done', n <= doneUpTo);
                    });
                    pipelineEl.querySelectorAll('[data-p13-flink]').forEach((el) => {
                        const n = Number(el.getAttribute('data-p13-flink'));
                        el.classList.toggle('is-done', n <= doneUpTo);
                    });
                    // La bulle suivante apparaît pendant la transition
                    setGuideBubble(nextStepForBubble, false);
                };

                if (isReducedMotion()) {
                    if (pipelineEl) pipelineEl.classList.add('is-static-lit');
                    setGuideBubble('done', true);
                    hlWords.forEach((w) => w.classList.add('is-p13-word-lit'));
                } else if (pipelineEl) {
                    // Rythme : 5s par étape (>= 3,5s bulle complète), transitions 1,2s (bulle suivante dès la transition)
                    showStep(1, null, true);
                    scene13Timers.push(setTimeout(() => showFx('12', 1, 2), 5000));
                    scene13Timers.push(setTimeout(() => showStep(2, null, false), 6200));
                    scene13Timers.push(setTimeout(() => showFx('23', 2, 3), 11200));
                    scene13Timers.push(setTimeout(() => showStep(3, 0, false), 12400));
                    scene13Timers.push(setTimeout(() => showFx('34', 3, 4), 17400));
                    scene13Timers.push(setTimeout(() => showStep(4, 2, false), 18600));
                    scene13Timers.push(setTimeout(() => showFx('45', 4, 5), 23600));
                    scene13Timers.push(setTimeout(() => showStep(5, 1, false), 24800));
                    scene13Timers.push(setTimeout(() => {
                        if (!isOpen || !isPlaying || currentIndex !== 12) return;
                        pipelineEl.querySelectorAll('[data-p13-frise]').forEach((el) => {
                            el.classList.remove('is-active');
                            el.classList.add('is-done');
                        });
                        pipelineEl.querySelectorAll('[data-p13-flink]').forEach((el) => el.classList.add('is-done'));
                        pipelineEl.classList.add('is-e2e-lit');
                        if (hlWords[3]) hlWords[3].classList.add('is-p13-word-lit');
                        setGuideBubble('done', false);
                    }, 29800));
                }
            } else {
                speakAndSchedule(text);
            }
        } else {
            setSubtitleText(text, false);
            if (scene.id === 13 && visualStage) {
                const pipelineEl = visualStage.querySelector('.pres-scene-13-pipeline');
                if (pipelineEl) pipelineEl.classList.add('is-static-lit');
            }
        }
    };

    const showTransitionCardTo = (targetIdx) => {
        const clamped = Math.max(0, Math.min(data.scenes.length - 1, targetIdx));
        if (isReducedMotion() || !transitionStage || clamped === 0) {
            renderScene(clamped, isPlaying);
            return;
        }

        const fromId = Math.max(1, clamped);
        const toId = clamped + 1;

        clearPendingTimers();
        isInTransition = true;
        pendingTransitionIndex = clamped;

        if (stage) stage.classList.add('is-transitioning');
        if (subtitleEl) {
            subtitleEl.classList.remove('pres-subtitle-enter');
            subtitleEl.innerHTML = '';
        }

        const targetScene = data.scenes[clamped];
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
            pendingTransitionIndex = null;
            if (transitionStage) {
                transitionStage.hidden = true;
                transitionStage.innerHTML = '';
                transitionStage.className = 'pres-transition-stage';
            }
            if (stage) stage.classList.remove('is-transitioning');
            renderScene(clamped, isPlaying);
        }, TRANSITION_MS);
    };

    const runRocketToThalesVoyage = (targetIdx) => {
        showTransitionCardTo(targetIdx);
    };

    const runScene1To2Transition = (targetIdx) => {
        clearPendingTimers();
        isInTransition = true;
        pendingTransitionIndex = targetIdx;

        if (isReducedMotion()) {
            if (stage) stage.classList.add('is-s1-fade');
            transitionTimer = setTimeout(() => {
                if (!isOpen) return;
                isInTransition = false;
                pendingTransitionIndex = null;
                if (stage) stage.classList.remove('is-s1-fade');
                renderScene(targetIdx, isPlaying);
            }, 320);
            return;
        }

        if (stage) stage.classList.add('is-s1-portal-zoom');
        if (SFX && soundEnabled) {
            SFX.playTransition(1, 2);
        }

        transitionTimer = setTimeout(() => {
            if (!isOpen) return;
            isInTransition = false;
            pendingTransitionIndex = null;
            if (stage) stage.classList.remove('is-s1-portal-zoom');
            renderScene(targetIdx, isPlaying);
        }, 1200);
    };

    const runTransitionTo = (nextIdx) => {
        const targetIdx = Math.max(0, Math.min(data.scenes.length - 1, nextIdx));
        const fromId = currentIndex + 1;
        const toId = targetIdx + 1;

        if (fromId === 1 && toId === 2) {
            runScene1To2Transition(targetIdx);
            return;
        }

        if (isReducedMotion() || !transitionStage || toId !== fromId + 1) {
            renderScene(targetIdx, isPlaying);
            return;
        }

        showTransitionCardTo(targetIdx);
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
        if (clamped > 0 && !isReducedMotion() && transitionStage) {
            showTransitionCardTo(clamped);
        } else {
            pendingTransitionIndex = null;
            renderScene(clamped, isPlaying);
        }
    };

    openBtn.addEventListener('click', openPresentation);
    if (closeBtn) closeBtn.addEventListener('click', closePresentation);

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const baseIdx = pendingTransitionIndex !== null ? pendingTransitionIndex : currentIndex;
            goToScene(baseIdx > 0 ? baseIdx - 1 : 0);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const baseIdx = pendingTransitionIndex !== null ? pendingTransitionIndex : currentIndex;
            if (baseIdx < data.scenes.length - 1) {
                goToScene(baseIdx + 1);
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
            if (overlay) overlay.classList.toggle('is-paused', !isPlaying);
            if (isPlaying) {
                startElapsedClock();
                if (SFX && soundEnabled && typeof SFX.startBgm === 'function') SFX.startBgm();
                const resumeIdx = pendingTransitionIndex !== null ? pendingTransitionIndex : currentIndex;
                if (resumeIdx > 0) {
                    showTransitionCardTo(resumeIdx);
                } else {
                    renderScene(0, true);
                }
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
                if (scene.id === 16 || scene.id === 8) {
                    renderScene(currentIndex, true);
                } else {
                    if (soundEnabled && SFX) SFX.playScene(scene.id);
                    speakAndSchedule(lang === 'en' ? scene.en : scene.fr);
                }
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
