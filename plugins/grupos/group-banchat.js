
import fs from 'fs'
import path from 'path'

const handler = async (m, { conn, isAdmin, isROwner }) => {
  const senderNumber = m.sender.replace(/[^0-9]/g, '')
  const botPath = path.join('./Sessions/SubBot', senderNumber)

  if (!(isAdmin || isROwner || fs.existsSync(botPath))) {
    return m.reply(
      `୨ৎ No tienes permisos. Este comando solo pueden utilizarlo *administradores*, *sockets* o el *owner*.`,
      m
    )
  }

  global.db.data.chats[m.chat].isBanned = true

  m.reply(
    `𐙚 Bot baneado correctamente en este grupo.`
  )
}

handler.help = ['banearbot']
handler.tags = ['grupos']
handler.command = ['banearbot', 'banchat']
handler.group = true

export default handler
