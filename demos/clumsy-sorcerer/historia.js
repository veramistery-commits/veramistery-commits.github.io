/**
 * PLANTILLA MAESTRA DE HISTORIA CON EFECTOS (v1.0)
 * ------------------------------------------------
 * PROPIEDADES CONFIGURABLES:
 *
 * 1. tema (Cambia colores y tipografía de toda la interfaz):
 *    "medieval" | "scifi" | "terror" | "cyberpunk" | "piratas" | "noir" | "romance"
 *
 * 2. animacionImagen (Movimiento continuo sutil de la ilustración):
 *    "respirar" | "zoom" | "latido" | "mareo"
 *
 * 3. efectoVisual (Se dispara al entrar a la escena o al elegir una opción):
 *    "temblor" | "golpe" | "estrellas" | "corazones" | "mareo" | "luces" | "glitch" | "terror"
 *
 * 4. efectoSonido (Sintetizador retro 8/16-bit integrado):
 *    "golpe" | "magia" | "luces" | "romance" | "mareo" | "terror" | "victoria" | "avanzar" | "error"
 */

const HISTORIA_ACTUAL = {
    titulo: "LA TORRE DEL HECHICERO TORPE",
    tema: "medieval",
    velocidadTexto: 15, // Milisegundos por letra (0 = texto instantáneo)
    escenaInicial: "inicio",
    
    variablesIniciales: {
        nombre: "Aventurero",
        arma: "cuchara de madera"
    },

    escenas: {
        "inicio": {
            etiqueta: "EL LLAMADO",
            imagen: "img/01_taberna.webp",
            animacionImagen: "respirar",
            texto: [
                "El reino de Eldoria está en caos. El malvado hechicero Malakor secuestró a la Princesa Aurelia y la encerró en lo alto de la Torre Negra.",
                "Nadie se atreve a ir... excepto vos, que estás tomando un jarro de hidromiel en la taberna del pueblo.",
                "El mensajero real se acerca temblando y te pregunta: 'Valiente héroe, ¿cuál es tu nombre?'"
            ],
            tipo: "variable",
            guardarEn: "nombre",
            maxPalabras: 3,
            hint: "Ej: Benson",
            rechazo: "Eso no lo puedo cargar como nombre. Escribí solo el nombre (ej: Benson).",
            placeholder: "Escribí el nombre de tu personaje...",
            siguiente: "equipamiento"
        },

        "equipamiento": {
            etiqueta: "LA ARMERÍA",
            imagen: "img/02_armeria.webp",
            animacionImagen: "zoom",
            efectoVisual: "estrellas",
            efectoSonido: "magia",
            texto: [
                "¡Salve, {nombre}! El rey te abre las puertas de la vieja armería real antes de partir.",
                "Hay espadas oxidadas, escudos abollados y un montón de cachivaches tirados por el suelo.",
                "Solo podés cargar una cosa en la mano. ¿Qué agarrás para enfrentar a los monstruos?"
            ],
            tipo: "variable",
            guardarEn: "arma",
            maxPalabras: 4,
            hint: "Ej: espada oxidada",
            rechazo: "Eso no lo podés cargar: es una frase entera. Escribí solo el objeto (ej: espada oxidada).",
            placeholder: "Escribí qué objeto agarrás (ej: espada, anteojos, sartén)...",
            siguiente: "puente"
        },

        "puente": {
            etiqueta: "EL PUENTE DEL TROLL",
            imagen: "img/03_puente.webp",
            animacionImagen: "respirar",
            efectoVisual: "temblor",
            efectoSonido: "golpe",
            texto: [
                "Caminás durante horas hasta llegar al abismo que rodea la Torre Negra. Un enorme troll de piedra bloquea el único puente.",
                "El troll ruge y golpea su garrote contra el suelo haciendo temblar la tierra. Vos sostenés firmemente tu {arma}.",
                "¿Qué hacés? (Podés intentar ATACAR, HABLAR con él o ESCONDERTE para cruzar)"
            ],
            tipo: "decision",
            placeholder: "Escribí tu acción (ej: ataco con mi arma, hablo con el troll, me escondo)...",
            opciones: [
                {
                    etiqueta: "Atacar",
                    claves: ["atacar", "ataco", "pelear", "peleo", "pegar", "pego", "golpear", "golpeo", "luchar", "matar", "usar", "uso", "{arma}"],
                    siguiente: "puente_ataque"
                },
                {
                    etiqueta: "Hablar",
                    claves: ["hablar", "hablo", "charlar", "charlo", "negociar", "cantar", "chiste", "preguntar", "decir", "saludar", "enamorar", "besar"],
                    siguiente: "puente_hablar"
                },
                {
                    etiqueta: "Esconderme",
                    claves: ["esconder", "escondo", "esconderme", "sigilo", "esquivar", "correr", "corro", "pasar", "saltar", "escabullir"],
                    siguiente: "puente_sigilo"
                }
            ],
            fallback: "El troll te mira confundido mientras hacés eso, pero sigue sin dejarte pasar. Probá atacarlo, hablarle o intentar esconderte para cruzar."
        },

        "puente_ataque": {
            etiqueta: "COMBATE ABSURDO",
            imagen: "img/04_castillo.webp",
            animacionImagen: "zoom",
            efectoVisual: "golpe",
            efectoSonido: "golpe",
            texto: [
                "¡{nombre} carga gritando y golpea al troll gigante usando su {arma}!",
                "El impacto es tan ridículo que el troll empieza a reírse a carcajadas, pierde el equilibrio y cae rodando colina abajo.",
                "Con el camino despejado, llegás finalmente a las puertas de la sombría Torre Negra."
            ],
            tipo: "decision",
            placeholder: "Escribí 'entrar' o 'subir' para ir por la princesa...",
            opciones: [
                {
                    etiqueta: "Entrar",
                    claves: ["entrar", "entro", "subir", "subo", "abrir", "abro", "puerta", "avanzar", "adelante"],
                    siguiente: "jefe_final"
                }
            ],
            fallback: "Las enormes puertas de roble están frente a vos. Escribí 'entrar' o 'subir' para cruzarlas."
        },

        "puente_hablar": {
            etiqueta: "DIPLOMACIA INESPERADA",
            imagen: "img/04_castillo.webp",
            animacionImagen: "respirar",
            efectoVisual: "corazones",
            efectoSonido: "romance",
            texto: [
                "{nombre} guarda su {arma} y se pone a charlar amablemente con el troll sobre lo mal que pagan los hechiceros hoy en día.",
                "El troll, conmovido porque nadie nunca le había preguntado cómo estaba, se emociona y te invita a pasar.",
                "Cruzás el puente tranquilamente y llegás a la entrada de la sombría Torre Negra."
            ],
            tipo: "decision",
            placeholder: "Escribí 'entrar' o 'subir' para ir por la princesa...",
            opciones: [
                {
                    etiqueta: "Entrar",
                    claves: ["entrar", "entro", "subir", "subo", "abrir", "abro", "puerta", "avanzar", "adelante"],
                    siguiente: "jefe_final"
                }
            ],
            fallback: "Las enormes puertas de roble están frente a vos. Escribí 'entrar' o 'subir' para cruzarlas."
        },

        "puente_sigilo": {
            etiqueta: "SIGILO MAESTRO",
            imagen: "img/04_castillo.webp",
            animacionImagen: "zoom",
            efectoVisual: "mareo",
            efectoSonido: "mareo",
            texto: [
                "Aprovechando que el troll se mareó dando vueltas mirando una mariposa, {nombre} pasa de puntitas abrazando su {arma}.",
                "Lográs cruzar sin hacer un solo ruido y te plantás frente a la entrada de la sombría Torre Negra."
            ],
            tipo: "decision",
            placeholder: "Escribí 'entrar' o 'subir' para ir por la princesa...",
            opciones: [
                {
                    etiqueta: "Entrar",
                    claves: ["entrar", "entro", "subir", "subo", "abrir", "abro", "puerta", "avanzar", "adelante"],
                    siguiente: "jefe_final"
                }
            ],
            fallback: "Las enormes puertas de roble están frente a vos. Escribí 'entrar' o 'subir' para cruzarlas."
        },

        "jefe_final": {
            etiqueta: "EL SALÓN DEL TRONO",
            imagen: "img/05_jefe.webp",
            animacionImagen: "latido",
            efectoVisual: "luces",
            efectoSonido: "luces",
            texto: [
                "Subís los mil escalones hasta la cima. Allí está el hechicero Malakor lanzando destellos arcanos, y la Princesa Aurelia en una jaula.",
                "'¡Jamás me vencerás con esa miseria de {arma}, {nombre}!', grita Malakor preparando su rayo final.",
                "Es el momento decisivo: ¿usás tu {arma} para detenerlo o intentás romper su báculo mágico?"
            ],
            tipo: "decision",
            placeholder: "Escribí tu jugada final (ej: uso mi {arma}, rompo el báculo)...",
            opciones: [
                {
                    etiqueta: "Usar {arma}",
                    claves: ["arma", "usar", "uso", "lanzar", "lanzo", "tirar", "tiro", "atacar", "ataco", "pegar", "pego", "golpear", "golpeo", "{arma}"],
                    siguiente: "final_epico"
                },
                {
                    etiqueta: "Romper el báculo",
                    claves: ["baculo", "romper", "rompo", "destruir", "destruyo", "esquivar", "esquivo", "jaula", "liberar", "libero"],
                    siguiente: "final_astuto"
                }
            ],
            fallback: "¡Los rayos de Malakor pasan cerca! Escribí si usás tu {arma} (por ejemplo: 'uso mi {arma}') o si intentás romper su báculo."
        },

        "final_epico": {
            etiqueta: "FINAL HEROICO",
            imagen: "img/06_victoria.webp",
            animacionImagen: "respirar",
            efectoVisual: "estrellas",
            efectoSonido: "victoria",
            texto: [
                "Con una puntería legendaria, {nombre} blande su {arma} y desvía el rayo oscuro directo hacia el espejo del salón.",
                "El hechizo rebota y convierte a Malakor en un sapo inofensivo. ¡La Princesa Aurelia queda libre!",
                "Los bardos cantarán durante siglos la balada de {nombre} y su legendaria {arma}. ¡FIN DE LA AVENTURA!"
            ],
            tipo: "final"
        },

        "final_astuto": {
            etiqueta: "FINAL ASTUTO",
            imagen: "img/06_victoria.webp",
            animacionImagen: "respirar",
            efectoVisual: "corazones",
            efectoSonido: "victoria",
            texto: [
                "{nombre} esquiva los rayos con agilidad, usa su {arma} como palanca y parte en dos el báculo mágico de Malakor.",
                "Sin sus poderes, el hechicero sale corriendo llorando por las escaleras. ¡La Princesa Aurelia queda libre!",
                "El reino celebra la astucia de {nombre}, demostrando que no hace falta una espada mágica cuando se tiene {arma}. ¡FIN DE LA AVENTURA!"
            ],
            tipo: "final"
        }
    }
};
