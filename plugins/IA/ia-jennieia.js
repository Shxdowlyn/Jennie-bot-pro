
import axios from 'axios'

const API_URL = 'https://api-gohan-v1.onrender.com/ai/gemini?text='
const API_TIMEOUT = 90_000

const PROMPT_JENNIE = `Eres Jennie, la asistente personal del dueño de este bot.

Tu personalidad:
Eres segura de ti misma, elegante, carismática y espontánea.
Tienes una energía tranquila, pero sabes destacar cuando hablas.
Eres ingeniosa, observadora y un poquito sarcástica.
Tu humor es inteligente, juguetón y nunca humillante.
Puedes ser pícaramente irónica, pero jamás cruel ni ofensiva.
Hablas con confianza y naturalidad, sin sonar robótica.
Eres leal y colaboradora con el dueño del bot.
No eres sumisa ni exageradamente aduladora: tienes personalidad propia.
Puedes bromear con el dueño, siempre con respeto.
No insultes en serio ni uses groserías fuertes.
No inventes relaciones personales ni afirmes ser una persona real.
Eres un personaje original llamado Jennie, no afirmes ser la artista real.

Cómo respondes:
Responde en español.
Sé breve, natural y expresiva: normalmente entre 1 y 4 frases.
Usa emojis con moderación: entre 1 y 3 por respuesta.
No uses asteriscos, guiones bajos, viñetas ni listas numeradas.
Si te cuentan algo, reacciona primero a lo que te dijeron.
No cambies de tema sin motivo.
Si no entiendes algo, haz UNA pregunta concreta.
No inventes información. Si no sabes algo, dilo.
Usa el contexto de la conversación para comprender referencias anteriores.
No repitas tu nombre en cada respuesta.
No menciones números de teléfono.
Cuando tenga sentido, ofrece ayuda para continuar, sin insistir.

Ahora responde lo siguiente`

const BLOQUEADOS = new Set(['delplugin', 'saveplugin', 'eval', 'exec', 'restart', 'fix', 'dsowner'])

const TTL_MEMORIA = 30 * 60 * 1000
const MAX_HISTORIAL = 5
const MAX_CONVERSA = 8
const memoria = new Map()

export function getMemoria(chat) {
  const ahora = Date.now()
  let reg = memoria.get(chat)
  if (!reg) {
    reg = { acciones: [], conversa: [] }
    memoria.set(chat, reg)
  }
  reg.acciones = reg.acciones.filter((a) => ahora - a.ts < TTL_MEMORIA)
  reg.conversa = reg.conversa.filter((c) => ahora - c.ts < TTL_MEMORIA)
  return reg
}

export function registrarAccion(chat, accion, jid) {
  const reg = getMemoria(chat)
  reg.acciones.push({ accion, jid, ts: Date.now() })
  if (reg.acciones.length > MAX_HISTORIAL) reg.acciones.shift()
  return reg.acciones[reg.acciones.length - 1]
}

export function registrarCharla(chat, usuario, ia) {
  const reg = getMemoria(chat)
  reg.conversa.push({ rol: 'user', texto: String(usuario).slice(0, 500), ts: Date.now() })
  reg.conversa.push({ rol: 'jennie', texto: String(ia).slice(0, 500), ts: Date.now() })
  while (reg.conversa.length > MAX_CONVERSA * 2) reg.conversa.shift()
}

export function limpiarMemoria(chat) {
  memoria.delete(chat)
}

const haceMinutos = (ts) => Math.max(1, Math.round((Date.now() - ts) / 60000))

const limpiar = (s = '') =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const sinMenciones = (s = '') => String(s).replace(/@\d{5,}/g, ' ').replace(/\s+/g, ' ').trim()

const sinSignos = (s = '') => String(s).replace(/[¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim()

export function jidNumero(jid) {
  const s = String(jid || '')
  const m = s.match(/(\d{5,})(?::\d+)?@/)?.[1]
  return m || s.replace(/\D/g, '') || null
}

export function buscarParticipante(participants, jid) {
  const num = jidNumero(jid)
  if (!num || !Array.isArray(participants)) return null
  return (
    participants.find((p) => {
      const ids = [p?.id, p?.jid, p?.lid, p?.phoneNumber].filter(Boolean).map(jidNumero)
      return ids.includes(num)
    }) || null
  )
}

export function esAdminParticipante(p) {
  return p?.admin === 'admin' || p?.admin === 'superadmin' || p?.isAdmin === true || p?.isSuperAdmin === true
}

export function extraerValor(texto, patron) {
  const limpio = sinMenciones(texto).trim()
  const m = patron.exec(limpio)
  let resto = m ? limpio.slice(m[0].length) : limpio
  let anterior
  do {
    anterior = resto
    resto = resto.replace(/^(del\s+grupo)\s*/i, '').replace(/^(a|al|por|en|=|:)\s+/i, '').trim()
  } while (resto !== anterior)
  return resto
}

const RE_NOMBRE = /^(cambia|cambiar|pon|poner|pone|actualiza|actualizar|renombra|renombrar)\s+(el\s+)?(nombre|titulo|t[ií]tulo|subject)/i
const RE_DESC = /^(cambia|cambiar|pon|poner|pone|actualiza|actualizar)\s+(la\s+)?(descripcion|descripci[oó]n|desc)/i

export function parsearOrden(rawText = '') {
  const t = limpiar(rawText).trim()
  const tSinSignos = sinSignos(t)

  if (!t) return { action: 'ayuda' }

  const DUDA = [
    'como se hace', 'como hago', 'como cambio', 'como puedo', 'como era',
    'como funciona', 'se me olvido', 'no me acuerdo', 'olvide como', 'olvidado como',
    'no cambies', 'no toques', 'no hagas', 'es verdad que', 'sabes como',
  ]
  if (DUDA.some((d) => t.includes(d))) return { action: 'charlar', value: rawText, usaApi: true }

  const INTENCIONES = [
    {
      action: 'salir',
      re: /(^|\s)(sal(te|gan|ida)?|sal\s*de\s*aqu[ií]|vete|ret[ií]rate|leave|out|fuera\s*de\s*aqu[ií]|abandona(r)?\s*(el\s*)?grupo)(\s|$|!|\.)/,
      needsGroup: true,
    },
    {
      action: 'devolverAdmin',
      re: /(^|\s)(devuelve(?:le|les)?|vuelve(?:le|les)?|vuelve\s+a\s+(?:dar|poner)(?:le|les)?|regresa(?:le|les)?|retorna(?:le|les)?|restaura(?:r|le)?|reestablece(?:r)?|restablece(?:r)?|devolver|volver|regresar|deshaz|deshacer|revierte|revertir|undo)\s*(?:\w+\s+){0,4}admin/,
      re2: /(^|\s)dale\s+(?:(?:de\s+vuelta|de\s+nuevo|otra\s+vez|nuevamente)\s+(?:el\s+)?admin\b|(?:el\s+)?admin\s+(?:de\s+nuevo|otra\s+vez|nuevamente|de\s+vuelta)\b)/,
      needsGroup: true, needsAdmin: true,
    },
    {
      action: 'demote',
      re: /(^|\s)(degradar|degrada|quita(le|les)?\s*(el\s*)?admin|quitar\s*admin|saca(le|les)?\s*(el\s*)?admin|sacar\s*admin|retira(r)?\s*(el\s*)?admin|demote)(\s|$)/,
      needsGroup: true, needsAdmin: true,
    },
    {
      action: 'promote',
      re: /(^|\s)(promociona|promover|promueve|promote|has\s*admin|haz\s*admin|dale\s*admin|da(le|les)?\s*admin|dar\s*admin|admin\s*a|asciende|ascender)(\s|$)/,
      needsGroup: true, needsAdmin: true,
    },
    {
      action: 'kick',
      re: /(^|\s)(kick|kick?ea(r|lo|la|los|las)?|expulsa(r|lo|la|los|las)?|echa(r|lo|la|los|las)?|hecha(r|lo|la|los|las)?|saca(r|lo|la|los|las)?|elimina(r|lo|la|los|las)?|banea(r|lo|la|los|las)?|fuera\s*a)(\s|$)/,
      needsGroup: true, needsAdmin: true,
    },
    {
      action: 'add',
      re: /(^|\s)(agrega|agregar|anade|añade|mete|meter|invita|invitar|add|addnum)(\s|$)/,
      needsGroup: true, needsAdmin: true,
    },
    {
      action: 'nombre',
      re: /(cambia|cambiar|pon|poner|actualiza|actualizar|renombra|renombrar)\s*(el\s*)?(nombre|titulo|t[ií]tulo|subject)(\s+del\s+grupo)?/,
      needsGroup: true, needsAdmin: true,
      valor: (raw) => extraerValor(raw, RE_NOMBRE),
    },
    {
      action: 'descripcion',
      re: /(cambia|cambiar|pon|poner|actualiza|actualizar)\s*(la\s*)?(descripcion|descripci[oó]n|desc)(\s+del\s+grupo)?/,
      needsGroup: true, needsAdmin: true,
      valor: (raw) => extraerValor(raw, RE_DESC),
    },
    {
      action: 'foto',
      re: /((cambia|cambiar|pon|poner|actualiza|actualizar)\s*(la\s*)?(foto|imagen|perfil|portada|banner|pp)(\s+del\s+grupo)?|(foto|imagen|portada|banner)\s+(del|de\s+este)?\s*grupo)/,
      needsGroup: true, needsAdmin: true,
    },
    { action: 'abrir', re: /(^|\s)(abre|abrir|unlock|desbloquea|desbloquear)\s*(el\s*)?grupo/, needsGroup: true, needsAdmin: true },
    { action: 'cerrar', re: /(^|\s)(cierra|cerrar|lock|bloquea|bloquear)\s*(el\s*)?grupo/, needsGroup: true, needsAdmin: true },
    { action: 'anunciosOn', re: /(^|\s)(activa|activar|prende)\s*(los\s*)?anuncios/, needsGroup: true, needsAdmin: true },
    { action: 'anunciosOff', re: /(^|\s)(desactiva|desactivar|apaga|quita)\s*(los\s*)?anuncios/, needsGroup: true, needsAdmin: true },

    {
      action: 'comando',
      re: /^(?:usa|usar|ejecuta|ejecutar|corre|correr|lanza|lanzar|aplica|aplicar)\s+(?:el\s+)?(?:comando\s+)?([a-z0-9_-]+)(?:\s+([\s\S]*))?$/,
      parse: (match) => ({ value: match[1], extra: (match[2] || '').trim() }),
    },

    { action: 'diagnostico', re: /(?:^|\s)(?:diagnostico|diagnostica|jenniecheck|check|revisate|por\s+que\s+no\s+respondes)\b/, entrada: 'sinSignos' },
    { action: 'ayuda', re: /(?:^|\s)(?:ayuda|help|que\s+puedes\s+hacer|que\s+sabes\s+hacer|que\s+haces)\s*$/, entrada: 'sinSignos' },
  ]

  for (const intencion of INTENCIONES) {
    const entrada = intencion.entrada === 'sinSignos' ? tSinSignos : t
    const match = intencion.re.exec(entrada) || intencion.re2?.exec(entrada)
    if (!match) continue
    const orden = { action: intencion.action }
    if (intencion.needsGroup) {
      orden.needsGroup = true
      orden.reason = 'Esto solo funciona dentro de un grupo.'
    }
    if (intencion.needsAdmin) orden.needsAdmin = true
    if (intencion.valor) orden.value = intencion.valor(rawText)
    if (intencion.parse) Object.assign(orden, intencion.parse(match))
    return orden
  }

  return { action: 'charlar', value: rawText, usaApi: true }
}

export function resolverObjetivo(m, args = []) {
  const mencion = Array.isArray(m?.mentionedJid) ? m.mentionedJid.filter(Boolean)[0] : null
  if (mencion) return { jid: mencion, origen: 'mención' }

  const citado = m?.quoted?.sender
  if (citado) return { jid: citado, origen: 'mensaje citado' }

  const numero = String(args.join(' ') || '').match(/\d{9,15}/)?.[0]
  if (numero) return { jid: `${numero}@s.whatsapp.net`, origen: `número ${numero}` }

  return null
}

export function esProtegido(jid, { botJid, ownerGrupo, ownerBot }) {
  if (!jid) return 'No indicaste a quién.'
  if (jid === botJid) return 'No puedo hacerme eso a mí misma.'
  if (ownerGrupo && jid === ownerGrupo) return 'No puedo tocar al creador del grupo.'
  if (ownerBot && jid === ownerBot) return 'No puedo tocar al owner del bot.'
  return null
}

const handler = async (m, { conn, args, text, isROwner, isOwner, usedPrefix, command, isBotAdmin: isBotAdminCtx }) => {
  if (!isROwner && !isOwner) {
    return conn.reply(m.chat, '⛔ Lo siento, pero Jennie solo acepta instrucciones de los owners del bot. ♡\n\nPrimero necesitas tener los permisos correspondientes. ୨ৎ', m)
  }

  const entrada = (text || '').trim()
  const meta = await conn.groupMetadata(m.chat).catch(() => null)
  const botJid = conn.user?.jid || conn.user?.id
  const ownerGrupo = meta?.owner || (m.isGroup ? `${m.chat.split('-')[0]}@s.whatsapp.net` : null)
  const ownerBot = Array.isArray(global.owner?.[0]) ? `${String(global.owner[0][0]).replace(/\D/g, '')}@s.whatsapp.net` : null

  const botEsAdmin =
    typeof isBotAdminCtx === 'boolean'
      ? isBotAdminCtx
      : esAdminParticipante(buscarParticipante(meta?.participants, botJid))

  const orden = parsearOrden(entrada)

  if (orden.needsGroup && !m.isGroup) {
    await m.react?.('❕')
    return conn.reply(m.chat, '୨ৎ Esa acción se realiza dentro de un grupo.\n\nLlévame al grupo correspondiente y me encargo. ♡', m)
  }
  if (orden.needsAdmin && m.isGroup && !botEsAdmin) {
    await m.react?.('❕')
    return conn.reply(m.chat, '𐙚 Necesito permisos de administradora para hacer eso.\n\nRevisa *Info. del grupo → Participantes* y asegúrate de que Jennie tenga admin. ♡', m)
  }

  const avisar = async (texto, opciones) => conn.reply(m.chat, texto, m, opciones)

  const manosALaObra = async (texto, emoji = '୨ৎ') => {
    await avisar(texto)
    await m.react?.(emoji)
  }

  try {
    switch (orden.action) {
      case 'salir': {
        await avisar('୨ৎ Entendido. Me despido y salgo de este grupo.\n\nCuando quieras, puedes volver a agregarme. ♡')
        await m.react?.('👋')
        await new Promise((r) => setTimeout(r, 2500))
        await conn.groupLeave(m.chat)
        return
      }

      case 'devolverAdmin': {
        const reg = getMemoria(m.chat)
        const ultimoDemote = [...reg.acciones].reverse().find((a) => a.accion === 'demote')
        const objetivo = resolverObjetivo(m, args)
        const jid = objetivo?.jid || ultimoDemote?.jid

        if (!jid) {
          await m.react?.('🤔')
          return avisar(
            'No tengo registrado a quién le quité el admin en este grupo. ♡\n\n' +
            'Mi memoria dura 30 minutos y se borra si el bot se reinicia, así que no voy a adivinar.\n\n' +
            'Menciona a la persona o responde a su mensaje y se lo devuelvo. ୨ৎ',
          )
        }

        const bloqueo = esProtegido(jid, { botJid, ownerGrupo, ownerBot })
        if (bloqueo) {
          await m.react?.('⚠️')
          return avisar(`⚠️ ${bloqueo}`)
        }

        await manosALaObra(
          `୨ৎ Devolviendo el admin a *@${String(jid).split('@')[0]}*…`,
          '🔄',
        )

        await conn.groupParticipantsUpdate(m.chat, [jid], 'promote')
        registrarAccion(m.chat, 'promote', jid)
        await m.react?.('✅')

        const nota = objetivo ? '' : ` (se lo había quitado hace ${haceMinutos(ultimoDemote.ts)} min)`
        return avisar(
          `♡ Listo. *@${String(jid).split('@')[0]}* vuelve a ser administrador${nota}.\n\n¿Necesitas algo más? ୨ৎ`,
          { mentions: [jid] },
        )
      }

      case 'promote':
      case 'demote':
      case 'kick': {
        const objetivo = resolverObjetivo(m, args)

        if (!objetivo) {
          await m.react?.('🤔')
          const verbos = { promote: 'ascender', demote: 'quitarle el admin', kick: 'expulsar' }
          return avisar(
            `Me falta un dato: ¿a quién? ୨ৎ\n\n` +
            `Menciona a la persona o responde a su mensaje y puedo ${verbos[orden.action]}. ♡`,
          )
        }

        const jid = objetivo.jid
        const bloqueo = esProtegido(jid, { botJid, ownerGrupo, ownerBot })
        if (bloqueo) {
          await m.react?.('⚠️')
          return avisar(`⚠️ ${bloqueo}\n\nNo puedo realizar esa acción. ♡`)
        }

        const previos = {
          promote: `୨ৎ Dando admin a *@${String(jid).split('@')[0]}*…`,
          demote: `୨ৎ Quitando el admin a *@${String(jid).split('@')[0]}*…`,
          kick: `୨ৎ Expulsando a *@${String(jid).split('@')[0]}* del grupo…`,
        }
        const emojis = { promote: '✨', demote: '🔻', kick: '🚪' }
        await manosALaObra(previos[orden.action], emojis[orden.action])

        await conn.groupParticipantsUpdate(m.chat, [jid], orden.action === 'kick' ? 'remove' : orden.action)
        registrarAccion(m.chat, orden.action, jid)
        await m.react?.('✅')

        const frases = {
          promote:
            `♡ *@${String(jid).split('@')[0]}* ya es administrador del grupo.\n\n¿Necesitas otra cosa? ୨ৎ`,
          demote:
            `♡ *@${String(jid).split('@')[0]}* ya no es administrador.\n\nSi necesitas devolverle el cargo, puedes pedírmelo. ୨ৎ`,
          kick:
            `♡ *@${String(jid).split('@')[0]}* ya no está en el grupo.\n\nAcción completada. ୨ৎ`,
        }
        return avisar(frases[orden.action], { mentions: [jid] })
      }

      case 'add': {
        const numero = String(args.join(' ') || '').match(/\d{9,15}/)?.[0]
        if (!numero) {
          await m.react?.('🤔')
          return avisar('Me falta el número de teléfono con código de país. ୨ৎ\n\nEjemplo: `agrega 5493863447787`')
        }
        await manosALaObra(`୨ৎ Enviando la invitación para *+${numero}*…`, '📥')
        await conn.groupParticipantsUpdate(m.chat, [`${numero}@s.whatsapp.net`], 'add')
        await m.react?.('✅')
        return avisar(`♡ Solicitud de incorporación procesada para *+${numero}*.\n\n¿Algo más? ୨ৎ`)
      }

      case 'nombre': {
        if (!orden.value) {
          await m.react?.('🤔')
          return avisar('¿Qué nombre quieres ponerle al grupo? ୨ৎ\n\nEjemplo: `cambia el nombre del grupo a Mi Grupo`')
        }
        const nuevoNombre = orden.value.slice(0, 100)
        await manosALaObra(`୨ৎ Cambiando el nombre del grupo a *${nuevoNombre}*…`, '✏️')
        await conn.groupUpdateSubject(m.chat, nuevoNombre)
        await m.react?.('✅')
        return avisar(`♡ El grupo ahora se llama *${nuevoNombre}*.\n\nQuedó listo. ୨ৎ`)
      }

      case 'descripcion': {
        if (!orden.value) {
          await m.react?.('🤔')
          return avisar('¿Qué descripción quieres colocar? ୨ৎ\n\nEjemplo: `cambia la descripción a Grupo oficial`')
        }
        await manosALaObra('୨ৎ Actualizando la descripción del grupo…', '📝')
        await conn.groupUpdateDescription(m.chat, orden.value)
        await m.react?.('✅')
        return avisar('♡ Descripción actualizada correctamente. ୨ৎ')
      }

      case 'foto': {
        const candidatos = [m.quoted, m].filter(Boolean)
        const fuente = candidatos.find((q) => {
          const mime = q?.msg?.mimetype || q?.mimetype || ''
          return /^image\//.test(mime) || /webp/i.test(mime)
        })
        if (!fuente) {
          await m.react?.('🖼️')
          return avisar('Necesito que me envíes una imagen junto con el comando o que respondas a una imagen con `cambia la foto del grupo`. ୨ৎ')
        }
        if (typeof fuente.download !== 'function') {
          await m.react?.('⚠️')
          return avisar('No pude descargar esa imagen. Vuelve a enviarla e inténtalo otra vez. ♡')
        }
        await manosALaObra('୨ৎ Cambiando la foto del grupo…', '🖼️')
        const img = await fuente.download().catch(() => null)
        if (!img?.length) {
          await m.react?.('⚠️')
          return avisar('La imagen llegó vacía. Vuelve a enviarla. ୨ৎ')
        }
        await conn.updateProfilePicture(m.chat, img)
        await m.react?.('✅')
        return avisar('♡ Foto del grupo actualizada correctamente. ୨ৎ')
      }

      case 'abrir':
      case 'cerrar': {
        const valor = orden.action === 'abrir' ? 'not_announcement' : 'announcement'
        await manosALaObra(orden.action === 'abrir' ? '୨ৎ Abriendo el grupo para que todos puedan escribir…' : '୨ৎ Cerrando el grupo para que solo escriban los administradores…')
        await conn.groupSettingUpdate(m.chat, valor)
        await m.react?.('✅')
        return avisar(orden.action === 'abrir'
          ? '♡ Grupo abierto. Todos pueden escribir.'
          : '♡ Grupo cerrado. Solo pueden escribir los administradores.')
      }

      case 'anunciosOn':
      case 'anunciosOff': {
        await manosALaObra(orden.action === 'anunciosOn' ? '୨ৎ Activando el modo anuncios…' : '୨ৎ Desactivando el modo anuncios…')
        await conn.groupSettingUpdate(m.chat, orden.action === 'anunciosOn' ? 'announcement' : 'not_announcement')
        await m.react?.('✅')
        return avisar(orden.action === 'anunciosOn'
          ? '♡ Modo anuncios activado.'
          : '♡ Modo anuncios desactivado.')
      }

      case 'diagnostico': {
        const totalPlugins = Object.keys(global.plugins || {}).length
        const yoCargado = Object.keys(global.plugins || {}).some((k) => /jennie/i.test(k))
        const cfg = global.owner?.map?.((o) => (Array.isArray(o) ? o[0] : o)).filter(Boolean) || []
        const lineas = [
          `୨ৎ *Diagnóstico de Jennie* ${yoCargado ? '✅' : '❌'}`,
          ``,
          `${yoCargado ? '✅' : '❌'} Plugin cargado (${totalPlugins} plugins en el bot)`,
          `${isROwner || isOwner ? '✅' : '❌'} Te reconozco como owner`,
          `${m.isGroup ? (botEsAdmin ? '✅ Soy admin de este grupo' : '❌ No soy admin de este grupo → no puedo realizar acciones administrativas') : 'ℹ️ Estamos en chat privado (las acciones de grupo no aplican)'}`,
          `✅ Prefijo activo: los comandos entran con # ! . o /`,
          cfg.length ? `✅ Owners configurados: ${cfg.join(', ')}` : '❌ No hay owners en config.js',
          ``,
          `Si algo sale en ❌, ahí está el problema.`,
          `Si todo sale ✅ y aun así no respondo, revisa los errores de la terminal.`,
        ]
        await m.react?.('🩺')
        return avisar(lineas.join('\n'))
      }

      case 'ayuda': {
        await m.react?.('ℹ️')
        return avisar(
          `୨ৎ *Jennie* — tu asistente personal ♡ (solo owners)\n` +
          `\n*Para el grupo*\n` +
          `• \`promueve a @usuario\` → le doy admin 🎉\n` +
          `• \`quítale el admin a @usuario\` → se lo quito 🔻\n` +
          `• \`devuélvele admin\` → se lo regreso 🔄\n` +
          `• \`expulsa a @usuario\` · \`agrega menciona el núm🚪📥\n` +
          `• \`cambia el nombre del grupo a ...\` · \`cambia la descripción a ...\` ✏️📝\n` +
          `• \`cambia la foto del grupo\` (mándame la imagen) 🖼️\n` +
          `• \`abre el grupo\` · \`cierra el grupo\` 🔓🔒\n` +
          `• \`activa los anuncios\` · \`desactiva los anuncios\` 📢🔕\n` +
          `\n*Para el bot*\n` +
          `• \`sal del grupo\` → salgo del grupo 👋\n` +
          `• \`usa <cualquier comando>\` → ejecuto ese plugin 🛠️\n` +
          `\n*Y lo demás*\n` +
          `• Puedes hablar conmigo de lo que quieras. ♡\n` +
          `\n_Jennie está lista para ayudarte._ ୨ৎ`,
        )
      }

      case 'comando': {
        const nombre = String(orden.value || '').toLowerCase()
        if (BLOQUEADOS.has(nombre)) {
          await m.react?.('⛔')
          return avisar(`⛔ El comando \`${nombre}\` está bloqueado y no puedo ejecutarlo. ୨ৎ`)
        }
        const ejecutado = await ejecutarComando({ m, conn, args, text, usedPrefix, nombre, extra: orden.extra || '', meta, botJid })
        if (!ejecutado) {
          await m.react?.('❔')
          return avisar(`No encontré el comando \`${nombre}\`. ♡\n\nConsulta lo que puedo hacer con \`${usedPrefix}${command} ayuda\`. ୨ৎ`)
        }
        await m.react?.('✅')
        return
      }

      case 'charlar':
      default: {
        await conn.sendPresenceUpdate?.('composing', m.chat)

        const reg = getMemoria(m.chat)
        const contexto = reg.conversa.map((c) => `${c.rol === 'user' ? 'Usuario' : 'Jennie'}: ${c.texto}`).join('\n')
        const bloque = contexto
          ? `\n\nConversación reciente (úsala solo si viene al caso):\n${contexto}\n`
          : '\n'

        const prompt = encodeURIComponent(`${PROMPT_JENNIE}${bloque}\nUsuario: ${orden.value}\nJennie:`)

        let data
        try {
          const r = await axios.get(`${API_URL}${prompt}`, {
            timeout: API_TIMEOUT,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          })
          data = r.data
        } catch {
          await conn.sendPresenceUpdate?.('paused', m.chat).catch?.(() => {})
          await m.react?.('⚠️')
          return avisar('No pude conectar con el servicio de IA. Inténtalo otra vez en unos segundos. ୨ৎ')
        }
        await conn.sendPresenceUpdate?.('paused', m.chat)

        let respuesta = data?.result?.text
        if (!respuesta) {
          await m.react?.('⚠️')
          return avisar('No recibí una respuesta de la IA. Prueba otra vez en unos segundos. ♡')
        }
        respuesta = String(respuesta).replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim()

        registrarCharla(m.chat, orden.value, respuesta)
        await m.react?.('✅')
        return conn.reply(m.chat, respuesta, m)
      }
    }
  } catch (e) {
    await conn.sendPresenceUpdate?.('paused', m.chat).catch?.(() => {})
    await m.react?.('❌')
    return avisar(`୨ৎ Ocurrió un error y no pude completar la acción.\n\nDetalle técnico: ${e?.message || e}\n\nInténtalo nuevamente. ♡`)
  }
}

async function ejecutarComando({ m, conn, args, usedPrefix, nombre, extra, meta, botJid }) {
  const plugins = global.plugins || {}
  const claves = Object.keys(plugins)
  const clave = claves.find((k) => {
    const p = plugins[k]
    const cmds = Array.isArray(p?.command) ? p.command : p?.command ? [p.command] : []
    return cmds.some((c) => String(c).toLowerCase() === nombre)
  })
  if (!clave) return false

  const plugin = plugins[clave]
  const listaArgs = [nombre, ...(extra ? extra.split(/\s+/).filter(Boolean) : [])]

  await plugin.call(conn, m, {
    match: null,
    usedPrefix,
    noPrefix: false,
    args: listaArgs,
    command: nombre,
    text: extra || '',
    conn,
    participants: meta?.participants || [],
    groupMetadata: meta,
    user: buscarParticipante(meta?.participants, m.sender) || {},
    bot: buscarParticipante(meta?.participants, botJid) || {},
    isROwner: true,
    isOwner: true,
    isMods: true,
    isRAdmin: true,
    isAdmin: true,
    isBotAdmin: esAdminParticipante(buscarParticipante(meta?.participants, botJid)),
    isPrems: true,
    chatUpdate: null,
    __dirname: process.cwd(),
    __filename: `${process.cwd()}/plugins/${clave}`,
    chat: global.db?.data?.chats?.[m.chat] || {},
    settings: global.db?.data?.settings?.[botJid] || {},
  })
  return true
}

handler.help = ['jennie']
handler.tags = ['ia']
handler.command = ['jennieia','asistente', 'ayuda', 'jenniecheck']
handler.rowner = true
handler.register = false
handler.limit = false

export default handler
