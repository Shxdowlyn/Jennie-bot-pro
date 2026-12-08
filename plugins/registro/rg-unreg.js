
let handlerUnreg = async (m, { conn }) => {
  const user = global.db.data.users[m.sender]

  const pp = await conn.profilePictureUrl(m.sender, 'image').catch(() =>
    'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/file_0000000059e0820e8a2b8f82b223ef0b.png'
  )

  if (!user.registered) {
    return m.reply('『୨ৎ⚠️』 No tienes ningún registro activo en JennieBot...')
  }

  await m.react('♡')

  // Eliminar los datos del registro
  user.registered = false
  user.name = ''
  user.age = 0

  // Enviar la imagen con el mensaje adjunto
  await conn.sendMessage(
    m.chat,
    {
      image: { url: pp },
      caption: `『୨ৎ𐙚』 Tu registro ha sido anulado...

♡ Tus datos han sido eliminados del registro de Jennie's World.

『♡』 El registro ha sido eliminado correctamente...`
    },
    { quoted: m }
  )
}

handlerUnreg.help = ['unreg']
handlerUnreg.tags = ['rg']
handlerUnreg.command = ['unreg', 'borrarregistro', 'delreg']

export default handlerUnreg
