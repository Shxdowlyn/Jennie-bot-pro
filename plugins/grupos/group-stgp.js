
import { makeWASocket } from '@whiskeysockets/baileys'

const handler = async (m, { conn, args, text, command, usedPrefix }) => {
  try {
    switch (command) {
      case 'gpbanner': case 'groupimg': {
        const q = m.quoted || m
        const mime = (q.msg || q).mimetype || ''
        if (!/image\/(png|jpe?g)/.test(mime))
          return m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nNecesitas adjuntar una imagen para renovar el banner del grupo.')

        const img = await q.download()
        if (!img)
          return m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nNo pude recibir la imagen para el banner del grupo.')

        await m.react('🎀')
        await conn.updateProfilePicture(m.chat, img)
        await m.react('✔️')
        m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nEl banner del grupo se actualizó correctamente.')
        break
      }

      case 'gpdesc': case 'groupdesc': {
        if (!args.length)
          return m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nDebes escribir la nueva descripción del grupo.')

        await m.react('🎀')
        await conn.groupUpdateDescription(m.chat, args.join(' '))
        await m.react('✔️')
        m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nLa descripción del grupo se actualizó correctamente.')
        break
      }

      case 'gpname': case 'groupname': {
        if (!text)
          return m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nDebes escribir el nuevo nombre del grupo.')

        await m.react('🎀')
        await conn.groupUpdateSubject(m.chat, text)
        await m.react('✔️')
        m.reply('୨ৎ *JENNIE\'S WORLD* 𐙚\nEl nombre del grupo se actualizó correctamente.')
        break
      }
    }
  } catch (e) {
    await m.react('✖️')
    m.reply(`୨ৎ *JENNIE'S WORLD* 𐙚\nNo se pudo completar la acción.\n> Usa *${usedPrefix}report* para informarlo.\n\n${e.message}`)
  }
}

handler.help = ['gpbanner', 'groupimg', 'gpdesc', 'groupdesc', 'gpname', 'groupname']
handler.tags = ['grupos']
handler.command = ['gpbanner', 'groupimg', 'gpdesc', 'groupdesc', 'gpname', 'groupname']
handler.group = true
handler.admin = true
handler.botAdmin = true

export default handler
