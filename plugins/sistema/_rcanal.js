export async function before(m, { conn }) {
  try {
    const canales = [
      global.idcanal || '120363413502635405@newsletter',
      global.idcanal2 || '120363413502635405@newsletter'
    ]

    const channelRD = global.channelRD || {
      id: canales[0],
      name: "JENNIE'S WORLD"
    }

    global.rcanal = {
      contextInfo: {
        isForwarded: true,
        forwardingScore: 1,
        forwardedNewsletterMessageInfo: {
          newsletterJid: channelRD.id,
          serverMessageId: 100,
          newsletterName: channelRD.name,
        },
        matchedText: ""
      }
    }

  } catch (e) {
    console.log('Error al generar rcanal:', e)
  }
}