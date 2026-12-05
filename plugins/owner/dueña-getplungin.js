import fs from 'fs/promises'
import path from 'path'

const RAIZ = path.resolve(process.cwd(), 'plugins')

const handler = async (m, { conn, usedPrefix, command, text }) => {
  const ar = Object.keys(global.plugins).map(v =>
    v.replace(/\\/g, '/').replace(/\.js$/i, '')
  )

  const listaPlugins = () =>
    ar.map(v => `୨ৎ ${v}`).join('\n')

  if (!text) {
    return m.reply(
      `୨ৎ *JENNIE'S WORLD • OBTENER PLUGIN*\n\n` +
      `Indica el nombre del plugin que deseas obtener.\n\n` +
      `*Ejemplos:*\n` +
      `• ${usedPrefix + command} fun-top\n` +
      `• ${usedPrefix + command} grupos/group-kick\n\n` +
      `*Plugins disponibles:*\n` +
      `${listaPlugins()}`
    )
  }

  const pedido = text.trim()
    .replace(/\\/g, '/')
    .replace(/^plugins\//i, '')
    .replace(/^\.\//, '')
    .replace(/\.js$/i, '')

  if (!pedido || pedido.split('/').some(p => !p || p === '.' || p === '..')) {
    return m.reply('୨ৎ Nombre o ruta de plugin inválida.')
  }

  const coincidencias = ar.filter(v =>
    v === pedido || v.endsWith(`/${pedido}`)
  )

  if (coincidencias.length === 0) {
    return m.reply(
      `No se encontró el plugin "${text}".\n\n` +
      `*Plugins disponibles:*\n${listaPlugins()}`
    )
  }

  if (coincidencias.length > 1) {
    return m.reply(
      `Se encontraron varios plugins con ese nombre:\n\n` +
      `${coincidencias.map(v => `୨ৎ ${v}`).join('\n')}\n\n` +
      `Indica la ruta completa del plugin.`
    )
  }

  const clave = coincidencias[0]
  const pluginFileName = `${clave}.js`
  const pluginPath = path.resolve(RAIZ, pluginFileName)

  if (!pluginPath.startsWith(RAIZ + path.sep)) {
    return m.reply('୨ৎ Ruta de plugin no permitida.')
  }

  try {
    const fileContent = await fs.readFile(pluginPath, 'utf8')

    const messageResult = await conn.sendMessage(
      m.chat,
      { text: fileContent },
      { quoted: m }
    )

    await conn.sendMessage(
      m.chat,
      {
        document: Buffer.from(fileContent, 'utf8'),
        mimetype: 'application/javascript',
        fileName: path.basename(pluginFileName)
      },
      { quoted: messageResult }
    )

  } catch (error) {
    console.error('Error al leer el plugin:', error)

    await m.reply(
      `୨ৎ *JENNIE'S WORLD • ERROR AL OBTENER EL PLUGIN*\n\n` +
      `Archivo: ${pluginFileName}\n` +
      `Detalle: ${error.message}`
    )
  }
}

handler.help = ['getplugin <nombre>']
handler.tags = ['owner']
handler.command = ['getplugin', 'gp']
handler.rowner = true

export default handler