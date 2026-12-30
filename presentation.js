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
    const enterPortfolioBtn = document.getElementById('presEnterPortfolioBtn');

    const TRANSITION_MS = 1050;
    const TYPEWRITER_CHAR_MS = 20;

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
    let typewriterTimer = null;
    let advanceTimer = null;
    let speechFallbackTimer = null;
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
        clearInterval(typewriterTimer);
        clearTimeout(advanceTimer);
        clearTimeout(speechFallbackTimer);
        if (progressRafId !== null) {
            cancelAnimationFrame(progressRafId);
            progressRafId = null;
        }
        transitionTimer = null;
        typewriterTimer = null;
        advanceTimer = null;
        speechFallbackTimer = null;
        isInTransition = false;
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
        elapsedInterval = setInterval(() => {
            if (!isOpen || !isPlaying) return;
            const totalMs = elapsedAccumMs + (Date.now() - elapsedStartTs);
            if (timeCounter) timeCounter.textContent = formatMs(totalMs);
        }, 250);
    };

    const pauseElapsedClock = () => {
        if (elapsedStartTs) {
            elapsedAccumMs += Date.now() - elapsedStartTs;
            elapsedStartTs = 0;
        }
        clearInterval(elapsedInterval);
        elapsedInterval = null;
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
                            <svg class="pres-tr-rocket-svg" viewBox="0 0 240 210" fill="none">
                                <g class="pres-tr-rocket-body">
                                    <path d="M120 26 C140 52 144 88 140 124 H100 C96 88 100 52 120 26 Z" fill="#f8fafc" stroke="#ffffff" stroke-width="2.5" />
                                    <path d="M120 26 C130 40 134 52 135 60 H105 C106 52 110 40 120 26 Z" class="pres-accent-fill" />
                                    <circle cx="120" cy="84" r="13" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
                                    <rect x="112" y="78" width="16" height="12" rx="4" fill="#1e293b" stroke="#ffffff" stroke-width="1.4" />
                                    <rect x="116" y="81.5" width="2.5" height="4" rx="1" fill="#ffffff" />
                                    <rect x="121.5" y="81.5" width="2.5" height="4" rx="1" fill="#ffffff" />
                                    <path d="M100 104 L78 130 L100 124 Z" class="pres-accent-fill" />
                                    <path d="M140 104 L162 130 L140 124 Z" class="pres-accent-fill" />
                                    <path class="pres-rocket-flame" d="M108 126 Q120 168 132 126 Z" fill="#facc15" />
                                </g>
                            </svg>
                        </div>
                        <div class="pres-tr-sea-wave">
                            <svg class="pres-tr-sea-ship-svg" viewBox="0 0 220 90" fill="none">
                                <path d="M36 46 H184 L168 70 H52 Z" fill="#1e293b" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                <rect x="74" y="24" width="60" height="22" rx="4" fill="#334155" stroke="#ffffff" stroke-width="2" />
                                <rect x="90" y="10" width="26" height="14" rx="3" class="pres-accent-fill" />
                                <path d="M12 76 Q36 66 60 76 T108 76 T156 76 T208 76" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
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
                    <div class="pres-tr-box pres-tr-balloon-flags">
                        <div class="pres-tr-balloon-lift">
                            <i class="fa-solid fa-balloon"></i>
                            <div class="pres-tr-hanging-flags">FR · TA · EN · ES</div>
                        </div>
                    </div>`;
            case '13-14':
                return `
                    <div class="pres-tr-box pres-tr-balloon-land">
                        <div class="pres-tr-balloon-drop"><i class="fa-solid fa-balloon"></i></div>
                        <div class="pres-tr-gamepad-spot"><i class="fa-solid fa-gamepad"></i></div>
                    </div>`;
            case '14-15':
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
                        <div class="pres-photo-card">
                            <img src="PhotoSteveIA.jpg" alt="Steve ANTON NELCON" class="pres-photo-img">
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
                            <svg class="pres-svg" viewBox="0 0 240 185" fill="none">
                                <g class="pres-grad-cap">
                                    <polygon points="120,32 206,68 120,104 34,68" class="pres-accent-fill" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" />
                                    <path d="M68 86 V126 C68 142 172 142 172 126 V86" fill="#1e293b" stroke="#ffffff" stroke-width="3" />
                                    <line x1="194" y1="73" x2="194" y2="122" stroke="#fde047" stroke-width="3.5" stroke-linecap="round" />
                                    <circle cx="194" cy="127" r="6" fill="#fde047" />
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
                        <svg class="pres-svg" viewBox="0 0 240 210" fill="none">
                            <g class="pres-rocket">
                                <path d="M120 26 C140 52 144 88 140 124 H100 C96 88 100 52 120 26 Z" fill="#f8fafc" stroke="#ffffff" stroke-width="2.5" />
                                <path d="M120 26 C130 40 134 52 135 60 H105 C106 52 110 40 120 26 Z" class="pres-accent-fill" />
                                <circle cx="120" cy="84" r="11" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
                                <path d="M100 104 L78 130 L100 124 Z" class="pres-accent-fill" />
                                <path d="M140 104 L162 130 L140 124 Z" class="pres-accent-fill" />
                                <path class="pres-rocket-flame" d="M108 126 Q120 164 132 126 Z" fill="#facc15" />
                            </g>
                            <text x="120" y="186" text-anchor="middle" class="pres-svg-label">CDI · Octobre 2027</text>
                        </svg>
                    </div>`;
            case 6: {
                const missions = (lang === 'en' ? scene.missionsEn : scene.missionsFr) || [];
                return `
                    <div class="pres-visual ${transClass} pres-scene-6" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 260 165" fill="none">
                                <g class="pres-radar">
                                    <circle cx="184" cy="54" r="32" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
                                    <circle cx="184" cy="54" r="18" stroke="rgba(255,255,255,0.35)" stroke-width="1.8" />
                                    <circle cx="184" cy="54" r="4" class="pres-accent-fill" />
                                    <line class="pres-radar-sweep" x1="184" y1="54" x2="184" y2="22" stroke-width="3" stroke-linecap="round" />
                                </g>
                                <g class="pres-ship">
                                    <path d="M36 112 H194 L174 140 H54 Z" fill="#1e293b" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                    <rect x="74" y="82" width="66" height="30" rx="4" fill="#334155" stroke="#ffffff" stroke-width="2" />
                                    <rect x="92" y="62" width="30" height="20" rx="3" class="pres-accent-fill" />
                                    <rect x="84" y="90" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                    <rect x="104" y="90" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                </g>
                                <path class="pres-waves" d="M22 148 Q44 138 66 148 T110 148 T154 148 T198 148 T238 148" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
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
                            <svg class="pres-svg pres-svg-compact" viewBox="0 0 240 145" fill="none">
                                <g class="pres-gear pres-gear-1">
                                    <circle cx="94" cy="70" r="26" class="pres-accent-stroke" stroke-width="10" stroke-dasharray="12 8" />
                                    <circle cx="94" cy="70" r="13" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                </g>
                                <g class="pres-gear pres-gear-2">
                                    <circle cx="154" cy="94" r="20" stroke="#ffffff" stroke-width="8" stroke-dasharray="10 7" />
                                    <circle cx="154" cy="94" r="9" class="pres-accent-fill" />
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
                        <div class="pres-stage-stack">
                            <svg class="pres-svg" viewBox="0 0 250 175" fill="none">
                                <rect x="40" y="24" width="170" height="106" rx="10" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                <rect x="52" y="36" width="146" height="82" rx="4" fill="#1e293b" />
                                <line class="pres-code-line" x1="66" y1="56" x2="132" y2="56" stroke-width="4" stroke-linecap="round" />
                                <line class="pres-code-line" x1="66" y1="74" x2="176" y2="74" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" />
                                <line class="pres-code-line" x1="82" y1="92" x2="154" y2="92" stroke="#fde047" stroke-width="4" stroke-linecap="round" />
                                <line x1="125" y1="130" x2="125" y2="146" stroke="#ffffff" stroke-width="4" />
                                <line x1="95" y1="146" x2="155" y2="146" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="Tiq tec.png" alt="TiqTec">
                                    <span>TiqTec</span>
                                </div>
                                <div class="pres-logo-pill">
                                    <img src="streamvision.jpg" alt="StreamVision">
                                    <span>StreamVision</span>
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
                                    <rect x="134" y="62" width="6" height="82" rx="2" fill="#e2e8f0" />
                                    <path d="M140 132 H186" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" />
                                    <rect class="pres-pallet-box" x="148" y="104" width="32" height="24" rx="3" fill="#f59e0b" stroke="#ffffff" stroke-width="2" />
                                    <circle cx="70" cy="146" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                    <circle cx="110" cy="146" r="11" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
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
                const icons = ['fa-file-lines', 'fa-globe', 'fa-scale-balanced'];
                return `
                    <div class="pres-visual ${transClass} pres-scene-11" aria-hidden="true">
                        <div class="pres-project-cards">
                            ${projs.map((p, idx) => `
                                <div class="pres-project-card" style="--card-i: ${idx}">
                                    <i class="fa-solid ${icons[idx]}"></i>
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
                        <div class="pres-medals">
                            <div class="pres-medal" style="--medal-i: 0">
                                <div class="pres-medal-disc">
                                    <img src="AgentIA.png" alt="Agent IA" class="pres-medal-img">
                                </div>
                                <span>Agent IA</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 1">
                                <div class="pres-medal-disc"><i class="fa-solid fa-award"></i></div>
                                <span>Claude</span>
                            </div>
                            <div class="pres-medal" style="--medal-i: 2">
                                <div class="pres-medal-disc">
                                    <img src="Power BI.png" alt="Power BI" class="pres-medal-img">
                                </div>
                                <span>Power BI</span>
                            </div>
                        </div>
                    </div>`;
            case 13:
                return `
                    <div class="pres-visual ${transClass} pres-scene-13" aria-hidden="true">
                        <div class="pres-flags">
                            <div class="pres-flag-card" style="--flag-i: 0">
                                <span class="pres-flag-badge">FR</span>
                                <span>${lang === 'en' ? 'French' : 'Français'}</span>
                            </div>
                            <div class="pres-flag-card" style="--flag-i: 1">
                                <span class="pres-flag-badge">TA</span>
                                <span>${lang === 'en' ? 'Tamil' : 'Tamoul'}</span>
                            </div>
                            <div class="pres-flag-card" style="--flag-i: 2">
                                <span class="pres-flag-badge">EN</span>
                                <span>${lang === 'en' ? 'English B1' : 'Anglais B1'}</span>
                            </div>
                            <div class="pres-flag-card" style="--flag-i: 3">
                                <span class="pres-flag-badge">ES</span>
                                <span>${lang === 'en' ? 'Spanish A1' : 'Espagnol A1'}</span>
                            </div>
                        </div>
                    </div>`;
            case 14:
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

                            <!-- Piste Mario Kart au premier plan -->
                            <rect x="20" y="122" width="280" height="54" rx="12" fill="rgba(15, 23, 42, 0.72)" stroke="rgba(255,255,255,0.22)" stroke-width="1.6" />
                            <line x1="28" y1="149" x2="292" y2="149" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-dasharray="10 8" />
                            <!-- Kart 1 (rouge) -->
                            <g class="pres-kart-1">
                                <rect x="40" y="130" width="34" height="14" rx="5" fill="#ef4444" stroke="#ffffff" stroke-width="1.4" />
                                <rect x="50" y="122" width="14" height="10" rx="3.5" fill="#1e293b" stroke="#ffffff" stroke-width="1.2" />
                                <circle cx="47" cy="145" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.2" />
                                <circle cx="67" cy="145" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.2" />
                            </g>
                            <!-- Kart 2 (bleu/or) -->
                            <g class="pres-kart-2">
                                <rect x="82" y="152" width="34" height="14" rx="5" fill="#3b82f6" stroke="#fde047" stroke-width="1.4" />
                                <rect x="92" y="144" width="14" height="10" rx="3.5" fill="#1e293b" stroke="#fde047" stroke-width="1.2" />
                                <circle cx="89" cy="167" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.2" />
                                <circle cx="109" cy="167" r="4.5" fill="#090d16" stroke="#ffffff" stroke-width="1.2" />
                            </g>
                            <text x="160" y="196" text-anchor="middle" class="pres-svg-label">Mario Kart · Tennis · Badminton</text>
                        </svg>
                    </div>`;
            case 15:
            default: {
                const summary = lang === 'en' ? scene.summaryEn : scene.summaryFr;
                return `
                    <div class="pres-visual ${transClass} pres-scene-15" aria-hidden="true">
                        <div class="pres-recruiter-card">
                            <div class="pres-recruiter-badge">
                                <i class="fa-solid fa-star"></i>
                                <span>${lang === 'en' ? 'Ready for your AI & Data team' : 'Prêt pour votre équipe Data & IA'}</span>
                            </div>
                            <p class="pres-recruiter-summary">${summary || ''}</p>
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
        }, 1000);
    };

    const speakAndSchedule = (text) => {
        if (!isOpen || !isPlaying) return;
        if (subtitleEl) subtitleEl.textContent = text;

        if (soundEnabled && 'speechSynthesis' in window) {
            stopSpeech();
            try {
                const lang = getLang();
                const utter = new SpeechSynthesisUtterance(text);
                utter.lang = lang === 'en' ? 'en-US' : 'fr-FR';
                utter.rate = 0.98;
                utter.pitch = 1.06;
                utter.volume = 1.0;
                const bestVoice = pickFriendlyVoice(lang);
                if (bestVoice) utter.voice = bestVoice;

                activeUtterance = utter;
                if (SFX) SFX.setSpeaking(true);

                let settled = false;
                const onSpeechDone = () => {
                    if (settled || activeUtterance !== utter) return;
                    settled = true;
                    clearTimeout(speechFallbackTimer);
                    activeUtterance = null;
                    if (SFX) SFX.setSpeaking(false);
                    scheduleNextAdvance();
                };

                utter.onend = onSpeechDone;
                utter.onerror = onSpeechDone;

                const fallbackMs = Math.max(4500, text.length * 85 + 1500);
                speechFallbackTimer = setTimeout(onSpeechDone, fallbackMs);

                window.speechSynthesis.speak(utter);
                return;
            } catch (e) {
                if (SFX) SFX.setSpeaking(false);
            }
        }

        // Mode sans son : écriture progressive puis lecture (~60 ms/caractère, min 3 s)
        const readDelayMs = Math.max(3000, text.length * 60);
        if (isReducedMotion()) {
            if (subtitleEl) subtitleEl.textContent = text;
            advanceTimer = setTimeout(() => {
                if (!isOpen || !isPlaying) return;
                if (currentIndex >= data.scenes.length - 1) {
                    finishPresentation();
                } else {
                    runTransitionTo(currentIndex + 1);
                }
            }, readDelayMs);
            return;
        }

        if (subtitleEl) subtitleEl.textContent = '';
        let charIdx = 0;
        typewriterTimer = setInterval(() => {
            if (!isOpen || !isPlaying) {
                clearInterval(typewriterTimer);
                typewriterTimer = null;
                return;
            }
            charIdx += 1;
            if (subtitleEl) subtitleEl.textContent = text.slice(0, charIdx);
            if (charIdx >= text.length) {
                clearInterval(typewriterTimer);
                typewriterTimer = null;
                advanceTimer = setTimeout(() => {
                    if (!isOpen || !isPlaying) return;
                    if (currentIndex >= data.scenes.length - 1) {
                        finishPresentation();
                    } else {
                        runTransitionTo(currentIndex + 1);
                    }
                }, readDelayMs);
            }
        }, TYPEWRITER_CHAR_MS);
    };

    const renderScene = (index, startSpeech = true) => {
        clearPendingTimers();
        currentIndex = Math.max(0, Math.min(data.scenes.length - 1, index));
        const scene = data.scenes[currentIndex];
        const lang = getLang();
        const ui = data.ui[lang] || data.ui.fr;
        const text = lang === 'en' ? scene.en : scene.fr;
        const chips = (lang === 'en' ? scene.chipsEn : scene.chipsFr) || [];

        sceneStartTs = Date.now();
        sceneEstMs = Math.max(4000, text.length * 72 + (isReducedMotion() ? 0 : TRANSITION_MS));

        if (overlay) {
            overlay.setAttribute('data-scene', String(scene.id));
        }
        if (stage) {
            stage.setAttribute('data-scene', String(scene.id));
        }
        if (robotWrap) {
            const accClasses = (scene.accessory || 'none').split(/\s+/).filter(Boolean).map((a) => `acc-${a}`).join(' ');
            robotWrap.className = `pres-robot-wrap pose-${scene.robotPose} ${accClasses}`;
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

        updateProgressUi(0);

        if (startSpeech && isPlaying) {
            startProgressRaf();
            if (SFX && soundEnabled) SFX.playScene(scene.id);
            speakAndSchedule(text);
        } else if (subtitleEl) {
            subtitleEl.textContent = text;
        }
    };

    const runTransitionTo = (nextIdx) => {
        const targetIdx = Math.max(0, Math.min(data.scenes.length - 1, nextIdx));
        const fromId = currentIndex + 1;
        const toId = targetIdx + 1;

        if (isReducedMotion() || !transitionStage || toId !== fromId + 1) {
            renderScene(targetIdx, isPlaying);
            return;
        }

        clearPendingTimers();
        isInTransition = true;

        // Garder le visuel sortant en fondu fluide pendant que la transition s'enchaîne (zéro écran blanc)
        if (visualStage) {
            const oldVisual = visualStage.querySelector('.pres-visual');
            if (oldVisual) {
                oldVisual.classList.add('is-leaving');
            }
        }

        transitionStage.innerHTML = buildTransitionMarkup(fromId, toId);
        transitionStage.className = `pres-transition-stage is-active pres-tr-pair-${fromId}-${toId}`;
        transitionStage.hidden = false;

        if (robotWrap) {
            robotWrap.classList.add('is-traveling');
        }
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
            if (robotWrap) robotWrap.classList.remove('is-traveling');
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
                renderScene(currentIndex, true);
            } else {
                pauseElapsedClock();
                clearPendingTimers();
                const lang = getLang();
                const scene = data.scenes[currentIndex];
                if (subtitleEl) subtitleEl.textContent = lang === 'en' ? scene.en : scene.fr;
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
