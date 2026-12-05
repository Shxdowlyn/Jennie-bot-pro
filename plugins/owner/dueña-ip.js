
import axios from 'axios'

let handler = async (m, { conn, usedPrefix, text }) => {
  if (!text) {
    return conn.reply(
      m.chat,
      `𐙚 *JENNIE'S WORLD*

Debes proporcionar una dirección IP para realizar la consulta.`,
      m
    )
  }

  const ip = text.trim()

  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/

  if (!ipv4Regex.test(ip)) {
    return conn.reply(
      m.chat,
      '⚠️ Ingresa una dirección IPv4 válida.',
      m
    )
  }

  try {
    await m.react('🔎')

    const res = await axios.get(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,message,country,countryCode,region,regionName,city,district,zip,timezone,isp,org,as,mobile,hosting,query`,
      { timeout: 10000 }
    )

    const data = res.data

    if (String(data.status) !== 'success') {
      throw new Error(data.message || 'No se pudo realizar la consulta.')
    }

    let ipsearch = `୨ৎ *JENNIE'S WORLD — CONSULTA IP* 𐙚

❖ *IP:* ${data.query || 'No disponible'}
❖ *País:* ${data.country || 'No disponible'}
❖ *Código de país:* ${data.countryCode || 'No disponible'}
❖ *Provincia:* ${data.regionName || 'No disponible'}
❖ *Código de provincia:* ${data.region || 'No disponible'}
❖ *Ciudad:* ${data.city || 'No disponible'}
❖ *Distrito:* ${data.district || 'No disponible'}
❖ *Código postal:* ${data.zip || 'No disponible'}
❖ *Zona horaria:* ${data.timezone || 'No disponible'}
❖ *ISP:* ${data.isp || 'No disponible'}
❖ *Organización:* ${data.org || 'No disponible'}
❖ *AS:* ${data.as || 'No disponible'}
❖ *Mobile:* ${data.mobile ? 'Sí' : 'No'}
❖ *Hosting:* ${data.hosting ? 'Sí' : 'No'}`

    await conn.reply(m.chat, ipsearch, m)
    await m.react('✔️')

  } catch (error) {
    await m.react('✖️')

    await conn.reply(
      m.chat,
      `⚠️ No se pudo completar la consulta.

> Usa *${usedPrefix}report* para informar el problema.

${error.message}`,
      m
    )
  }
}

handler.help = ['ip <dirección>']
handler.tags = ['owner']
handler.command = ['ip']

export default handler
