window.STEVE_PRESENTATION_SFX = (() => {
    let ctx = null;
    let masterGain = null;
    let enabled = true;
    let speaking = false;
    let activeNodes = [];
    let timers = [];
    let bgmGain = null;
    let bgmTimer = null;
    let bgmRunning = false;
    let bgmStep = 0;

    const NORMAL_VOL = 0.58;
    const DUCKED_VOL = 0.42;
    const BGM_NORMAL_VOL = 0.045;
    const BGM_DUCKED_VOL = 0.018;

    const BGM_CHORDS = [
        [261.63, 329.63, 392.0], // C major
        [220.0, 261.63, 329.63], // A minor
        [174.61, 220.0, 261.63], // F major
        [196.0, 246.94, 293.66]  // G major
    ];

    const ensureCtx = () => {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!ctx) {
            ctx = new AudioCtx();
            masterGain = ctx.createGain();
            masterGain.gain.value = speaking ? DUCKED_VOL : NORMAL_VOL;
            masterGain.connect(ctx.destination);
            bgmGain = ctx.createGain();
            bgmGain.gain.value = speaking ? BGM_DUCKED_VOL : BGM_NORMAL_VOL;
            bgmGain.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    };

    const unlock = () => {
        const c = ensureCtx();
        if (!c) return;
        try {
            if (c.state === 'suspended') c.resume().catch(() => {});
            const buf = c.createBuffer(1, 1, c.sampleRate);
            const src = c.createBufferSource();
            src.buffer = buf;
            src.connect(c.destination);
            src.start(0);
        } catch (e) {}
    };

    const setEnabled = (val) => {
        enabled = Boolean(val);
        if (!enabled) {
            stopBgm();
            stopAll();
        }
    };

    const setSpeaking = (isSpeaking) => {
        speaking = Boolean(isSpeaking);
        if (!ctx || !masterGain) return;
        try {
            masterGain.gain.cancelScheduledValues(ctx.currentTime);
            masterGain.gain.setTargetAtTime(speaking ? DUCKED_VOL : NORMAL_VOL, ctx.currentTime, 0.08);
            if (bgmGain) {
                bgmGain.gain.cancelScheduledValues(ctx.currentTime);
                bgmGain.gain.setTargetAtTime(speaking ? BGM_DUCKED_VOL : BGM_NORMAL_VOL, ctx.currentTime, 0.14);
            }
        } catch (e) {}
    };

    const playBgmChord = () => {
        if (!enabled || !bgmRunning) return;
        const c = ensureCtx();
        if (!c || !bgmGain) return;
        const chord = BGM_CHORDS[bgmStep % BGM_CHORDS.length];
        bgmStep += 1;
        const t = c.currentTime;
        const dur = 3.2;

        chord.forEach((freq) => {
            const osc = c.createOscillator();
            const filter = c.createBiquadFilter();
            const g = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq * 0.5, t);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(520, t);

            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.28, t + 0.6);
            g.gain.linearRampToValueAtTime(0.0001, t + dur);

            osc.connect(filter);
            filter.connect(g);
            g.connect(bgmGain);
            osc.start(t);
            osc.stop(t + dur + 0.05);
        });
    };

    const startBgm = () => {
        if (!enabled || bgmRunning) return;
        bgmRunning = true;
        bgmStep = 0;
        playBgmChord();
        bgmTimer = setInterval(playBgmChord, 2800);
    };

    const stopBgm = () => {
        bgmRunning = false;
        clearInterval(bgmTimer);
        bgmTimer = null;
    };

    const stopAll = () => {
        timers.forEach((id) => clearTimeout(id));
        timers = [];
        activeNodes.forEach((node) => {
            try {
                if (typeof node.stop === 'function') node.stop();
            } catch (e) {}
            try {
                node.disconnect();
            } catch (e) {}
        });
        activeNodes = [];
    };

    const schedule = (fn, delayMs) => {
        const id = setTimeout(() => {
            timers = timers.filter((t) => t !== id);
            if (enabled) fn();
        }, delayMs);
        timers.push(id);
    };

    const track = (node) => {
        activeNodes.push(node);
        return node;
    };

    const tone = (freq1, freq2, dur, type = 'sine', peak = 0.4, delay = 0) => {
        if (!enabled) return;
        const c = ensureCtx();
        if (!c || !masterGain) return;
        const t = c.currentTime + delay;
        const osc = track(c.createOscillator());
        const g = track(c.createGain());
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(30, freq1), t);
        if (freq2 !== freq1) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq2), t + dur);
        }
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.025, dur * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t);
        osc.stop(t + dur + 0.03);
    };

    const noise = (dur, filterType = 'bandpass', freq1 = 800, freq2 = 800, peak = 0.22, delay = 0) => {
        if (!enabled) return;
        const c = ensureCtx();
        if (!c || !masterGain) return;
        const len = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = track(c.createBufferSource());
        src.buffer = buf;
        const filter = track(c.createBiquadFilter());
        filter.type = filterType;
        const t = c.currentTime + delay;
        filter.frequency.setValueAtTime(Math.max(40, freq1), t);
        if (freq2 !== freq1) {
            filter.frequency.exponentialRampToValueAtTime(Math.max(40, freq2), t + dur);
        }
        const g = track(c.createGain());
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.03, dur * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        src.start(t);
        src.stop(t + dur + 0.03);
    };

    const playApplauseWithWhistle = () => {
        if (!enabled) return;
        const c = ensureCtx();
        if (!c || !masterGain) return;
        const now = c.currentTime;

        // Fond continu de foule qui applaudit (1.75 s)
        const bedDur = 1.75;
        const bedLen = Math.floor(c.sampleRate * bedDur);
        const bedBuf = c.createBuffer(1, bedLen, c.sampleRate);
        const bedData = bedBuf.getChannelData(0);
        for (let i = 0; i < bedLen; i++) {
            bedData[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 420));
        }
        const bedSrc = track(c.createBufferSource());
        bedSrc.buffer = bedBuf;
        const bedFilter = track(c.createBiquadFilter());
        bedFilter.type = 'bandpass';
        bedFilter.frequency.setValueAtTime(1350, now);
        bedFilter.Q.setValueAtTime(0.8, now);
        const bedGain = track(c.createGain());
        bedGain.gain.setValueAtTime(0.0001, now + 0.08);
        bedGain.gain.linearRampToValueAtTime(0.85, now + 0.3);
        bedGain.gain.setValueAtTime(0.78, now + 1.25);
        bedGain.gain.exponentialRampToValueAtTime(0.0001, now + bedDur);
        bedSrc.connect(bedFilter);
        bedFilter.connect(bedGain);
        bedGain.connect(masterGain);
        bedSrc.start(now + 0.08);
        bedSrc.stop(now + bedDur + 0.05);

        // Claquements individuels nets et irréguliers
        for (let i = 0; i < 28; i++) {
            const delay = 0.1 + i * 0.052 + Math.random() * 0.032;
            const clapDur = 0.038;
            const len = Math.floor(c.sampleRate * clapDur);
            const buf = c.createBuffer(1, len, c.sampleRate);
            const data = buf.getChannelData(0);
            for (let j = 0; j < len; j++) data[j] = Math.random() * 2 - 1;

            const src = track(c.createBufferSource());
            src.buffer = buf;
            const f = track(c.createBiquadFilter());
            f.type = 'bandpass';
            f.frequency.setValueAtTime(1050 + Math.random() * 1300, now + delay);
            f.Q.setValueAtTime(1.5, now + delay);

            const g = track(c.createGain());
            const env = i < 4 ? 0.78 : i > 21 ? 0.52 : 0.95;
            const t = now + delay;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(env, t + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, t + clapDur);

            src.connect(f);
            f.connect(g);
            g.connect(masterGain);
            src.start(t);
            src.stop(t + clapDur + 0.02);
        }

        // Sifflement enthousiaste dans le public ("fiou-wiit !")
        const wStart = now + 0.45;
        const wOsc = track(c.createOscillator());
        const wGain = track(c.createGain());
        wOsc.type = 'sine';
        wOsc.frequency.setValueAtTime(1380, wStart);
        wOsc.frequency.exponentialRampToValueAtTime(2320, wStart + 0.14);
        wOsc.frequency.exponentialRampToValueAtTime(1980, wStart + 0.24);
        wOsc.frequency.exponentialRampToValueAtTime(2640, wStart + 0.46);

        wGain.gain.setValueAtTime(0.0001, wStart);
        wGain.gain.linearRampToValueAtTime(0.55, wStart + 0.05);
        wGain.gain.setValueAtTime(0.5, wStart + 0.34);
        wGain.gain.exponentialRampToValueAtTime(0.0001, wStart + 0.5);

        wOsc.connect(wGain);
        wGain.connect(masterGain);
        wOsc.start(wStart);
        wOsc.stop(wStart + 0.52);
    };

    const playRocketLaunch = () => {
        if (!enabled) return;
        const c = ensureCtx();
        if (!c || !masterGain) return;
        const now = c.currentTime;

        // 1. Allumage des réacteurs (crépitement)
        noise(0.22, 'bandpass', 750, 1500, 0.85, 0.02);
        noise(0.26, 'bandpass', 580, 1200, 0.8, 0.14);

        // 2. Grondement puissant et audible sur haut-parleurs PC/mobile (1.85 s)
        const roarDur = 1.85;
        const len = Math.floor(c.sampleRate * roarDur);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const roarSrc = track(c.createBufferSource());
        roarSrc.buffer = buf;
        const roarFilter = track(c.createBiquadFilter());
        roarFilter.type = 'lowpass';
        roarFilter.frequency.setValueAtTime(380, now + 0.05);
        roarFilter.frequency.exponentialRampToValueAtTime(1250, now + 0.65);
        roarFilter.frequency.exponentialRampToValueAtTime(520, now + roarDur);

        const roarGain = track(c.createGain());
        roarGain.gain.setValueAtTime(0.0001, now + 0.04);
        roarGain.gain.linearRampToValueAtTime(0.95, now + 0.25);
        roarGain.gain.setValueAtTime(0.9, now + 1.05);
        roarGain.gain.exponentialRampToValueAtTime(0.0001, now + roarDur);

        roarSrc.connect(roarFilter);
        roarFilter.connect(roarGain);
        roarGain.connect(masterGain);
        roarSrc.start(now + 0.04);
        roarSrc.stop(now + roarDur + 0.05);

        // 3. Vibration moteur (sawtooth filtré dans le médium-grave)
        const engOsc = track(c.createOscillator());
        const engFilter = track(c.createBiquadFilter());
        const engGain = track(c.createGain());
        engOsc.type = 'sawtooth';
        engOsc.frequency.setValueAtTime(85, now + 0.06);
        engOsc.frequency.exponentialRampToValueAtTime(155, now + 0.75);
        engOsc.frequency.exponentialRampToValueAtTime(105, now + 1.65);
        engFilter.type = 'lowpass';
        engFilter.frequency.setValueAtTime(480, now + 0.06);

        engGain.gain.setValueAtTime(0.0001, now + 0.06);
        engGain.gain.linearRampToValueAtTime(0.45, now + 0.24);
        engGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

        engOsc.connect(engFilter);
        engFilter.connect(engGain);
        engGain.connect(masterGain);
        engOsc.start(now + 0.06);
        engOsc.stop(now + 1.7);

        // 4. Souffle ascendant dans l'air (décollage)
        noise(1.2, 'bandpass', 480, 2200, 0.78, 0.35);
    };

    const playTransition = (fromId, toId) => {
        if (!enabled) return;
        stopAll();
        if (fromId === 1 && toId === 2) {
            // Swoosh discret lorsque le robot s'approche de la caméra
            noise(0.42, 'bandpass', 320, 1750, 0.16, 0.28);
            tone(220, 420, 0.38, 'sine', 0.1, 0.32);
            return;
        }
        if (fromId === 5 && toId === 6) {
            // Fusée : grondement, sifflement en vol, puis plouf en mer
            noise(0.55, 'lowpass', 240, 110, 0.35, 0);
            tone(320, 960, 0.55, 'sine', 0.22, 0.35);
            noise(0.42, 'bandpass', 1100, 260, 0.38, 1.02);
            tone(280, 110, 0.18, 'sine', 0.26, 1.02);
            return;
        }
        if (toId === 11) {
            // Swoosh de la craie vers les cartes projets
            noise(0.32, 'bandpass', 450, 1900, 0.24, 0.1);
            return;
        }
        if (fromId === 8 && toId === 9) {
            // Chariot qui sort de l'écran
            tone(95, 130, 0.35, 'sawtooth', 0.12, 0.05);
            tone(880, 880, 0.1, 'square', 0.12, 0.45);
            tone(880, 880, 0.1, 'square', 0.12, 0.68);
            return;
        }
        // Transition douce générique
        noise(0.24, 'bandpass', 500, 1400, 0.12, 0.05);
    };

    const playWhyStep = (stepNum) => {
        if (!enabled) return;
        stopAll();
        switch (stepNum) {
            case 1:
                // Hélicoptère (pales rythmées) + tic-tac de la montre
                for (let i = 0; i < 14; i++) {
                    noise(0.045, 'lowpass', 280, 140, 0.24, 0.04 + i * 0.095);
                }
                tone(110, 125, 1.35, 'sawtooth', 0.06, 0.04);
                [0.45, 1.15, 1.85, 2.55].forEach((d) => {
                    tone(1420, 1180, 0.035, 'triangle', 0.24, d);
                    tone(1020, 860, 0.035, 'triangle', 0.2, d + 0.35);
                });
                break;
            case 2:
                // Montre qui s'accélère -> tourbillon portail -> rebond
                [0.04, 0.16, 0.26, 0.34, 0.41].forEach((d, idx) => {
                    tone(1100 + idx * 140, 950 + idx * 140, 0.03, 'triangle', 0.2, d);
                });
                tone(220, 960, 0.55, 'sine', 0.26, 0.45);
                tone(330, 1400, 0.5, 'triangle', 0.16, 0.48);
                noise(0.45, 'bandpass', 500, 2400, 0.22, 0.48);
                tone(250, 480, 0.12, 'sine', 0.26, 1.15);
                tone(340, 210, 0.11, 'sine', 0.2, 1.3);
                break;
            case 3:
                // Mégaphone + cartes Kanban + high-five confettis
                tone(640, 860, 0.09, 'triangle', 0.22, 0.08);
                noise(0.08, 'bandpass', 900, 1600, 0.16, 0.75);
                tone(784, 987.77, 0.09, 'sine', 0.22, 1.1);
                tone(987.77, 1318.5, 0.1, 'sine', 0.24, 1.45);
                noise(0.04, 'bandpass', 1400, 900, 0.28, 2.05);
                tone(523.25, 783.99, 0.16, 'sine', 0.22, 2.08);
                break;
            case 4:
                // Alarme qui sonne puis son zen apaisant
                [0.06, 0.42, 0.78].forEach((d) => {
                    tone(880, 880, 0.14, 'square', 0.16, d);
                    tone(660, 660, 0.14, 'square', 0.15, d + 0.15);
                });
                tone(523.25, 523.25, 0.45, 'sine', 0.24, 1.55);
                tone(783.99, 783.99, 0.42, 'sine', 0.18, 1.72);
                break;
            case 5:
                // Pas sur les livres + jauge + ampoule + toque
                [0.12, 0.42, 0.72, 1.02].forEach((d, idx) => {
                    tone(360 + idx * 85, 420 + idx * 85, 0.08, 'triangle', 0.22, d);
                });
                tone(1046.5, 1318.5, 0.22, 'sine', 0.24, 1.45);
                tone(783.99, 1046.5, 0.28, 'triangle', 0.22, 1.85);
                break;
            case 6:
                // Pinceau créatif + scintillement fusée/app/neurones
                noise(0.24, 'bandpass', 600, 1800, 0.18, 0.12);
                noise(0.24, 'bandpass', 800, 2200, 0.18, 0.65);
                tone(659.25, 987.77, 0.18, 'sine', 0.22, 1.1);
                tone(880, 1318.5, 0.22, 'sine', 0.22, 1.5);
                break;
            case 7:
                // Grands groupes (bruitages discrets) : immeubles, engrenages/coche Capgemini, passerelle, radar Thales, médailles
                noise(0.18, 'lowpass', 240, 120, 0.14, 0.08);
                tone(784, 987.77, 0.1, 'sine', 0.14, 1.85);
                tone(1174.66, 1174.66, 0.12, 'sine', 0.15, 3.45);
                tone(880, 1318.5, 0.18, 'triangle', 0.15, 4.95);
                tone(1046.5, 1318.5, 0.22, 'sine', 0.14, 5.25);
                break;
            case 8:
                // Tampon EMBAUCHÉ ! + fanfare + enveloppe qui s'envole
                noise(0.1, 'lowpass', 260, 90, 0.42, 1.05);
                tone(180, 75, 0.14, 'sine', 0.35, 1.05);
                tone(523.25, 523.25, 0.18, 'triangle', 0.26, 1.25);
                tone(659.25, 659.25, 0.18, 'triangle', 0.26, 1.38);
                tone(783.99, 783.99, 0.22, 'triangle', 0.28, 1.51);
                tone(1046.5, 1046.5, 0.45, 'sine', 0.28, 1.65);
                noise(0.35, 'bandpass', 500, 2100, 0.2, 2.85);
                break;
        }
    };

    const playScene = (sceneId) => {
        if (!enabled) return;
        stopAll();
        switch (sceneId) {
            case 1:
                // Pop joyeux
                tone(260, 620, 0.13, 'sine', 0.45, 0.05);
                tone(520, 780, 0.11, 'triangle', 0.25, 0.14);
                break;
            case 2:
                // Déclic d'appareil photo
                noise(0.045, 'highpass', 1800, 2600, 0.38, 0.12);
                noise(0.05, 'bandpass', 1200, 700, 0.28, 0.18);
                break;
            case 3:
                // Ploc de l'épingle
                tone(520, 230, 0.11, 'sine', 0.42, 0.12);
                break;
            case 4:
                // Pause rideaux fermés (1.05 s), puis fanfare "bravo !" à l'ouverture
                tone(523.25, 523.25, 0.22, 'triangle', 0.32, 1.15);
                tone(659.25, 659.25, 0.24, 'triangle', 0.34, 1.28);
                tone(783.99, 783.99, 0.28, 'triangle', 0.36, 1.42);
                tone(1046.5, 1046.5, 0.55, 'triangle', 0.42, 1.56);
                tone(1318.5, 1318.5, 0.5, 'sine', 0.26, 1.56);
                break;
            case 5:
                // Décollage de fusée réaliste
                playRocketLaunch();
                break;
            case 6:
                // Thales : vagues, bip radar, corne de navire
                noise(0.9, 'lowpass', 420, 220, 0.22, 0.05);
                tone(1240, 1240, 0.1, 'sine', 0.26, 0.35);
                schedule(() => tone(1240, 1240, 0.1, 'sine', 0.2, 0), 1150);
                schedule(() => {
                    tone(138, 132, 0.55, 'sawtooth', 0.16, 0);
                    tone(207, 198, 0.55, 'triangle', 0.14, 0);
                }, 650);
                break;
            case 7:
                // Capgemini : engrenages + ding de validation
                for (let i = 0; i < 5; i++) {
                    noise(0.04, 'bandpass', 950, 700, 0.18, 0.06 + i * 0.13);
                }
                tone(987.77, 987.77, 0.24, 'sine', 0.28, 0.72);
                tone(1318.51, 1318.51, 0.38, 'sine', 0.28, 0.84);
                break;
            case 8:
                // Développement : touches de clavier
                [0.05, 0.14, 0.22, 0.33, 0.41, 0.52, 0.61].forEach((d, idx) => {
                    noise(0.03, 'highpass', 1400 + idx * 120, 2200, 0.2, d);
                });
                break;
            case 9:
                // Carrefour : moteur du chariot, bip bip en reculant, cartons posés
                tone(82, 94, 0.65, 'sawtooth', 0.12, 0.05);
                tone(920, 920, 0.11, 'square', 0.12, 0.2);
                tone(920, 920, 0.11, 'square', 0.12, 0.42);
                noise(0.12, 'lowpass', 260, 110, 0.35, 0.72);
                noise(0.12, 'lowpass', 240, 100, 0.32, 0.92);
                break;
            case 10:
                // Bénévolat : craie et cloche
                noise(0.28, 'bandpass', 1900, 2600, 0.16, 0.05);
                tone(784, 784, 0.48, 'sine', 0.28, 0.38);
                tone(1568, 1568, 0.42, 'sine', 0.14, 0.38);
                break;
            case 11:
                // Projets : swoosh
                noise(0.32, 'bandpass', 500, 2100, 0.24, 0.05);
                break;
            case 12:
                // Certifications : tintement de médaille
                tone(1046.5, 1046.5, 0.28, 'sine', 0.28, 0.06);
                tone(1318.5, 1318.5, 0.32, 'sine', 0.26, 0.18);
                tone(1567.98, 1567.98, 0.44, 'sine', 0.26, 0.3);
                break;
            case 13:
                // Compétences : petits bips tech
                tone(520, 760, 0.1, 'sine', 0.24, 0.05);
                tone(680, 920, 0.1, 'sine', 0.22, 0.16);
                break;
            case 14:
                // Langues : petit pop léger
                tone(440, 620, 0.12, 'sine', 0.25, 0.06);
                break;
            case 15:
                // Loisirs : sons de jeu rétro originaux + rebond de balle
                tone(440, 440, 0.09, 'square', 0.12, 0.05);
                tone(554.37, 554.37, 0.09, 'square', 0.12, 0.15);
                tone(659.25, 659.25, 0.12, 'square', 0.12, 0.25);
                tone(380, 170, 0.12, 'sine', 0.32, 0.46);
                tone(340, 190, 0.1, 'sine', 0.24, 0.64);
                break;
            case 16:
                // Pourquoi Steve ? (Étape 1 : hélicoptère + tic-tac)
                playWhyStep(1);
                break;
            case 17:
                // Fin : petite fanfare
                tone(523.25, 523.25, 0.16, 'triangle', 0.28, 0.05);
                tone(659.25, 659.25, 0.16, 'triangle', 0.28, 0.2);
                tone(783.99, 783.99, 0.18, 'triangle', 0.28, 0.35);
                tone(1046.5, 1046.5, 0.48, 'triangle', 0.32, 0.52);
                break;
        }
    };

    const playSneezeSfx = (phase) => {
        if (!enabled || !ctx || ctx.state !== 'running') return;
        if (phase === 'atchoum') {
            noise(0.18, 'bandpass', 900, 2600, 0.28, 0);
            tone(320, 880, 0.32, 'sine', 0.22, 0.04);
        } else if (phase === 'pop') {
            tone(340, 680, 0.09, 'sine', 0.24, 0.02);
        }
    };

    return {
        unlock,
        setEnabled,
        setSpeaking,
        startBgm,
        stopBgm,
        playTransition,
        playWhyStep,
        playSneezeSfx,
        playScene,
        stopAll
    };
})();
