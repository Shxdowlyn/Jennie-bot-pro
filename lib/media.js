
import { spawn } from 'child_process'
import { promises as fs } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'

const USER_AGENT = "JennieBot/1.0"
const TIMEOUT_MS = 9000
const TIMEOUT_DESCARGA_MS = 20000

const PREFIJO = '[jennie-media]'
const registrar = (...a) => console.log(PREFIJO, ...a)
const advertir = (...a) => console.warn(PREFIJO, ...a)

const API_KEY = process.env.JENNIE_GIPHY_API_KEY || ''
const MODO_URL = process.env.JENNIE_GIF_URL_MODE === '1'

let _fetch = null

async function obtenerFetch() {
  if (_fetch) return _fetch

  if (typeof globalThis.fetch === 'function') {
    _fetch = globalThis.fetch.bind(globalThis)
    return _fetch
  }

  try {
    const mod = await import('node-fetch')
    _fetch = mod.default || mod
    advertir('Usando node-fetch')
    return _fetch
  } catch {}

  try {
    const { fetch: f } = await import('undici')
    _fetch = f
    advertir('Usando undici')
    return _fetch
  } catch {}

  throw new Error('Necesitas Node 18+ o instalar node-fetch.')
}

const REACCIONES = {
  hi: 'hello wave',
  hola: 'hello wave',
  wave: 'hello wave',
  gif: 'funny reaction',
  hug: 'friendly hug',
  cuddle: 'cute hug',
  pat: 'head pat',
  happy: 'happy',
  laugh: 'laughing',
  dance: 'dancing',
  smile: 'smile',
  cry: 'crying',
  sad: 'sad',
  sleep: 'sleeping',
  wink: 'wink',
  pout: 'pout',
  bite: 'playful bite',
  poke: 'poke',
  tickle: 'tickle',
  stare: 'stare',
  yawn: 'yawn',
  feed: 'feeding',
  sip: 'drinking',
  nom: 'eating',
  punch: 'cartoon punch',
  slap: 'cartoon slap',
  love: 'love heart'
}

export const reaccionesDisponibles = Object.keys(REACCIONES)

async function pedirJson(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)

  try {
    const hacerFetch = await obtenerFetch()
    const res = await hacerFetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json'
      },
      signal: ctrl.signal
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export const proveedores = {
  async giphy(reaccion) {
    if (!API_KEY) {
      throw new Error('Falta configurar JENNIE_GIPHY_API_KEY')
    }

    const tag = REACCIONES[String(reaccion).toLowerCase()]
    if (!tag) return null

    const url = new URL('https://api.giphy.com/v1/gifs/random')
    url.searchParams.set('api_key', API_KEY)
    url.searchParams.set('tag', tag)
    url.searchParams.set('rating', 'g')

    const j = await pedirJson(url.toString())
    const gif = j?.data?.images?.original?.url

    return gif
      ? {
          url: gif,
          proveedor: 'GIPHY'
        }
      : null
  }
}

function obtenerClave(reaccion) {
  const clave = String(reaccion || '').toLowerCase().trim()
  if (!REACCIONES[clave]) {
    throw new Error(`Reacción no disponible: ${clave}`)
  }
  return clave
}

export async function obtenerMedia(reaccion) {
  const clave = obtenerClave(reaccion)
  const media = await proveedores.giphy(clave)

  if (media?.url) return media
  throw new Error(`No se encontró un GIF para "${clave}"`)
}

async function descargarCrudo(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_DESCARGA_MS)

  try {
    const hacerFetch = await obtenerFetch()
    const res = await hacerFetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: ctrl.signal
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const buffer = Buffer.from(await res.arrayBuffer())

    return {
      buffer,
      tipo: res.headers.get('content-type') || ''
    }
  } finally {
    clearTimeout(timer)
  }
}

export function esMediaValida(buffer) {
  if (!buffer || buffer.length < 512) return false

  const ascii = buffer.subarray(0, 12).toString('ascii')

  if (ascii.startsWith('GIF8')) return 'gif'
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP') return 'webp'
  if (ascii.slice(4, 8) === 'ftyp') return 'mp4'
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return 'jpg'
  if (buffer[0] === 0x89 && ascii.slice(1, 4) === 'PNG') return 'png'

  return false
}

let rutaFfmpeg = null
let ffmpegFunciona = null

function probarFfmpeg(ruta) {
  return new Promise((resolve) => {
    let salida = ''
    let proc

    try {
      proc = spawn(ruta, ['-version'])
    } catch {
      return resolve(null)
    }

    proc.stdout?.on('data', (d) => {
      salida += d.toString()
    })

    proc.on('error', () => resolve(null))

    proc.on('close', (code) => {
      if (code === 0) {
        resolve((salida.match(/ffmpeg version (\S+)/) || [])[1] || 'ok')
      } else {
        resolve(null)
      }
    })
  })
}

async function candidatosFfmpeg() {
  const lista = []

  if (process.env.JENNIE_FFMPEG) {
    lista.push(process.env.JENNIE_FFMPEG)
  }

  try {
    const mod = await import('@ffmpeg-installer/ffmpeg')
    const p = mod?.default?.path || mod?.path
    if (p) lista.push(p)
  } catch {}

  lista.push('ffmpeg')

  return [...new Set(lista)]
}

async function resolverFfmpeg() {
  if (rutaFfmpeg) return rutaFfmpeg

  for (const candidato of await candidatosFfmpeg()) {
    let version = await probarFfmpeg(candidato)

    if (!version && candidato !== 'ffmpeg') {
      try {
        const st = await fs.stat(candidato)

        if (!(st.mode & 0o111)) {
          await fs.chmod(candidato, st.mode | 0o755)
          version = await probarFfmpeg(candidato)

          if (version) {
            registrar('Permiso de ejecución aplicado:', candidato)
          }
        }
      } catch {}
    }

    if (version) {
      rutaFfmpeg = candidato
      registrar('FFmpeg disponible:', candidato, version)
      return rutaFfmpeg
    }

    advertir('FFmpeg no ejecutable:', candidato)
  }

  advertir('No hay FFmpeg disponible.')
  return null
}

export async function comprobarFfmpeg() {
  if (ffmpegFunciona !== null) return ffmpegFunciona

  const ruta = await resolverFfmpeg()
  ffmpegFunciona = ruta ? await probarFfmpeg(ruta) : null

  if (!ffmpegFunciona) {
    advertir('Los GIF se enviarán sin convertir.')
  }

  return ffmpegFunciona
}

function ejecutarFfmpeg(entrada, salida) {
  return new Promise((resolve, reject) => {
    const proc = spawn(rutaFfmpeg, [
      '-y',
      '-i', entrada,
      '-movflags', 'faststart',
      '-pix_fmt', 'yuv420p',
      '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-an',
      salida
    ])

    proc.on('error', reject)

    proc.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`FFmpeg terminó con código ${code}`))
      }
    })
  })
}

export async function gifAMp4(buffer) {
  const ruta = await resolverFfmpeg()

  if (!ruta) {
    throw new Error('FFmpeg no está disponible.')
  }

  const base = join(
    tmpdir(),
    `jennie-media-${Date.now()}-${Math.random().toString(36).slice(2)}`
  )

  const entrada = `${base}.gif`
  const salida = `${base}.mp4`

  try {
    await fs.writeFile(entrada, buffer)
    await ejecutarFfmpeg(entrada, salida)
    return await fs.readFile(salida)
  } finally {
    await fs.unlink(entrada).catch(() => {})
    await fs.unlink(salida).catch(() => {})
  }
}

export async function descargarMedia(url) {
  const { buffer } = await descargarCrudo(url)
  const formato = esMediaValida(buffer)

  if (!formato) {
    throw new Error('El archivo no es una imagen o video válido.')
  }

  if (formato === 'gif') {
    return gifAMp4(buffer)
  }

  return buffer
}

export async function descargarReaccion(reaccion) {
  const clave = obtenerClave(reaccion)
  const media = await obtenerMedia(clave)
  const { buffer } = await descargarCrudo(media.url)

  const formato = esMediaValida(buffer)

  if (!formato) {
    throw new Error('La respuesta no es una imagen o video válido.')
  }

  const video = formato === 'gif'
    ? await gifAMp4(buffer)
    : buffer

  registrar(`${clave} ← ${media.proveedor}`)

  return {
    video,
    proveedor: media.proveedor,
    url: media.url
  }
}

export async function enviarReaccion(conn, m, {
  reaccion,
  caption = '',
  mentions = []
} = {}) {
  const clave = obtenerClave(reaccion)
  const media = await obtenerMedia(clave)
  const { buffer } = await descargarCrudo(media.url)

  const formato = esMediaValida(buffer)

  if (!formato) {
    throw new Error('El archivo recibido no es válido.')
  }

  const puedeConvertir = !MODO_URL && Boolean(await comprobarFfmpeg())

  if (formato === 'gif' && puedeConvertir) {
    try {
      const video = await gifAMp4(buffer)

      registrar(`Enviando ${clave} como video.`)

      try {
        return await conn.sendMessage(
          m.chat,
          {
            video,
            gifPlayback: true,
            mimetype: 'video/mp4',
            caption,
            mentions
          },
          { quoted: m }
        )
      } catch (e) {
        advertir(`No se pudo enviar como video: ${e.message}`)
      }
    } catch (e) {
      advertir(`No se pudo convertir el GIF: ${e.message}`)
    }
  }

  if (formato === 'mp4') {
    return await conn.sendMessage(
      m.chat,
      {
        video: buffer,
        gifPlayback: true,
        mimetype: 'video/mp4',
        caption,
        mentions
      },
      { quoted: m }
    )
  }

  if (formato === 'jpg' || formato === 'png' || formato === 'webp') {
    const mime = formato === 'png'
      ? 'image/png'
      : formato === 'jpg'
        ? 'image/jpeg'
        : 'image/webp'

    return await conn.sendMessage(
      m.chat,
      {
        image: buffer,
        mimetype: mime,
        caption,
        mentions
      },
      { quoted: m }
    )
  }

  registrar(`Enviando ${clave} como GIF.`)

  return await conn.sendMessage(
    m.chat,
    {
      image: buffer,
      mimetype: 'image/gif',
      caption,
      mentions
    },
    { quoted: m }
  )
}

export async function diagnosticar(acciones = ['hola', 'gif', 'hug', 'wave', 'dance']) {
  const lineas = []
  const detalle = []
  let fallos = 0

  lineas.push(`🖥️ *Node:* ${process.version}`)

  try {
    await obtenerFetch()
    lineas.push('🌐 *Fetch:* disponible ✅')
  } catch (e) {
    lineas.push(`🌐 *Fetch:* ❌ ${e.message}`)
    fallos++
  }

  if (!API_KEY) {
    lineas.push('🔑 *GIPHY:* falta configurar la API Key ❌')
    fallos++
  } else {
    lineas.push('🔑 *GIPHY:* API Key configurada ✅')
  }

  const ff = await comprobarFfmpeg()

  lineas.push(
    `🎞️ *FFmpeg:* ${ff ? '✅ ' + ff : '❌ no disponible; se enviarán GIF sin convertir'}`
  )

  lineas.push(
    `🔧 *Modo:* ${MODO_URL ? 'sin conversión' : 'con conversión MP4'}`
  )

  lineas.push('')
  lineas.push('*Reacciones:*')

  for (const accion of acciones) {
    try {
      const media = await obtenerMedia(accion)
      detalle.push(`✅ ${accion} → ${media.proveedor}`)
    } catch (e) {
      fallos++
      detalle.push(`❌ ${accion} → ${e.message.slice(0, 70)}`)
    }
  }

  lineas.push(...detalle)

  return {
    texto: lineas.join('\n'),
    fallos,
    acciones: acciones.length
  }
}

export default {
  obtenerMedia,
  descargarMedia,
  descargarReaccion,
  enviarReaccion,
  gifAMp4,
  esMediaValida,
  proveedores,
  reaccionesDisponibles,
  diagnosticar,
  comprobarFfmpeg
}
