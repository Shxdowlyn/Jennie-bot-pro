
const handler = async (m, { conn }) => {
  let txt = ''

  try {
    const groups = Object.entries(conn.chats)
      .filter(([jid, chat]) => jid.endsWith('@g.us') && chat.isChats)

    const totalGroups = groups.length

    for (let i = 0; i < groups.length; i++) {
      const [jid] = groups[i]

      const groupMetadata =
        (conn.chats[jid] || {}).metadata ||
        (await conn.groupMetadata(jid).catch(() => null)) ||
        {}

      const participants = groupMetadata.participants || []

      const botJid = conn.decodeJid(conn.user.jid)

      const bot = participants.find(
        u => conn.decodeJid(u.id) === botJid
      ) || {}

      const isBotAdmin = Boolean(bot.admin)

      const isParticipant = participants.some(
        u => conn.decodeJid(u.id) === botJid
      )

      const participantStatus = isParticipant
        ? '👤 Participante'
        : '❌ Ex participante'

      const totalParticipants = participants.length

      let groupLink = '--- (No admin) ---'

      if (isBotAdmin) {
        try {
          const inviteCode = await conn.groupInviteCode(jid)
          groupLink = inviteCode
            ? `https://chat.whatsapp.com/${inviteCode}`
            : '--- (Error) ---'
        } catch {
          groupLink = '--- (Error) ---'
        }
      }

      txt += `*◉ Grupo ${i + 1}*
*➤ Nombre:* ${await conn.getName(jid)}
*➤ ID:* ${jid}
*➤ Admin:* ${isBotAdmin ? '✔ Sí' : '❌ No'}
*➤ Estado:* ${participantStatus}
*➤ Total de Participantes:* ${totalParticipants}
*➤ Link:* ${groupLink}

`
    }

    await m.reply(
      `୨ৎ *JENNIE'S WORLD — LISTA DE GRUPOS* 𐙚

*◉ Total de grupos:* ${totalGroups}

${txt || 'No se encontraron grupos.'}`.trim()
    )

  } catch (e) {
    console.error(e)
    await m.reply('⚠️ Ocurrió un error al obtener la lista de grupos.')
  }
}

handler.help = ['groups', 'grouplist']
handler.tags = ['owner']
handler.command = ['listgroup', 'gruposlista', 'grouplist', 'listagrupos']
handler.rowner = true
handler.private = true

export default handler
