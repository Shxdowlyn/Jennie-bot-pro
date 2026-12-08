
import { prepareWAMessageMedia, generateWAMessageFromContent } from "@whiskeysockets/baileys"

const botname = "JENNIE'S WORLD"

const channelRD = global.channelRD || {
  id: "120363413502635405@newsletter",
  name: "JENNIE'S WORLD"
}

let handler = async (m, { conn, usedPrefix }) => {
  try {
    const delay = ms => new Promise(res => setTimeout(res, ms))

    let user = global.db?.data?.users?.[m.sender] || {}
    let nombre = (await conn.getName(m.sender)) || "Usuario"
    let limite = user.limit || 0
    let totalreg = Object.keys(global.db?.data?.users || {}).length
    let groupsCount = Object.values(conn.chats || {}).filter(v => (v?.id || v?.jid || "").endsWith('@g.us')).length
    let muptime = clockString(process.uptime() * 1000)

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

    let comandosGrupo = `
*╭──* ୨ৎ \`COMANDOS DE GRUPOS\`
*│ ♡* .banearbot
*│ ♡* .cerrar <número> segundos/minutos/horas
*│ ♡* .close
*│ ♡* .open
*│ ♡* .delete
*│ ♡* .delprimary
*│ ♡* .demote
*│ ♡* .encuesta <opción1|opción2|...>
*│ ♡* .fantasmas
*│ ♡* .kickfantasmas
*│ ♡* .infogrupo
*│ ♡* .invocar
*│ ♡* .kick
*│ ♡* .lid
*│ ♡* .lidnum
*│ ♡* .lid <@mención|número>
*│ ♡* .listonline
*│ ♡* .link
*│ ♡* .profile
*│ ♡* .promote
*│ ♡* .rastrear
*│ ♡* .revoke
*│ ♡* .gpbanner
*│ ♡* .groupimg
*│ ♡* .gpdesc
*│ ♡* .groupdesc
*│ ♡* .gpname
*│ ♡* .groupname
*│ ♡* .setprimary
*│ ♡* .desbanearbot
*│ ♡* .welcome
*│ ♡* .welcome @usuario
*│ ♡* .bienvenida
*│ ♡* .antiprivado
*│ ♡* .antiprivate
*│ ♡* .restrict
*│ ♡* .restringir
*│ ♡* .autolevelup
*│ ♡* .autonivel
*│ ♡* .autoaceptar
*│ ♡* .aceptarauto
*│ ♡* .autorechazar
*│ ♡* .rechazarauto
*│ ♡* .autoresponder
*│ ♡* .autorespond
*│ ♡* .modoadmin
*│ ♡* .soloadmin
*│ ♡* .reaction
*│ ♡* .reaccion
*│ ♡* .nsfw
*│ ♡* .modohorny
*│ ♡* .antispam
*│ ♡* .jadibotmd
*│ ♡* .modejadibot
*│ ♡* .subbots
*│ ♡* .detect
*│ ♡* .avisos
*│ ♡* .antilink
*│ ♡* .antifake
*│ ♡* .autoread
*╰─────────────╯*`.trim()

    let finalMenu = infoUser + '\n\n' + comandosGrupo
    let videoUrl = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/Iconjennieflowedark.jpg'

    let vcard = `BEGIN:VCARD
VERSION:3.0
N:;Jennie's World;;;
FN:JENNIE'S WORLD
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
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 8000)

      media = await prepareWAMessageMedia(
        { image: { url: videoUrl } },
        { upload: conn.waUploadToServer }
      )

      clearTimeout(t)
    } catch {
      media = null
    }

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
    }, { quoted: qkontak })

    await conn.relayMessage(m.chat, msg.message, {})
    await delay(400)

  } catch (e) {
    console.error(e)
    await conn.sendMessage(
      m.chat,
      { text: `✘ Ocurrió un error al mostrar el menú de grupos: ${e.message}` }
    )
  }
}

handler.help = ['menugrupo']
handler.tags = ['main']
handler.command = ['menugrupo']
handler.register = true

export default handler

function clockString(ms) {
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000)
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  const s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}
