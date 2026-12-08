import fetch from 'node-fetch'

let handlerUnreg = async (m, { conn }) => {
  console.log('[UNREG] Comando iniciado')

  const user = global.db.data.users[m.sender]

  if (!user.registered) {
    console.log('[UNREG] El usuario no tiene registro activo')
    return m.reply('『୨ৎ⚠️』 No tienes ningún registro activo en JennieBot...')
  }

  console.log('[UNREG] Antes de reaccionar')
  await m.react('♡')
  console.log('[UNREG] Reacción completada')

  user.registered = false
  user.name = ''
  user.age = 0

  const imageUrl = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/file_0000000059e0820e8a2b8f82b223ef0b.png'

  const caption = `『୨ৎ𐙚』 Tu registro ha sido anulado...

♡ Tus datos han sido eliminados del registro de Jennie's World.

『♡』 El registro ha sido eliminado correctamente...`

  try {
    console.log('[UNREG] Antes de descargar imagen')
    const response = await fetch(imageUrl)
    console.log('[UNREG] Respuesta de imagen:', response.status)

    if (!response.ok) {
      throw new Error(`Error al descargar imagen: ${response.status}`)
    }

    const imageBuffer = Buffer.from(await response.arrayBuffer())

    console.log('[UNREG] Antes de enviar imagen')
    await conn.sendMessage(
      m.chat,
      { image: imageBuffer, caption },
      { quoted: m }
    )
    console.log('[UNREG] Imagen enviada')
  } catch (e) {
    console.error('[UNREG] Error detallado:', e?.stack || e)

    console.log('[UNREG] Intentando enviar solo texto')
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