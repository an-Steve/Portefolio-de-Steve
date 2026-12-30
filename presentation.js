(() => {
    const data = window.STEVE_PRESENTATION_DATA;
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

    const overlay = document.getElementById('stevePresentationOverlay');
    const openBtn = document.getElementById('splashPresentationBtn');
    if (!overlay || !openBtn) return;

    const stage = document.getElementById('presStage');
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

    const totalDuration = data.scenes.reduce((acc, s) => acc + s.duration, 0);

    let isOpen = false;
    let isPlaying = false;
    let soundEnabled = false;
    let currentIndex = 0;
    let sceneElapsed = 0;
    let lastTickTime = null;
    let rafId = null;
    let audioCtx = null;

    const formatMs = (ms) => {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const min = Math.floor(totalSec / 60);
        const sec = totalSec % 60;
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    };

    const getSceneStartMs = (index) => {
        let sum = 0;
        for (let i = 0; i < index; i++) sum += data.scenes[i].duration;
        return sum;
    };

    const playTone = (freqStart, freqEnd, durationSec, type = 'sine', gainPeak = 0.04, delaySec = 0) => {
        if (!soundEnabled) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        try {
            if (!audioCtx) audioCtx = new AudioCtx();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const now = audioCtx.currentTime + delaySec;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freqStart, now);
            if (freqEnd !== freqStart) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
            }
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + durationSec + 0.02);
        } catch (e) {}
    };

    const playSceneSfx = (sceneId) => {
        if (!soundEnabled) return;
        if (sceneId === 5) {
            playTone(220, 620, 0.35, 'triangle', 0.035);
        } else if (sceneId === 11 || sceneId === 12) {
            playTone(587.33, 880, 0.18, 'sine', 0.035);
            playTone(880, 1046.5, 0.22, 'sine', 0.03, 0.1);
        } else if (sceneId === 15) {
            playTone(523.25, 659.25, 0.2, 'sine', 0.035);
            playTone(659.25, 783.99, 0.3, 'sine', 0.035, 0.12);
        } else {
            playTone(340, 480, 0.11, 'sine', 0.022);
        }
    };

    const stopSpeech = () => {
        if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            } catch (e) {}
        }
    };

    const speakText = (text) => {
        if (!soundEnabled || !('speechSynthesis' in window) || !text) return;
        stopSpeech();
        try {
            const lang = getLang();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = lang === 'en' ? 'en-US' : 'fr-FR';
            utter.rate = 1.02;
            const voices = window.speechSynthesis.getVoices();
            if (voices && voices.length) {
                const prefix = lang === 'en' ? 'en' : 'fr';
                const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
                if (match) utter.voice = match;
            }
            window.speechSynthesis.speak(utter);
        } catch (e) {}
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
            case 6:
                return `
                    <div class="pres-visual ${transClass} pres-scene-6" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg" viewBox="0 0 260 185" fill="none">
                                <g class="pres-radar">
                                    <circle cx="184" cy="60" r="34" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
                                    <circle cx="184" cy="60" r="20" stroke="rgba(255,255,255,0.35)" stroke-width="1.8" />
                                    <circle cx="184" cy="60" r="4" class="pres-accent-fill" />
                                    <line class="pres-radar-sweep" x1="184" y1="60" x2="184" y2="26" stroke-width="3" stroke-linecap="round" />
                                </g>
                                <g class="pres-ship">
                                    <path d="M36 124 H194 L174 152 H54 Z" fill="#1e293b" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" />
                                    <rect x="74" y="94" width="66" height="30" rx="4" fill="#334155" stroke="#ffffff" stroke-width="2" />
                                    <rect x="92" y="74" width="30" height="20" rx="3" class="pres-accent-fill" />
                                    <rect x="84" y="102" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                    <rect x="104" y="102" width="12" height="8" rx="1.5" fill="#bae6fd" />
                                </g>
                                <path class="pres-waves" d="M22 160 Q44 150 66 160 T110 160 T154 160 T198 160 T238 160" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="Thales.png" alt="Thales">
                                    <span>Thales · Data &amp; IA</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
            case 7:
                return `
                    <div class="pres-visual ${transClass} pres-scene-7" aria-hidden="true">
                        <div class="pres-stage-stack">
                            <svg class="pres-svg" viewBox="0 0 240 175" fill="none">
                                <g class="pres-gear pres-gear-1">
                                    <circle cx="94" cy="84" r="28" class="pres-accent-stroke" stroke-width="10" stroke-dasharray="12 8" />
                                    <circle cx="94" cy="84" r="14" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                </g>
                                <g class="pres-gear pres-gear-2">
                                    <circle cx="154" cy="110" r="22" stroke="#ffffff" stroke-width="8" stroke-dasharray="10 7" />
                                    <circle cx="154" cy="110" r="10" class="pres-accent-fill" />
                                </g>
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="capgemini.png" alt="Capgemini">
                                    <span>Capgemini · 2026</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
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
                            <svg class="pres-svg" viewBox="0 0 250 170" fill="none">
                                <g class="pres-forklift">
                                    <rect x="54" y="86" width="66" height="40" rx="6" class="pres-accent-fill" stroke="#ffffff" stroke-width="2.5" />
                                    <path d="M68 86 V54 H108 L118 86" stroke="#ffffff" stroke-width="3" fill="rgba(255,255,255,0.08)" />
                                    <rect x="134" y="42" width="6" height="88" rx="2" fill="#e2e8f0" />
                                    <path d="M140 118 H186" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" />
                                    <rect class="pres-pallet-box" x="148" y="88" width="32" height="26" rx="3" fill="#f59e0b" stroke="#ffffff" stroke-width="2" />
                                    <circle cx="70" cy="134" r="12" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                    <circle cx="110" cy="134" r="12" fill="#0f172a" stroke="#ffffff" stroke-width="3" />
                                </g>
                            </svg>
                            <div class="pres-logo-row">
                                <div class="pres-logo-pill">
                                    <img src="carrefour.jpg" alt="Carrefour">
                                    <span>Carrefour · Depuis 2022</span>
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
                                <line x1="68" y1="44" x2="148" y2="44" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" />
                                <line x1="68" y1="64" x2="180" y2="64" stroke="rgba(255,255,255,0.75)" stroke-width="3" stroke-linecap="round" />
                                <line x1="68" y1="82" x2="128" y2="82" stroke="rgba(255,255,255,0.65)" stroke-width="3" stroke-linecap="round" />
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
                                    <img src="diocese.png" alt="Pastorale des jeunes">
                                    <span>2024 – 2025</span>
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
                        <svg class="pres-svg" viewBox="0 0 260 200" fill="none">
                            <g class="pres-gamepad">
                                <rect x="34" y="72" width="96" height="54" rx="22" fill="#1e293b" stroke="#ffffff" stroke-width="3" />
                                <path d="M56 99 H72 M64 91 V107" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
                                <circle cx="102" cy="93" r="4.5" class="pres-accent-fill" />
                                <circle cx="112" cy="103" r="4.5" fill="#fde047" />
                            </g>
                            <g class="pres-racket">
                                <ellipse cx="192" cy="76" rx="26" ry="34" transform="rotate(-24 192 76)" fill="rgba(255,255,255,0.08)" stroke="#ffffff" stroke-width="3" />
                                <line x1="206" y1="106" x2="226" y2="148" stroke="#ffffff" stroke-width="6" stroke-linecap="round" />
                                <circle cx="164" cy="126" r="10" fill="#bef264" stroke="#ffffff" stroke-width="2" />
                            </g>
                            <text x="130" y="184" text-anchor="middle" class="pres-svg-label">Mario · Tennis · Badminton</text>
                        </svg>
                    </div>`;
            case 15:
            default:
                return `<div class="pres-visual ${transClass} pres-scene-15" aria-hidden="true"></div>`;
        }
    };

    const buildProgressChapters = () => {
        if (!progressChapters) return;
        const lang = getLang();
        progressChapters.innerHTML = data.scenes.map((scene, idx) => {
            const pct = (scene.duration / totalDuration) * 100;
            const title = lang === 'en' ? scene.titleEn : scene.titleFr;
            return `<span class="pres-chapter-seg" data-scene-idx="${idx}" style="width:${pct.toFixed(3)}%" title="${idx + 1}. ${title}"></span>`;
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
        if (soundEnabled) {
            soundBtn.setAttribute('aria-label', ui.soundOnLabel);
            soundBtn.setAttribute('aria-pressed', 'true');
            soundBtn.classList.add('is-sound-on');
            if (icon) icon.className = 'fa-solid fa-volume-high';
        } else {
            soundBtn.setAttribute('aria-label', ui.soundOffLabel);
            soundBtn.setAttribute('aria-pressed', 'false');
            soundBtn.classList.remove('is-sound-on');
            if (icon) icon.className = 'fa-solid fa-volume-xmark';
        }
    };

    const updateProgressUi = () => {
        const globalMs = Math.min(totalDuration, getSceneStartMs(currentIndex) + sceneElapsed);
        const pct = Math.max(0, Math.min(100, (globalMs / totalDuration) * 100));
        if (progressFill) progressFill.style.width = `${pct.toFixed(2)}%`;
        if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
        if (timeCounter) timeCounter.textContent = `${formatMs(globalMs)} / ${formatMs(totalDuration)}`;
    };

    const renderScene = (index, shouldSpeak = true) => {
        currentIndex = Math.max(0, Math.min(data.scenes.length - 1, index));
        const scene = data.scenes[currentIndex];
        const lang = getLang();
        const ui = data.ui[lang] || data.ui.fr;
        const text = lang === 'en' ? scene.en : scene.fr;
        const chips = (lang === 'en' ? scene.chipsEn : scene.chipsFr) || [];

        if (stage) stage.setAttribute('data-scene', String(scene.id));
        if (robotWrap) {
            robotWrap.className = `pres-robot-wrap pose-${scene.robotPose} acc-${scene.accessory || 'none'}`;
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
        if (subtitleEl) {
            subtitleEl.textContent = text;
        }
        if (sceneCounter) {
            sceneCounter.textContent = `${ui.sceneCounterPrefix} ${currentIndex + 1} / ${data.scenes.length}`;
        }
        if (actionsEl) {
            const isLast = currentIndex === data.scenes.length - 1;
            actionsEl.hidden = !isLast;
            actionsEl.classList.toggle('is-visible', isLast);
        }

        updateProgressUi();

        if (shouldSpeak && soundEnabled && isPlaying) {
            playSceneSfx(scene.id);
            speakText(text);
        }
    };

    const stopLoop = () => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        lastTickTime = null;
    };

    const tick = (now) => {
        if (!isOpen || !isPlaying) {
            stopLoop();
            return;
        }
        if (lastTickTime === null) lastTickTime = now;
        const dt = now - lastTickTime;
        lastTickTime = now;

        sceneElapsed += dt;
        const currentScene = data.scenes[currentIndex];

        if (sceneElapsed >= currentScene.duration) {
            if (currentIndex < data.scenes.length - 1) {
                sceneElapsed = 0;
                renderScene(currentIndex + 1, true);
            } else {
                sceneElapsed = currentScene.duration;
                isPlaying = false;
                updatePlayPauseUi();
                updateProgressUi();
                stopLoop();
                return;
            }
        } else {
            updateProgressUi();
        }

        rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
        stopLoop();
        if (!isPlaying) return;
        rafId = requestAnimationFrame(tick);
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
        soundEnabled = false;
        isPlaying = true;
        currentIndex = 0;
        sceneElapsed = 0;

        document.body.classList.add('presentation-active');
        silenceCompanion();
        syncLabels();

        overlay.hidden = false;
        overlay.classList.add('is-open');

        renderScene(0, false);
        updatePlayPauseUi();
        startLoop();

        if (closeBtn) closeBtn.focus();
    };

    const closePresentation = () => {
        if (!isOpen) return;
        isOpen = false;
        isPlaying = false;
        stopLoop();
        stopSpeech();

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
        sceneElapsed = 0;
        stopSpeech();
        renderScene(clamped, isPlaying);
        if (isPlaying) {
            lastTickTime = null;
        }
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
            if (currentIndex === data.scenes.length - 1 && sceneElapsed >= data.scenes[currentIndex].duration) {
                goToScene(0);
                isPlaying = true;
                updatePlayPauseUi();
                startLoop();
                return;
            }
            isPlaying = !isPlaying;
            updatePlayPauseUi();
            if (isPlaying) {
                startLoop();
                if (soundEnabled) {
                    const lang = getLang();
                    const scene = data.scenes[currentIndex];
                    speakText(lang === 'en' ? scene.en : scene.fr);
                }
            } else {
                stopLoop();
                stopSpeech();
            }
        });
    }

    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            stopSpeech();
            isPlaying = true;
            updatePlayPauseUi();
            goToScene(0);
            startLoop();
        });
    }

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            updateSoundUi();
            if (soundEnabled && isPlaying) {
                const lang = getLang();
                const scene = data.scenes[currentIndex];
                playSceneSfx(scene.id);
                speakText(lang === 'en' ? scene.en : scene.fr);
            } else {
                stopSpeech();
            }
        });
    }

    if (progressTrack) {
        progressTrack.addEventListener('click', (e) => {
            const rect = progressTrack.getBoundingClientRect();
            if (!rect.width) return;
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const targetMs = ratio * totalDuration;
            let acc = 0;
            for (let i = 0; i < data.scenes.length; i++) {
                const dur = data.scenes[i].duration;
                if (targetMs <= acc + dur || i === data.scenes.length - 1) {
                    sceneElapsed = Math.max(0, Math.min(dur, targetMs - acc));
                    stopSpeech();
                    renderScene(i, isPlaying);
                    lastTickTime = null;
                    break;
                }
                acc += dur;
            }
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
