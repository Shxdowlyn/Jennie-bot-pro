
const handler = async (m, { conn, args, participants, command }) => {
  const prefix = args[0]
  if (!prefix || !prefix.startsWith('+')) {
    return m.reply(`୨ৎ Ingresa un prefijo telefónico válido.\nEjemplo: *.${command} +52*`)
  }

  const botNumber = conn.user.id.split(':')[0]

  const groupMetadata = await conn.groupMetadata(m.chat)
  const admins = groupMetadata.participants.filter(p => p.admin).map(p => p.id)

  const matching = participants.filter(p =>
    p.id.startsWith(prefix.replace('+', '')) &&
    p.id !== botNumber &&
    !admins.includes(p.id)
  )

  if (command === 'listnum' || command === 'listanum') {
    if (matching.length === 0) return m.reply(`𐙚 No se encontraron usuarios con el prefijo ${prefix}.`)

    const lista = matching.map((p, i) => `${i + 1}. wa.me/${p.id.split('@')[0]}`).join('\n')
    return m.reply(`୨ৎ *JENNIE'S WORLD — LISTA DE USUARIOS* ♡\n\nUsuarios encontrados con el prefijo ${prefix}:\n\n${lista}\n\n𐙚 Información del grupo.`)
  }

  if (command === 'kicknum') {
    if (matching.length === 0) return m.reply(`୨ৎ No se encontraron usuarios con el prefijo ${prefix} para expulsar.`)

    for (let p of matching) {
      await conn.groupParticipantsUpdate(m.chat, [p.id], 'remove').catch(_ => null)
    }
    return m.reply(`♡ *JENNIE'S WORLD* — Se expulsaron ${matching.length} usuario(s) con el prefijo ${prefix}.\n\n୨ৎ Acción de moderación completada.`)
  }
}

handler.command = ['kicknum', 'listnum', 'listanum']
handler.group = true
handler.botAdmin = true

export default handler
