
let handler = async (m, { conn, isAdmin, isOwner }) => {
  if (!m.isGroup) {
    return m.reply(
      `୨ৎ *JENNIE'S WORLD*\n\n♡ Este comando solo funciona en grupos.`
    )
  }

  if (!isOwner) {
    return m.reply(
      `୨ৎ *ACCESO DENEGADO*\n\n♡ Este comando es exclusivo del propietario del bot.`
    )
  }

  if (isAdmin) {
    return m.reply(
      `♡ ¡Ya eres administrador de este grupo!`
    )
  }

  try {
    await conn.groupParticipantsUpdate(
      m.chat,
      [m.sender],
      'promote'
    )

    await m.reply(
      `୨ৎ *JENNIE'S WORLD — ADMINISTRACIÓN*\n\n` +
      `♡ Has sido promovido a administrador del grupo.\n\n` +
      `✧ Ahora tienes permisos de administración.`
    )

    await m.react('୨ৎ')
  } catch (e) {
    console.error('Error al promover administrador:', e)

    await m.reply(
      `⚠️ No se pudo completar la promoción.\n\n` +
      `Verifica que el bot tenga permisos de administrador.`
    )
  }
}

handler.command = ['admin', 'atad', 'autoadmin']
handler.owner = true
handler.botAdmin = true

export default handler
