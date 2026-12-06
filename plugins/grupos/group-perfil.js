
import fetch from 'node-fetch'

const imagen1 = 'https://i.ibb.co/3NfYh9k/default-avatar.png'

var handler = async (m, { conn }) => {
  let who = m.mentionedJid?.[0] || m.quoted?.sender || m.sender
  let username = await conn.getName(who)

  let pp
  try {
    pp = await conn.profilePictureUrl(who, 'image')
  } catch {
    pp = imagen1
  }

  let user = global.db.data.users[who]
  if (!user) {
    global.db.data.users[who] = {
      registered: false,
      regTime: -1,
      age: 0
    }
    user = global.db.data.users[who]
  }

  let { registered } = user

  const frasesJennie = [
    'Cada persona tiene una historia que merece ser descubierta.',
    'La elegancia también está en los pequeños detalles.',
    'Tu esencia es lo que te hace única.',
    'Brilla con luz propia y nunca pierdas tu autenticidad.',
    'Cada nuevo día es una oportunidad para escribir tu historia.'
  ]
  const fraseElegida = frasesJennie[Math.floor(Math.random() * frasesJennie.length)]

  let animacion = `
୨ৎ 〘 *JENNIE'S WORLD — Perfil* 〙 𐙚

✨ Abriendo tu perfil...
🎀 Sincronizando información...
♡ Preparando tu archivo personal...

✦✦✦ 𝙲𝙰𝚁𝙶𝙰 𝙲𝙾𝙼𝙿𝙻𝙴𝚃𝙰 ✦✦✦

*Tu perfil está listo para ser revelado...* ୨ৎ
`.trim()

  await conn.sendMessage(m.chat, { text: animacion, ...rcanal }, { quoted: m })

  let str = `୨ৎ 『 ＡＲＣＨＩＶＯ ＰＥＲＳＯＮＡＬ 』 𐙚

🎀 *Usuario:* ${username}
🆔 *Identificador:* @${who.replace(/@.+/, '')}
📜 *Registro:* ${registered ? '♡ Sí (Registrado)' : '❌ No'}

✦ *Mensaje especial:*
"${fraseElegida}"

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
୨ৎ *JENNIE'S WORLD* — Tu esencia, tu historia. 𐙚
`

  const wm = (typeof global !== 'undefined' && global.wm) ? global.wm : '୨ৎ JENNIE\'S WORLD 𐙚'
  const bot = '୨ৎ JENNIE\'S WORLD 𐙚'

  let fkontak = {
    key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Halo' },
    message: {
      contactMessage: {
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:Sy;Bot;;;\nFN:y\nitem1.TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`
      }
    },
    participant: '0@s.whatsapp.net'
  }

  await conn.sendButton(
    m.chat,
    str,
    wm,
    pp,
    [
      ['👑 Creadores', '#owner'],
      ['🎀 Menú principal', '/menu']
    ],
    null,
    [[bot, 'https://whatsapp.com/channel/0029VbArz9fAO7RGy2915k3O']],
    fkontak
  )
}

handler.help = ['profile']
handler.register = true
handler.group = true
handler.tags = ['grupos']
handler.command = ['profile', 'perfil']
export default handler
