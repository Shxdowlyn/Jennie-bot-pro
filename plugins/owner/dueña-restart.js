
let handler = async (m, { conn, usedPrefix, command, isROwner }) => {
  if (!isROwner) return
  try {
    await m.react('୨ৎ')
    m.reply(`୨ৎ *JENNIE'S WORLD • REINICIO DEL SISTEMA* 𐙚
El reinicio del sistema ha comenzado...
○ Iniciando a *${global.botname}*
> ► Espera mientras el *Socket* se conecta nuevamente.`)
    await m.react('🔄')
    setTimeout(() => {
      if (process.send) {
        process.send("restart")
      } else {
        process.exit(0)
      }
    }, 3000)
  } catch (error) {
    await m.react('✖️')
    console.log(error)
    conn.reply(
      m.chat,
      `⚠️ *Error durante el reinicio*
> Usa *${usedPrefix}report* para informarlo.

${error.message}`,
      m
    )
  }
}

handler.help = ['restart']
handler.tags = ['owner']
handler.command = ['restart', 'reiniciar']

export default handler
