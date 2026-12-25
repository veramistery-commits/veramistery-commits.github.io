/**
 * MOTOR DE AVENTURA CONVERSACIONAL RETRO (v1.0)
 * ---------------------------------------------
 * Conecta historia.js con index.html y efectos.js.
 * Incluye efecto máquina de escribir (typewriter) con salto rápido al presionar Enter o clic.
 */

class AventuraEngine {
    constructor(historia) {
        this.historia = historia;
        this.variables = { ...historia.variablesIniciales };
        this.escenaActualId = historia.escenaInicial;
        this.fx = typeof EfectosManager !== "undefined" ? new EfectosManager() : null;

        this.elTitle = document.getElementById("game-title");
        this.elCounter = document.getElementById("scene-counter");
        this.elImage = document.getElementById("scene-image");
        this.elFallback = document.getElementById("image-fallback");
        this.elFallbackFilename = document.getElementById("fallback-filename");
        this.elLog = document.getElementById("story-log");
        this.elInput = document.getElementById("player-input");
        this.elSendBtn = document.getElementById("send-btn");
        this.elChoices = document.getElementById("choice-bar");
        this.elHint = document.getElementById("input-hint");

        this.escribiendo = false;
        this.skipTyping = false;
        // Si mandan el mensaje mientras la escena todavía se está escribiendo,
        // se guarda acá y se procesa cuando termina, en vez de perderlo.
        this.inputStash = "";

        this.init();
    }

    aplicarTemaVisual() {
        const temasValidos = ["medieval", "scifi", "terror", "cyberpunk", "piratas", "noir", "romance"];
        const temaElegido = temasValidos.includes(this.historia.tema)
            ? this.historia.tema
            : "medieval";

        document.body.className = `tema-${temaElegido}`;
    }

    init() {
        this.aplicarTemaVisual();
        this.elTitle.textContent = this.historia.titulo;

        this.elImage.onerror = () => {
            this.elImage.style.display = "none";
            this.elFallback.classList.remove("hidden");
        };

        this.elImage.onload = () => {
            this.elFallback.classList.add("hidden");
            this.elImage.style.display = "block";
        };

        // Si el jugador hace clic en la consola mientras se escribe, completa el texto al instante
        this.elLog.addEventListener("click", () => {
            if (this.escribiendo) this.skipTyping = true;
        });

        this.elSendBtn.addEventListener("click", () => this.procesarEntrada());
        this.elInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                this.procesarEntrada();
            }
        });

        this.cargarEscena(this.escenaActualId);
    }

    interpolarTexto(texto) {
        return texto.replace(/\{(\w+)\}/g, (match, key) => {
            return this.variables[key] !== undefined ? this.variables[key] : match;
        });
    }

    normalizarTexto(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    /**
     * Devuelve el largo y la posición de la mejor coincidencia de una clave
     * dentro del input, o null si no coincide. Se usa el largo para que una
     * clave larga ("no, mejor entro") le gane a una corta ("no") sin importar
     * el orden en que estén escritas las opciones.
     */
    puntajeCoincidencia(inputNormalizado, claveRaw) {
        const claveInterpolada = this.interpolarTexto(claveRaw);
        const claveNorm = this.normalizarTexto(claveInterpolada);
        if (!claveNorm) return null;

        const regexCompleta = new RegExp(`(^|\\s)${claveNorm}(\\s|$)`);
        if (regexCompleta.test(inputNormalizado)) {
            const pos = inputNormalizado.indexOf(claveNorm);
            // "I hide and do NOT attack" must not count as an attack: a keyword
            // directly preceded by a negator is skipped, not scored.
            if (!this.esNegada(inputNormalizado, pos)) {
                return { largo: claveNorm.length, pos: pos < 0 ? 9999 : pos };
            }
            return null;
        }

        if (claveRaw.includes("{")) {
            const tokensClave = claveNorm.split(" ").filter(
                w => w.length > 2 && !["una", "uno", "unos", "unas", "los", "las", "del", "con", "por"].includes(w)
            );
            let mejor = null;
            for (const token of tokensClave) {
                const regexToken = new RegExp(`(^|\\s)${token}(\\s|$)`);
                if (regexToken.test(inputNormalizado) && !this.esNegada(inputNormalizado, inputNormalizado.indexOf(token))) {
                    const pos = inputNormalizado.indexOf(token);
                    const cand = { largo: token.length, pos: pos < 0 ? 9999 : pos };
                    if (!mejor || cand.largo > mejor.largo || (cand.largo === mejor.largo && cand.pos < mejor.pos)) {
                        mejor = cand;
                    }
                }
            }
            return mejor;
        }

        return null;
    }

    /**
     * True when the word right before `pos` is a negator ("not", "never",
     * "don't", "no"), so a keyword that appears negated is ignored.
     */
    esNegada(inputNormalizado, pos) {
        if (!Number.isFinite(pos) || pos <= 0) return false;
        const antes = inputNormalizado.slice(0, pos).trim().split(/\s+/);
        const p1 = antes[antes.length - 1] || "";
        const p2 = antes[antes.length - 2] || "";
        if (["not", "never", "dont", "no"].includes(p1)) return true;
        if (p1 === "t" && ["don", "doesn", "didn", "isn", "won"].includes(p2)) return true;
        return false;
    }

    coincidePalabra(inputNormalizado, claveRaw) {
        return this.puntajeCoincidencia(inputNormalizado, claveRaw) !== null;
    }

    /**
     * En las escenas que guardan una variable (nombre, objeto) el motor antes
     * aceptaba cualquier frase entera y la guardaba tal cual: el jugador
     * terminaba llamándose 'Salve, La espada oxidada'. Ahora se rechaza lo que
     * no entra en el campo y se vuelve a pedir sin avanzar.
     */
    limpiarVariable(rawInput) {
        return rawInput
            .replace(/^[¡¿\s]+/, "")
            .replace(/[.,;:!?\s]+$/, "")
            .trim();
    }

    validarVariable(rawInput, escena) {
        const palabras = this.limpiarVariable(rawInput).split(/\s+/).filter(Boolean);
        const maximo = Number.isFinite(escena.maxPalabras) ? escena.maxPalabras : 4;
        if (palabras.length > maximo) {
            return escena.rechazo || "That cannot go in. Type only the word or the short name.";
        }
        return null;
    }

    agregarMensajeInstantaneo(texto, clase = "msg-narrator") {
        const p = document.createElement("p");
        p.className = clase;
        p.textContent = this.interpolarTexto(texto);
        this.elLog.appendChild(p);
        this.elLog.scrollTop = this.elLog.scrollHeight;
    }

    async escribirParrafoAnimado(texto, clase = "msg-narrator") {
        const textoFinal = this.interpolarTexto(texto);
        const p = document.createElement("p");
        p.className = clase;
        this.elLog.appendChild(p);

        const velocidad = this.historia.velocidadTexto ?? 16; // ms por letra (0 = instantáneo)
        if (velocidad <= 0 || this.skipTyping) {
            p.textContent = textoFinal;
            this.elLog.scrollTop = this.elLog.scrollHeight;
            return;
        }

        for (let i = 0; i < textoFinal.length; i++) {
            if (this.skipTyping) {
                p.textContent = textoFinal;
                break;
            }
            p.textContent += textoFinal[i];
            if (i % 3 === 0 && this.fx) {
                this.fx.reproducirSonido("blip");
            }
            this.elLog.scrollTop = this.elLog.scrollHeight;
            await new Promise(r => setTimeout(r, velocidad));
        }
    }

    renderOpciones(escena) {
        if (!this.elChoices) return;
        this.elChoices.innerHTML = "";

        const agregar = (texto, valor, clase = "") => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "choice-btn " + clase;
            b.textContent = this.interpolarTexto(texto);
            b.addEventListener("click", () => this.enviarTexto(valor));
            this.elChoices.appendChild(b);
        };

        if (escena.tipo === "decision" && escena.opciones) {
            for (const op of escena.opciones) {
                const etiqueta = op.etiqueta || (op.claves && op.claves[0]) || "...";
                agregar(etiqueta, this.interpolarTexto(etiqueta));
            }
        } else if (escena.tipo === "final") {
            agregar("Start over", "restart", "choice-restart");
        }
        this.elChoices.classList.toggle("hidden", this.elChoices.children.length === 0);
    }

    enviarTexto(texto) {
        if (this.escribiendo) {
            this.skipTyping = true;
            return;
        }
        this.elInput.value = texto;
        this.procesarEntrada();
    }

    async cargarEscena(escenaId) {
        const escena = this.historia.escenas[escenaId];
        if (!escena) return;

        if (this.elChoices) {
            this.elChoices.innerHTML = "";
            this.elChoices.classList.add("hidden");
        }

        this.escenaActualId = escenaId;
        this.elCounter.textContent = escena.etiqueta || escenaId.toUpperCase();

        // 1. Cargar imagen y animación continua
        if (escena.imagen) {
            this.elFallbackFilename.textContent = `Expected file: ${escena.imagen}`;
            this.elImage.src = escena.imagen;
        }

        if (this.fx) {
            this.fx.aplicarAnimacionImagen(escena.animacionImagen || "respirar");
            if (escena.efectoVisual) this.fx.dispararEfectoVisual(escena.efectoVisual);
            if (escena.efectoSonido) this.fx.reproducirSonido(escena.efectoSonido);
        }

        // 2. Escribir párrafos con efecto máquina de escribir
        this.escribiendo = true;
        this.skipTyping = false;

        for (let i = 0; i < escena.texto.length; i++) {
            const clase = i === escena.texto.length - 1 && escena.tipo !== "final"
                ? "msg-highlight"
                : "msg-narrator";
            await this.escribirParrafoAnimado(escena.texto[i], clase);
        }

        this.escribiendo = false;
        this.skipTyping = false;

        if (escena.tipo === "final") {
            this.elInput.placeholder = "Type 'restart' to play again...";
        } else {
            this.elInput.placeholder = escena.placeholder || "Type your action...";
        }

        if (this.elHint) {
            const pista = escena.hint || "";
            this.elHint.textContent = pista;
            this.elHint.classList.toggle("hidden", !pista);
        }

        this.renderOpciones(escena);

        // Lo que el jugador escribió mientras se narraba la escena no se tira:
        // se devuelve al campo y se procesa ahora que la escena está completa.
        const pendiente = this.inputStash;
        this.inputStash = "";
        this.elInput.value = "";
        this.elInput.focus();
        if (pendiente.trim()) {
            this.elInput.value = pendiente;
            this.procesarEntrada();
        }
    }

    procesarEntrada() {
        // Si todavía se está tipeando la escena, el envío completa la narración
        // y la respuesta queda guardada para procesarse al terminar.
        if (this.escribiendo) {
            const escrito = this.elInput.value;
            if (escrito.trim()) this.inputStash = escrito;
            this.skipTyping = true;
            return;
        }

        const rawInput = this.elInput.value.trim();
        if (!rawInput) return;

        if (this.fx) this.fx.initAudio();

        this.agregarMensajeInstantaneo(`> ${rawInput}`, "msg-user");
        this.elInput.value = "";

        const escena = this.historia.escenas[this.escenaActualId];
        const inputNormalizado = this.normalizarTexto(rawInput);

        if (inputNormalizado === "reiniciar" || inputNormalizado === "reset" || inputNormalizado === "restart" || inputNormalizado === "start over") {
            this.variables = { ...this.historia.variablesIniciales };
            this.elLog.innerHTML = "";
            if (this.fx) this.fx.reproducirSonido("avanzar");
            this.cargarEscena(this.historia.escenaInicial);
            return;
        }

        if (escena.tipo === "variable") {
            const problema = this.validarVariable(rawInput, escena);
            if (problema) {
                if (this.fx) this.fx.reproducirSonido("error");
                this.agregarMensajeInstantaneo(problema, "msg-system");
                this.elInput.focus();
                return;
            }
            this.variables[escena.guardarEn] = this.limpiarVariable(rawInput);
            if (this.fx) this.fx.reproducirSonido("avanzar");
            this.cargarEscena(escena.siguiente);
            return;
        }

        if (escena.tipo === "decision") {
            // Gana la coincidencia MÁS LARGA, no la primera opción de la lista:
            // 'me escondo y no ataco' tiene que ir por esconderme (8 letras),
            // no por atacar (5) solo porque atacar está escrita primero.
            let eleccion = null;
            for (const opcion of escena.opciones) {
                for (const clave of opcion.claves) {
                    const p = this.puntajeCoincidencia(inputNormalizado, clave);
                    if (!p) continue;
                    if (!eleccion || p.largo > eleccion.p.largo ||
                        (p.largo === eleccion.p.largo && p.pos < eleccion.p.pos)) {
                        eleccion = { opcion, p };
                    }
                }
            }
            if (eleccion) {
                const opcion = eleccion.opcion;
                // Efectos opcionales propios de la decisión elegida
                if (this.fx) {
                    if (opcion.efectoVisual) this.fx.dispararEfectoVisual(opcion.efectoVisual);
                    if (opcion.efectoSonido) this.fx.reproducirSonido(opcion.efectoSonido);
                    else if (!opcion.siguiente) this.fx.reproducirSonido("avanzar");
                }
                if (opcion.mensaje) {
                    this.agregarMensajeInstantaneo(opcion.mensaje, "msg-system");
                }
                if (opcion.siguiente) {
                    this.cargarEscena(opcion.siguiente);
                }
                return;
            }
            if (this.fx) this.fx.reproducirSonido("error");
            this.agregarMensajeInstantaneo(escena.fallback || "I did not understand that action. Try other words.", "msg-system");
            return;
        }

        if (escena.tipo === "final") {
            if (this.fx) this.fx.reproducirSonido("error");
            this.agregarMensajeInstantaneo("The story is already over.", "msg-system");
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    if (typeof HISTORIA_ACTUAL !== "undefined") {
        window.juego = new AventuraEngine(HISTORIA_ACTUAL);
    }
});
