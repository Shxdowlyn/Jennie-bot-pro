
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const args = text.split('|').map(v => v.trim());

  if (args.length < 3) {
    return m.reply(`୨ৎ *JENNIE'S WORLD* 𐙚\n\n⚠️ Debes ingresar el link del grupo, el mensaje y la cantidad de mensajes separados por "|".\n\n♡ *Ejemplo:*\n${usedPrefix + command} https://chat.whatsapp.com/SSSS | Hola, ¿cómo están? | 5`);
  }

  const [groupLink, message, countStr] = args;
  const count = parseInt(countStr, 10);

  if (!groupLink.includes('chat.whatsapp.com')) {
    return m.reply(`୨ৎ ❌ Proporcione un enlace válido del grupo.`);
  }
  if (isNaN(count) || count <= 0) {
    return m.reply(`୨ৎ ❌ Especifique una cantidad válida de mensajes (mayor a 0).`);
  }

  try {
    const code = groupLink.split('chat.whatsapp.com/')[1];
    const groupId = await conn.groupAcceptInvite(code);

    m.reply(`୨ৎ *JENNIE'S WORLD* 𐙚\n\n✅ Unido al grupo con éxito. Iniciando el envío de ${count} mensajes...`);

    for (let i = 0; i < count; i++) {
      await conn.sendMessage(groupId, { text: message });
      await delay(1000);
    }

    m.reply(`♡ Envío completado. Saliendo del grupo...`);
    await conn.groupLeave(groupId);
  } catch (error) {
    console.error(error);
    m.reply(`୨ৎ ⚠️ Error al intentar realizar la operación: ${error.message}`);
  }
};

handler.help = ['spam2'];
handler.tags = ['owner'];
handler.command = ['spam2'];
handler.owner = true;

export default handler;
