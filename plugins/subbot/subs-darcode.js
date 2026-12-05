
import { makeCacheableSignalKeyStore, fetchLatestBaileysVersion } from "@whiskeysockets/baileys"
import fs from "fs"
import path from "path"
import pino from "pino"
import { makeWASocket } from "../../lib/simple.js"
import { createKV, useSQLiteAuthState, clearSQLiteSession } from "../../lib/sqlite-db.js"

const dbSubbots = createKV("subbots")

const JennieJBOptions = {}
const newsletterJid = "120363403739366547@newsletter"
const newsletterName = "୨ৎ JENNIE'S WORLD 𐙚"

let handler = async (m, { conn, args, usedPrefix, command }) => {
    let who

    if (m.mentionedJid && m.mentionedJid[0]) {
        who = m.mentionedJid[0]
    } else if (args[0] && args[0].match(/^\d+$/)) {
        who = args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net"
    } else {
        return conn.reply(
            m.chat,
            `୨ৎ *Falta el usuario.*\n\n> Debes mencionar o ingresar el número de teléfono del usuario al que se le enviará el código.`,
            m
        )
    }

    let id = `${who.split`@`[0]}`
    let pathJennieJadiBot = path.join("./jadibot-sessions/", id)

    JennieJBOptions.pathJennieJadiBot = pathJennieJadiBot
    JennieJBOptions.m = m
    JennieJBOptions.conn = conn
    JennieJBOptions.args = args
    JennieJBOptions.usedPrefix = usedPrefix
    JennieJBOptions.command = command
    JennieJBOptions.userToSendCode = who

    await JennieJadiBot(JennieJBOptions)
}

handler.help = ["darcode <@user|number>"]
handler.tags = ["owner"]
handler.command = ["darcode"]

export default handler

export async function JennieJadiBot(options) {
    let {
        pathJennieJadiBot,
        m,
        conn,
        args,
        usedPrefix,
        command,
        userToSendCode
    } = options

    let userJid = userToSendCode

    if (!fs.existsSync(pathJennieJadiBot)) {
        fs.mkdirSync(pathJennieJadiBot, { recursive: true })
    }

    clearSQLiteSession(pathJennieJadiBot)

    const pathCreds = path.join(pathJennieJadiBot, "creds.json")

    if (fs.existsSync(pathCreds)) {
        fs.unlinkSync(pathCreds)
    }

    const rcanal = {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid,
            newsletterName,
            serverMessageId: -1
        }
    }

    let { version } = await fetchLatestBaileysVersion()

    const { state, saveCreds } = await useSQLiteAuthState(pathJennieJadiBot)

    const connectionOptions = {
        logger: pino({ level: "fatal" }),
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(
                state.keys,
                pino({ level: "silent" })
            )
        },
        browser: ["Ubuntu", "Chrome", "110.0.5585.95"],
        version: version,
        generateHighQualityLinkPreview: true
    }

    let sock = makeWASocket(connectionOptions)

    async function connectionUpdate(update) {
        const { connection, lastDisconnect, qr } = update

        if (qr) {
            try {
                let phoneNumber = userJid.split("@")[0]
                let rawCode = await sock.requestPairingCode(phoneNumber)
                let formattedCode = rawCode.match(/.{1,4}/g)?.join("-")

                const pairingCodeMessage =
                    `୨ৎ *Código de Vinculación de Jennie's World* 𐙚\n\n` +
                    `> Hola, ${phoneNumber}. Se ha generado un código para vincular tu Sub-Bot.\n\n` +
                    `*Código:* \`\`\`${formattedCode}\`\`\`\n\n` +
                    `♡ Utiliza este código en WhatsApp para completar la vinculación.`

                await conn.sendMessage(userJid, {
                    text: pairingCodeMessage.trim(),
                    contextInfo: { ...rcanal }
                }, {
                    ephemeralExpiration: 60 * 60 * 24 * 7
                })

                await conn.reply(
                    m.chat,
                    `୨ৎ *Código enviado correctamente.*\n\n> Usuario: @${phoneNumber}\n\n♡ El código fue enviado al privado del usuario.`,
                    m,
                    {
                        mentions: [userJid],
                        contextInfo: { ...rcanal }
                    }
                )

            } catch (e) {
                console.error("Error al generar o enviar código:", e)
            }
        }

        if (connection === "open") {
            dbSubbots.put(`subbot_registered_${userJid}`, {
                jid: userJid,
                time: Date.now()
            })
        }

        if (connection === "close") {
            const reason =
                lastDisconnect?.error?.output?.statusCode ||
                lastDisconnect?.error?.output?.payload?.statusCode

            if (reason === 401 || reason === 405) {
                clearSQLiteSession(pathJennieJadiBot)

                if (fs.existsSync(pathJennieJadiBot)) {
                    fs.rmSync(pathJennieJadiBot, {
                        recursive: true,
                        force: true
                    })
                }
            }
        }
    }

    sock.connectionUpdate = connectionUpdate.bind(sock)
    sock.credsUpdate = saveCreds.bind(sock, true)

    sock.ev.on("connection.update", sock.connectionUpdate)
    sock.ev.on("creds.update", sock.credsUpdate)
}
