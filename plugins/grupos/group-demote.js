
var handler = async (m, { conn, usedPrefix, command, text, groupMetadata }) => {
let mentionedJid = await m.mentionedJid
let user = mentionedJid && mentionedJid.length
  ? mentionedJid[0]
  : m.quoted && await m.quoted.sender
    ? await m.quoted.sender
    : null

if (!user)
  return conn.reply(m.chat, '୨ৎ Debes mencionar al usuario que deseas quitar del rango de administrador.', m)

try {
const groupInfo = await conn.groupMetadata(m.chat)
const participant = groupInfo.participants.find(p =>
  p.id === user ||
  p.jid === user ||
  p.lid === user ||
  p.phoneNumber === user
)

if (!participant?.admin)
  return conn.reply(m.chat, `୨ৎ *@${user.split('@')[0]}* no es administrador del grupo.`, m, { mentions: [user] })

const ownerGroup = groupInfo.owner || m.chat.split('-')[0] + '@s.whatsapp.net'
if (user === ownerGroup)
  return conn.reply(m.chat, '୨ৎ No puedes quitarle el rango al creador del grupo.', m)

if (user === conn.user.jid)
  return conn.reply(m.chat, '୨ৎ No puedes quitarle el rango de administrador al bot.', m)

await conn.groupParticipantsUpdate(m.chat, [user], 'demote')
await conn.reply(m.chat, `𐙚 *@${user.split('@')[0]}* ya no tiene el rango de administrador del grupo.`, m, { mentions: [user] })

} catch (e) {
conn.reply(m.chat, `> ୨ৎ Ocurrió un error al ejecutar *${usedPrefix + command}*.\n> [Error: *${e.message}*]`, m)
}}

handler.help = ['demote']
handler.tags = ['grupos']
handler.command = ['demote', 'degradar']
handler.group = true
handler.admin = true
handler.botAdmin = true

export default handler
