
import { prepareWAMessageMedia, generateWAMessageFromContent } from '@whiskeysockets/baileys'

const botname = "JENNIE'S WORLD"

const channelRD = global.channelRD || {
  id: '120363413502635405@newsletter',
  name: "JENNIE'S WORLD"
}

let handler = async (m, { conn, usedPrefix }) => {
  try {
    const delay = ms => new Promise(res => setTimeout(res, ms))

    let user = global.db.data.users[m.sender] || {}
    let nombre = await conn.getName(m.sender)
    let limite = user.limit || 0
    let totalreg = Object.keys(global.db.data.users).length
    let groupsCount = Object.values(conn.chats).filter(v => v.id?.endsWith('@g.us')).length
    let muptime = clockString(process.uptime() * 1000)

    let infoUser = `
୨ৎ ʜᴏʟᴀ, ${nombre} ♡
*Bienvenido/a a JENNIE'S WORLD.*

*乂 ♡ ɪɴꜰᴏ ᴅᴇʟ ᴜꜱᴜᴀʀɪᴏ*
┌  ◦ ᴇꜱᴛᴀᴅᴏ: ᴜꜱᴜᴀʀɪᴏ
└  ◦ ʟíᴍɪᴛᴇ: ${limite}

*乂 ୨ৎ ɪɴꜰᴏ ᴅᴇʟ ʙᴏᴛ*
┌  ◦ ɢʀᴜᴘᴏꜱ: ${groupsCount}
│  ◦ ᴛɪᴇᴍᴘᴏ ᴀᴄᴛɪᴠᴏ: ${muptime}
│  ◦ ᴜꜱᴜᴀʀɪᴏꜱ: ${totalreg}
└  ◦ ꜱɪꜱᴛᴇᴍᴀ: ʟɪɴᴜx
`.trim()

    let comandosOwner = `
*╭──* ୨ৎ \`JUEGOS Y DIVERSIÓN\` ♡
*│ ♡* .morder @tag
*│ ♡* .8ball <pregunta>
*│ ♡* .afk [razón]
*│ ♡* .gay <@tag>
*│ ♡* .lesbiana <@tag>
*│ ♡* .pajero <@tag>
*│ ♡* .pajera <@tag>
*│ ♡* .puto <@tag>
*│ ♡* .puta <@tag>
*│ ♡* .manco <@tag>
*│ ♡* .manca <@tag>
*│ ♡* .rata <@tag>
*│ ♡* .prostituta <@tag>
*│ ♡* .prostituto <@tag>
*│ ♡* .confesar <número mensaje>
*│ ♡* .consejo
*│ ♡* .esclavizar
*│ ♡* .liberar
*│ ♡* .esclavos
*│ ♡* .formarpareja
*│ ♡* .formarpareja5
*│ ♡* .meme
*│ ♡* .nombrejennie <texto>
*│ ♡* .pedido <mensaje>|<cantidad>
*│ ♡* .piropo
*│ ♡* .jenniebug
*│ ♡* .top <texto>
*│ ♡* .formartrio @usuario1 @usuario2
*╰─────────────╯`.trim()

    let finalMenu = infoUser + '\n\n' + comandosOwner
    let videoUrl = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/jenniememe.jpg'

    let vcard = `BEGIN:VCARD
VERSION:3.0
N:;Jennie's World;;;
FN:JENNIE'S WORLD
ORG:JENNIE'S WORLD
END:VCARD`

    let qkontak = {
      key: {
        fromMe: false,
        participant: '0@s.whatsapp.net',
        remoteJid: 'status@broadcast'
      },
      message: {
        contactMessage: {
          displayName: "JENNIE'S WORLD",
          vcard
        }
      }
    }

    await m.react('୨ৎ')

    let media

    try {
      media = await prepareWAMessageMedia(
        { image: { url: videoUrl } },
        { upload: conn.waUploadToServer }
      )
    } catch {
      try {
        media = await prepareWAMessageMedia(
          { video: { url: videoUrl }, gifPlayback: true },
          { upload: conn.waUploadToServer }
        )
      } catch {
        media = null
      }
    }

    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            body: {
              text: finalMenu
            },

            footer: {
              text: "୨ৎ JENNIE'S WORLD ♡"
            },

            header: media ? {
              hasMediaAttachment: true,
              imageMessage: media.imageMessage,
              videoMessage: media.videoMessage
            } : undefined,

            nativeFlowMessage: {
              buttons: [
                {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                    display_text: '୨ৎ Canal Oficial',
                    url: 'https://whatsapp.com/channel/0029VbDnvbMGZNCn9QInkB24'
                  })
                },
                {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                    display_text: '♡ Code',
                    id: `${usedPrefix}code`
                  })
                },
                {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                    display_text: '୨ৎ Ping',
                    id: `${usedPrefix}ping`
                  })
                },
                {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                    display_text: '♡ QR',
                    id: `${usedPrefix}qr`
                  })
                },
                {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                    display_text: '୨ৎ Jennie',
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
      quoted: qkontak
    })

    await conn.relayMessage(m.chat, msg.message, {})
    await delay(400)

  } catch (e) {
    console.error(e)

    await conn.sendMessage(m.chat, {
      text: `୨ৎ Error en el menú de JENNIE'S WORLD: ${e.message}`
    })
  }
}

handler.help = ['menufun']
handler.tags = ['main']
handler.command = ['menufun']
handler.register = true

export default handler

function clockString(ms) {
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000)
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  const s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60

  return [h, m, s]
    .map(v => v.toString().padStart(2, '0'))
    .join(':')
}
