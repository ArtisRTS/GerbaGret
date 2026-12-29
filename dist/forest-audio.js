(() => {
    'use strict';

    let enabled = true;
    let started = false;
    let context;
    let forest;
    let effects;
    let noise;
    let lastStep = -Infinity;
    let note = 0;
    let musicTimer;
    let birdTimer;
    const melody = [196, 246.94, 293.66, 369.99, 293.66, 246.94, 220, 293.66,
        329.63, 440, 329.63, 293.66, 174.61, 220, 261.63, 349.23];

    function syncPlayback() {
        if (!context) return;
        if (enabled && !document.hidden) {
            context.resume().catch(() => {});
            if (musicTimer === undefined) {
                musicTimer = setInterval(playMelodyNote, 780);
                birdTimer = setInterval(birdsong, 7300);
            }
            return;
        }

        context.suspend().catch(() => {});
        clearInterval(musicTimer);
        clearInterval(birdTimer);
        musicTimer = undefined;
        birdTimer = undefined;
    }

    function start() {
        started = true;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass && !context && enabled) {
            try {
                context = new AudioContextClass();
            } catch {
                return;
            }
            forest = context.createGain();
            forest.gain.value = 0;
            forest.gain.setTargetAtTime(0.3, context.currentTime, 0.6);
            forest.connect(context.destination);
            startWind();

            effects = context.createGain();
            effects.gain.value = 0.65;
            effects.connect(context.destination);
            noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
            const samples = noise.getChannelData(0);
            for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
        }
        syncPlayback();
    }

    function setEnabled(value) {
        enabled = Boolean(value);
        if (started && enabled) start();
        else syncPlayback();
    }

    function ready() {
        return enabled && !document.hidden && context?.state === 'running';
    }

    // Preserve the original game's wind, bird calls and fingerpicked motif.
    function startWind() {
        const buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate);
        const samples = buffer.getChannelData(0);
        let brown = 0;
        for (let index = 0; index < samples.length; index++) {
            brown = (brown + (Math.random() * 2 - 1) * 0.024) / 1.024;
            samples[index] = brown * 3.5;
        }

        const wind = context.createBufferSource();
        wind.buffer = buffer;
        wind.loop = true;
        const filter = context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 700;
        const level = context.createGain();
        level.gain.value = 0.25;
        wind.connect(filter).connect(level).connect(forest);
        wind.start();

        const modulation = context.createOscillator();
        modulation.frequency.value = 0.07;
        const depth = context.createGain();
        depth.gain.value = 0.1;
        modulation.connect(depth).connect(level.gain);
        modulation.start();
    }

    function pluck(frequency, level, duration = 2.5) {
        const at = context.currentTime;
        for (let harmonic = 1; harmonic <= 3; harmonic++) {
            const overtone = harmonic - 1;
            const oscillator = context.createOscillator();
            const envelope = context.createGain();
            oscillator.frequency.value = frequency * harmonic;
            envelope.gain.setValueAtTime(0.0001, at);
            envelope.gain.exponentialRampToValueAtTime(level / (overtone * 5 + 1), at + 0.012);
            envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration / (overtone * 0.6 + 1));
            oscillator.connect(envelope).connect(forest);
            oscillator.start(at);
            oscillator.stop(at + duration + 0.1);
            oscillator.onended = () => {
                oscillator.disconnect();
                envelope.disconnect();
            };
        }
    }

    function playMelodyNote() {
        if (!ready()) return;
        const frequency = melody[note % melody.length];
        pluck(frequency, 0.32);
        if (note % 4 === 0) pluck(frequency / 2, 0.19, 3.4);
        note++;
    }

    function birdsong() {
        if (!ready()) return;
        for (let chirp = 0; chirp < 3; chirp++) {
            const at = context.currentTime + chirp * 0.17;
            const oscillator = context.createOscillator();
            const envelope = context.createGain();
            oscillator.frequency.setValueAtTime(1700 + Math.random() * 900, at);
            oscillator.frequency.exponentialRampToValueAtTime(2800, at + 0.08);
            envelope.gain.setValueAtTime(0, at);
            envelope.gain.linearRampToValueAtTime(0.018, at + 0.025);
            envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
            oscillator.connect(envelope).connect(forest);
            oscillator.start(at);
            oscillator.stop(at + 0.2);
            oscillator.onended = () => {
                oscillator.disconnect();
                envelope.disconnect();
            };
        }
    }

    function rustle(at, duration, frequency, spread, volume, attack = 0.014) {
        const player = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const envelope = context.createGain();

        player.buffer = noise;
        filter.type = 'bandpass';
        filter.frequency.value = frequency;
        filter.Q.value = spread;
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(volume, at + attack);
        envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);

        player.connect(filter).connect(envelope).connect(effects);
        player.start(at, Math.random() * (noise.duration - duration), duration);
        player.onended = () => {
            player.disconnect();
            filter.disconnect();
            envelope.disconnect();
        };
    }

    function cue(name) {
        if (!ready()) return;
        const at = context.currentTime;
        switch (name) {
            case 'leaf':
                rustle(at, 0.18, 2400, 0.9, 0.11);
                rustle(at + 0.045, 0.17, 1250, 1, 0.065);
                break;
            case 'open':
                rustle(at, 0.25, 1110, 0.6, 0.1, 0.041);
                rustle(at + 0.11, 0.21, 2250, 0.9, 0.073, 0.036);
                break;
            case 'close':
                rustle(at, 0.24, 850, 0.7, 0.082, 0.046);
                rustle(at + 0.14, 0.12, 210, 0.8, 0.19, 0.005);
                break;
            case 'crayon':
                rustle(at, 0.15, 1220, 0.75, 0.062);
                rustle(at + 0.08, 0.18, 1450, 1.1, 0.071, 0.03);
                break;
            case 'write':
                rustle(at, 0.075, 2850 + Math.random() * 650, 1.8, 0.044, 0.009);
                break;
        }
    }

    function step() {
        if (!ready()) return;
        const at = context.currentTime;
        if (at - lastStep < 0.15) return;
        lastStep = at;
        const variation = 0.82 + Math.random() * 0.36;
        rustle(at, 0.105, 160 * variation, 0.66, 0.24, 0.008);
        rustle(at + 0.014, 0.15, 1330 * variation, 0.8, 0.075, 0.013);
    }

    document.addEventListener('visibilitychange', syncPlayback);
    window.forestAudio = { start, setEnabled, cue, step };
})();
