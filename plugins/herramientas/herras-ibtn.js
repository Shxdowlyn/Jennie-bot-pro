
import { proto, generateWAMessageFromContent } from "@whiskeysockets/baileys"

function onlyDigits(s = "") {
  return String(s).replace(/[^0-9]/g, "")
}
function sanitizePhone(n) {
  return onlyDigits(n)
}
function getJid(m) {
  return m?.chat || m?.key?.remoteJid || m?.key?.participant || m?.sender || null
}

let handler = async (m, { conn }) => {
  const jid = getJid(m)
  if (!jid) throw "No se pudo detectar el chat/jid del mensaje."

  const text = "୨ৎ♡ *JENNIE'S WORLD* — Botones Test 𐙚"
  const footer = "♡ JENNIE'S WORLD ୨ৎ"

  const buttons = [
    {
      name: "cta_copy",
      buttonParamsJson: JSON.stringify({
        display_text: "copy",
        copy_code: "Nose"
      })
    },
    {
      name: "cta_catalog",
      buttonParamsJson: JSON.stringify({
        business_phone_number: sanitizePhone("5493863447787")
      })
    }
  ]

  const content = {
    viewOnceMessage: {
      message: {
        interactiveMessage: proto.Message.InteractiveMessage.fromObject({
          body: { text },
          footer: { text: footer },
          header: {
            title: "",
            subtitle: "",
            hasMediaAttachment: false
          },
          nativeFlowMessage: { buttons }
        })
      }
    }
  }

  const msg = generateWAMessageFromContent(jid, content, {
    userJid: conn.user?.jid,
    quoted: m
  })

  await conn.relayMessage(jid, msg.message, { messageId: msg.key.id })
}

handler.help = ["ibtn"]
handler.tags = ['tools']
handler.command = ["ibtn"]

export default handler
