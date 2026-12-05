import { promises as fs, existsSync } from 'fs'
import path from 'path'

var handler = async (m, { conn }) => {
  if (global.conn.user.jid !== conn.user.jid) {
    return conn.reply(
      m.chat,
      `୨ৎ Este comando solo puede utilizarse desde el número principal del bot.`,
      m
    )
  }

  await conn.reply(
    m.chat,
    `୨ৎ Iniciando la limpieza de archivos de sesión de JENNIE'S WORLD. Se conservará creds.json...`,
    m
  )

  await m.react('🕓')

  const sessionPath = './Sessions/Principal/'

  try {
    if (!existsSync(sessionPath)) {
      return conn.reply(
        m.chat,
        `La carpeta de sesiones no existe o está vacía.`,
        m
      )
    }

    const files = await fs.readdir(sessionPath)
    let deletedCount = 0

    for (const file of files) {
      if (file !== 'creds.json') {
        const filePath = path.join(sessionPath, file)

        await fs.rm(filePath, {
          recursive: true,
          force: true
        })

        deletedCount++
      }
    }

    if (deletedCount === 0) {
      await conn.reply(
        m.chat,
        `No había archivos para eliminar. creds.json permanece intacto.`,
        m
      )
    } else {
      await m.react('✅')

      await conn.reply(
        m.chat,
        `୨ৎ *JENNIE'S WORLD • LIMPIEZA COMPLETADA*\n\n` +
        `Archivos y carpetas eliminados: ${deletedCount}\n` +
        `creds.json: conservado correctamente.`,
        m
      )
    }

  } catch (error) {
    console.error('Error limpiando sesiones:', error)

    await m.react('⚠️')
    await conn.reply(
      m.chat,
      `Ocurrió un error durante la limpieza:\n${error.message}`,
      m
    )
  }
}

handler.help = ['dsowner']
handler.tags = ['owner']
handler.command = ['delai', 'dsowner', 'clearallsession']
handler.rowner = true

export default handler