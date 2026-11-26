/**
 * MÓDULO DE EFECTOS AUDIOVISUALES GENÉRICOS (v1.0)
 * ------------------------------------------------
 * Independiente de cualquier historia. Provee:
 *  1. Sintetizador de sonidos retro (Web Audio API, sin archivos MP3).
 *  2. Efectos visuales de interfaz (temblor, mareo, glitch, flashes, luces).
 *  3. Emisor de partículas (estrellas, corazones, chispas, notas, terror, burbujas).
 *  4. Animaciones continuas para imágenes estáticas (respirar, zoom, latido, mareo).
 */

class EfectosManager {
    constructor() {
        this.muted = false;
        this.audioCtx = null;

        this.elShell = document.getElementById("game-shell");
        this.elImage = document.getElementById("scene-image");
        this.elFlash = document.getElementById("flash-overlay");
        this.elFxLayer = document.getElementById("fx-layer");
        this.elMuteBtn = document.getElementById("mute-btn");

        if (this.elMuteBtn) {
            this.elMuteBtn.addEventListener("click", () => this.toggleMute());
        }
    }

    initAudio() {
        if (!this.audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioCtx = new AudioContext();
            }
        }
        if (this.audioCtx && this.audioCtx.state === "suspended") {
            this.audioCtx.resume();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.elMuteBtn) {
            this.elMuteBtn.textContent = this.muted ? "🔇" : "🔊";
        }
    }

    // =========================================================
    // 1. SINTETIZADOR RETRO (Sonidos disponibles para historia.js)
    // =========================================================
    reproducirSonido(tipo) {
        if (this.muted || !tipo) return;
        this.initAudio();
        if (!this.audioCtx) return;

        const now = this.audioCtx.currentTime;

        switch (tipo) {
            case "blip": {
                // Micro-sonido al tipear texto
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                osc.type = "square";
                osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
                gain.gain.setValueAtTime(0.018, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
                osc.connect(gain);
                gain.connect(this.audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.03);
                break;
            }

            case "golpe": {
                // Impacto / explosión grave (combate, caídas, choques)
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(160, now);
                osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
                osc.connect(gain);
                gain.connect(this.audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.36);
                break;
            }

            case "magia":
            case "luces": {
                // Arpegio brillante (hechizos, teletransporte, ciencia ficción)
                const notas = [440, 554, 659, 880, 1108];
                notas.forEach((freq, i) => {
                    const osc = this.audioCtx.createOscillator();
                    const gain = this.audioCtx.createGain();
                    osc.type = "triangle";
                    osc.frequency.setValueAtTime(freq, now + i * 0.06);
                    gain.gain.setValueAtTime(0.09, now + i * 0.06);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.18);
                    osc.connect(gain);
                    gain.connect(this.audioCtx.destination);
                    osc.start(now + i * 0.06);
                    osc.stop(now + i * 0.06 + 0.18);
                });
                break;
            }

            case "romance":
            case "corazones": {
                // Melodía dulce de 3 notas cálidas
                const notas = [523.25, 659.25, 783.99];
                notas.forEach((freq, i) => {
                    const osc = this.audioCtx.createOscillator();
                    const gain = this.audioCtx.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(freq, now + i * 0.11);
                    gain.gain.setValueAtTime(0.11, now + i * 0.11);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.35);
                    osc.connect(gain);
                    gain.connect(this.audioCtx.destination);
                    osc.start(now + i * 0.11);
                    osc.stop(now + i * 0.11 + 0.35);
                });
                break;
            }

            case "mareo": {
                // Onda oscilante (confusión, veneno, borrachera, hipnosis)
                const osc = this.audioCtx.createOscillator();
                const lfo = this.audioCtx.createOscillator();
                const lfoGain = this.audioCtx.createGain();
                const gain = this.audioCtx.createGain();

                osc.type = "sine";
                osc.frequency.setValueAtTime(340, now);
                osc.frequency.linearRampToValueAtTime(210, now + 0.7);

                lfo.frequency.setValueAtTime(12, now);
                lfoGain.gain.setValueAtTime(45, now);

                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);
                osc.start(now);
                lfo.start(now);
                osc.stop(now + 0.72);
                lfo.stop(now + 0.72);
                break;
            }

            case "terror":
            case "susto": {
                // Tono disonante grave de suspenso
                [110, 116.5].forEach(freq => {
                    const osc = this.audioCtx.createOscillator();
                    const gain = this.audioCtx.createGain();
                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.linearRampToValueAtTime(freq * 0.75, now + 0.6);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
                    osc.connect(gain);
                    gain.connect(this.audioCtx.destination);
                    osc.start(now);
                    osc.stop(now + 0.62);
                });
                break;
            }

            case "victoria": {
                // Fanfarria clásica de 4 notas
                const notas = [523.25, 659.25, 783.99, 1046.5];
                const tiempos = [0, 0.12, 0.24, 0.38];
                const duraciones = [0.11, 0.11, 0.13, 0.45];
                notas.forEach((freq, i) => {
                    const osc = this.audioCtx.createOscillator();
                    const gain = this.audioCtx.createGain();
                    osc.type = "square";
                    osc.frequency.setValueAtTime(freq, now + tiempos[i]);
                    gain.gain.setValueAtTime(0.08, now + tiempos[i]);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + tiempos[i] + duraciones[i]);
                    osc.connect(gain);
                    gain.connect(this.audioCtx.destination);
                    osc.start(now + tiempos[i]);
                    osc.stop(now + tiempos[i] + duraciones[i]);
                });
                break;
            }

            case "error": {
                // Buzzer grave cuando el comando no se entiende
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                osc.type = "square";
                osc.frequency.setValueAtTime(140, now);
                osc.frequency.setValueAtTime(110, now + 0.09);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.connect(gain);
                gain.connect(this.audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.2);
                break;
            }

            case "avanzar": {
                // Sonido corto de paso / confirmación
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                osc.type = "triangle";
                osc.frequency.setValueAtTime(320, now);
                osc.frequency.setValueAtTime(480, now + 0.06);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
                osc.connect(gain);
                gain.connect(this.audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.14);
                break;
            }
        }
    }

    // =========================================================
    // 2. ANIMACIÓN CONTINUA DE IMAGEN (animacionImagen en historia.js)
    // =========================================================
    aplicarAnimacionImagen(tipoAnim) {
        if (!this.elImage) return;
        this.elImage.classList.remove("img-anim-respirar", "img-anim-zoom", "img-anim-latido", "img-anim-mareo");

        const mapa = {
            "respirar": "img-anim-respirar",
            "zoom": "img-anim-zoom",
            "latido": "img-anim-latido",
            "mareo": "img-anim-mareo"
        };

        const clase = mapa[tipoAnim] || "img-anim-respirar";
        this.elImage.classList.add(clase);
    }

    // =========================================================
    // 3. EFECTOS VISUALES PUNTUALES (efectoVisual en historia.js)
    // =========================================================
    dispararEfectoVisual(tipo) {
        if (!tipo) return;

        // Reiniciar clases de interfaz
        this.elShell.classList.remove("fx-temblor", "fx-mareo-ui", "fx-glitch-ui");
        this.elFlash.className = "flash-overlay";
        void this.elShell.offsetWidth; // Forzar reflow para repetir animaciones

        switch (tipo) {
            case "temblor":
                this.elShell.classList.add("fx-temblor");
                this.elFlash.classList.add("flash-blanco");
                this.lanzarParticulas(["⭐", "💥", "✨"], 12);
                break;

            case "golpe":
                this.elShell.classList.add("fx-temblor");
                this.elFlash.classList.add("flash-rojo");
                this.lanzarParticulas(["💥", "💢", "⭐"], 10);
                break;

            case "estrellas":
                this.elFlash.classList.add("flash-blanco");
                this.lanzarParticulas(["⭐", "✨", "🌟"], 16);
                break;

            case "corazones":
                this.elFlash.classList.add("flash-rosa");
                this.lanzarParticulas(["❤️", "💖", "💕", "✨"], 16);
                break;

            case "mareo":
                this.elShell.classList.add("fx-mareo-ui");
                this.lanzarParticulas(["💫", "🌀", "😵‍💫"], 12);
                break;

            case "luces":
                this.elFlash.classList.add("flash-luces");
                this.lanzarParticulas(["✨", "⚡", "🔮", "💠"], 15);
                break;

            case "glitch":
                this.elShell.classList.add("fx-glitch-ui");
                this.lanzarParticulas(["⚡", "👾", "⚠️"], 10);
                break;

            case "terror":
                this.elShell.classList.add("fx-temblor");
                this.elFlash.classList.add("flash-rojo");
                this.lanzarParticulas(["👻", "💀", "🕷️"], 10);
                break;
        }
    }

    lanzarParticulas(simbolos, cantidad = 12) {
        if (!this.elFxLayer) return;

        for (let i = 0; i < cantidad; i++) {
            const span = document.createElement("span");
            span.className = "fx-particle";
            span.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];

            // Posición inicial aleatoria dentro del visor
            const startX = 15 + Math.random() * 70;
            const startY = 25 + Math.random() * 55;
            const dx = (Math.random() - 0.5) * 160;
            const dy = -40 - Math.random() * 90;
            const rot = (Math.random() - 0.5) * 90;
            const dur = 0.8 + Math.random() * 0.6;

            span.style.left = `${startX}%`;
            span.style.top = `${startY}%`;
            span.style.setProperty("--dx", `${dx}px`);
            span.style.setProperty("--dy", `${dy}px`);
            span.style.setProperty("--rot", `${rot}deg`);
            span.style.setProperty("--dur", `${dur}s`);

            this.elFxLayer.appendChild(span);
            setTimeout(() => span.remove(), dur * 1000 + 50);
        }
    }
}
