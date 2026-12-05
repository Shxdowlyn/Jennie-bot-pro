
import { createHash } from 'crypto'

const SelloMistico = /\|?(.*)([.|] *?)([0-9]*)$/i

let handler = async function (m, { conn, text, usedPrefix, command }) {
  const who = m.mentionedJid?.[0] || (m.fromMe ? conn.user.jid : m.sender)
  const pp = await conn.profilePictureUrl(who, 'image').catch(() => 'https://raw.githubusercontent.com/Shxdowlyn/Jennie-bot-pro/main/im%C3%A1genes%2FJennieface.jpg')
  const user = global.db.data.users[m.sender]
  const name2 = conn.getName(m.sender)

  if (user.registered) {
    return conn.sendMessage(m.chat, {
      text: `『୨ৎ』 Ya tienes un registro activo en Jennie's World, ${name2}...\n\n¿Deseas anular tu registro?\nUsa *${usedPrefix}unreg* para anularlo.`,
      buttons: [
        { buttonId: `${usedPrefix}menu`, buttonText: { displayText: '୨ৎ Volver al Menú' }, type: 1 },
        { buttonId: `${usedPrefix}unreg`, buttonText: { displayText: '𐙚 Anular Registro' }, type: 1 }
      ],
      headerType: 1
    }, { quoted: m })
  }

  if (!SelloMistico.test(text)) {
    return m.reply(`『୨ৎ⚠️』 El comando de registro debe incluir nombre y edad...\n\n✧ Formato correcto: *${usedPrefix + command} nombre.edad*\n✧ Ejemplo: *${usedPrefix + command} ${name2}.18*`)
  }

  let [_, name, __, age] = text.match(SelloMistico)
  age = parseInt(age)

  if (age > 60) {
    return m.reply("『♡』 La edad ingresada supera el límite permitido.\n\nNo puedes registrarte con más de 60 años.")
  }
  if (age >= 1 && age <= 5) {
    return m.reply("『♡』 Los niños pequeños no deberían registrarse solos.\n\nNo puedes registrarte con menos de 6 años.")
  }
  if (isNaN(age) || age < 6) {
    return m.reply("『୨ৎ』 Edad inválida. Debes colocar un número mayor a 5.")
  }

  user.name = `${name}⋆୨ৎ Jennie 𐙚`
  user.age = age
  user.regTime = +new Date()
  user.registered = true

  const sn = createHash('md5').update(m.sender).digest('hex').slice(0, 20)

  const certificadoPacto = `
╭─「 ୨ৎ Registro • Jennie's World 𐙚 」─╮
│ ✧ *Usuario:* ${name}
│ ✧ *Edad:* ${age} años
│ ✧ *Código Único:* ${sn}
│
├─ Mensaje especial:
│ ♡ Ahora puedes usar todos los comandos del bot.
│ ୨ৎ Si deseas ver tu perfil, usa *.profile*
│
╰─「 𐙚 Jennie's World ♡ 」─╯
`.trim()

  await m.react('୨ৎ')

  await conn.sendMessage(m.chat, {
    image: { url: pp },
    caption: certificadoPacto,
    buttons: [
      { buttonId: `${usedPrefix}menu`, buttonText: { displayText: '୨ৎ Menú Principal' }, type: 1 },
      { buttonId: `${usedPrefix}profile ${m.sender}`, buttonText: { displayText: '♡ Perfil de Usuario' }, type: 1 }
    ],
    headerType: 4
  }, { quoted: m })

  await conn.sendMessage(m.chat, {
    document: { url: 'https://files.catbox.moe/zbyywc.jpg' },
    mimetype: 'application/pdf',
    fileName: '୨ৎ Registro Jennies World 𐙚',
    caption: '『♡』 Tu registro en Jennie\'s World ha sido completado con éxito...'
  }, { quoted: m })
}

handler.help = ['reg']
handler.tags = ['rg']
handler.command = ['verify', 'verificar', 'reg', 'register', 'registrar']

export default handler
