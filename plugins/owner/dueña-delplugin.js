import fs from 'fs/promises'
import fsSync from 'fs'
import path from 'path'

const RAIZ = path.join(process.cwd(), 'plugins')

function buscarPlugins(nombreArchivo, dir = RAIZ, base = '', out = []) {
    let entradas = []

    try {
        entradas = fsSync.readdirSync(dir, { withFileTypes: true })
    } catch {
        return out
    }

    for (const e of entradas) {
        if (e.name.startsWith('.')) continue

        const rel = base ? `${base}/${e.name}` : e.name

        if (e.isDirectory()) {
            buscarPlugins(nombreArchivo, path.join(dir, e.name), rel, out)
        } else if (e.name === nombreArchivo) {
            out.push(rel)
        }
    }

    return out
}

let handler = async (m, { text, usedPrefix, command }) => {
    if (!text) {
        return m.reply(
            `୨ৎ Indica el nombre del plugin que deseas eliminar.\n\n` +
            `▸ Ejemplos:\n` +
            `• *${usedPrefix}${command} fun-top* (busca en todas las carpetas)\n` +
            `• *${usedPrefix}${command} fun/fun-top* (ruta completa)`
        )
    }

    const limpio = text.trim()
        .replace(/\\/g, '/')
        .replace(/^plugins\//i, '')
        .replace(/^\.\//, '')

    if (!limpio || limpio.includes('..') || path.isAbsolute(limpio)) {
        return m.reply('୨ৎ Ruta inválida. Solo se permiten nombres o rutas dentro de plugins/.')
    }

    const nombrePlugin = limpio.endsWith('.js') ? limpio : `${limpio}.js`
    let relativo = limpio.includes('/') ? nombrePlugin : null

    if (!relativo) {
        const encontrados = buscarPlugins(nombrePlugin)

        if (encontrados.length === 0) {
            return m.reply(`No se encontró el plugin "${nombrePlugin}" dentro de plugins/.`)
        }

        if (encontrados.length > 1) {
            return m.reply(
                `୨ৎ Se encontraron varios plugins con ese nombre:\n` +
                `${encontrados.map(r => `▸ ${r}`).join('\n')}\n\n` +
                `Indica la carpeta correspondiente. Ejemplo:\n` +
                `*${usedPrefix}${command} ${encontrados[0]}*`
            )
        }

        relativo = encontrados[0]
    }

    const ruta = path.resolve(RAIZ, relativo)

    if (ruta !== RAIZ && !ruta.startsWith(RAIZ + path.sep)) {
        return m.reply('Ruta inválida.')
    }

    try {
        await fs.access(ruta, fsSync.constants.F_OK)
        await fs.unlink(ruta)

        m.reply(`୨ৎ Plugin eliminado correctamente:\nplugins/${relativo}`)
    } catch (error) {
        if (error.code === 'ENOENT') {
            return m.reply(`No se encontró el plugin en la ruta:\nplugins/${relativo}`)
        }

        m.reply(`Ocurrió un error al eliminar el plugin: ${error.message}`)
    }
}

handler.help = ['delplugin', 'removeplugin']
handler.tags = ['owner']
handler.command = ['delplugin', 'removeplugin']
handler.owner = true

export default handler