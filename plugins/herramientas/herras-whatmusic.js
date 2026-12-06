
import acrcloud from 'acrcloud';

let acr = new acrcloud({
  host: 'identify-eu-west-1.acrcloud.com',
  access_key: 'c33c767d683f78bd17d4bd4991955d81',
  access_secret: 'bvgaIAEtADBTbLwiPGYlxupWqkNGIjT7J9Ag2vIu'
});

let handler = async (m, { conn, usedPrefix, command }) => {
  const q = m.quoted ? m.quoted : m;
  const mime = (q.msg || q).mimetype || q.mediaType || '';

  if (/video|audio/.test(mime)) {
    const buffer = await q.download();
    const { status, metadata } = await acr.identify(buffer);
    if (status.code !== 0) throw status.msg;

    const { title, artists, album, genres, release_date } = metadata.music[0];

    const txt = `୨ৎ  *JENNIE'S WORLD*

     ♡  IDENTIFICACIÓN MUSICAL

   ───────────────

   𐙚 Título
   » *${title || 'No disponible'}*

   𐙚 Artista
   » *${artists?.map(v => v.name).join(', ') || 'Desconocido'}*

   𐙚 Álbum
   » *${album?.name || 'No disponible'}*

   𐙚 Género
   » *${genres?.map(v => v.name).join(', ') || 'No definido'}*

   𐙚 Lanzamiento
   » *${release_date || 'No registrado'}*

   ───────────────
        𝒲ith love, Jennie's World ♡`;

    conn.sendMessage(m.chat, { text: txt, ...rcanal }, { quoted: m });
  } else {
    conn.sendMessage(m.chat, {
      text: `୨ৎ Responde a un audio o video corto con *${usedPrefix + command}* para descubrir qué canción está sonando. 🍒`,
      ...rcanal
    }, { quoted: m });
  }
};

handler.help = ['whatmusic'];
handler.tags = ['tools'];
handler.command = ['shazam', 'whatmusic'];

export default handler;
