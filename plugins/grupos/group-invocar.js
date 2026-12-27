
import moment from "moment-timezone"

let handler = async (m, { conn, text }) => {
  try {
    const chatId = m.chat
    const isGroup = chatId.endsWith('@g.us')

    await conn.sendMessage(chatId, { react: { text: '୨ৎ', key: m.key } })

    if (!isGroup) {
      await conn.sendMessage(chatId, {
        text: `୨ৎ Este comando solo puede ejecutarse dentro de un grupo.`,
        quoted: m
      })
      return
    }

    const metadata = await conn.groupMetadata(chatId)
    const participants = metadata.participants
    const mentionIds = participants.map(p => p.id)

    const extraMsg = (text || '').trim()

    let caption =
`┏━━━━━━━━━━━━━━━━━━━┓
୨ৎ Convocatoria de JENNIE'S WORLD
┗━━━━━━━━━━━━━━━━━━━┛

♡ Grupo: *${metadata.subject}*
𐙚 Miembros: *${participants.length}*`

    if (extraMsg) caption += `\n୨ৎ Mensaje: *${extraMsg}*`

    caption += `\n\n♡ Convocatoria para todos los miembros:\n`
    caption += participants.map(p => `» @${p.id.split('@')[0]}`).join('\n')

    const vs = "^1.3.2"
    caption += `\n\n୨ৎ Versión: *${vs}*`
    caption += `\n『♡』 JENNIE'S WORLD les da la bienvenida. 𐙚`

    await conn.sendMessage(chatId, {
      image: { url: 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes%2FIcondarkjennieshup.jpg' },
      caption,
      mentions: mentionIds,
      contextInfo: {
        forwardedNewsletterMessageInfo: {
          newsletterJid: "120363403739366547@newsletter",
          serverMessageId: '',
          newsletterName: "JENNIE'S WORLD ୨ৎ"
        },
        forwardingScore: 9999999,
        isForwarded: true,
        mentionedJid: mentionIds
      }
    }, { quoted: m })

  } catch (error) {
    console.error('❌ Error en el comando tagall:', error)
    await conn.sendMessage(m.chat, {
      text: `୨ৎ Ocurrió un error al ejecutar el comando *tagall*.`,
      quoted: m
    })
  }
}

handler.help = ['invocar']
handler.tags = ['grupos']
handler.command = ['tagall', 'invocar', 'todos']
handler.group = true
handler.admin = true

export default handler
