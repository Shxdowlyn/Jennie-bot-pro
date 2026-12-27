
/**
 * ADIVINA EL PERSONAJE - JENNIE'S WORLD
 * #adivina — Adivina el personaje
 * #pista — Recibe otra pista
 * #rendirse — Termina el juego
 *
 * Anime, películas, series, videojuegos,
 * música, Disney, famosos y mucho más.
 */

import { database } from '../../lib/sqlite-db.js'

const TIEMPO = 45000
const PUNTOS_WIN = 15

// ── BANCO DE PERSONAJES ───────────────────────────────

const PERSONAJES = [

    // ANIME
    {
        nombre: 'Naruto Uzumaki',
        categoria: 'Anime',
        pistas: [
            'Es el séptimo Hokage de Konoha.',
            'Tiene un zorro de nueve colas dentro de él.',
            'Su técnica característica es el Rasengan.',
            'Su sueño era convertirse en Hokage.'
        ],
        aliases: ['naruto', 'naruto uzumaki']
    },
    {
        nombre: 'Satoru Gojo',
        categoria: 'Anime',
        pistas: [
            'Es profesor en una escuela de hechicería.',
            'Tiene una técnica llamada Infinito.',
            'Sus ojos son extremadamente especiales.',
            'Siempre suele llevar los ojos cubiertos.'
        ],
        aliases: ['gojo', 'satoru gojo']
    },
    {
        nombre: 'Nezuko Kamado',
        categoria: 'Anime',
        pistas: [
            'Fue convertida en demonio.',
            'Es la hermana menor del protagonista.',
            'Utiliza un objeto de bambú en la boca.',
            'Puede proteger a los humanos a pesar de su condición.'
        ],
        aliases: ['nezuko', 'nezuko kamado']
    },
    {
        nombre: 'Luffy',
        categoria: 'Anime',
        pistas: [
            'Es el capitán de una tripulación pirata.',
            'Su cuerpo tiene propiedades de goma.',
            'Su sueño es convertirse en el Rey de los Piratas.',
            'Siempre lleva un sombrero de paja.'
        ],
        aliases: ['luffy', 'monkey d luffy', 'monkey d. luffy']
    },
    {
        nombre: 'Levi Ackerman',
        categoria: 'Anime',
        pistas: [
            'Pertenece al Cuerpo de Exploración.',
            'Es conocido por ser extremadamente limpio.',
            'Es uno de los soldados más poderosos de la humanidad.',
            'Tiene una personalidad bastante seria.'
        ],
        aliases: ['levi', 'levi ackerman']
    },

    // PELÍCULAS
    {
        nombre: 'Iron Man',
        categoria: 'Películas',
        pistas: [
            'Es un millonario y genio tecnológico.',
            'Construyó una armadura para sobrevivir.',
            'Su nombre real es Tony Stark.',
            'Es uno de los Vengadores.'
        ],
        aliases: ['iron man', 'tony stark', 'tony']
    },
    {
        nombre: 'Jack Sparrow',
        categoria: 'Películas',
        pistas: [
            'Es un pirata bastante peculiar.',
            'Su brújula no señala el norte.',
            'Tiene una obsesión con el ron.',
            'Es protagonista de Piratas del Caribe.'
        ],
        aliases: ['jack sparrow', 'jack']
    },
    {
        nombre: 'Elsa',
        categoria: 'Disney',
        pistas: [
            'Tiene poderes relacionados con el hielo.',
            'Es una reina.',
            'Su hermana se llama Anna.',
            'Su película tiene una canción llamada Let It Go.'
        ],
        aliases: ['elsa', 'reina elsa']
    },
    {
        nombre: 'Barbie',
        categoria: 'Películas',
        pistas: [
            'Vive en un mundo muy colorido.',
            'Su película de acción real se estrenó en 2023.',
            'Su compañero más conocido es Ken.',
            'Es una muñeca muy famosa.'
        ],
        aliases: ['barbie']
    },
    {
        nombre: 'Harry Potter',
        categoria: 'Películas',
        pistas: [
            'Es un joven mago.',
            'Tiene una cicatriz en forma de rayo.',
            'Estudia en Hogwarts.',
            'Su enemigo principal es Voldemort.'
        ],
        aliases: ['harry potter', 'harry']
    },

    // SERIES
    {
        nombre: 'Wednesday Addams',
        categoria: 'Series',
        pistas: [
            'Tiene una personalidad muy seria.',
            'Su familia es bastante peculiar.',
            'Tiene una amiga llamada Enid.',
            'Protagoniza una serie de Netflix.'
        ],
        aliases: ['wednesday', 'merlina', 'wednesday addams', 'merlina addams']
    },
    {
        nombre: 'Eleven',
        categoria: 'Series',
        pistas: [
            'Tiene habilidades psíquicas.',
            'Fue criada en un laboratorio.',
            'Es amiga de Mike, Dustin y Lucas.',
            'Es protagonista de Stranger Things.'
        ],
        aliases: ['eleven', 'once', 'jane hopper', 'jane']
    },
    {
        nombre: 'Berlín',
        categoria: 'Series',
        pistas: [
            'Es uno de los personajes de La Casa de Papel.',
            'Tiene una personalidad elegante.',
            'Es hermano del Profesor.',
            'Su nombre real es Andrés de Fonollosa.'
        ],
        aliases: ['berlin', 'berlín', 'andres de fonollosa']
    },

    // VIDEOJUEGOS
    {
        nombre: 'Mario',
        categoria: 'Videojuegos',
        pistas: [
            'Es un famoso personaje de Nintendo.',
            'Suele rescatar a una princesa.',
            'Tiene un hermano llamado Luigi.',
            'Su vestimenta característica incluye rojo y azul.'
        ],
        aliases: ['mario', 'super mario', 'mario bros']
    },
    {
        nombre: 'Sonic',
        categoria: 'Videojuegos',
        pistas: [
            'Es un animal de color azul.',
            'Puede correr a velocidades increíbles.',
            'Su rival es el Doctor Eggman.',
            'Es conocido como el erizo más rápido.'
        ],
        aliases: ['sonic', 'sonic the hedgehog']
    },
    {
        nombre: 'Pikachu',
        categoria: 'Videojuegos',
        pistas: [
            'Es una criatura amarilla.',
            'Tiene poderes eléctricos.',
            'Es el compañero más conocido de Ash.',
            'Pertenece al universo Pokémon.'
        ],
        aliases: ['pikachu']
    },
    {
        nombre: 'Lara Croft',
        categoria: 'Videojuegos',
        pistas: [
            'Es una arqueóloga y aventurera.',
            'Explora tumbas y ruinas antiguas.',
            'Es protagonista de una famosa saga.',
            'Su apellido es Croft.'
        ],
        aliases: ['lara croft', 'lara']
    },
    {
        nombre: 'Steve',
        categoria: 'Videojuegos',
        pistas: [
            'Puede construir prácticamente cualquier cosa.',
            'Su mundo está formado por bloques.',
            'Puede enfrentarse al Ender Dragon.',
            'Es uno de los personajes de Minecraft.'
        ],
        aliases: ['steve', 'steve minecraft']
    },

    // DIBUJOS ANIMADOS
    {
        nombre: 'Bob Esponja',
        categoria: 'Dibujos animados',
        pistas: [
            'Trabaja en un restaurante de comida rápida.',
            'Vive dentro de una piña.',
            'Su mejor amigo es una estrella de mar.',
            'Su mascota es un caracol llamado Gary.'
        ],
        aliases: ['bob esponja', 'spongebob']
    },
    {
        nombre: 'Shrek',
        categoria: 'Películas animadas',
        pistas: [
            'Es un ogro verde.',
            'Vive en un pantano.',
            'Su mejor amigo es un burro.',
            'Se enamora de una princesa llamada Fiona.'
        ],
        aliases: ['shrek']
    },
    {
        nombre: 'Stitch',
        categoria: 'Disney',
        pistas: [
            'Es un experimento extraterrestre.',
            'Es de color azul.',
            'Tiene una relación especial con Lilo.',
            'Su número de experimento es 626.'
        ],
        aliases: ['stitch', 'experimento 626']
    },
    {
        nombre: 'Mickey Mouse',
        categoria: 'Disney',
        pistas: [
            'Es un ratón muy famoso.',
            'Su pareja es Minnie.',
            'Tiene dos amigos llamados Donald y Goofy.',
            'Es uno de los símbolos de Disney.'
        ],
        aliases: ['mickey', 'mickey mouse']
    },

    // MÚSICA Y CELEBRIDADES
    {
        nombre: 'Jennie',
        categoria: 'Música',
        pistas: [
            'Es integrante de BLACKPINK.',
            'Su debut solista fue con la canción SOLO.',
            'Su álbum se llama RUBY.',
            'Es conocida como HUMAN CHANEL.'
        ],
        aliases: ['jennie', 'kim jennie', 'jennie kim']
    },
    {
        nombre: 'Taylor Swift',
        categoria: 'Música',
        pistas: [
            'Es una cantante estadounidense.',
            'Tiene álbumes llamados 1989 y Reputation.',
            'Es conocida por escribir canciones sobre sus experiencias.',
            'Sus seguidores son llamados Swifties.'
        ],
        aliases: ['taylor swift', 'taylor']
    },
    {
        nombre: 'Michael Jackson',
        categoria: 'Música',
        pistas: [
            'Es conocido como el Rey del Pop.',
            'Su baile más famoso incluye un movimiento hacia adelante.',
            'Su álbum Thriller es uno de los más conocidos.',
            'Su apodo artístico era King of Pop.'
        ],
        aliases: ['michael jackson', 'michael', 'mj', 'rey del pop']
    },
    {
        nombre: 'Shakira',
        categoria: 'Música',
        pistas: [
            'Es una cantante colombiana.',
            'Su canción incluye la frase Hips Dont Lie.',
            'También interpretó Waka Waka.',
            'Es conocida por sus movimientos de cadera.'
        ],
        aliases: ['shakira', 'shakira mebarak']
    },

    // PERSONAJES ADICIONALES
    {
        nombre: 'Sherlock Holmes',
        categoria: 'Literatura y series',
        pistas: [
            'Es un detective muy famoso.',
            'Su compañero es el doctor Watson.',
            'Vive en Baker Street.',
            'Es conocido por su capacidad de deducción.'
        ],
        aliases: ['sherlock', 'sherlock holmes']
    },
    {
        nombre: 'Cenicienta',
        categoria: 'Cuentos y Disney',
        pistas: [
            'Perdió un zapato durante una celebración.',
            'Su hada madrina la ayudó.',
            'Tenía dos hermanastras.',
            'Su historia incluye una calabaza convertida en carruaje.'
        ],
        aliases: ['cenicienta', 'cinderella']
    },
    {
        nombre: 'Drácula',
        categoria: 'Literatura y cine',
        pistas: [
            'Es un personaje asociado con los vampiros.',
            'Su historia transcurre en parte en Transilvania.',
            'No suele aparecer bajo la luz del sol.',
            'Es protagonista de una famosa novela de Bram Stoker.'
        ],
        aliases: ['dracula', 'drácula', 'conde dracula']
    }

]

// ── SESIONES ACTIVAS ──────────────────────────────────

const sesiones = new Map()

// ── UTILIDADES ────────────────────────────────────────

const normalizar = texto => String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const getBannerBuffer = async () => {
    try {
        const src = global.banner || ''
        if (!src) return null

        if (src.startsWith('data:image')) {
            return Buffer.from(src.split(',')[1], 'base64')
        }

        const res = await fetch(src)
        if (!res.ok) return null

        return Buffer.from(await res.arrayBuffer())
    } catch {
        return null
    }
}

const sendJennie = async (conn, chat, text, quoted = null) => {
    return conn.sendMessage(chat, {
        text,
        contextInfo: {
            externalAdReply: {
                title: `🖤 ${global.botName || "JENNIE'S WORLD"}`,
                body: 'WHO AM I? | JENNIE QUIZ',
                thumbnail: await getBannerBuffer(),
                sourceUrl: global.rcanal || '',
                mediaType: 1,
                renderLargerThumbnail: false
            }
        }
    }, quoted ? { quoted } : {})
}

// ── HANDLER PRINCIPAL ─────────────────────────────────

let handler = async (m, { conn, command }) => {
    const cmd = command.toLowerCase()

    // INICIAR JUEGO
    if (cmd === 'adivina' || cmd === 'adivinarpersonaje') {

        if (sesiones.has(m.chat)) {
            const s = sesiones.get(m.chat)

            return sendJennie(
                conn,
                m.chat,
                `🖤 *JENNIE'S QUIZ*\n\n` +
                `Ya existe una partida activa.\n\n` +
                `🔎 *Pista ${s.pistaActual + 1}:*\n` +
                `${s.personaje.pistas[s.pistaActual]}\n\n` +
                `_¡Adivina el personaje!_`,
                m
            )
        }

        const personaje = PERSONAJES[
            Math.floor(Math.random() * PERSONAJES.length)
        ]

        await sendJennie(
            conn,
            m.chat,
            `╭━━━〔 🖤 〕━━━╮\n` +
            `   *JENNIE'S QUIZ*\n` +
            `╰━━━━━━━━━━━━╯\n\n` +
            `🎭 *¿QUIÉN SOY?*\n\n` +
            `📂 *Categoría:* ${personaje.categoria}\n\n` +
            `🔎 *PISTA 1:*\n` +
            `${personaje.pistas[0]}\n\n` +
            `⏳ Tiempo: *45 segundos*\n` +
            `💎 Premio: *15 diamantes*\n\n` +
            `💡 Escribe *#pista* para otra pista.\n` +
            `🏳️ Escribe *#rendirse* para abandonar.\n\n` +
            `_Responde directamente en el chat._ 🖤`,
            m
        )

        const timeout = setTimeout(async () => {
            if (!sesiones.has(m.chat)) return

            const s = sesiones.get(m.chat)
            sesiones.delete(m.chat)

            await sendJennie(
                conn,
                m.chat,
                `╭━━〔 ⏰ 〕━━╮\n` +
                `   *TIEMPO AGOTADO*\n` +
                `╰━━━━━━━━━━╯\n\n` +
                `Nadie consiguió adivinar.\n\n` +
                `🖤 *La respuesta era:* ${s.personaje.nombre}\n` +
                `📂 *Categoría:* ${s.personaje.categoria}\n\n` +
                `_¡Inténtalo otra vez con #adivina!_`
            )
        }, TIEMPO)

        sesiones.set(m.chat, {
            personaje,
            pistaActual: 0,
            timeout,
            puntosBase: PUNTOS_WIN
        })

        return
    }

    // PEDIR PISTA
    if (cmd === 'pista') {
        const sesion = sesiones.get(m.chat)

        if (!sesion) {
            return sendJennie(
                conn,
                m.chat,
                `🖤 No hay ninguna partida activa.\n\nUsa *#adivina* para comenzar.`,
                m
            )
        }

        if (sesion.pistaActual >= sesion.personaje.pistas.length - 1) {
            return sendJennie(
                conn,
                m.chat,
                `💡 *YA NO HAY MÁS PISTAS*\n\n` +
                `Ya se revelaron todas las pistas.\n` +
                `¡Ahora toca adivinar! 🖤`,
                m
            )
        }

        sesion.pistaActual++
        sesion.puntosBase = Math.max(5, sesion.puntosBase - 3)

        return sendJennie(
            conn,
            m.chat,
            `╭━━〔 🔎 〕━━╮\n` +
            `   *NUEVA PISTA*\n` +
            `╰━━━━━━━━━━╯\n\n` +
            `📌 *Pista ${sesion.pistaActual + 1}:*\n` +
            `${sesion.personaje.pistas[sesion.pistaActual]}\n\n` +
            `💎 Puntos disponibles: *${sesion.puntosBase}*\n\n` +
            `_¡Sigue intentando!_ 🖤`,
            m
        )
    }

    // RENDIRSE
    if (cmd === 'rendirse' || cmd === 'nosey') {
        const sesion = sesiones.get(m.chat)

        if (!sesion) {
            return sendJennie(
                conn,
                m.chat,
                `No hay ninguna partida activa. 🖤`,
                m
            )
        }

        clearTimeout(sesion.timeout)
        sesiones.delete(m.chat)

        return sendJennie(
            conn,
            m.chat,
            `╭━━〔 🏳️ 〕━━╮\n` +
            `   *JUEGO TERMINADO*\n` +
            `╰━━━━━━━━━━╯\n\n` +
            `🖤 La respuesta era: *${sesion.personaje.nombre}*\n` +
            `📂 Categoría: ${sesion.personaje.categoria}\n\n` +
            `_Puedes intentarlo nuevamente con #adivina._`
        )
    }
}

// ── DETECTAR RESPUESTAS ───────────────────────────────

handler.before = async (m, { conn }) => {
    if (
        !m.isGroup ||
        !m.body ||
        m.body.startsWith('#') ||
        m.body.startsWith('.')
    ) return false

    const sesion = sesiones.get(m.chat)
    if (!sesion) return false

    const respuesta = normalizar(m.body)

    const esCorrecta = sesion.personaje.aliases.some(alias => {
        return respuesta === normalizar(alias)
    })

    if (!esCorrecta) return false

    clearTimeout(sesion.timeout)
    sesiones.delete(m.chat)

    const sender = (m.sender || '')
        .split('@')[0]
        .split(':')[0] + '@s.whatsapp.net'

    const user = database.getUser(sender)

    if (!user.name) {
        user.name = m.pushName || sender.split('@')[0]
    }

    user.limit = (user.limit || 0) + sesion.puntosBase
    user.exp = (user.exp || 0) + 10

    if (!user.adivinaWins) user.adivinaWins++
    else user.adivinaWins++

    await conn.sendMessage(m.chat, {
        text:
            `╭━━〔 🖤 〕━━╮\n` +
            `   *¡RESPUESTA CORRECTA!*\n` +
            `╰━━━━━━━━━━╯\n\n` +
            `🎉 @${sender.split('@')[0]} acertó!\n\n` +
            `🎭 *Personaje:* ${sesion.personaje.nombre}\n` +
            `📂 *Categoría:* ${sesion.personaje.categoria}\n\n` +
            `💎 *+${sesion.puntosBase} diamantes*\n` +
            `✨ *+10 EXP*\n` +
            `🏆 *Victorias:* ${user.adivinaWins}\n\n` +
            `_JENNIE'S WORLD 🖤_`,
        contextInfo: {
            mentionedJid: [sender]
        }
    })

    return false
}

// ── COMANDOS ─────────────────────────────────────────

handler.command = [
    'adivina',
    'adivinarpersonaje',
    'pista',
    'rendirse',
    'nosey'
]

export default handler
