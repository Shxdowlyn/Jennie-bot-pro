import { execSync } from 'child_process'

var handler = async (m, { conn, text, usedPrefix, command, isMods }) => {
  if (!isMods) return

  await m.react('🕒')

  const isForce = text && (
    text.includes('-f') ||
    text.includes('force') ||
    text.includes('reset')
  )

  try {
    if (isForce) {
      try {
        execSync('git reset --hard HEAD')
      } catch (e) {
        console.warn('[JENNIE UPDATE reset warning]:', e.message)
      }
    }

    const stdout = execSync(
      'git pull' + (m.fromMe && text && !isForce ? ' ' + text : '')
    )

    let messager = stdout.toString()

    if (
      messager.includes('Already up to date.') ||
      messager.includes('Ya está cargada la actualización.')
    ) {
      messager = `୨ৎ JENNIE'S WORLD ya está actualizado a la última versión.`
    } else if (
      messager.includes('Updating') ||
      messager.includes('Actualizando.')
    ) {
      messager =
        `୨ৎ *JENNIE'S WORLD • ACTUALIZACIÓN COMPLETADA*\n\n` +
        stdout.toString()
    }

    await m.react('✔️')

    await conn.sendMessage(
      m.chat,
      { text: messager },
      { quoted: m }
    )

  } catch (error) {
    try {
      const status = execSync('git status --porcelain')

      if (status.length > 0) {
        const conflictedFiles = status
          .toString()
          .split('\n')
          .filter(line => line.trim() !== '')
          .map(line => {
            if (
              line.includes('.npm/') ||
              line.includes('.cache/') ||
              line.includes('tmp/') ||
              line.includes('database.json') ||
              line.includes('sessions/Principal/') ||
              line.includes('npm-debug.log')
            ) {
              return null
            }

            return '*→ ' + line.slice(3) + '*'
          })
          .filter(Boolean)

        if (conflictedFiles.length > 0) {
          const errorMessage =
            `୨ৎ *JENNIE'S WORLD • ACTUALIZACIÓN CANCELADA*\n\n` +
            `Se encontraron cambios locales que pueden entrar en conflicto con la actualización:\n\n` +
            `${conflictedFiles.join('\n')}\n\n` +
            `Para sobrescribir los cambios locales y actualizar, utiliza:\n` +
            `*${usedPrefix + command} force*`

          await conn.sendMessage(
            m.chat,
            { text: errorMessage },
            { quoted: m }
          )

          await m.react('✖️')
          return
        }
      }

      await m.react('⚠️')

      await conn.sendMessage(
        m.chat,
        {
          text:
            `୨ৎ *JENNIE'S WORLD • ERROR DE ACTUALIZACIÓN*\n\n` +
            `No se pudo completar la actualización.\n\n` +
            `Detalle: ${error.message || 'Error desconocido.'}`
        },
        { quoted: m }
      )

    } catch (statusError) {
      console.error(statusError)

      await conn.sendMessage(
        m.chat,
        {
          text:
            `୨ৎ Ocurrió un error al comprobar el estado del repositorio.\n\n` +
            `Detalle: ${statusError.message || 'Error desconocido.'}`
        },
        { quoted: m }
      )
    }
  }
}

handler.help = ['update']
handler.tags = ['owner']
handler.command = ['update', 'fix', 'actualizar']

export default handler