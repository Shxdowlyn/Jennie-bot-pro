
let handler = async (m, { conn, usedPrefix, command }) => {
if (!m.quoted) {
return conn.reply(m.chat, `୨ৎ *JENNIE'S WORLD* ♡\n\n𐙚 Debes responder a un sticker para convertirlo en imagen.`, m, rcanal)
}
await m.react('🕒')
let xx = m.quoted
let imgBuffer = await xx.download()
if (!imgBuffer) {
await m.react('✖️')
return conn.reply(m.chat, `𐙚 No se pudo procesar el sticker. ♡`, m)
}
await conn.sendMessage(m.chat, { image: imgBuffer, caption: '୨ৎ *Aquí tienes tu imagen* ♡' }, { quoted: m })
await m.react('✔️')
}

handler.help = ['toimg']
handler.tags = ['tools']
handler.command = ['toimg', 'jpg', 'img']

export default handler
