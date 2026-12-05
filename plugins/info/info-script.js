
import moment from 'moment-timezone'
import fetch from 'node-fetch'
import {
  generateWAMessageFromContent,
  generateWAMessageContent,
  proto
} from '@whiskeysockets/baileys'

const repoURL = 'https://api.github.com/repos/Shxdowlyn/Jennie-bot-pro'
const channelURL = 'https://whatsapp.com/channel/0029VbDnvbMGZNCn9QInkB24'

let handler = async (m, { conn }) => {
  try {
    await m.react('୨ৎ')

    let res = await fetch(repoURL)

    if (!res.ok) {
      throw new Error("Error al obtener los datos del repositorio de Jennie's World")
    }

    let json = await res.json()

    let txt = `୨ৎ *J E N N I E ' S  W O R L D*

♡ *Repositorio del proyecto:* ${json.name}
♡ *Observadores:* ${json.watchers_count}
♡ *Tamaño del proyecto:* ${(json.size / 1024).toFixed(2)} MB
♡ *Última actualización:* ${moment(json.updated_at).format('DD/MM/YY - HH:mm:ss')}
♡ *Enlace oficial:* ${json.html_url}
♡ *Forks del proyecto:* ${json.forks_count}
♡ *Estrellas:* ${json.stargazers_count}

୨ৎ *JENNIE'S WORLD*
_Repositorio oficial del proyecto._`

    const thumbBuffer = await (
      await fetch('https://i.postimg.cc/rFfVL8Ps/image.jpg')
    ).buffer()

    const fkontak = {
      key: {
        participants: '0@s.whatsapp.net',
        fromMe: false,
        id: 'JenniesWorldScript'
      },
      message: {
        locationMessage: {
          name: "JENNIE'S WORLD",
          jpegThumbnail: thumbBuffer,
          vcard:
            'BEGIN:VCARD\n' +
            'VERSION:3.0\n' +
            'N:;Jennies World;;;\n' +
            "FN:JENNIE'S WORLD\n" +
            "ORG:JENNIE'S WORLD\n" +
            'TITLE:Bot WhatsApp\n' +
            'END:VCARD'
        }
      },
      participant: '0@s.whatsapp.net'
    }

    const media = await generateWAMessageContent(
      {
        image: {
          url: 'https://files.catbox.moe/owpjte.jpg'
        }
      },
      {
        upload: conn.waUploadToServer
      }
    )

    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          interactiveMessage: proto.Message.InteractiveMessage.fromObject({
            body: {
              text: txt
            },

            footer: {
              text: "୨ৎ JENNIE'S WORLD"
            },

            header: {
              hasMediaAttachment: true,
              imageMessage: media.imageMessage
            },

            nativeFlowMessage: {
              buttons: [
                {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                    display_text: '୨ৎ Repositorio',
                    url: json.html_url
                  })
                },
                {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                    display_text: '♡ Canal Oficial',
                    url: channelURL
                  })
                }
              ],
              messageParamsJson: ''
            },

            contextInfo: {
              mentionedJid: [m.sender]
            }
          })
        }
      }
    }, {
      quoted: fkontak
    })

    await conn.relayMessage(m.chat, msg.message, {
      messageId: msg.key.id
    })

  } catch (e) {
    console.error('JENNIES WORLD SCRIPT ERROR:', e)

    await conn.reply(
      m.chat,
      `୨ৎ Error al obtener la información del repositorio:\n${e.message}`,
      m
    )
  }
}

handler.help = ['script']
handler.tags = ['main']
handler.command = ['script', 'sc']
handler.register = true

export default handler
