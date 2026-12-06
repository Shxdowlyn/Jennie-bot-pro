
import fetch from 'node-fetch'

let handler = async (m, { conn, args }) => {
  try {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''
    let imgUrl

    if (args[0] && args[0].match(/^https?:\/\//)) {
      imgUrl = args[0]
    } else if (/image/.test(mime)) {
      await m.reply('୨ৎ Procesando tu imagen...')
      const media = await q.download()
      imgUrl = await uploadToCatbox(media)
    } else {
      return m.reply('𐙚 Responde a una imagen o ingresa una URL válida (JPG/PNG).')
    }

    const apiUrl = `https://api-killua.vercel.app/api/tools/ezremove?imgurl=${encodeURIComponent(imgUrl)}`
    const res = await fetch(apiUrl)

    if (!res.ok) throw new Error('Error al procesar la imagen')

    const buffer = await res.buffer()

    const caption =
`୨ৎ 𝙅𝙀𝙉𝙉𝙄𝙀'𝙎 𝙒𝙊𝙍𝙇𝘿 — 𝙍𝙀𝙈𝙊𝙑𝙀𝙍 𝘿𝙀 𝙁𝙊𝙉𝘿𝙊 ♡

𐙚 Estado › Fondo eliminado
♡ Resultado › PNG transparente
୨ৎ Pedido por › ${m.pushName || 'Miembro anónimo'}`.trim()

    await conn.sendMessage(
      m.chat,
      { image: buffer, caption },
      { quoted: m }
    )

  } catch (e) {
    console.error(e)
    await m.reply('୨ৎ No se pudo remover el fondo de la imagen. ♡')
  }
}

handler.help = ['remover', 'removebg']
handler.tags = ['tools']
handler.command = ['remover', 'removebg']
handler.group = false
handler.premium = false

export default handler

async function uploadToCatbox(content) {
  const { default: FormData } = await import('form-data')
  const fd = new FormData()
  fd.append('fileToUpload', content, 'image.jpg')
  fd.append('reqtype', 'fileupload')

  const res = await fetch('https://catbox.moe/user/api.php', {
    method: 'POST',
    body: fd
  })

  return await res.text()
}
