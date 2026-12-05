
import os from 'os';

const {
  generateWAMessageFromContent,
  proto
} = (await import("@whiskeysockets/baileys"))["default"];

let handler = async (m, { conn }) => {
  try {
    const botname = "JENNIE'S WORLD";
    const botname2 = 'jennie';
    const monedas = 'Pesos';
    const banner = 'https://files.catbox.moe/7mpqeg.jpg';
    const prefijos = './#!';

    const canalId = '120363413502635405@newsletter';
    const canalName = "JENNIE'S WORLD";
    const link = 'https://github.com/Shxdowlyn/Jennie-bot-pro';

    const platform = os.type();
    const now = new Date();

    const argentinaTime = new Date(
      now.toLocaleString('en-US', {
        timeZone: 'America/Argentina/Buenos_Aires'
      })
    );

    const nodeVersion = process.version;
    const sistemaUptime = rTime(os.uptime());

    const uptime = process.uptime();

    const uptimeDate = new Date(
      argentinaTime.getTime() - uptime * 1000
    );

    const formattedUptimeDate = uptimeDate.toLocaleString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).replace(/^./, m => m.toUpperCase());

    const botType = 'Principal / Owner';
    const duenos = "Jennie's World";

    const message = `୨ৎ Información del bot ${botname2}

> Nombre corto: ${botname2}
> Nombre largo: ${botname}
> Moneda: ${monedas}
> Prefijos: ${prefijos}

> Tipo: ${botType}
> Plataforma: ${platform}
> NodeJS: ${nodeVersion}
> Activo desde: ${formattedUptimeDate}
> Sistema activo: ${sistemaUptime}
> Desarrollador: ${duenos}

> Repositorio: ${link}`.trim();

    await conn.sendMessage(m.chat, {
      document: Buffer.alloc(1),
      fileName: "JENNIE'S WORLD",
      mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      fileLength: '0',
      pageCount: '1',
      caption: message,
      contextInfo: {
        mentionedJid: [m.sender],
        forwardingScore: 0,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: canalId,
          serverMessageId: null,
          newsletterName: canalName
        }
      }
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    return conn.reply(
      m.chat,
      '୨ৎ Ocurrió un error al obtener la información del bot.',
      m
    );
  }
};

function rTime(seconds) {
  seconds = Number(seconds);

  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const dDisplay = d > 0
    ? d + (d === 1 ? " día, " : " días, ")
    : "";

  const hDisplay = h > 0
    ? h + (h === 1 ? " hora, " : " horas, ")
    : "";

  const mDisplay = m > 0
    ? m + (m === 1 ? " minuto, " : " minutos, ")
    : "";

  const sDisplay = s > 0
    ? s + (s === 1 ? " segundo" : " segundos")
    : "";

  return dDisplay + hDisplay + mDisplay + sDisplay;
}

handler.help = ['info', 'infobot', 'infosocket'];
handler.tags = ['info'];
handler.command = ['info', 'infobot', 'infosocket'];

export default handler;
