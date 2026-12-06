
import fetch from 'node-fetch'

let handler = async (m, { conn, command, args, usedPrefix }) => {
  if (!args[0]) return conn.reply(m.chat, `𐙚 *JENNIE'S WORLD* ♡\n\n❍ Ingresa el *link* de la página de la que deseas obtener una captura.`, m)
  try {
    await m.react('🎀')

    let ss = await (await fetch(`https://image.thum.io/get/fullpage/${args[0]}`)).buffer()

    await conn.sendFile(
      m.chat,
      ss,
      'jennie_screenshot.png',
      `୨ৎ *JENNIE'S WORLD — CAPTURA WEB* ♡\n\n🔗 ${args[0]}`,
      m
    )

    await m.react('✔️')
  } catch (error) {
    await m.react('✖️')
    return conn.reply(
      m.chat,
      `𐙚 *NO SE PUDO OBTENER LA CAPTURA* ♡\n> Usa *${usedPrefix}report* para informarlo.\n\n${error.message}`,
      m
    )
  }
}

handler.help = ['ssweb', 'ss']
handler.tags = ['tools']
handler.command = ['ssweb', 'ss']
handler.group = true

export default handler
