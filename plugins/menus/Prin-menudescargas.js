
import { prepareWAMessageMedia, generateWAMessageFromContent } from "@whiskeysockets/baileys"
import fetch from "node-fetch"

const botname = "JENNIE'S WORLD"

let handler = async (m, { conn, usedPrefix }) => {
  try {
    const delay = ms => new Promise(res => setTimeout(res, ms))

    let user = global.db?.data?.users?.[m.sender] || {}
    let nombre = (await conn.getName(m.sender)) || "Usuario"
    let registrado = user?.registered ? 'Sí (Registrado)' : 'No'
    let limite = user?.limit || 0
    let totalreg = Object.keys(global.db?.data?.users || {}).length
    let groupsCount = Object.values(conn.chats || {}).filter(v => (v?.id || v?.jid || "").endsWith('@g.us')).length
    let muptime = clockString(process.uptime())

    function clockString(seconds) {
      let h = Math.floor(seconds / 3600)
      let m = Math.floor(seconds % 3600 / 60)
      let s = Math.floor(seconds % 60)
      return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
    }

    let infoUser = `
୨ৎ Hola, ${nombre} ♡

*乂 INFORMACIÓN DEL USUARIO*
┌  ◦ Estado: Usuario
│  ◦ Registrado: ${registrado}
└  ◦ Límite: ${limite}

*乂 INFORMACIÓN DEL BOT*
┌  ◦ Grupos: ${groupsCount}
│  ◦ Tiempo activo: ${muptime}
│  ◦ Usuarios: ${totalreg}
└  ◦ Sistema: Linux

Si encuentras algún error, por favor contacta al owner.
`.trim()

    let listaDescargas = `
*╭──* ୨ৎ \`DESCARGAS\`
*│ ♡* ${usedPrefix}anime <nombre>
*│ ♡* ${usedPrefix}apk
*│ ♡* ${usedPrefix}facebook
*│ ♡* ${usedPrefix}fb
*│ ♡* ${usedPrefix}instagram
*│ ♡* ${usedPrefix}ig
*│ ♡* ${usedPrefix}mediafire
*│ ♡* ${usedPrefix}play
*│ ♡* ${usedPrefix}mp3doc
*│ ♡* ${usedPrefix}ytmp3doc
*│ ♡* ${usedPrefix}mp4doc
*│ ♡* ${usedPrefix}ytmp4doc
*│ ♡* ${usedPrefix}spotify <nombre|url>
*│ ♡* ${usedPrefix}tiktok
*│ ♡* ${usedPrefix}wallpaper
*╰─────────────╯*
`.trim()

    let finalMenu = infoUser + '\n\n' + listaDescargas
    let imagenUrl = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/Iconmanzanita.jpg'

    await m.react('୨ৎ')

    let media
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    try {
      let res = await fetch(imagenUrl, { signal: controller.signal })

      if (res.ok) {
        let bufferImage = Buffer.from(await res.arrayBuffer())

        media = await prepareWAMessageMedia(
          { image: bufferImage },
          { upload: conn.waUploadToServer }
        )
      }
    } catch {
      media = null
    } finally {
      clearTimeout(timeout)
    }

    if (!media) {
      return m.reply('❌ No se pudo cargar la imagen para el menú.')
    }

    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            header: {
              hasMediaAttachment: true,
              imageMessage: media.imageMessage
            },

            body: { text: finalMenu },

            footer: {
              text: "୨ৎ " + (global.botname || botname) + " ♡"
            },

            nativeFlowMessage: {
              buttons: [
                {
                  name: "single_select",
                  buttonParamsJson: JSON.stringify({
                    title: "୨ৎ Select Menu",
                    sections: [
                      {
                        title: "JENNIE'S WORLD",
                        rows: [
                          {
                            header: "♡ Todo",
                            title: "Menú Completo",
                            description: "Ver todos los comandos disponibles",
                            id: `${usedPrefix}allmenu`
                          }
                        ]
                      }
                    ]
                  })
                }
              ],

              messageParamsJson: JSON.stringify({
                bottom_sheet: {
                  in_thread_buttons_limit: 1,
                  divider_indices: [],
                  list_title: "୨ৎ Select Menu",
                  button_title: "♡ Menu List"
                }
              })
            },

            contextInfo: {
              mentionedJid: [m.sender],
              isForwarded: true,
              forwardingScore: 999
            }
          }
        }
      }
    }, { quoted: m })

    await conn.relayMessage(m.chat, msg.message, {})
    await delay(250)

  } catch (e) {
    console.error('[MENU DESCARGAS ERROR]', e)
    await conn.sendMessage(
      m.chat,
      { text: `✘ Ocurrió un error en el menú de descargas: ${e.message}` },
      { quoted: m }
    )
  }
}

handler.help = ['menudescargas']
handler.tags = ['downloader']
handler.command = ['menudescargas', 'menudescar']
handler.register = true

export default handler
