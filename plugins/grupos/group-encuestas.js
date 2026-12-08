
let handler = async (m, { conn, text, args, usedPrefix, command }) => {
  const emojiJennie = "୨ৎ"
  const emojiChristmas = "𐙚"

  if (!args[0]) throw `${emojiJennie} No hay opciones para mostrar...\n${emojiChristmas} Ingresa un texto para iniciar una *Encuesta de JENNIE'S WORLD*.\n\n📌 Ejemplo:\n*${usedPrefix + command}* Pizza|Hamburguesa|Tacos`
  if (!text.includes('|')) throw `${emojiChristmas} Separa las opciones con *|* para crear tu encuesta.\n\n📌 Ejemplo:\n*${usedPrefix + command}* Nieve|Regalos|Música`

  let opciones = []
  let partes = text.split('|')
  for (let i = 0; i < partes.length; i++) {
    opciones.push([`${emojiJennie} ${partes[i].trim()} ${emojiChristmas}`])
  }

  let titulo = `୨ৎ Encuesta de JENNIE'S WORLD 𐙚\n\n` +
               `♡ ¡Es momento de elegir!\n` +
               `✨ Vota por tu opción favorita.`

  return conn.sendPoll(m.chat, titulo, opciones, m)
}

handler.help = ['encuesta <opción1|opción2|...>']
handler.tags = ['grupos']
handler.command = ['poll', 'encuesta', 'jenniepoll']
handler.group = true

export default handler
