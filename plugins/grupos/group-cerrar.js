
import { delay } from "@whiskeysockets/baileys"

let handler = async (m, { conn, text, args, isAdmin, isBotAdmin }) => {
  if (!m.isGroup) {
    await conn.sendMessage(m.chat, { text: '୨ৎ *Este comando solo puede utilizarse dentro de un grupo.*' })
    return
  }

  if (!isAdmin) {
    await conn.sendMessage(m.chat, { text: '୨ৎ *Solo los administradores del grupo pueden utilizar este comando.*' })
    return
  }

  if (!isBotAdmin) {
    await conn.sendMessage(m.chat, { text: '𐙚 *Necesito tener permisos de administrador para cerrar y abrir el grupo.*' })
    return
  }

  if (!args[0]) {
    await conn.sendMessage(m.chat, { text: '♡ *Indica el tiempo correctamente:*\n\n> !cerrar 10 segundos\n> !cerrar 5 minutos\n> !cerrar 1 hora' })
    return
  }

  let tiempoTexto = text.toLowerCase()
  let tiempoMs

  if (tiempoTexto.includes("segundo")) {
    let segundos = parseInt(args[0])
    if (isNaN(segundos) || segundos <= 0) {
      await conn.sendMessage(m.chat, { text: '୨ৎ *Ingresa un número válido de segundos.*' })
      return
    }
    tiempoMs = segundos * 1000

  } else if (tiempoTexto.includes("minuto")) {
    let minutos = parseInt(args[0])
    if (isNaN(minutos) || minutos <= 0) {
      await conn.sendMessage(m.chat, { text: '୨ৎ *Ingresa un número válido de minutos.*' })
      return
    }
    tiempoMs = minutos * 60 * 1000

  } else if (tiempoTexto.includes("hora")) {
    let horas = parseInt(args[0])
    if (isNaN(horas) || horas <= 0) {
      await conn.sendMessage(m.chat, { text: '୨ৎ *Ingresa un número válido de horas.*' })
      return
    }
    tiempoMs = horas * 60 * 60 * 1000

  } else {
    await conn.sendMessage(m.chat, { text: '𐙚 *Debes especificar segundos, minutos u horas.*' })
    return
  }

  await conn.groupSettingUpdate(m.chat, 'announcement')
  await conn.sendMessage(m.chat, {
    text: `୨ৎ *El grupo se ha cerrado por ${args[0]} ${tiempoTexto.includes("segundo") ? "segundo(s)" : tiempoTexto.includes("minuto") ? "minuto(s)" : "hora(s)"}.*\n\n> Solo los administradores podrán enviar mensajes durante este tiempo.`
  })

  await delay(tiempoMs)

  await conn.groupSettingUpdate(m.chat, 'not_announcement')
  await conn.sendMessage(m.chat, { text: '𐙚 *¡El grupo vuelve a estar abierto!*\n> Todos los miembros ya pueden enviar mensajes.' })
}

handler.help = ['cerrar <número> segundos/minutos/horas']
handler.tags = ['grupos']
handler.command = ['cerrar']
handler.group = true
handler.admin = true

export default handler
