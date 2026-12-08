
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const LOCAL_AUDIO = path.join(__dirname, '..', '..', 'lib', 'jennie.m4a')
const REMOTE_AUDIO = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/Tuki%20tuki%20tuki%20tuki_%20tuki%20tuki%20tukita%20La%20mejor%20canci%C3%B3n%20para%20navidad%20%F0%9F%90%B1%F0%9F%94%A5%28M4A_128K%29.m4a'
const REGEX_AUDIO = /^(?:¡|¿)?\s*hola(?:\s+(?:a\s+todos|grupo|familia|gente))?[\s!?.¿¡👋✨♡]*$/i

let cachedAudio = null

async function getAudio() {
    if (cachedAudio) return cachedAudio

    try {
        cachedAudio = await fs.promises.readFile(LOCAL_AUDIO)
        return cachedAudio
    } catch {
        return { url: REMOTE_AUDIO }
    }
}

const RESPUESTAS = new Map([
    ['bot', `୨ৎ ¡Hola! Soy Jennie, la asistente de JENNIE'S WORLD.\n\n♡ Estoy aquí para ayudarte.\n✧ Usa *!menu* para descubrir mis comandos.`],
    ['hola', '♡ ¡Holaaa! ¿Cómo estás?'],
    ['Hola', '♡ ¡Holaaa!'],
    ['holi', '୨ৎ ¡Holi! Qué gusto verte por aquí.'],
    ['Holi', '♡ ¿Cómo estás?'],
    ['buenos dias', '☀️ ¡Buenos días! Que tengas una linda jornada.'],
    ['buenas tardes', '🌷 ¡Buenas tardes! ¿Cómo va todo?'],
    ['buenas noches', '🌙 ¡Buenas noches! Que descanses.'],
    ['adios', '♡ ¡Hasta luego! Cuídate mucho.'],
    ['chau', '୨ৎ ¡Nos vemos! Que te vaya bien.'],
    ['amor', '♡ El cariño y el respeto hacen bien.'],
    ['amistad', '🌷 Una buena amistad se construye con confianza y respeto.'],
    ['gracias', '♡ ¡De nada! Para eso estoy.'],
    ['perdon', '୨ৎ No pasa nada. Todos podemos equivocarnos.'],
    ['ayuda', '♡ Si necesitas ayuda, puedes consultar el menú con *!menu*.'],
    ['bot', '୨ৎ ¡Aquí estoy! ¿Qué necesitas?'],
    ['sexo', '♡ Mejor hablemos de algo que te interese.'],
    ['bug', '୨ৎ ¿Encontraste un error? Puedes reportarlo con el comando correspondiente.'],
    ['gato', '🐱 ¡Los michis son expertos en dormir y hacer travesuras!'],
    ['perro', '🐶 ¡Los perritos siempre tienen energía para compartir!'],
    ['pizza', '🍕 ¡Una buena pizza nunca viene mal!'],
    ['hamburguesa', '🍔 ¡Una hamburguesa suena genial!'],
    ['cafe', '☕ Un descanso y algo calentito pueden venir bien.'],
    ['té', '🍵 Una tacita de té para acompañar el momento.'],
    ['dinero', '💸 ¡Ojalá lleguen buenas oportunidades!'],
    ['trabajo', '💪 Paso a paso, con paciencia y constancia.'],
    ['fiesta', '🎉 ¡Que no falten los buenos momentos!'],
    ['musica', '🎵 La música puede cambiar el ánimo de todo un día.'],
    ['frio', '🧣 Abrígate bien y mantente cómodo.'],
    ['calor', '☀️ Recuerda tomar agua y buscar un lugar fresco.'],
    ['lluvia', '🌧️ Un día perfecto para descansar un rato.'],
    ['sol', '☀️ ¡Que tengas un día lleno de luz!'],
    ['noche', '🌙 Que tengas una noche tranquila.'],
    ['día', '🌷 ¡Que tengas un día bonito!'],
    ['videojuego', '🎮 ¡A disfrutar de una buena partida!'],
    ['pelicula', '🍿 ¡Una película y algo rico para comer!'],
    ['serie', '📺 ¿Qué serie estás mirando últimamente?'],
    ['libro', '📚 Cada libro puede llevarte a un mundo diferente.'],
    ['viaje', '✈️ ¡Ojalá tengas la oportunidad de conocer lugares nuevos!'],
    ['playa', '🏖️ Mar, tranquilidad y un buen descanso.'],
    ['montaña', '⛰️ La naturaleza tiene lugares increíbles.'],
    ['deporte', '⚽ ¡Moverse y divertirse es una buena combinación!'],
    ['futbol', '⚽ ¡Que gane el mejor!'],
    ['basquet', '🏀 ¡A encestar!'],
    ['amigo', '🤝 Una amistad sana se basa en confianza y respeto.'],
    ['enemigo', '♡ No hace falta responder al odio con más odio.'],
    ['familia', '🌷 Compartir buenos momentos es importante.'],
    ['trabajador', '💪 ¡El esfuerzo y la constancia cuentan!'],
    ['perezoso', '😴 A veces también hace falta descansar.'],
    ['jennie', `୨ৎ ¡Soy Jennie IA, de JENNIE'S WORLD! ♡`],
    ['chatgpt', '♡ ¡ChatGPT también está disponible en JENNIE’S WORLD!']
])

const handler = async (m, { conn }) => {
    try {
        const audioSource = await getAudio()

        await conn.sendMessage(
            m.chat,
            {
                audio: audioSource,
                mimetype: 'audio/mp4',
                fileName: 'jennies-world.m4a',
                ptt: true,
                ...(global.rcanal || {})
            },
            { quoted: m }
        )
    } catch (e) {
        console.error('JENNIES WORLD AUDIO ERROR:', e)
        await conn.reply(m.chat, '♡ No pude enviar el audio.', m)
    }
}

handler.all = async function (m) {
    if (!m.text || typeof m.text !== 'string') return true
    if (m.isBaileys || m.fromMe) return true

    const chat = global.db?.data?.chats?.[m.chat]
    if (chat && (chat.isBanned || chat.isBaneed)) return true

    const trimmedText = m.text.trim()
    if (!trimmedText) return true

    const normalizedText = trimmedText
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')

    const reply = RESPUESTAS.get(normalizedText)

    if (reply) {
        await this.reply(m.chat, reply, m, global.rcanal)
        return true
    }

    if (trimmedText.length <= 60 && REGEX_AUDIO.test(trimmedText)) {
        try {
            const audioSource = await getAudio()

            await this.sendMessage(
                m.chat,
                {
                    audio: audioSource,
                    mimetype: 'audio/mp4',
                    fileName: 'jennies-world.m4a',
                    ptt: true,
                    ...(global.rcanal || {})
                },
                { quoted: m }
            )
        } catch (e) {
            console.error('JENNIES WORLD AUDIO ERROR:', e)
        }
    }

    return true
}

handler.help = ['jennieaudio']
handler.tags = ['info']
handler.command = ['jennieaudio']

export default handler
