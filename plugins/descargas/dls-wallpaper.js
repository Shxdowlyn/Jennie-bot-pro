
import fetch from 'node-fetch';

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text?.trim()) {
    return m.reply(
      `୨ৎ Falta tu búsqueda.\n\nEjemplos:\n` +
      `• ${usedPrefix}wp eminence in shadow\n` +
      `• ${usedPrefix}wallpaper flores`
    );
  }

  try {
    let apiKey = '53759164-e570f6b40878738322bd6681a';
    let res = await fetch(`https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(text)}&image_type=photo&orientation=vertical&per_page=50`);
    let data = await res.json();

    if (!data.hits?.length) return m.reply(`♡ No hay resultados para: "${text}". Prueba con otra búsqueda.`);

    let img = data.hits[Math.floor(Math.random() * data.hits.length)].largeImageURL;

    let fkontak = {
      key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Halo' },
      message: {
        contactMessage: {
          vcard: `BEGIN:VCARD\nVERSION:3.0\nN:Sy;Bot;;;\nFN:y\nitem1.TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`
        }
      },
      participant: '0@s.whatsapp.net'
    };

    let str = `𐙚 Una imagen elegida para ti.\n🔎 Búsqueda: *${text}*\n♡ JENNIE'S WORLD`;

    await conn.sendButton(
      m.chat,
      str,
      '୨ৎ JENNIE\'S WORLD — Wallpaper',
      img,
      [
        ['𐙚 Otra imagen', `${usedPrefix}${command} ${text}`],
        ['♡ Buscar en Pinterest', `${usedPrefix}pinterest ${text}`]
      ],
      null,
      [['JENNIE\'S WORLD ୨ৎ', 'https://whatsapp.com/channel/0029VbArz9fAO7RGy2915k3O']],
      fkontak
    );
  } catch (e) {
    console.log('[wallpaper] error:', e);
    await m.reply(`⚠️ Error en ${usedPrefix}${command}. Usa *${usedPrefix}report* si persiste.`);
  }
};

handler.help = ['wallpaper']
handler.tags = ['descargas']
handler.command = ['wallpaper', 'wp'];
export default handler;
