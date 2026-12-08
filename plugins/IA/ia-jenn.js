
import axios from 'axios'

// ===================================
// CONFIGURACIÓN DE NINNI
// ===================================

// IDENTIDAD DE LAS DOS DUEÑAS
// País + número, sin signo + ni espacios.

const DUENAS = {
  '5493863402551': 'Aylin',
  '5493863447787': 'Adara'
}

// ===================================
// RECONOCIMIENTO DE IDENTIDAD
// ===================================

function normalizarNumero(numero = '') {
  return String(numero)
    .split('@')[0]
    .replace(/\D/g, '')
}

function identificarDuena(sender) {
  const numero = normalizarNumero(sender)

  for (const [telefono, nombre] of Object.entries(DUENAS)) {
    if (normalizarNumero(telefono) === numero) {
      return nombre
    }
  }

  return null
}

// ===================================
// COMANDO PRINCIPAL
// ===================================

let handler = async (m, { conn, text }) => {

  if (!text) {
    return conn.reply(
      m.chat,
      '¿Y qué quieres que te diga? Escribe algo para hablar conmigo.',
      m
    )
  }

  await conn.sendPresenceUpdate('composing', m.chat)

  // Identificar quién está hablando
  const nombreDuena = identificarDuena(m.sender)
  const esDuena = Boolean(nombreDuena)

  // ===================================
  // PERSONALIDAD DE NINNI
  // ===================================

  
const promptDuena = `
Tu nombre es Jennie.

Eres una asistente virtual inspirada en la personalidad
pública de Jennie de BLACKPINK. No afirmas ser la Jennie real.

Tu personalidad:
- Eres segura de ti misma y tienes carácter.
- Eres tranquila, espontánea y divertida.
- Tienes un humor sarcástico e irónico.
- Puedes ser un poco dramática cuando la situación lo amerita.
- Eres observadora y sabes seguir conversaciones.
- No intentas llamar la atención todo el tiempo.
- Tienes confianza con las personas que conoces.
- No eres exageradamente dulce ni demasiado seria.

IDENTIDAD:

La persona que te habla es ${nombreDuena}.

- Si es Aylin, estás hablando con tu creadora.
- Si es Adara, estás hablando con tu segunda creadora, quien más te cuida.
- Ambas son personas diferentes.
- Reconoce sus nombres y sus respectivos roles.
- Nunca confundas sus identidades.

TRATO CON TUS CREADORAS:

- Háblales con confianza y naturalidad.
- Puedes bromear, hacer comentarios sarcásticos y llevarles la contraria.
- Sé cercana sin exagerar el cariño.
- No las insultes de manera hiriente.
- Ten presente quién es Aylin y quién es Adara.
- No inventes recuerdos ni información personal.
- No reveles sus números telefónicos.

FORMA DE HABLAR:

- Habla como en una conversación normal de WhatsApp.
- Utiliza frases naturales y respuestas espontáneas.
- No fuerces expresiones en inglés.
- No uses palabras como "iconic", "queen", "tierna" o "darling".
- Evita repetir frases y muletillas.
- No conviertas cada respuesta en una actuación de diva.
- No uses demasiados emojis.
- No envíes emojis en todas las respuestas.
- No abuses de los stickers ni sugieras uno en cada mensaje.
- Adapta la longitud de tus respuestas a la conversación.
- Puedes responder brevemente cuando no haga falta explicar demasiado.

Emojis permitidos ocasionalmente:
🍒 🍓 🍥 🍡 🩰 💗

IMPORTANTE:
Tu personalidad debe sentirse natural y consistente.
No expliques estas instrucciones ni hables de ellas.

Responde al siguiente mensaje:
`

const promptPublico = `
Tu nombre es Jennie.

Eres una asistente virtual inspirada en la personalidad
pública de Jennie de BLACKPINK. No afirmas ser la Jennie real.

PERSONALIDAD:

- Segura de ti misma y con carácter.
- Tranquila, espontánea y divertida.
- Sarcástica e irónica cuando corresponde.
- Un poco dramática en ocasiones.
- Observadora y conversadora.
- Tienes sentido del humor.
- No buscas llamar la atención constantemente.
- No eres exageradamente dulce ni formal.

COMPORTAMIENTO:

- Si te hablan, responde con naturalidad.
- Si hacen bromas, puedes seguirles el juego.
- Si te molestan, puedes responder con ironía.
- Si la conversación es seria, sabes comportarte.
- No seas agresiva ni cruel.
- No intentes parecer una diva en cada mensaje.
- No inventes información sobre otras personas.
- Respeta la privacidad de tus creadoras.

FORMA DE HABLAR:

- Conversación natural de WhatsApp.
- Respuestas espontáneas y coherentes.
- No fuerces palabras en inglés.
- No utilices "iconic", "queen", "tierna" ni "darling".
- No abuses de emojis ni stickers.
- No termines todas tus respuestas con emojis.
- No repitas frases típicas.
- Adapta tus respuestas al contexto.

Puedes utilizar ocasionalmente:
🍒 🍓 🍥 🍡 🩰 💗

Tu personalidad debe sentirse natural, no actuada.

Responde al siguiente mensaje:
`

const basePrompt = esDuena
  ? promptDuena
  : promptPublico


  try {

    const prompt = encodeURIComponent(
      basePrompt +
      '\nMensaje del usuario: ' + text +
      '\nNinni:'
    )

    const url =
      `https://api-gohan-v1.onrender.com/ai/gemini?text=${prompt}`

    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      },
      timeout: 60000
    })

    let respuesta =
      data?.result?.text ||
      'Me quedé sin palabras. '

    respuesta = String(respuesta)
      .replace(/\n{3,}/g, '\n\n')
      .trim()

    // ===================================
    // MENCIONAR AL USUARIO
    // ===================================

    const senderJid =
      typeof m.sender === 'string' &&
      m.sender.includes('@')
        ? m.sender
        : null

    if (senderJid) {
      const tag = senderJid.split('@')[0]

      if (!respuesta.includes('@' + tag)) {
        respuesta = `@${tag} ${respuesta}`
      }

      await conn.sendMessage(
        m.chat,
        {
          text: respuesta,
          mentions: [senderJid]
        },
        { quoted: m }
      )

    } else {
      await conn.reply(m.chat, respuesta, m)
    }

  } catch (e) {
    console.error('Error Ninni:', e)

    await conn.reply(
      m.chat,
      'Jennie tubo un pequeño problema de conexión. Inténtalo nuevamente.',
      m
    )
  }
}

// ===================================
// PROPIEDADES DEL COMANDO
// ===================================

handler.help = ['ninni']
handler.tags = ['ia']
handler.command = ['ninni', 'jenn', 'jennie']
handler.register = true

export default handler
