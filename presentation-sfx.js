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

    const NORMAL_VOL = 0.38;
    const DUCKED_VOL = 0.2;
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

    const playTransition = (fromId, toId) => {
        if (!enabled) return;
        stopAll();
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
                // Petit carillon (toque)
                tone(659.25, 659.25, 0.26, 'sine', 0.3, 0.05);
                tone(880, 880, 0.3, 'sine', 0.28, 0.18);
                tone(1174.66, 1174.66, 0.35, 'sine', 0.24, 0.32);
                break;
            case 5:
                // Grondement au décollage + sifflement
                noise(0.65, 'lowpass', 260, 120, 0.35, 0.05);
                tone(260, 780, 0.48, 'triangle', 0.24, 0.25);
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
                // Fin : petite fanfare
                tone(523.25, 523.25, 0.16, 'triangle', 0.28, 0.05);
                tone(659.25, 659.25, 0.16, 'triangle', 0.28, 0.2);
                tone(783.99, 783.99, 0.18, 'triangle', 0.28, 0.35);
                tone(1046.5, 1046.5, 0.48, 'triangle', 0.32, 0.52);
                break;
        }
    };

    return {
        unlock,
        setEnabled,
        setSpeaking,
        startBgm,
        stopBgm,
        playTransition,
        playScene,
        stopAll
    };
})();
