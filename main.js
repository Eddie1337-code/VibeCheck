document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.3s ease';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(pointer: coarse)').matches;

class CursorEffects {
    constructor() {
        if (isMobile || prefersReducedMotion) return;
        this.glow = document.getElementById('cursorGlow');
        this.ring = document.getElementById('cursorRing');
        this.mouseX = 0;
        this.mouseY = 0;
        this.glowX = 0;
        this.glowY = 0;
        this.ringX = 0;
        this.ringY = 0;
        this.init();
    }

    init() {
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mouseleave', () => this.onMouseLeave());
        document.addEventListener('mouseenter', () => this.onMouseEnter());
        this.animate();
        this.bindHoverElements();
    }

    onMouseMove(e) {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        this.ring.style.opacity = '1';
        this.glow.style.opacity = '1';
    }

    onMouseLeave() {
        this.ring.style.opacity = '0';
        this.glow.style.opacity = '0';
    }

    onMouseEnter() {
        this.ring.style.opacity = '1';
        this.glow.style.opacity = '1';
    }

    bindHoverElements() {
        const hoverElements = document.querySelectorAll('a, button, .exp-card, .squad-member, .social-link, .nav-link, .btn, input');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => this.ring.classList.add('hover'));
            el.addEventListener('mouseleave', () => this.ring.classList.remove('hover'));
        });
    }

    animate() {
        this.glowX += (this.mouseX - this.glowX) * 0.15;
        this.glowY += (this.mouseY - this.glowY) * 0.15;
        this.ringX += (this.mouseX - this.ringX) * 0.3;
        this.ringY += (this.mouseY - this.ringY) * 0.3;

        this.glow.style.transform = `translate(${this.glowX}px, ${this.glowY}px) translate(-50%, -50%)`;
        this.ring.style.transform = `translate(${this.ringX}px, ${this.ringY}px) translate(-50%, -50%)`;

        requestAnimationFrame(() => this.animate());
    }
}

class HeroCanvas {
    constructor() {
        this.canvas = document.getElementById('heroCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouseX = 0;
        this.mouseY = 0;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        this.createParticles();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        const count = Math.min(150, Math.floor(window.innerWidth * window.innerHeight / 15000));
        this.particles = [];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                color: this.getRandomColor(),
                opacity: Math.random() * 0.5 + 0.1
            });
        }
    }

    getRandomColor() {
        const colors = ['#00ff88', '#ff006e', '#3a86ff', '#ffbe0b'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach(p => {
            const dx = this.mouseX - p.x;
            const dy = this.mouseY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 200 && dist > 0) {
                const force = (200 - dist) / 200 * 0.5;
                p.vx -= (dx / dist) * force;
                p.vy -= (dy / dist) * force;
            }

            p.vx *= 0.99;
            p.vy *= 0.99;
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;
            if (p.y < 0) p.y = this.canvas.height;
            if (p.y > this.canvas.height) p.y = 0;

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.opacity;
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        });

        this.drawConnections();
        requestAnimationFrame(() => this.animate());
    }

    drawConnections() {
        const maxDist = 120;
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = this.particles[i].color;
                    this.ctx.globalAlpha = (1 - dist / maxDist) * 0.15;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                    this.ctx.globalAlpha = 1;
                }
            }
        }
    }
}

class CardCanvas {
    constructor() {
        this.canvases = document.querySelectorAll('.card-canvas');
        this.contexts = [];
        this.time = 0;
        this.init();
    }

    init() {
        this.canvases.forEach(canvas => {
            const ctx = canvas.getContext('2d');
            this.contexts.push({ canvas, ctx, particles: [], initialized: false });
        });
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.animate();
    }

    resize() {
        this.contexts.forEach(({ canvas, ctx, initialized }) => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = rect.width * window.devicePixelRatio;
            canvas.height = rect.height * window.devicePixelRatio;
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
            if (!initialized) {
                this.createParticles(ctx, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
                initialized = true;
            }
        });
    }

    createParticles(ctx, width, height) {
        const particles = [];
        const count = Math.min(50, Math.floor(width * height / 8000));
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.random() * 1.5 + 0.5,
                color: this.getRandomColor(),
                opacity: Math.random() * 0.4 + 0.05
            });
        }
        const canvas = Array.from(this.canvases).find(c => c.getContext('2d') === ctx);
        const idx = this.contexts.findIndex(c => c.canvas === canvas);
        if (idx !== -1) this.contexts[idx].particles = particles;
    }

    getRandomColor() {
        const colors = ['#00ff88', '#ff006e', '#3a86ff', '#ffbe0b'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    animate() {
        this.time += 0.016;
        this.contexts.forEach(({ canvas, ctx, particles }) => {
            const width = canvas.width / window.devicePixelRatio;
            const height = canvas.height / window.devicePixelRatio;
            ctx.clearRect(0, 0, width, height);

            particles.forEach(p => {
                p.vx += Math.sin(this.time + p.x * 0.01) * 0.005;
                p.vy += Math.cos(this.time + p.y * 0.01) * 0.005;
                p.vx *= 0.995;
                p.vy *= 0.995;
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.opacity;
                ctx.fill();
                ctx.globalAlpha = 1;
            });

            this.drawConnections(ctx, particles, width, height);
        });
        requestAnimationFrame(() => this.animate());
    }

    drawConnections(ctx, particles, width, height) {
        const maxDist = 100;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = particles[i].color;
                    ctx.globalAlpha = (1 - dist / maxDist) * 0.1;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }
        }
    }
}

class ThemeToggle {
    constructor() {
        this.toggle = document.getElementById('themeToggle');
        this.html = document.documentElement;
        this.init();
    }

    init() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.html.setAttribute('data-theme', savedTheme);
        this.toggle.addEventListener('click', () => this.toggleTheme());
    }

    toggleTheme() {
        const current = this.html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        this.html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        this.toggle.style.transform = 'rotate(360deg)';
        setTimeout(() => this.toggle.style.transform = 'rotate(0deg)', 300);
    }
}

class MobileMenu {
    constructor() {
        this.btn = document.getElementById('mobileMenuBtn');
        this.menu = document.getElementById('mobileMenu');
        this.links = this.menu.querySelectorAll('.mobile-nav-link');
        this.init();
    }

    init() {
        this.btn.addEventListener('click', () => this.toggle());
        this.links.forEach(link => link.addEventListener('click', () => this.close()));
    }

    toggle() {
        this.btn.classList.toggle('active');
        this.menu.classList.toggle('open');
        document.body.style.overflow = this.menu.classList.contains('open') ? 'hidden' : '';
    }

    close() {
        this.btn.classList.remove('active');
        this.menu.classList.remove('open');
        document.body.style.overflow = '';
    }
}

class CompatibilityCalculator {
    constructor() {
        this.form = document.getElementById('compatForm');
        if (!this.form) return;
        this.result = document.getElementById('compatResult');
        this.recordings = { 1: { duration: 0, blob: null, features: null }, 2: { duration: 0, blob: null, features: null } };
        this.activeRecognition = null;
        this.activeMedia = null;
        this.activeStream = null;
        this.activePerson = null;
        this.init();
    }

    init() {
        document.getElementById('compatMic1').addEventListener('click', () => this.toggleRecording(1));
        document.getElementById('compatMic2').addEventListener('click', () => this.toggleRecording(2));
        document.getElementById('compatFile1').addEventListener('change', event => this.loadAudioFile(1, event.target.files[0]));
        document.getElementById('compatFile2').addEventListener('change', event => this.loadAudioFile(2, event.target.files[0]));
        ['compatSpeech1', 'compatSpeech2'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => this.updateVoiceRequirement());
        });
        this.form.addEventListener('submit', (e) => this.calculate(e));
        this.updateVoiceRequirement();
    }

    updateVoiceRequirement() {
        const submit = this.form.querySelector('.compat-submit');
        const personA = document.getElementById('compatSpeech1').value.trim() || this.recordings[1].blob;
        const personB = document.getElementById('compatSpeech2').value.trim() || this.recordings[2].blob;
        const bothAudio = Boolean(this.recordings[1].blob && this.recordings[2].blob);
        const bothText = Boolean(
            document.getElementById('compatSpeech1').value.trim() &&
            document.getElementById('compatSpeech2').value.trim()
        );
        submit.disabled = !(personA && personB && (bothAudio || bothText));
        submit.title = submit.disabled
            ? 'Provide recordings for both people or transcripts for both.'
            : '';
    }

    async loadAudioFile(person, file) {
        if (!file) return;
        const name = document.getElementById(`compatFileName${person}`);
        const audio = document.getElementById(`compatAudio${person}`);
        const isAudio = file.type.startsWith('audio/') || /\.(opus|ogg|mp3|m4a|wav|aac|webm)$/i.test(file.name);
        if (!isAudio) {
            name.textContent = 'Choose an audio file.';
            return;
        }

        name.textContent = 'Analyzing audio…';
        try {
            const features = await this.analyzeAudio(file);
            const url = URL.createObjectURL(file);
            if (audio.dataset.objectUrl) URL.revokeObjectURL(audio.dataset.objectUrl);
            audio.dataset.objectUrl = url;
            audio.src = url;
            audio.hidden = false;
            this.recordings[person] = {
                duration: features.duration,
                blob: file,
                features
            };
            name.textContent = file.name;
            this.updateVoiceRequirement();
            this.drawVoiceCurves();
        } catch (error) {
            console.error('Uploaded audio analysis failed.', error);
            name.textContent = 'Could not analyze this audio file.';
            this.recordings[person] = { duration: 0, blob: null, features: null };
            this.updateVoiceRequirement();
        }
    }

    toggleRecording(person) {
        if (this.activePerson !== null) {
            if (this.activeRecognition) this.activeRecognition.stop();
            if (this.activeMedia && this.activeMedia.state !== 'inactive') this.activeMedia.stop();
            if (this.activeStream) this.activeStream.getTracks().forEach(track => track.stop());
            return;
        }
        this.startMediaRecording(person);
    }

    async startMediaRecording(person) {
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
            const mic = document.getElementById(`compatMic${person}`);
            mic.disabled = true;
            mic.setAttribute('aria-label', 'Microphone recording unavailable');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            const chunks = [];
            const mic = document.getElementById(`compatMic${person}`);
            const label = mic.querySelector('.compat-mic-label');
            const started = performance.now();
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = SpeechRecognition ? new SpeechRecognition() : null;
            const textarea = document.getElementById(`compatSpeech${person}`);
            let finalText = textarea.value.trim();

            recorder.addEventListener('dataavailable', event => {
                if (event.data.size) chunks.push(event.data);
            });
            recorder.addEventListener('stop', async () => {
                const duration = (performance.now() - started) / 1000;
                const blob = new Blob(chunks, { type: recorder.mimeType });
                const url = URL.createObjectURL(blob);
                const audio = document.getElementById(`compatAudio${person}`);
                if (audio.dataset.objectUrl) URL.revokeObjectURL(audio.dataset.objectUrl);
                audio.dataset.objectUrl = url;
                audio.src = url;
                audio.hidden = false;
                this.recordings[person] = {
                    duration,
                    blob,
                    features: null
                };
                try {
                    this.recordings[person].features = await this.analyzeAudio(blob);
                } catch (error) {
                    console.error('Voice recording analysis failed.', error);
                    label.textContent = 'ANALYSIS FAILED';
                }
                this.updateVoiceRequirement();
                this.drawVoiceCurves();
                mic.classList.remove('recording');
                label.textContent = 'RECORD AGAIN';
                this.activeMedia = null;
                this.activeStream = null;
                this.activeRecognition = null;
                this.activePerson = null;
                stream.getTracks().forEach(track => track.stop());
            });

            if (recognition) {
                recognition.lang = 'en-US';
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.onresult = event => {
                    let interim = '';
                    let finals = finalText;
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const transcript = event.results[i][0].transcript;
                        if (event.results[i].isFinal) finals = `${finals} ${transcript}`.trim();
                        else interim += transcript;
                    }
                    finalText = finals;
                    textarea.value = `${finals}${interim ? ` ${interim}` : ''}`.trim();
                    this.updateVoiceRequirement();
                };
                recognition.onerror = event => {
                    if (event.error !== 'aborted') this.activeRecognition = null;
                };
                recognition.onend = () => {
                    if (this.activeRecognition === recognition) this.activeRecognition = null;
                };
            }

            recorder.start();
            this.activeMedia = recorder;
            this.activeStream = stream;
            this.activeRecognition = recognition;
            this.activePerson = person;
            if (recognition) {
                try {
                    recognition.start();
                } catch (error) {
                    this.activeRecognition = null;
                }
            }
            mic.classList.add('recording');
            label.textContent = 'STOP';
        } catch (error) {
            const mic = document.getElementById(`compatMic${person}`);
            mic.querySelector('.compat-mic-label').textContent = 'ALLOW MICROPHONE';
            console.error('Microphone access failed.', error);
        }
    }

    async analyzeAudio(blob) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error('Audio analysis is not supported in this browser.');

        const context = new AudioContext();
        try {
            const buffer = await context.decodeAudioData(await blob.arrayBuffer());
            const channel = buffer.getChannelData(0);
            const bins = 96;
            const envelope = [];
            const crossings = [];
            for (let bin = 0; bin < bins; bin++) {
                const start = Math.floor(bin * channel.length / bins);
                const end = Math.max(start + 1, Math.floor((bin + 1) * channel.length / bins));
                let squareSum = 0;
                let zeroCrossings = 0;
                let previous = channel[start] || 0;
                for (let i = start; i < end; i++) {
                    const sample = channel[i];
                    squareSum += sample * sample;
                    if ((previous >= 0 && sample < 0) || (previous < 0 && sample >= 0)) zeroCrossings++;
                    previous = sample;
                }
                envelope.push(Math.sqrt(squareSum / (end - start)));
                crossings.push(zeroCrossings / (end - start));
            }
            const rms = Math.sqrt(envelope.reduce((sum, value) => sum + value * value, 0) / envelope.length);
            return { rms, duration: buffer.duration, envelope, crossings };
        } finally {
            await context.close();
        }
    }

    digitSeed(person) {
        const compact = `${String(person.day).padStart(2, '0')}${String(person.month).padStart(2, '0')}${person.year}`;
        return String(Number(compact)).split('').map(Number);
    }

    averageAlignment(a, b) {
        const maxWindow = 365;
        let total = 0;
        for (let day = 0; day <= maxWindow; day += 7) {
            const ageA = day / 365.2425;
            const ageB = day / 365.2425;
            const aValue = this.curveAt(a, ageA);
            const bValue = this.curveAt(b, ageB);
            total += 1 - Math.abs(aValue - bValue) / 9;
        }
        return total / (Math.floor(maxWindow / 7) + 1);
    }

    curveAt(person, elapsedYears) {
        const digits = this.digitSeed(person);
        const index = Math.floor(elapsedYears);
        const fraction = elapsedYears - index;
        const current = digits[((index % digits.length) + digits.length) % digits.length];
        const next = digits[(((index + 1) % digits.length) + digits.length) % digits.length];
        return current + (next - current) * fraction;
    }

    speechProfile(person) {
        const text = document.getElementById(`compatSpeech${person}`).value.trim();
        const words = text ? text.toLowerCase().match(/[a-zäöüß]+/gi) || [] : [];
        const unique = new Set(words);
        const duration = this.recordings[person].duration;
        const pace = duration > 0 ? words.length / duration : words.length / 30;
        return {
            text,
            wordCount: words.length,
            uniqueCount: unique.size,
            vocabulary: words.length ? unique.size / words.length : 0,
            pace: Math.max(0, Math.min(1, pace / 3))
        };
    }

    speechAlignment(a, b) {
        const featuresA = this.recordings[1].features;
        const featuresB = this.recordings[2].features;
        if (!featuresA || !featuresB) return 0;

        const normalize = values => {
            const max = Math.max(...values);
            return max > 0 ? values.map(value => value / max) : values;
        };
        const envelope = this.correlationSimilarity(
            normalize(featuresA.envelope),
            normalize(featuresB.envelope)
        );
        const articulation = this.correlationSimilarity(featuresA.crossings, featuresB.crossings);
        return envelope * 0.7 + articulation * 0.3;
    }

    correlationSimilarity(valuesA, valuesB) {
        const length = Math.min(valuesA.length, valuesB.length);
        if (!length) return 0;
        const meanA = valuesA.slice(0, length).reduce((sum, value) => sum + value, 0) / length;
        const meanB = valuesB.slice(0, length).reduce((sum, value) => sum + value, 0) / length;
        let covariance = 0;
        let varianceA = 0;
        let varianceB = 0;
        for (let i = 0; i < length; i++) {
            const differenceA = valuesA[i] - meanA;
            const differenceB = valuesB[i] - meanB;
            covariance += differenceA * differenceB;
            varianceA += differenceA * differenceA;
            varianceB += differenceB * differenceB;
        }
        if (!varianceA || !varianceB) return varianceA === varianceB ? 1 : 0;
        const correlation = covariance / Math.sqrt(varianceA * varianceB);
        return Math.max(0, Math.min(1, (correlation + 1) / 2));
    }

    drawVoiceCurves() {
        const featuresA = this.recordings[1].features;
        const featuresB = this.recordings[2].features;
        const wrapper = document.getElementById('voiceChartWrap');
        if (!featuresA || !featuresB) {
            wrapper.hidden = true;
            return;
        }

        wrapper.hidden = false;
        const canvas = document.getElementById('voiceChart');
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        const width = rect.width;
        const height = rect.height;
        const padding = { left: 12, right: 12, top: 16, bottom: 16 };
        const plotWidth = width - padding.left - padding.right;
        const plotHeight = height - padding.top - padding.bottom;

        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let line = 1; line <= 3; line++) {
            const y = padding.top + plotHeight * line / 4;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();
        }

        [featuresA, featuresB].forEach((features, index) => {
            const color = index === 0 ? '#00ff88' : '#ff006e';
            const peak = Math.max(...features.envelope, 0.000001);
            ctx.beginPath();
            features.envelope.forEach((value, i) => {
                const x = padding.left + i / (features.envelope.length - 1) * plotWidth;
                const y = padding.top + (1 - value / peak) * plotHeight;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.lineJoin = 'round';
            ctx.stroke();
        });
    }

    cosineSimilarity(textA, textB) {
        const vector = (text) => {
            const counts = new Map();
            const words = text.toLowerCase().match(/[a-zäöüß]+/gi) || [];
            words.forEach(word => counts.set(word, (counts.get(word) || 0) + 1));
            return counts;
        };
        const a = vector(textA);
        const b = vector(textB);
        let dot = 0;
        a.forEach((count, word) => dot += count * (b.get(word) || 0));
        let normA = 0;
        let normB = 0;
        a.forEach(count => { normA += count * count; });
        b.forEach(count => { normB += count * count; });
        return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
    }

    calculate(e) {
        e.preventDefault();
        try {
            const speechA = this.speechProfile(1);
            const speechB = this.speechProfile(2);
            const aProvided = speechA.wordCount > 0 || this.recordings[1].blob;
            const bProvided = speechB.wordCount > 0 || this.recordings[2].blob;
            if (!aProvided || !bProvided) {
                throw new Error('Both people must speak or provide a recording.');
            }
            const hasBothRecordings = Boolean(this.recordings[1].blob && this.recordings[2].blob);
            const hasBothTranscripts = Boolean(speechA.wordCount && speechB.wordCount);
            if (!hasBothRecordings && !hasBothTranscripts) {
                throw new Error('Use recordings for both people, or provide text for both.');
            }
            const hasAudioFeatures = Boolean(this.recordings[1].features && this.recordings[2].features);
            if (!hasAudioFeatures && !hasBothTranscripts) {
                throw new Error('Audio analysis is unavailable. Please record both voices again or enter both transcripts.');
            }

            const lexical = hasBothTranscripts
                ? this.cosineSimilarity(speechA.text, speechB.text)
                : 0;
            const paceDifference = Math.abs(speechA.pace - speechB.pace);
            const pace = Math.max(0, 1 - paceDifference);
            const vocabularyDifference = Math.abs(speechA.vocabulary - speechB.vocabulary);
            const vocabulary = Math.max(0, 1 - vocabularyDifference);
            const audio = this.speechAlignment(speechA, speechB);
            const score = hasAudioFeatures && hasBothTranscripts
                ? Math.round((audio * 0.6 + lexical * 0.25 + pace * 0.1 + vocabulary * 0.05) * 100)
                : hasAudioFeatures
                    ? Math.round(audio * 100)
                    : Math.round((lexical * 0.65 + pace * 0.20 + vocabulary * 0.15) * 100);

            const dimensions = hasAudioFeatures
                ? [['Voice curve similarity', audio]]
                : [];
            if (hasBothTranscripts) {
                dimensions.push(['Text similarity', lexical], ['Speaking pace', pace], ['Vocabulary', vocabulary]);
            }
            this.render(score, dimensions);
        } catch (error) {
            this.result.hidden = false;
            document.getElementById('compatScore').textContent = '!';
            document.getElementById('compatBreakdown').innerHTML = `<p>${error.message}</p>`;
        }
    }

    render(score, dimensions) {
        const nameA = document.getElementById('compatName1').value.trim() || 'PERSON A';
        const nameB = document.getElementById('compatName2').value.trim() || 'PERSON B';
        this.result.hidden = false;
        document.getElementById('compatScore').textContent = `${score}%`;
        document.getElementById('compatScoreRing').style.setProperty('--score', `${score * 3.6}deg`);
        document.getElementById('compatBreakdown').innerHTML = `
            <h3>${nameA} × ${nameB}</h3>
            ${dimensions.map(([label, value]) => `
                <div class="compat-bar">
                    <div><span>${label}</span><strong>${Math.round(value * 100)}%</strong></div>
                    <div class="compat-track"><span style="width:${Math.round(value * 100)}%"></span></div>
                </div>
            `).join('')}
        `;
        this.drawVoiceCurves();
        this.result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

class ScrollReveal {
    constructor() {
        this.elements = document.querySelectorAll('[data-reveal], [data-tilt]');
        this.observer = null;
        this.init();
    }

    init() {
        if (prefersReducedMotion) {
            this.elements.forEach(el => el.classList.add('revealed'));
            return;
        }

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    if (entry.target.dataset.tilt) this.initTilt(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        this.elements.forEach(el => this.observer.observe(el));
    }

    initTilt(element) {
        element.addEventListener('mousemove', (e) => this.onTiltMove(e, element));
        element.addEventListener('mouseleave', () => this.onTiltLeave(element));
    }

    onTiltMove(e, element) {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / centerY * -10;
        const rotateY = (x - centerX) / centerX * 10;
        element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    }

    onTiltLeave(element) {
        element.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    }
}

class StatCounter {
    constructor() {
        this.stats = document.querySelectorAll('.stat-number[data-count]');
        this.observer = null;
        this.init();
    }

    init() {
        if (prefersReducedMotion) {
            this.stats.forEach(stat => stat.textContent = this.formatNumber(stat.dataset.count));
            return;
        }

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCount(entry.target);
                    this.observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        this.stats.forEach(stat => this.observer.observe(stat));
    }

    formatNumber(num) {
        const n = parseFloat(num);
        if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
        if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
        return n.toString();
    }

    animateCount(element) {
        const target = parseFloat(element.dataset.count);
        const duration = 2000;
        const start = performance.now();
        const isDecimal = target % 1 !== 0;

        const animate = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;
            element.textContent = isDecimal ? current.toFixed(1) : Math.floor(current).toLocaleString();
            if (progress < 1) requestAnimationFrame(animate);
            else element.textContent = this.formatNumber(target);
        };
        requestAnimationFrame(animate);
    }
}

class ParallaxScroll {
    constructor() {
        this.elements = document.querySelectorAll('.gradient-orb, .grid-overlay');
        this.init();
    }

    init() {
        if (prefersReducedMotion) return;
        window.addEventListener('scroll', () => this.onScroll(), { passive: true });
    }

    onScroll() {
        const scrollY = window.scrollY;
        this.elements.forEach((el, i) => {
            const speed = el.classList.contains('grid-overlay') ? 0.5 : 0.3;
            const direction = i % 2 === 0 ? 1 : -1;
            el.style.transform = `translateY(${scrollY * speed * direction}px)`;
        });
    }
}

class NavScroll {
    constructor() {
        this.nav = document.getElementById('nav');
        this.lastScroll = 0;
        this.init();
    }

    init() {
        window.addEventListener('scroll', () => this.onScroll(), { passive: true });
    }

    onScroll() {
        const scrollY = window.scrollY;
        this.nav.classList.toggle('scrolled', scrollY > 50);
        this.lastScroll = scrollY;
    }
}

class SmoothScroll {
    constructor() {
        this.links = document.querySelectorAll('a[href^="#"]');
        this.init();
    }

    init() {
        this.links.forEach(link => {
            link.addEventListener('click', (e) => this.onClick(e, link));
        });
    }

    onClick(e, link) {
        const href = link.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const navHeight = document.getElementById('nav').offsetHeight;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
    }
}

class EnterButton {
    constructor() {
        this.btn = document.getElementById('enterBtn');
        this.init();
    }

    init() {
        this.btn.addEventListener('click', () => this.onClick());
    }

    onClick() {
        const experience = document.getElementById('experience');
        if (experience) {
            const navHeight = document.getElementById('nav').offsetHeight;
            const targetPosition = experience.getBoundingClientRect().top + window.scrollY - navHeight;
            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
    }
}

class NewsletterForm {
    constructor() {
        this.form = document.getElementById('newsletterForm');
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.onSubmit(e));
    }

    async onSubmit(e) {
        e.preventDefault();
        const input = this.form.querySelector('input[type="email"]');
        const email = input.value.trim();
        const btn = this.form.querySelector('button[type="submit"]');
        const originalText = btn.querySelector('.btn-text')?.textContent || btn.textContent;

        if (!this.validateEmail(email)) {
            this.showError(input, 'Enter a valid email');
            return;
        }

        btn.disabled = true;
        btn.textContent = 'SUBSCRIBING...';

        await new Promise(r => setTimeout(r, 1500));

        btn.textContent = 'SUBSCRIBED!';
        btn.style.background = 'var(--accent-primary)';
        input.value = '';

        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = originalText;
            btn.style.background = '';
        }, 3000);
    }

    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    showError(input, message) {
        input.style.borderColor = 'var(--accent-secondary)';
        input.focus();
        setTimeout(() => input.style.borderColor = '', 3000);
    }
}

class SquadMembers {
    constructor() {
        this.grid = document.getElementById('squadGrid');
        this.members = [
            { name: 'ALEX CHEN', role: 'CREATIVE TECHNOLOGIST', bio: 'Turning coffee into generative art since 2019. WebGL whisperer.' },
            { name: 'MAYA RODRIGUEZ', role: 'CREATIVE DIRECTOR', bio: 'Mood board queen. Makes brutalism look beautiful. No cap.' },
            { name: 'JORDAN KIM', role: 'FULL STACK ENGINEER', bio: 'Ships features before breakfast. TypeScript evangelist. Rust curious.' },
            { name: 'TAYLOR MORRIS', role: 'COMMUNITY LEAD', bio: 'Building the squad IRL. Discord mod turned community architect.' }
        ];
        this.render();
    }

    render() {
        this.grid.innerHTML = this.members.map((member, i) => `
            <article class="squad-member" data-reveal style="transition-delay: ${i * 100}ms">
                <div class="member-avatar">
                    <canvas class="avatar-canvas"></canvas>
                </div>
                <h4 class="member-name">${member.name}</h4>
                <p class="member-role">${member.role}</p>
                <p class="member-bio">${member.bio}</p>
            </article>
        `).join('');

        this.initAvatars();
    }

    initAvatars() {
        const avatars = this.grid.querySelectorAll('.avatar-canvas');
        avatars.forEach((canvas, i) => {
            const ctx = canvas.getContext('2d');
            const colors = [
                ['#00ff88', '#3a86ff'],
                ['#ff006e', '#ffbe0b'],
                ['#3a86ff', '#00ff88'],
                ['#ffbe0b', '#ff006e']
            ];
            this.drawAvatar(ctx, colors[i]);
        });
    }

    drawAvatar(ctx, [color1, color2]) {
        const size = 120;
        ctx.canvas.width = size * 2;
        ctx.canvas.height = size * 2;
        ctx.scale(2, 2);

        const gradient = ctx.createRadialGradient(60, 60, 0, 60, 60, 60);
        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(60, 60, 60, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x = 60 + Math.cos(angle) * 40;
            const y = 60 + Math.sin(angle) * 40;
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// LIFE CYCLES ALGORITHM
class LifeCycles {
    constructor() {
        this.form = document.getElementById('cyclesForm');
        this.inputPanel = document.getElementById('cyclesInputPanel');
        this.visualPanel = document.getElementById('cyclesVisualPanel');
        this.chart = document.getElementById('cyclesChart');
        this.overlay = document.getElementById('cyclesOverlay');
        this.slider = document.getElementById('cyclesSlider');
        this.resetBtn = document.getElementById('cyclesReset');
        this.shareBtn = document.getElementById('cyclesShare');
        this.workspace = document.querySelector('.cycles-workspace');
        
        this.people = null;
        this.horizon = 5;
        this.range = '5';
        this.startFrom = 'now';
        this.selected = 0;
        
        this.phases = [
            { id: 'spark', icon: '⚡', name: 'SPARK', color: '#00ff88',
              desc: 'High energy. Big moves. The "why not" moment.',
              vibe: 'Both curves surging. Book that trip. Start that thing. Energy is contagious.' },
            { id: 'sync', icon: '∞', name: 'SYNC', color: '#3a86ff',
              desc: 'Same wavelength. Less talk, more telepathy.',
              vibe: 'Curves aligned. You finish each other\'s sentences. Scary accurate.' },
            { id: 'chill', icon: '☾', name: 'CHILL', color: '#ffbe0b',
              desc: 'Low power mode. Comfort > chaos.',
              vibe: 'Both curves flat. Blankets. Snacks. Zero plans. Best kind of bonding.' },
            { id: 'drift', icon: '◌', name: 'DRIFT', color: '#ff006e',
              desc: 'Different speeds. Space is healthy.',
              vibe: 'Curves diverging. One runs, one rests. Not a crisis. Just different clocks.' },
            { id: 'shift', icon: '✺', name: 'SHIFT', color: '#ff006e',
              desc: 'Plot twist. Old patterns break.',
              vibe: 'One curve spikes, one drops. Change is hitting. Adapt or repeat.' },
            { id: 'storm', icon: 'ϟ', name: 'STORM', color: '#ff006e',
              desc: 'High tension. Crossed wires.',
              vibe: 'Curves far apart. Friction zone. Pause. Breathe. Don\'t send that text.' }
        ];

        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.onSubmit(e));
        this.resetBtn.addEventListener('click', () => this.reset());
        this.shareBtn.addEventListener('click', () => this.share());
        this.slider.addEventListener('input', (e) => this.onSlider(e));
        
        this.resizeChart();
        window.addEventListener('resize', () => this.resizeChart());
        
        const today = new Date();
        const maxDate = today.toISOString().split('T')[0];
        document.getElementById('cycleDate1').max = maxDate;
        document.getElementById('cycleDate2').max = maxDate;
    }

    onSubmit(e) {
        e.preventDefault();
        const data = new FormData(this.form);
        const date1 = data.get('date1');
        const date2 = data.get('date2');
        const range = data.get('range');
        const start = data.get('start');

        if (!date1 || !date2) return;

        try {
            this.people = [
                this.makePerson('A', date1),
                this.makePerson('B', date2)
            ];
        } catch (err) {
            this.showError(err.message);
            return;
        }

        this.horizon = range === 'life' ? this.calculateLifeSpan() : parseInt(range);
        this.range = range;
        this.startFrom = start;
        
        this.workspace.classList.add('input-hidden');
        this.visualPanel.hidden = false;
        
        this.setupChart();
        this.render();
    }

    makePerson(label, birth) {
        const [year, month, day] = birth.split('-').map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));
        if (year < 1900 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
            throw new Error('Invalid birth date');
        }
        const digits = String(
            Number(String(day).padStart(2, '0') + String(month).padStart(2, '0')) * year
        ).split('').map(Number);
        const birthMonth = year * 12 + month - 1;
        const seed = Number(`${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`);
        const phaseSeed = seed % 360;
        const dailyCycles = {
            short: 21 + (digits[0] || 0) * 1.3,
            medium: 47 + (digits[1] || 0) * 2.1,
            long: 180 + (digits[2] || 0) * 15,
            phases: [
                phaseSeed,
                (phaseSeed + (digits[3] || 0) * 37) % 360,
                (phaseSeed + (digits[4] || 0) * 61) % 360
            ].map(degrees => degrees * Math.PI / 180)
        };
        return { label, name: `PERSON ${label}`, year, month, day, digits, birthMonth, birthDate: date, dailyCycles };
    }

    calculateLifeSpan() {
        if (!this.people) return 5;
        const now = new Date();
        const nowMonth = now.getFullYear() * 12 + now.getMonth();
        const earliestBirth = Math.min(...this.people.map(p => p.birthMonth));
        return Math.max(1, Math.ceil((nowMonth - earliestBirth) / 12));
    }

    valueAt(person, month) {
        const age = (month - person.birthMonth) / 12;
        const index = Math.floor(age);
        const fraction = age - index;
        const size = person.digits.length;
        const current = person.digits[((index % size) + size) % size];
        const next = person.digits[(((index + 1) % size) + size) % size];
        return current + (next - current) * fraction;
    }

    classify(a, b, deltaA, deltaB) {
        const diff = Math.abs(a - b);
        if (diff >= 5) return this.phases[5];
        if (a >= 6 && b >= 6) return this.phases[0];
        if (a <= 3 && b <= 3) return this.phases[2];
        if (Math.max(Math.abs(deltaA), Math.abs(deltaB)) >= 2.4) return this.phases[4];
        if (diff <= 1.8) return this.phases[1];
        return this.phases[3];
    }

    readingAt(month) {
        const [a, b] = this.people.map(p => this.valueAt(p, month));
        const deltas = this.people.map((p, i) => [a, b][i] - this.valueAt(p, month - 6));
        return { a, b, phase: this.classify(a, b, ...deltas) };
    }

    valueAtDate(person, timestamp) {
        const dayMs = 86400000;
        const ageDays = (timestamp - person.birthDate.getTime()) / dayMs;
        if (ageDays < 0) return 0;
        const age = ageDays / 365.2425;
        const index = Math.floor(age);
        const fraction = age - index;
        const size = person.digits.length;
        const current = person.digits[((index % size) + size) % size];
        const next = person.digits[(((index + 1) % size) + size) % size];
        const annualBaseline = current + (next - current) * fraction;
        const { short, medium, long, phases } = person.dailyCycles;
        const dailyCycles =
            1.2 * Math.sin((2 * Math.PI * ageDays / short) + phases[0]) +
            0.8 * Math.sin((2 * Math.PI * ageDays / medium) + phases[1]) +
            0.5 * Math.sin((2 * Math.PI * ageDays / long) + phases[2]);
        return Math.max(0, Math.min(9, annualBaseline + dailyCycles));
    }

    readingAtDate(timestamp) {
        const [a, b] = this.people.map(p => this.valueAtDate(p, timestamp));
        const deltaDays = 180 * 86400000;
        const deltas = this.people.map(p => {
            const current = this.valueAtDate(p, timestamp);
            return current - this.valueAtDate(p, timestamp - deltaDays);
        });
        return { a, b, phase: this.classify(a, b, ...deltas) };
    }

    setupChart() {
        const dayMs = 86400000;
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const earliest = this.people.reduce(
            (min, person) => person.birthDate < min ? person.birthDate : min,
            this.people[0].birthDate
        );
        const startDate = this.startFrom === 'birth' ? earliest : today;
        const endDate = new Date(startDate);

        if (this.range.endsWith('d')) {
            endDate.setTime(endDate.getTime() + parseInt(this.range, 10) * dayMs);
        } else {
            endDate.setUTCFullYear(endDate.getUTCFullYear() + this.horizon);
        }

        const startTime = startDate.getTime();
        const totalDays = Math.max(1, Math.round((endDate.getTime() - startTime) / dayMs));
        this.chart.dataset.unit = 'day';
        this.chart.dataset.startTime = startTime;
        this.chart.dataset.totalUnits = totalDays;

        this.slider.max = totalDays;
        this.slider.value = 0;
        this.selected = 0;

        document.getElementById('sliderStart').textContent = this.formatDay(startTime);
        document.getElementById('sliderEnd').textContent = this.formatDay(startTime + totalDays * dayMs);
        this.updateSliderLabel(startTime);
        
        document.getElementById('legendName1').textContent = this.people[0].name;
        document.getElementById('legendName2').textContent = this.people[1].name;
    }

    formatMonth(month) {
        const date = new Date(Date.UTC(Math.floor(month / 12), month % 12, 1));
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
    }

    formatDay(timestamp) {
        return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    }
    
    updateSliderLabel(unit) {
        document.getElementById('sliderCurrent').textContent =
            this.chart.dataset.unit === 'day' ? this.formatDay(unit) : this.formatMonth(unit);
    }

    render() {
        this.drawChart();
        this.updateMoment();
        this.updateSyncScore();
    }

    drawChart() {
        const ctx = this.chart.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = this.chart.getBoundingClientRect();
        this.chart.width = rect.width * dpr;
        this.chart.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        
        const width = rect.width;
        const height = rect.height;
        const padding = { left: 60, right: 20, top: 20, bottom: 40 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        
        ctx.clearRect(0, 0, width, height);
        
        const totalUnits = parseInt(this.chart.dataset.totalUnits);
        const startTime = parseInt(this.chart.dataset.startTime);
        
        const x = (offset) => padding.left + (offset / totalUnits) * chartWidth;
        const y = (value) => padding.top + chartHeight - (value / 9) * chartHeight;
        
        // Grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        [2, 4, 6, 8].forEach(v => {
            ctx.beginPath();
            ctx.moveTo(padding.left, y(v));
            ctx.lineTo(width - padding.right, y(v));
            ctx.stroke();
        });
        
        // Year labels
        ctx.fillStyle = 'var(--fg-muted)';
        ctx.font = '11px "Space Grotesk"';
        ctx.textAlign = 'center';
        const labelStep = totalUnits <= 90
            ? 15
            : totalUnits <= 365
                ? 30
                : Math.max(365, Math.ceil(totalUnits / 8 / 365) * 365);
        for (let offset = 0; offset <= totalUnits; offset += labelStep) {
            const date = new Date(startTime + offset * 86400000);
            const label = totalUnits <= 365
                ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
                : String(date.getUTCFullYear());
            ctx.fillText(label, x(offset), height - padding.bottom + 18);
        }
        
        // Y axis labels
        ctx.textAlign = 'right';
        [0, 3, 6, 9].forEach(v => {
            ctx.fillText(String(v), padding.left - 10, y(v) + 4);
        });
        
        // Draw curves
        this.people.forEach((person, i) => {
            const color = i === 0 ? '#00ff88' : '#ff006e';
            const points = [];
            for (let offset = 0; offset <= totalUnits; offset++) {
                const val = this.valueAtDate(person, startTime + offset * 86400000);
                points.push([x(offset), y(val)]);
            }
            
            // Area fill
            const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
            gradient.addColorStop(0, color + '33');
            gradient.addColorStop(1, color + '00');
            
            ctx.beginPath();
            ctx.moveTo(points[0][0], points[0][1]);
            for (let j = 1; j < points.length; j++) {
                ctx.lineTo(points[j][0], points[j][1]);
            }
            ctx.lineTo(points[points.length-1][0], padding.top + chartHeight);
            ctx.lineTo(points[0][0], padding.top + chartHeight);
            ctx.closePath();
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Line
            ctx.beginPath();
            ctx.moveTo(points[0][0], points[0][1]);
            for (let j = 1; j < points.length; j++) {
                ctx.lineTo(points[j][0], points[j][1]);
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
        });
        
        // Cursor line
        const cursorX = x(this.selected);
        ctx.beginPath();
        ctx.moveTo(cursorX, padding.top);
        ctx.lineTo(cursorX, padding.top + chartHeight);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Dots
        this.people.forEach((person, i) => {
            const val = this.valueAtDate(person, startTime + this.selected * 86400000);
            const dotX = cursorX;
            const dotY = y(val);
            const color = i === 0 ? '#00ff88' : '#ff006e';
            
            ctx.beginPath();
            ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#0a0a0f';
            ctx.lineWidth = 3;
            ctx.stroke();
        });
    }

    onSlider(e) {
        this.selected = parseInt(e.target.value);
        this.updateMoment();
        if (this.chart.dataset.unit === 'day') {
            this.updateSliderLabel(parseInt(this.chart.dataset.startTime) + this.selected * 86400000);
        } else {
            this.updateSliderLabel(parseInt(this.chart.dataset.startMonth) + this.selected);
        }
        this.drawChart();
    }

    updateMoment() {
        if (this.chart.dataset.unit === 'day') {
            const timestamp = parseInt(this.chart.dataset.startTime) + this.selected * 86400000;
            const { a, b, phase } = this.readingAtDate(timestamp);
            const pct1 = (a / 9) * 100;
            const pct2 = (b / 9) * 100;
            document.getElementById('energyFill1').style.width = `${pct1}%`;
            document.getElementById('energyFill2').style.width = `${pct2}%`;
            document.getElementById('energyValue1').textContent = a.toFixed(1);
            document.getElementById('energyValue2').textContent = b.toFixed(1);
            document.getElementById('phaseIcon').textContent = phase.icon;
            document.getElementById('phaseName').textContent = phase.name;
            document.getElementById('cyclesDesc').textContent = phase.vibe;
            return;
        }
        const startMonth = parseInt(this.chart.dataset.startMonth);
        const month = startMonth + this.selected;
        const { a, b, phase } = this.readingAt(month);
        
        // Energy bars
        const pct1 = (a / 9) * 100;
        const pct2 = (b / 9) * 100;
        document.getElementById('energyFill1').style.width = `${pct1}%`;
        document.getElementById('energyFill2').style.width = `${pct2}%`;
        document.getElementById('energyValue1').textContent = a.toFixed(1);
        document.getElementById('energyValue2').textContent = b.toFixed(1);
        
        // Phase
        document.getElementById('phaseIcon').textContent = phase.icon;
        document.getElementById('phaseName').textContent = phase.name;
        
        // Description
        document.getElementById('cyclesDesc').textContent = phase.vibe;
    }

    updateSyncScore() {
        if (this.chart.dataset.unit === 'day') {
            const startTime = parseInt(this.chart.dataset.startTime);
            const totalDays = parseInt(this.chart.dataset.totalUnits);
            let syncCount = 0;
            for (let offset = 0; offset <= totalDays; offset++) {
                const { a, b } = this.readingAtDate(startTime + offset * 86400000);
                if (Math.abs(a - b) <= 2) syncCount++;
            }
            const samples = totalDays + 1;
            document.getElementById('syncValue').textContent = `${Math.round((syncCount / samples) * 100)}%`;
            return;
        }
        const startMonth = parseInt(this.chart.dataset.startMonth);
        const totalMonths = parseInt(this.chart.dataset.totalMonths);
        let syncCount = 0;
        for (let offset = 0; offset <= totalMonths; offset++) {
            const month = startMonth + offset;
            const { a, b } = this.readingAt(month);
            if (Math.abs(a - b) <= 2) syncCount++;
        }
        const score = Math.round((syncCount / (totalMonths + 1)) * 100);
        document.getElementById('syncValue').textContent = `${score}%`;
    }

    reset() {
        this.workspace.classList.remove('input-hidden');
        this.visualPanel.hidden = true;
        this.form.reset();
        this.people = null;
    }

    async share() {
        if (this.chart.dataset.unit === 'day') {
            const timestamp = parseInt(this.chart.dataset.startTime) + this.selected * 86400000;
            const { a, b, phase } = this.readingAtDate(timestamp);
            const text = `${this.people[0].name} & ${this.people[1].name} · ${this.formatDay(timestamp)}\n${phase.icon} ${phase.name}: ${phase.desc}\n${phase.vibe}\n\nGenerated by VIBE CHECK Life Cycles`;
            await this.shareText(text);
            return;
        }
        const startMonth = parseInt(this.chart.dataset.startMonth);
        const month = startMonth + this.selected;
        const { a, b, phase } = this.readingAt(month);
        const text = `${this.people[0].name} & ${this.people[1].name} · ${this.formatMonth(month)}\n${phase.icon} ${phase.name}: ${phase.desc}\n${phase.vibe}\n\nGenerated by VIBE CHECK Life Cycles`;
        
        try {
            if (navigator.share) {
                await navigator.share({ title: 'Life Cycles Snapshot', text });
            } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                this.shareBtn.textContent = 'COPIED!';
                setTimeout(() => this.shareBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M10 12V2M14 12V2M6 12h12"></path></svg> SHARE SNAPSHOT', 2000);
            }
        } catch (err) {
            console.log('Share failed', err);
        }
    }

    resizeChart() {
        if (!this.visualPanel.hidden) this.drawChart();
    }

    async shareText(text) {
        try {
            if (navigator.share) {
                await navigator.share({ title: 'Life Cycles Snapshot', text });
            } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                this.shareBtn.textContent = 'COPIED!';
                setTimeout(() => this.shareBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M10 12V2M14 12V2M6 12h12"></path></svg> SHARE SNAPSHOT', 2000);
            }
        } catch (err) {
            console.log('Share failed', err);
        }
    }

    showError(message) {
        const submit = document.getElementById('cyclesSubmit');
        const original = submit.innerHTML;
        submit.innerHTML = message;
        submit.style.background = 'var(--accent-secondary)';
        setTimeout(() => {
            submit.innerHTML = original;
            submit.style.background = '';
        }, 3000);
    }
}

function init() {
    new CursorEffects();
    new HeroCanvas();
    new CardCanvas();
    new ThemeToggle();
    new MobileMenu();
    new CompatibilityCalculator();
    new ScrollReveal();
    new StatCounter();
    new ParallaxScroll();
    new NavScroll();
    new SmoothScroll();
    new EnterButton();
    new NewsletterForm();
    new SquadMembers();
    new LifeCycles();

    document.body.style.opacity = '1';
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}