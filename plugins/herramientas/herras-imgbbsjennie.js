
import { fileTypeFromBuffer } from 'file-type'
import fetch from 'node-fetch'
import axios from 'axios'
import { generateWAMessageFromContent } from '@whiskeysockets/baileys'

async function sendCustomPedido(m, conn, texto) {
  try {
    const img = 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes/jenniecat.jpg'
    const res = await axios.get(img, { responseType: 'arraybuffer' })
    const imgBuffer = Buffer.from(res.data)

    const orderMessage = {
      orderId: 'FAKE-' + Date.now(),
      thumbnail: imgBuffer,
      itemCount: 1,
      status: 1,
      surface: 1,
      message: texto,
      orderTitle: "୨ৎ JENNIE'S WORLD - Catálogo 𐙚",
      token: null,
      sellerJid: null,
      totalAmount1000: '0',
      totalCurrencyCode: 'VES'
    }

    const msg = generateWAMessageFromContent(m.chat, { orderMessage }, { quoted: m })
    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
  } catch (err) {
    console.error(err)
    m.reply('୨ৎ⚠️ Error enviando el catálogo de JENNIE\'S WORLD.', m)
  }
}

const handler = async (m, { conn, text, command }) => {
  const ImgBB_API_Key = '60b7b57c73586b5d915df1c3c378a458'
  const ImgBB_API_Url = `https://api.imgbb.com/1/upload?key=${ImgBB_API_Key}`

  const q = m.quoted ? m.quoted : m
  const mime = (q.msg || q).mimetype || q.mediaType || ''

  if (!/image/g.test(mime)) {
    return sendCustomPedido(
      m,
      conn,
      `୨ৎ♡ *JENNIE'S WORLD* 𐙚\n\n🎀 Usa este comando para subir imágenes a JENNIE'S WORLD.\n> Att: Jennie's World ♡\n\n𐙚 Adjunta o cita una *imagen* para iniciar la subida.`
    )
  }

  await m.react("⏳")

  try {
    const media = await q.download()
    const fileBase64 = media.toString('base64')

    const formData = new URLSearchParams()
    formData.append('image', fileBase64)

    const response = await fetch(ImgBB_API_Url, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })

    const data = await response.json()

    if (data.status === 200 && data.success) {
      const result = data.data

      const replyText =
`*— ୨ৎ Subida exitosa en JENNIE'S WORLD —*

🎀 *URL:* ${result.url}
𐙚 *Tipo:* ${result.mime}
✨ *Tamaño:* ${(result.size / 1024).toFixed(2)} KB
♡ *Expiración:* ${result.expiration ? `${result.expiration} s` : 'Nunca'}

> Att: Jennie's World ୨ৎ`

      return sendCustomPedido(m, conn, replyText)
    } else {
      throw new Error(`❌ JENNIE'S WORLD no pudo subir la imagen: ${data.error ? data.error.message : 'Error desconocido en la respuesta.'}`)
    }

  } catch (error) {
    console.error("Error en imgbb handler:", error)
    await m.reply(`୨ৎ⚠️ JENNIE'S WORLD encontró un error al procesar o subir la imagen:\n${error.message}`)
    await m.react("❌")
  }
}

handler.help = ['imgbbjennie']
handler.tags = ['tools']
handler.command = ['imgbbjennie', 'uploadjennie']
export default handler
