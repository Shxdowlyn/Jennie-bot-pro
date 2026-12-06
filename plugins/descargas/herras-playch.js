
import yts from "yt-search"
import { firstYouTubeResult } from "../../lib/youtube-search.js"
import { downloadYouTube } from "../../lib/apiowo.js"
import fetch from "node-fetch"
import fs from "fs"
import path from "path"
import crypto from "crypto"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

async function toOggOpus(mp3Buf) {
  const tmp = path.join(process.cwd(), "temp")
  if (!fs.existsSync(tmp)) fs.mkdirSync(tmp, { recursive: true })

  const id = crypto.randomBytes(6).toString("hex")
  const inp = path.join(tmp, `in_${id}.mp3`)
  const out = path.join(tmp, `out_${id}.ogg`)

  fs.writeFileSync(inp, mp3Buf)
  await execAsync(
    `ffmpeg -y -i "${inp}" -vn -map_metadata -1 -ac 1 -ar 48000 -c:a libopus -b:a 96k -vbr on -application audio -f ogg "${out}"`
  )
  const buf = fs.readFileSync(out)

  try { fs.unlinkSync(inp) } catch {}
  try { fs.unlinkSync(out) } catch {}

  return buf
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`୨ৎ Formato incorrecto. Usa:\n${usedPrefix + command} id_del_canal | nombre o enlace de la música`)

  const parts = text.split('|')
  if (parts.length < 2) return m.reply(`♡ Separa el destino y la música usando '|'. Ejemplo:\n${usedPrefix + command} 120363300000000000@newsletter | Eminence in Shadow Theme`)

  const channelId = parts[0].trim()
  const searchQuery = parts.slice(1).join('|').trim()

  if (!channelId || !searchQuery) return m.reply(`𐙚 El ID del canal o el nombre de la música está vacío. Revisa el formato del comando.`)

  await m.react("💗")

  try {
    let url = searchQuery
    let title = "Desconocido"
    let authorName = "Desconocido"
    let durationTimestamp = "Desconocida"
    let views = 0
    let thumbnail = ""

    const isUrl = /^https?:\/\/\S+/i.test(url)

    if (isUrl) {
      if (!isYouTubeUrl(url)) {
        if (m.react) await m.react("❌")
        return m.reply("୨ৎ Ese enlace no pertenece a YouTube.")
      }

      const videoId = extractVideoId(url)
      if (!videoId) {
        return m.reply("♡ No pude obtener la información del video.")
      }

      const res = await yts({ videoId })
      if (!res) {
        return m.reply("𐙚 No se pudo obtener la información de este video.")
      }

      title = res.title || title
      authorName = res.author?.name || authorName
      durationTimestamp = res.timestamp || durationTimestamp
      views = res.views || views
      thumbnail = res.thumbnail || thumbnail
      url = res.url || url
    } else {
      const video = await firstYouTubeResult(url)
      if (!video) {
        if (m.react) await m.react("❌")
        return m.reply("୨ৎ No se encontraron resultados para tu búsqueda.")
      }

      title = video.title || title
      authorName = video.author?.name || authorName
      durationTimestamp = video.timestamp || durationTimestamp
      views = video.views || views
      url = video.url || url
      thumbnail = video.thumbnail || thumbnail
    }

    const vistas = formatViews(views)

    const fallbackThumbRes = await fetch("https://files.catbox.moe/dsgmid.jpg")
    const fallbackThumb = Buffer.from(await fallbackThumbRes.arrayBuffer())

    const fkontak = {
      key: {
        fromMe: false,
        participant: "0@s.whatsapp.net",
        remoteJid: "status@broadcast"
      },
      message: {
        locationMessage: {
          name: `『 ${title} 』`,
          jpegThumbnail: fallbackThumb
        }
      }
    }

    const caption = `
୨ৎ ────『 𝙸𝚗𝚏𝚘 𝚍𝚎𝚕 𝚅𝚒𝚍𝚎𝚘 』────

🎼 𝑻𝒊́𝒕𝒖𝒍𝒐: ${title}
📺 𝑪𝒂𝒏𝒂𝒍: ${authorName}
👁️ 𝑽𝒊𝒔𝒕𝒂𝒔: ${vistas}
⏳ 𝑫𝒖𝒓𝒂𝒄𝒊𝒐́𝒏: ${durationTimestamp}
🌐 𝑬𝒏𝒍𝒂𝒄𝒆: ${url}

♡ ────『 JENNIE'S WORLD 』────
𐙚 Powered by Jennie's World
`.trim()

    let thumb = fallbackThumb

    if (thumbnail) {
      try {
        thumb = (await conn.getFile(thumbnail)).data
      } catch {
        thumb = fallbackThumb
      }
    }

    await conn.sendMessage(
      m.chat,
      {
        image: thumb,
        caption
      },
      { quoted: fkontak }
    )

    await downloadMediaToChannel(conn, m, url, channelId)
    await m.react("💗")
  } catch (e) {
    console.error(e)
    await m.reply("୨ৎ Se produjo un error durante la descarga: " + e.message)
    await m.react("⚠️")
  }
}

const downloadMediaToChannel = async (conn, m, url, channelId) => {
  try {
    const sent = await conn.sendMessage(
      m.chat,
      { text: "𐙚 Preparando el audio y enviándolo al canal de destino..." },
      { quoted: m }
    )

    const dl = await downloadYouTube(url, "audio")
    const fileUrl = dl.download
    const fileTitle = cleanName(dl.title || "audio")

    const audioRes = await fetch(fileUrl)
    const audioArrayBuffer = await audioRes.arrayBuffer()
    const mp3Buf = Buffer.from(audioArrayBuffer)

    if (mp3Buf.length < 50000) {
      throw new Error("El archivo de audio recibido es demasiado pequeño.")
    }

    const opusBuf = await toOggOpus(mp3Buf)
    if (opusBuf.length < 10000) {
      throw new Error("La conversión de audio a Opus ha fallado.")
    }

    await conn.sendMessage(channelId, {
      audio: opusBuf,
      mimetype: "audio/ogg; codecs=opus",
      ptt: false,
      contextInfo: {
        isForwarded: true,
        forwardingScore: 99,
        forwardedNewsletterMessageInfo: {
          newsletterJid: channelId,
          serverMessageId: 100,
          newsletterName: "JENNIE'S WORLD",
        },
      },
    })

    try {
      await conn.sendMessage(
        m.chat,
        {
          text: `♡ Audio enviado correctamente.\n\n🎼 Título: ${fileTitle}\n𐙚 Destino: Canal de JENNIE'S WORLD`,
          edit: sent.key
        }
      )
    } catch {
      await m.reply(`♡ Audio enviado correctamente.\n\n🎼 Título: ${fileTitle}`)
    }
  } catch (e) {
    console.error(e)
    await m.reply("୨ৎ No se pudo enviar el audio al canal. Verifica que FFmpeg esté instalado y que el ID sea correcto (ej: 120363xxxxxxxx@newsletter): " + e.message)
    await m.react("⚠️")
  }
}

const cleanName = (name) =>
  String(name).replace(/[^\w\s._-]/gi, "").substring(0, 50)

const formatViews = (views) => {
  const n = Number(views)
  if (!n || Number.isNaN(n)) return "No disponible"
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return n.toString()
}

const isYouTubeUrl = (url) => {
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(url)
}

const extractVideoId = (url) => {
  const match =
    url.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:[?&/]|\b)/) ||
    url.match(/youtu\.be\/([0-9A-Za-z_-]{11})/)
  return match?.[1] || null
}

handler.command = ["playch"]
handler.tags = ["descargas"]
handler.help = ['playch']
handler.register = false

export default handler
