import fs from 'fs'
import path from 'path'

const RAIZ = path.join(process.cwd(), 'plugins')

function listarPlugins(dir = RAIZ, base = '', out = []) {
    let entradas = []

    try {
        entradas = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
        return out
    }

    for (const e of entradas) {
        if (e.name.startsWith('.')) continue

        const rel = base ? `${base}/${e.name}` : e.name

        if (e.isDirectory()) {
            listarPlugins(path.join(dir, e.name), rel, out)
        } else if (e.name.endsWith('.js')) {
            out.push(rel)
        }
    }

    return out
}

let handler = async (m, { conn }) => {
    try {
        await m.react('👁️')

        const files = listarPlugins()

        let response = `୨ৎ *JENNIE'S WORLD • ANÁLISIS DE PLUGINS*\n\n`
        response += `Iniciando el análisis de los archivos del sistema...\n\n`
        response += `📂 *Plugins detectados:* ${files.length}\n`
        response += `━━━━━━━━━━━━━━━━━━━\n\n`

        let hasErrors = false
        let errorCount = 0

        for (const file of files) {
            try {
                await import(path.join(RAIZ, file))
            } catch (error) {
                hasErrors = true
                errorCount++

                const stackLines = String(error.stack || '').split('\n')
                const errorLineMatch = stackLines[0]?.match(/:(\d+):\d+/)
                const errorLine = errorLineMatch ? errorLineMatch[1] : 'Desconocida'

                response += `⚠️ *Error detectado*\n`
                response += `📁 Archivo: *${file}*\n`
                response += `📝 Motivo: *${error.message || error}*\n`
                response += `📍 Línea: *${errorLine}*\n`
                response += `━━━━━━━━━━━━━━━━━━━\n\n`
            }
        }

        if (!hasErrors) {
            response += `✨ *Análisis completado.*\n`
            response += `୨ৎ No se detectaron errores de carga en los plugins.\n`
        } else {
            response += `⚠️ *Resumen del análisis*\n`
            response += `❌ Errores detectados: *${errorCount}*\n`
            response += `📂 Archivos analizados: *${files.length}*\n`
            response += `୨ৎ Revisa los archivos señalados.\n`
        }

        await m.reply(response)
        await m.react(hasErrors ? '⚠️' : '✔️')

    } catch (err) {
        await m.react('💀')
        await m.reply(
            `୨ৎ *JENNIE'S WORLD • ERROR INTERNO*\n\n` +
            `📝 Error: *${err.message}*`
        )
    }
}

handler.command = ['detectarsyntax', 'detectar', 'checksyntax']
handler.help = ['detectarsyntax']
handler.tags = ['owner']

export default handler