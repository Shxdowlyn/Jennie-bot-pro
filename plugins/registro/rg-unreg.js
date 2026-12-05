
let handlerUnreg = async (m, { conn }) => {
  const user = global.db.data.users[m.sender]
  const pp = await conn.profilePictureUrl(m.sender, 'image').catch(() => 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes%2FJennieface.jpg')

  if (!user.registered) {
    return m.reply('『୨ৎ⚠️』 No tienes ningún registro activo en JennieBot...')
  }

  await m.react('♡')

  user.registered = false
  user.name = ''
  user.age = 0

  await conn.sendMessage(m.chat, {
    text: `『୨ৎ𐙚』 Tu registro ha sido anulado...\n\n♡ Tus datos han sido eliminados del registro de Jennie's World.`
  }, { quoted: m })

  await conn.sendMessage(m.chat, {
    document: { url: 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes%2FJennieface.jpg' },
    mimetype: 'application/pdf',
    fileName: '୨ৎ Registro Anulado 𐙚',
    caption: '『♡』 El registro ha sido eliminado correctamente...'
  }, { quoted: m })
}

handlerUnreg.help = ['unreg']
handlerUnreg.tags = ['rg']
handlerUnreg.command = ['unreg', 'borrarregistro', 'delreg']

export default handlerUnreg
