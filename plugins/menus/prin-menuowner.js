
import { prepareWAMessageMedia, generateWAMessageFromContent } from "@whiskeysockets/baileys"

const botname = "JENNIE'S WORLD"
const channelRD = global.channelRD || {
  id: "120363413502635405@newsletter",
  name: "JENNIE'S WORLD"
}

let handler = async (m, { conn, usedPrefix }) => {
  try {
    const delay = ms => new Promise(res => setTimeout(res, ms))

    let user = global.db.data.users[m.sender] || {}
    let nombre = await conn.getName(m.sender)
    let limite = user.limit || 0
    let totalreg = Object.keys(global.db.data.users).length
    let groupsCount = Object.values(conn.chats).filter(v => v.id.endsWith('@g.us')).length
    let muptime = clockString(process.uptime() * 1000)

    let infoUser = `
୨ৎ Hola, ${nombre} ♡

*乂 INFORMACIÓN DEL USUARIO*
┌  ◦ Estado: Usuario
└  ◦ Límite: ${limite}

*乂 INFORMACIÓN DE JENNIE'S WORLD*
┌  ◦ Grupos: ${groupsCount}
│  ◦ Tiempo activo: ${muptime}
│  ◦ Usuarios registrados: ${totalreg}
└  ◦ Sistema: Linux
`.trim()

    let comandosOwner = `
*╭── ୨ৎ COMANDOS DEL OWNER*
*│* .limpiar
*│* .addowner <numero/@tag/responde>
*│* .banuser <@tag>
*│* .broadcastgroup
*│* .bcgc
*│* .limpiarsubbots
*│* .delplugin
*│* .removeplugin
*│* .detectarsyntax
*│* .dsowner
*│* .$
*│* .update
*│* .followchannel <link>
*│* .getmeta
*│* .getplugin <nombre>
*│* .groups
*│* .grouplist
*│* .ip <dirección>
*│* .ptvch
*│* .restart
*│* .reunion
*│* .meeting
*│* .saveplugin
*│* .spam2
*│* .unbanuser <@tag>
*│* .darcode <@user|number>
*╰─────────────╯`.trim()

    let finalMenu = infoUser + '\n\n' + comandosOwner
    let imagenUrl = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/Iconcolorjennie.jpg'

    let vcard = `BEGIN:VCARD
VERSION:3.0
N:;Jennie's World;;;
FN:Jennie's World
item1.TEL;waid=13135550002:+1 (313) 555-0002
item1.X-ABLabel:Celular
END:VCARD`

    let qkontak = {
      key: {
        fromMe: false,
        participant: "0@s.whatsapp.net",
        remoteJid: "status@broadcast"
      },
      message: {
        contactMessage: {
          displayName: "JENNIE'S WORLD",
          vcard: vcard
        }
      }
    }

    await m.react('୨ৎ')

    let media

    try {
      media = await prepareWAMessageMedia(
        { image: { url: imagenUrl } },
        { upload: conn.waUploadToServer }
      )
    } catch {
      media = null
    }

    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            body: { text: finalMenu },
            footer: { text: "୨ৎ JENNIE'S WORLD ♡" },
            header: media ? {
              hasMediaAttachment: true,
              imageMessage: media.imageMessage
            } : undefined,
            nativeFlowMessage: {
              buttons: [
                {
                  name: "cta_url",
                  buttonParamsJson: JSON.stringify({
                    display_text: "୨ৎ Canal oficial",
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
    }, { quoted: qkontak })

    await conn.relayMessage(m.chat, msg.message, {})
    await delay(400)

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, {
      text: `✘ Ocurrió un error en el menú de owner: ${e.message}`
    })
  }
}

handler.help = ['menuowner']
handler.tags = ['main']
handler.command = ['menuowner']
handler.register = true

export default handler

function clockString(ms) {
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000)
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  const s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60

  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}
