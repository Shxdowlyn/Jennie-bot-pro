. 
import fetch from 'node-fetch'
import { prepareWAMessageMedia, generateWAMessageFromContent } from "@whiskeysockets/baileys"

const botname = "JENNIE'S WORLD"

let handler = async (m, { conn, usedPrefix }) => {
  try {
    const delay = ms => new Promise(res => setTimeout(res, ms))

    let user = global.db?.data?.users?.[m.sender] || {}
    let nombre = (await conn.getName(m.sender)) || "Usuario"
    let limite = user.limit || 0
    let totalreg = Object.keys(global.db?.data?.users || {}).length
    let groupsCount = Object.values(conn.chats || {}).filter(v => (v?.id || v?.jid || "").endsWith('@g.us')).length
    let muptime = clockString(process.uptime() * 1000)

    const channelRD = global.channelRD || {
      id: global.idcanal || "120363413502635405@newsletter",
      name: "JENNIE'S WORLD"
    }

    let infoUser = `
୨ৎ Hola, ${nombre} ♡

*乂 INFORMACIÓN DEL USUARIO*
┌  ◦ Estado: Usuario
└  ◦ Límite: ${limite}

*乂 INFORMACIÓN DEL BOT*
┌  ◦ Grupos: ${groupsCount}
│  ◦ Tiempo activo: ${muptime}
│  ◦ Usuarios: ${totalreg}
└  ◦ Sistema: Linux
`.trim()

    let comandosHerras = `
*╭──* ୨ৎ \`HERRAMIENTAS & UTILIDADES\`
*│ ♡* .audivd
*│ ♡* .comprimir
*│ ♡* .get
*│ ♡* .gitclone
*│ ♡* .githubstalk
*│ ♡* .ghstalk
*│ ♡* .github
*│ ♡* .𝖧𝖽
*│ ♡* .ibtn
*│ ♡* .imgbbjennie
*│ ♡* .inspect <enlace>
*│ ♡* .inspeccionar <enlace>
*│ ♡* .idgp
*│ ♡* .gp
*│ ♡* .nombre
*│ ♡* .ptv
*│ ♡* .quozio
*│ ♡* .reduce
*│ ♡* .reducir
*│ ♡* .remover
*│ ♡* .removebg
*│ ♡* .ssweb
*│ ♡* .ss
*│ ♡* .toimg
*│ ♡* .tourl [servicio]
*│ ♡* .translate
*│ ♡* .ver
*│ ♡* .whatmusic
*│ ♡* .wiki <texto>
*│ ♡* .wikipedia <texto>
*│ ♡* .userptv
*│ ♡* .say
*╰─────────────╯*`.trim()

    let finalMenu = infoUser + '\n\n' + comandosHerras
    let imagen = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/Jeniemu%C3%B1ecared.jpg'

    await m.react('୨ৎ')

    let media = null
    let imageBuffer = null

    try {
      const controller = new AbortController()
      const t = setTimeout(() => controller.abort(), 8000)
      const res = await fetch(imagen, { signal: controller.signal })
      clearTimeout(t)

      if (res.ok) {
        imageBuffer = Buffer.from(await res.arrayBuffer())
        media = await prepareWAMessageMedia(
          { image: imageBuffer },
          { upload: conn.waUploadToServer }
        )
      }
    } catch {
      try {
        media = await prepareWAMessageMedia(
          { image: { url: imagen } },
          { upload: conn.waUploadToServer }
        )
      } catch {
        media = null
      }
    }

    let sent = false

    try {
      const quotedMsg = (m && m.message) ? m : undefined

      const msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
          message: {
            interactiveMessage: {
              body: { text: finalMenu },
              footer: { text: "୨ৎ " + (global.botname || botname) + " ♡" },

              header: media ? {
                hasMediaAttachment: true,
                imageMessage: media.imageMessage
              } : undefined,

              nativeFlowMessage: {
                buttons: [
                  {
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                      display_text: "୨ৎ Canal Oficial",
                      url: "https://whatsapp.com/channel/0029VbDnvbMGZNCn9QInkB24"
                    })
                  },
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: "♡ Code",
                      id: `${usedPrefix}code`
                    })
                  },
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: "୨ৎ Ping",
                      id: `${usedPrefix}ping`
                    })
                  },
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: "♡ QR",
                      id: `${usedPrefix}qr`
                    })
                  },
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: "୨ৎ Owner",
                      id: `${usedPrefix}owner`
                    })
                  }
                ]
              },

              contextInfo: {
                mentionedJid: [m.sender],
                isForwarded: true,
                forwardingScore: 999,
                forwardedNewsletterMessageInfo: {
                  newsletterJid: channelRD.id,
                  serverMessageId: '',
                  newsletterName: channelRD.name
                }
              }
            }
          }
        }
      }, {
        userJid: conn.user?.id || conn.user?.jid,
        quoted: quotedMsg
      })

      if (conn.relayMessage) {
        await conn.relayMessage(m.chat, msg.message, {})
        sent = true
      }
    } catch (relayErr) {
      console.warn('[MENU HERRAMIENTAS] Error en relayMessage, usando fallback:', relayErr?.message)
    }

    if (!sent) {
      if (imageBuffer) {
        await conn.sendMessage(
          m.chat,
          {
            image: imageBuffer,
            caption: finalMenu,
            footer: "୨ৎ " + (global.botname || botname) + " ♡"
          },
          { quoted: m }
        )
      } else {
        await conn.sendMessage(
          m.chat,
          {
            image: { url: imagen },
            caption: finalMenu,
            footer: "୨ৎ " + (global.botname || botname) + " ♡"
          },
          { quoted: m }
        )
      }
    }

    await delay(300)

  } catch (e) {
    console.error('[MENU HERRAMIENTAS ERROR]', e)
    await conn.sendMessage(
      m.chat,
      { text: `✘ Ocurrió un error al mostrar el menú de herramientas: ${e.message}` },
      { quoted: m }
    )
  }
}

handler.help = ['menuherramientas', 'menuherras', 'herramientas', 'tools']
handler.tags = ['main']
handler.command = ['menuherramientas', 'menuherras', 'herramientas', 'tools', 'menuherramienta']
handler.register = true

export default handler

function clockString(ms) {
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000)
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  const s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}
