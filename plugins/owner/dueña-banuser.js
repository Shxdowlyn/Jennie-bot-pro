let handler = async (m, { conn, text }) => {
    if (!text) return m.reply('୨ৎ Debes mencionar a un usuario con @tag.')

    let who
    if (m.isGroup) who = m.mentionedJid[0]
    else who = m.chat

    if (!who) return m.reply('୨ৎ Debes seleccionar a un usuario con @tag.')

    let users = global.db.data.users
    if (!users[who]) users[who] = {}

    users[who].banned = true

    await conn.sendMessage(
        m.chat,
        {
            text: `𐙚 El usuario @${who.split('@')[0]} fue bloqueado de JENNIE'S WORLD.`,
            contextInfo: {
                forwardingScore: 200,
                isForwarded: false,
                mentionedJid: [who]
            }
        },
        { quoted: m }
    )
}

handler.help = ['banuser <@tag>']
handler.command = ['banuser']
handler.tags = ['owner']
handler.rowner = true

export default handler