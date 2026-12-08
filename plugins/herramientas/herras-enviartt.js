
/**
 * ENVIARTT - JENNIE WORLD
 * Descarga TikToks y los publica en el canal oficial.
 * Comandos: #enviartt, #sendtt
 * Solo owners.
 */

const CANAL_JID = 'https://whatsapp.com/channel/0029VbDnvbMGZNCn9QInkB24'

// ─── MENSAJES ─────────────────────────────

const sendCtx = async (conn, m, text, isError = false) => {
    try {
        const thumb = await global.getBannerThumb()
        const ctx = global.getNewsletterCtx(
            thumb,
            (isError ? '✦ ERROR | ' : '✧ JENNIE | ') + (global.botName || 'Jennie'),
            isError ? 'Sistema de publicación' : 'Jennie World'
        )

        return conn.sendMessage(
            m.chat,
            { text, contextInfo: ctx },
            { quoted: m }
        )
    } catch {
        return conn.sendMessage(
            m.chat,
            { text },
            { quoted: m }
        )
    }
}

// ─── DESCARGA TIKTOK ──────────────────────

const downloadTikTok = async (url) => {
    let autor = 'Desconocido'
    let titulo = ''

    const apis = [
        async () => {
            const r = await fetch(
                'https://www.tikwm.com/api/?url=' + encodeURIComponent(url)
            )
            const j = await r.json()

            if (j?.code !== 0) throw new Error('Tikwm error')

            autor = j.data?.author?.unique_id || autor
            titulo = j.data?.title || titulo

            return j.data?.play || j.data?.wmplay
        },
        async () => {
            const r = await fetch(
                'https://rest.alyabotpe.xyz/dl/tiktok?url=' +
                encodeURIComponent(url) + '&key=Duarte-zz12'
            )
            const j = await r.json()

            if (!j?.status) throw new Error('AlyaBot error')

            autor = j.data?.author || j.data?.username || autor
            titulo = j.data?.title || j.data?.desc || titulo

            return j.data?.download || j.data?.dl || j.data?.url
        },
        async () => {
            const r = await fetch(
                'https://api.giftedtech.co.ke/api/download/tiktok?apikey=Fedex&url=' +
                encodeURIComponent(url)
            )
            const j = await r.json()
            const d = j?.result || j?.data

            if (!d) throw new Error('GiftedTech error')

            autor = d.author || d.username || autor
            titulo = d.title || d.desc || titulo

            return d.video?.noWatermark ||
                   d.video?.watermark ||
                   d.download?.url ||
                   d.url
        }
    ]

    for (const api of apis) {
        try {
            const link = await api()

            if (link && String(link).startsWith('http')) {
                return { videoUrl: link, autor, titulo }
            }
        } catch (e) {
            console.log('[JENNIE-TT] API falló:', e.message)
        }
    }

    throw new Error('No se pudo descargar el TikTok.')
}

// ─── HANDLER ──────────────────────────────

const handler = async (m, { conn, args }) => {
    const url = args[0] || (m.quoted?.text || '').trim()

    if (!url || !/tiktok\.com/i.test(url)) {
        return sendCtx(conn, m,
            '╭━━━〔 ✦ JENNIE WORLD ✦ 〕━━━╮\n' +
            '┃\n' +
            '┃  ❖  SISTEMA DE PUBLICACIÓN\n' +
            '┃\n' +
            '┃  Se necesita un enlace válido\n' +
            '┃  de TikTok para continuar.\n' +
            '┃\n' +
            '┣━━━━━━━━━━━━━━━━━━━━\n' +
            '┃  COMANDOS DISPONIBLES\n' +
            '┃\n' +
            '┃  ▸ #enviartt <link>\n' +
            '┃  ▸ #sendtt <link>\n' +
            '┃\n' +
            '┃  También puedes responder a un\n' +
            '┃  mensaje que contenga el enlace.\n' +
            '┃\n' +
            '╰━━━━━━━━━━━━━━━━━━━━╯'
        )
    }

    if (!CANAL_JID || CANAL_JID === 'PON_AQUI_EL_JID_DEL_CANAL') {
        return sendCtx(conn, m,
            '╭━━〔 CONFIGURACIÓN 〕━━╮\n' +
            '┃\n' +
            '┃  El canal todavía no está\n' +
            '┃  configurado en Jennie World.\n' +
            '┃\n' +
            '┃  Actualiza la variable CANAL_JID.\n' +
            '┃\n' +
            '╰━━━━━━━━━━━━━━━━━━━━╯'
        )
    }

    await m.react('⏳')

    try {
        const canalNombre = global.newsletterName || 'Jennie World'

        const { videoUrl, autor, titulo } = await downloadTikTok(url)

        await m.react('⬇️')

        const caption =
            '╭━━━〔 ✦ JENNIE WORLD ✦ 〕━━━╮\n' +
            '┃\n' +
            '┃  ' + (titulo || 'TikTok') + '\n' +
            '┃  ❖ PUBLICADO POR: Jennie\n' +
            '┃\n' +
            '┣━━━━━━━━━━━━━━━━━━━━\n' +
            '┃       𝑱𝑬𝑵𝑵𝑰𝑬 𝑾𝑶𝑹𝑳𝑫\n' +
            '┃       OFFICIAL CHANNEL\n' +
            '╰━━━━━━━━━━━━━━━━━━━━╯'

        const sent = await conn.sendMessage(m.chat, {
            video: { url: videoUrl },
            caption,
            mimetype: 'video/mp4'
        }, { quoted: m })

        await m.react('📤')

        await conn.forwardMessage(CANAL_JID, sent, { force: true })

        await m.react('✅')

        return sendCtx(conn, m,
            '╭━━━〔 ✦ PUBLICACIÓN EXITOSA ✦ 〕━━━╮\n' +
            '┃\n' +
            '┃  El video fue enviado correctamente.\n' +
            '┃\n' +
            '┣━━━━━━━━━━━━━━━━━━━━\n' +
            '┃  ❖ CANAL: ' + canalNombre + '\n' +
            '┃  ❖ CREADOR: @' + autor + '\n' +
            '┃  ❖ TÍTULO: ' + (titulo || 'Sin título') + '\n' +
            '┃\n' +
            '┣━━━━━━━━━━━━━━━━━━━━\n' +
            '┃  ESTADO: COMPLETADO\n' +
            '┃  SISTEMA: JENNIE WORLD\n' +
            '┃\n' +
            '╰━━━━━━━━━━━━━━━━━━━━╯'
        )

    } catch (e) {
        console.error('[JENNIE-TT ERROR]', e)
        await m.react('❌')

        return sendCtx(conn, m,
            '╭━━━〔 ✦ ERROR DEL SISTEMA ✦ 〕━━━╮\n' +
            '┃\n' +
            '┃  No se pudo completar la publicación.\n' +
            '┃\n' +
            '┣━━━━━━━━━━━━━━━━━━━━\n' +
            '┃  ❖ DETALLE:\n' +
            '┃  ' + (e.message || String(e)) + '\n' +
            '┃\n' +
            '┃  Revisa la conexión y los permisos\n' +
            '┃  del canal antes de volver a intentar.\n' +
            '┃\n' +
            '╰━━━━━━━━━━━━━━━━━━━━╯',
            true
        )
    }
}

handler.command = ['enviartt', 'sendtt']
handler.owner = true

export default handler
