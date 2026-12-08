
import fetch from "node-fetch";

let handler = async (m, { conn, usedPrefix, args, command }) => {

 console.log("୨ৎ QUOZIO: el comando se está ejecutando");

 let text;

  if (args.length >= 1) {
    text = args.join(" ");
  } else if (m.quoted && m.quoted.text) {
    text = m.quoted.text;
  } else {
    throw `𐙚 *JENNIE'S WORLD — GENERADOR DE CITAS* ♡

❒ Ingresa una frase o responde a un mensaje que quieras convertir en cita.

✐ *Ejemplo:*
${usedPrefix + command} El arte es la expresión más pura del alma.`;
  }

  try {
    const quote = await createQuote(m.name, text);

    await conn.sendFile(
      m.chat,
      quote,
      "",
      `୨ৎ *JENNIE'S WORLD* ♡

✧ Cita generada

✐ Autor » *${m.name}*
ⴵ Estilo » *Quozio aleatorio*
♡ Fuente » *quozio.com*`,
      m,
      { ...rcanal }
    );

  } catch (error) {
    console.error("ERROR EN #QUOZIO:", error);

    throw `୨ৎ *JENNIE'S WORLD*

No se pudo generar la cita.

♡ Detalle: ${error.message || "Error desconocido"}

Inténtalo nuevamente más tarde.`;
  }
};

handler.tags = ["tools"];
handler.command = handler.help = ["quozio"];

export default handler;

async function createQuote(author, message) {
  const host = "https://quozio.com/";

  async function request(path, options = {}) {
    const response = await fetch(host + path, {
      ...options,
      timeout: 30000
    });

    const responseText = await response.text();

    console.log(
      `[QUOZIO] ${path} - HTTP ${response.status}`
    );

    if (!response.ok) {
      throw new Error(
        `Quozio respondió con HTTP ${response.status}`
      );
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        "Quozio no devolvió una respuesta JSON válida."
      );
    }

    return data;
  }

  // 1. Crear la cita
  const quote = await request("api/v1/quotes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      author,
      quote: message
    })
  });

  const quoteId = quote.quoteId;

  if (!quoteId) {
    throw new Error(
      "Quozio no devolvió el identificador de la cita."
    );
  }

  // 2. Obtener las plantillas
  const templates = await request("api/v1/templates");

  if (
    !templates.data ||
    !Array.isArray(templates.data) ||
    templates.data.length === 0
  ) {
    throw new Error(
      "Quozio no devolvió plantillas disponibles."
    );
  }

  const index = Math.floor(
    Math.random() * templates.data.length
  );

  const templateId = templates.data[index].templateId;

  if (!templateId) {
    throw new Error(
      "La plantilla seleccionada no tiene un identificador."
    );
  }

  // 3. Obtener la imagen
  const imageData = await request(
    `api/v1/quotes/${encodeURIComponent(quoteId)}/imageUrls?templateId=${encodeURIComponent(templateId)}`
  );

  const imageUrl = imageData.medium;

  if (!imageUrl) {
    throw new Error(
      "Quozio no devolvió la URL de la imagen."
    );
  }

  // Comprobar que la URL sea válida
  try {
    const parsedUrl = new URL(imageUrl);

    if (
      parsedUrl.protocol !== "https:" &&
      parsedUrl.protocol !== "http:"
    ) {
      throw new Error("Protocolo de imagen inválido.");
    }
  } catch {
    throw new Error(
      "Quozio devolvió una URL de imagen inválida."
    );
  }

  return imageUrl;
}
