
import { exec } from 'child_process'
import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, isOwner }) => {
  try {
    if (!isOwner) {
      return conn.reply(
        m.chat,
        '୨ৎ Este comando está reservado para el propietario.',
        m
      )
    }

    await m.react('୨ৎ')

    exec('df -h / && df -i /', (err, stdout) => {
      if (err) {
        return conn.reply(
          m.chat,
          '⚠️ Error al revisar el espacio del disco.',
          m
        )
      }

      conn.reply(
        m.chat,
        `୨ৎ *JENNIE'S WORLD — ESTADO DEL SERVIDOR*\n\n${stdout}`,
        m
      )
    })

    const tempPath = path.resolve('./tmp')

    if (fs.existsSync(tempPath) && fs.statSync(tempPath).isDirectory()) {
      const files = fs.readdirSync(tempPath)

      for (const file of files) {
        const filePath = path.join(tempPath, file)

        fs.rmSync(filePath, {
          recursive: true,
          force: true
        })
      }

      await conn.reply(
        m.chat,
        '♡ Carpeta temporal del proyecto limpiada correctamente.',
        m
      )
    } else {
      await conn.reply(
        m.chat,
        '୨ৎ No se encontró la carpeta ./tmp.',
        m
      )
    }

  } catch (e) {
    console.error('JENNIES WORLD CLEANUP ERROR:', e)

    await conn.reply(
      m.chat,
      '⚠️ Se produjo un error al revisar o limpiar el espacio:\n' + e.message,
      m
    )
  }
}

handler.help = ['limpiar']
handler.tags = ['owner']
handler.command = ['limpiar', 'checkspace']

export default handler
