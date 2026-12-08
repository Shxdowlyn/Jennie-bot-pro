
import fetch from 'node-fetch'

let handlerUnreg = async (m, { conn }) => {
  const user = global.db.data.users[m.sender]

  if (!user.registered) {
    return m.reply('『୨ৎ⚠️』 No tienes ningún registro activo en JennieBot...')
  }

  await m.react('♡')

  user.registered = false
  user.name = ''
  user.age = 0

  const imageUrl = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/file_0000000059e0820e8a2b8f82b223ef0b.png'

  const caption = `『୨ৎ𐙚』 Tu registro ha sido anulado...

♡ Tus datos han sido eliminados del registro de Jennie's World.

『♡』 El registro ha sido eliminado correctamente...`

  try {
    const response = await fetch(imageUrl)

    if (!response.ok) {
      throw new Error(`Error al descargar imagen: ${response.status}`)
    }

    const imageBuffer = Buffer.from(await response.arrayBuffer())

    await conn.sendMessage(
      m.chat,
      {
        image: imageBuffer,
        caption
      },
      { quoted: m }
    )
  } catch (e) {
    console.error('[UNREG] Error enviando imagen:', e)

    await conn.sendMessage(
      m.chat,
      { text: caption },
      { quoted: m }
    )
  }
}

handlerUnreg.help = ['unreg']
handlerUnreg.tags = ['rg']
handlerUnreg.command = ['unreg', 'borrarregistro', 'delreg']

export default handlerUnreg
