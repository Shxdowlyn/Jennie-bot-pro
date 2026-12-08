
import fetch from 'node-fetch'

let handler = async (m, { conn, command, isAdmin, isGroupAdmins }) => {
  if (!m.isGroup) return m.reply('୨ৎ *Este comando solo puede usarse en grupos.*')

  if (!(isAdmin || isGroupAdmins)) {
    return m.reply('୨ৎ *Solo los administradores del grupo pueden usar este comando.*')
  }

  let chatId = m.chat
  let action = command.toLowerCase()

  const imgClose = 'https://files.catbox.moe/nnnyne.jpg'
  const imgOpen  = 'https://files.catbox.moe/guofgb.jpg'

  const selectedImage = action === 'open' ? imgOpen : imgClose
  const thumb = await (await fetch(selectedImage)).buffer()

  const businessHeader = {
    key: { participants: '0@s.whatsapp.net', fromMe: false, id: 'ShadowGroup' },
    message: {
      locationMessage: {
        name: `୨ৎ ${action.toUpperCase()} — JENNIE'S WORLD`,
        jpegThumbnail: thumb,
        vcard:
          'BEGIN:VCARD\n' +
          'VERSION:3.0\n' +
          'N:;Jennie Group;;;\n' +
          'FN:Jennie Group\n' +
          'ORG:Jennie Garden\n' +
          'TITLE:\n' +
          'item1.TEL;waid=5493863447787:+54 9 3863 44-7787\n' +
          'item1.X-ABLabel:Creador\n' +
          'X-WA-BIZ-DESCRIPTION:Control del Reino de las Sombras\n' +
          'X-WA-BIZ-NAME:Shadow Garden\n' +
          'END:VCARD'
      }
    },
    participant: '0@s.whatsapp.net'
  }

  if (action === 'close') {
    await conn.groupSettingUpdate(chatId, 'announcement')
    await conn.sendMessage(chatId, {
      text: '୨ৎ *JENNIE\'S WORLD ha cerrado el grupo.*\n> Solo los administradores pueden enviar mensajes ahora.'
    }, { quoted: businessHeader })
  }

  if (action === 'open') {
    await conn.groupSettingUpdate(chatId, 'not_announcement')
    await conn.sendMessage(chatId, {
      text: '𐙚 *JENNIE\'S WORLD ha abierto el grupo.*\n> Los miembros ya pueden volver a enviar mensajes.'
    }, { quoted: businessHeader })
  }
}

handler.help = ['close', 'open']
handler.tags = ['grupos']
handler.command = ['close', 'open']
handler.group = true
handler.botAdmin = true
handler.admin = true

export default handler
