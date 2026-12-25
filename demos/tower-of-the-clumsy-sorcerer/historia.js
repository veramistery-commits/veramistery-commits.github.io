/**
 * MASTER STORY TEMPLATE WITH EFFECTS (v1.0)
 * -----------------------------------------
 * CONFIGURABLE PROPERTIES:
 *
 * 1. tema (changes colors and typography of the whole interface):
 *    "medieval" | "scifi" | "terror" | "cyberpunk" | "piratas" | "noir" | "romance"
 *
 * 2. animacionImagen (continuous subtle movement of the illustration):
 *    "respirar" | "zoom" | "latido" | "mareo"
 *
 * 3. efectoVisual (fires when entering the scene or choosing an option):
 *    "temblor" | "golpe" | "estrellas" | "corazones" | "mareo" | "luces" | "glitch" | "terror"
 *
 * 4. efectoSonido (built-in retro 8/16-bit synthesizer):
 *    "golpe" | "magia" | "luces" | "romance" | "mareo" | "terror" | "victoria" | "avanzar" | "error"
 */

const HISTORIA_ACTUAL = {
    titulo: "THE TOWER OF THE CLUMSY SORCERER",
    tema: "medieval",
    velocidadTexto: 15, // Milliseconds per letter (0 = instant text)
    escenaInicial: "inicio",

    variablesIniciales: {
        nombre: "Adventurer",
        arma: "wooden spoon"
    },

    escenas: {
        "inicio": {
            etiqueta: "THE CALL",
            imagen: "img/01_taberna.webp",
            animacionImagen: "respirar",
            texto: [
                "The kingdom of Eldoria is in chaos. The wicked sorcerer Malakor has kidnapped Princess Aurelia and locked her at the top of the Black Tower.",
                "Nobody dares to go... except you, who is sitting in the village tavern with a mug of mead.",
                "The royal messenger walks up, shaking, and asks: 'Brave hero, what is your name?'"
            ],
            tipo: "variable",
            guardarEn: "nombre",
            maxPalabras: 3,
            hint: "e.g. Benson",
            rechazo: "That cannot go in as a name. Type only the name (e.g. Benson).",
            placeholder: "Type your character's name...",
            siguiente: "equipamiento"
        },

        "equipamiento": {
            etiqueta: "THE ARMORY",
            imagen: "img/02_armeria.webp",
            animacionImagen: "zoom",
            efectoVisual: "estrellas",
            efectoSonido: "magia",
            texto: [
                "Hail, {nombre}! Before you leave, the king opens the doors of the old royal armory.",
                "There are rusty swords, dented shields and a pile of junk scattered on the floor.",
                "You can only carry one thing in your hand. What do you grab to face the monsters?"
            ],
            tipo: "variable",
            guardarEn: "arma",
            maxPalabras: 4,
            hint: "e.g. rusty sword",
            rechazo: "You cannot carry that: it is a whole sentence. Type only the object (e.g. rusty sword).",
            placeholder: "Type the object you grab (e.g. sword, glasses, frying pan)...",
            siguiente: "puente"
        },

        "puente": {
            etiqueta: "THE TROLL BRIDGE",
            imagen: "img/03_puente.webp",
            animacionImagen: "respirar",
            efectoVisual: "temblor",
            efectoSonido: "golpe",
            texto: [
                "You walk for hours until you reach the chasm that surrounds the Black Tower. A huge stone troll blocks the only bridge.",
                "The troll roars and slams its club against the ground, making the earth tremble. You hold your {arma} tight.",
                "What do you do? (You can try to ATTACK it, TALK to it, or HIDE and slip past)"
            ],
            tipo: "decision",
            placeholder: "Type your action (e.g. I attack with my weapon, I talk to the troll, I hide)...",
            opciones: [
                {
                    etiqueta: "Attack",
                    claves: ["attack", "hit", "fight", "strike", "kill", "swing", "use", "smash", "{arma}"],
                    siguiente: "puente_ataque"
                },
                {
                    etiqueta: "Talk",
                    claves: ["talk", "speak", "chat", "negotiate", "sing", "joke", "ask", "tell", "greet", "compliment", "befriend", "hug"],
                    siguiente: "puente_hablar"
                },
                {
                    etiqueta: "Hide",
                    claves: ["hide", "sneak", "stealth", "dodge", "run", "pass", "jump", "slip", "crawl", "creep"],
                    siguiente: "puente_sigilo"
                }
            ],
            fallback: "The troll stares at you, confused, but still will not let you pass. Try attacking it, talking to it, or hiding to slip past."
        },

        "puente_ataque": {
            etiqueta: "AN ABSURD FIGHT",
            imagen: "img/04_castillo.webp",
            animacionImagen: "zoom",
            efectoVisual: "golpe",
            efectoSonido: "golpe",
            texto: [
                "{nombre} charges in shouting and hits the giant troll with a {arma}!",
                "The impact is so ridiculous that the troll bursts out laughing, loses its balance and rolls all the way down the hill.",
                "With the road clear, you finally reach the gates of the gloomy Black Tower."
            ],
            tipo: "decision",
            placeholder: "Type 'enter' or 'climb' to go after the princess...",
            opciones: [
                {
                    etiqueta: "Enter",
                    claves: ["enter", "go in", "climb", "go up", "open", "door", "advance", "forward", "inside"],
                    siguiente: "jefe_final"
                }
            ],
            fallback: "The huge oak doors are right in front of you. Type 'enter' or 'climb' to cross them."
        },

        "puente_hablar": {
            etiqueta: "UNEXPECTED DIPLOMACY",
            imagen: "img/04_castillo.webp",
            animacionImagen: "respirar",
            efectoVisual: "corazones",
            efectoSonido: "romance",
            texto: [
                "{nombre} puts away the {arma} and starts chatting kindly with the troll about how badly sorcerers pay these days.",
                "The troll, moved because nobody had ever asked how it was doing, gets emotional and invites you in.",
                "You cross the bridge calmly and reach the entrance of the gloomy Black Tower."
            ],
            tipo: "decision",
            placeholder: "Type 'enter' or 'climb' to go after the princess...",
            opciones: [
                {
                    etiqueta: "Enter",
                    claves: ["enter", "go in", "climb", "go up", "open", "door", "advance", "forward", "inside"],
                    siguiente: "jefe_final"
                }
            ],
            fallback: "The huge oak doors are right in front of you. Type 'enter' or 'climb' to cross them."
        },

        "puente_sigilo": {
            etiqueta: "MASTER OF STEALTH",
            imagen: "img/04_castillo.webp",
            animacionImagen: "zoom",
            efectoVisual: "mareo",
            efectoSonido: "mareo",
            texto: [
                "While the troll is dizzy from spinning around watching a butterfly, {nombre} tiptoes past, hugging the {arma}.",
                "You make it across without a single sound and plant yourself in front of the entrance of the gloomy Black Tower."
            ],
            tipo: "decision",
            placeholder: "Type 'enter' or 'climb' to go after the princess...",
            opciones: [
                {
                    etiqueta: "Enter",
                    claves: ["enter", "go in", "climb", "go up", "open", "door", "advance", "forward", "inside"],
                    siguiente: "jefe_final"
                }
            ],
            fallback: "The huge oak doors are right in front of you. Type 'enter' or 'climb' to cross them."
        },

        "jefe_final": {
            etiqueta: "THE THRONE HALL",
            imagen: "img/05_jefe.webp",
            animacionImagen: "latido",
            efectoVisual: "luces",
            efectoSonido: "luces",
            texto: [
                "You climb a thousand steps to the top. There is the sorcerer Malakor throwing arcane sparks, and Princess Aurelia in a cage.",
                "'You will never beat me with that miserable {arma}, {nombre}!', Malakor shouts as he charges his final bolt.",
                "This is the decisive moment: do you use your {arma} to stop him, or do you try to break his magic staff?"
            ],
            tipo: "decision",
            placeholder: "Type your final move (e.g. I use my weapon, I break the staff)...",
            opciones: [
                {
                    etiqueta: "Use {arma}",
                    claves: ["weapon", "use", "throw", "attack", "hit", "swing", "charge", "{arma}"],
                    siguiente: "final_epico"
                },
                {
                    etiqueta: "Break the staff",
                    claves: ["staff", "break", "destroy", "dodge", "cage", "free", "snap", "kick"],
                    siguiente: "final_astuto"
                }
            ],
            fallback: "Malakor's bolts zip past you! Type whether you use your {arma} (for example: 'I use my weapon') or whether you try to break his staff."
        },

        "final_epico": {
            etiqueta: "HEROIC ENDING",
            imagen: "img/06_victoria.webp",
            animacionImagen: "respirar",
            efectoVisual: "estrellas",
            efectoSonido: "victoria",
            texto: [
                "With legendary aim, {nombre} swings the {arma} and deflects the dark bolt straight into the mirror of the hall.",
                "The spell bounces back and turns Malakor into a harmless toad. Princess Aurelia is free!",
                "Bards will sing the ballad of {nombre} and the legendary {arma} for centuries. THE END."
            ],
            tipo: "final"
        },

        "final_astuto": {
            etiqueta: "CLEVER ENDING",
            imagen: "img/06_victoria.webp",
            animacionImagen: "respirar",
            efectoVisual: "corazones",
            efectoSonido: "victoria",
            texto: [
                "{nombre} dodges the bolts, uses the {arma} as a lever and snaps Malakor's magic staff in two.",
                "Without his powers, the sorcerer runs down the stairs crying. Princess Aurelia is free!",
                "The kingdom celebrates the cleverness of {nombre}, proving you do not need a magic sword when you have a {arma}. THE END."
            ],
            tipo: "final"
        }
    }
};
