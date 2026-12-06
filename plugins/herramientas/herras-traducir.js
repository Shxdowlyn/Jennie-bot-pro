
import fetch from 'node-fetch'

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
  const quoted = m.quoted ? m.quoted : m
  const quotedText = quoted.text || quoted.conversation || m.msg?.text || ''

  if (!args[0] && !quotedText) {
    return conn.reply(m.chat, `୨ৎ *JENNIE'S WORLD — TRADUCTOR* 𐙚\n\n♡ *Uso:* ${usedPrefix + command} [idioma] [texto]\n♡ *Ejemplo:* ${usedPrefix + command} en hola como estas`, m)
  }

  let lang = 'es'
  let textToTranslate = text

  if (args[0] && args[0].length === 2) {
    lang = args[0]
    textToTranslate = args.slice(1).join(' ')
  }

  const finalSelection = textToTranslate || quotedText

  if (!finalSelection) return conn.reply(m.chat, '୨ৎ No encontré texto para traducir.', m)

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(finalSelection)}`

  try {
    const res = await fetch(url)
    const json = await res.json()

    if (!json || !json[0]) throw 'No se obtuvo respuesta del traductor.'

    const translation = json[0].map(part => part[0]).join('')

    const responseMsg = `୨ৎ *JENNIE'S WORLD* 𐙚\n\n` +
                        `♡ *TRADUCCIÓN*\n\n` +
                        `✧ *Original:*\n${finalSelection}\n\n` +
                        `✧ *Resultado (${lang}):*\n${translation}\n\n` +
                        `♡ 𝑇𝑟𝑎𝑑𝑢𝑐𝑖𝑒𝑛𝑑𝑜 𝑝𝑎𝑟𝑎 𝑡𝑖`

    await conn.sendMessage(m.chat, { text: responseMsg }, { quoted: m })
  } catch (e) {
    console.error(e)
    return conn.reply(m.chat, '୨ৎ Error al conectar con Google Translate. Inténtalo nuevamente.', m)
  }
}

handler.command = ['translate', 'trad', 'tr', 'traducir', 'treaductor', 'transle']
handler.help = ['translate']
handler.tags = ['tools']

export default handler
