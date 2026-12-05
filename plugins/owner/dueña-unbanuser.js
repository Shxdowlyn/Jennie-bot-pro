
let handler = async (m, { conn, text }) => {
    if (!text) return m.reply('୨ৎ⚠️ *JENNIE\'S WORLD necesita que menciones a un usuario con @tag.*')

    let who
    if (m.isGroup) who = m.mentionedJid[0]
    else who = m.chat
    if (!who) return m.reply('𐙚⚠️ *Debes mencionar a un usuario con @tag.*')

    let users = global.db.data.users
    if (!users[who]) users[who] = {}

    users[who].banned = false

    await conn.sendMessage(
        m.chat,
        {
            text: `୨ৎ♡ *El usuario @${who.split('@')[0]} ha sido liberado por JENNIE'S WORLD.*\n\n𐙚 Las restricciones de acceso han sido levantadas.`,
            contextInfo: {
                forwardingScore: 200,
                isForwarded: false,
                mentionedJid: [who]
            }
        },
        { quoted: m }
    )
}

handler.help = ['unbanuser <@tag>']
handler.command = ['unbanuser']
handler.tags = ['owner']
handler.rowner = true

export default handler
