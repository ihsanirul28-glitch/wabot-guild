const express = require("express")
const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys")

const app = express()
let sock

// ================== NOMOR OWNER ==================
const OWNER = "6285182973247" // GANTI NOMOR KAMU TANPA +

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState("session")

    sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    })

    sock.ev.on("creds.update", saveCreds)

    sock.ev.on("connection.update", (update) => {
        if (update.connection === "open") {
            console.log("BOT ONLINE ✅")
        }
    })

    // ================== WELCOME & GOODBYE ==================
    sock.ev.on("group-participants.update", async (data) => {
        const groupId = data.id

        // MEMBER MASUK
        if (data.action === "add") {
            for (let user of data.participants) {
                const teks = `👋 Selamat datang @${user.split("@")[0]} !

📢 WAJIB INTRO

introooooo

NAMA LENGKAP:
NAMA FF:
UMUR:
SIAP GUILD WARS:
ASAL KOTA:`

                await sock.sendMessage(groupId, {
                    text: teks,
                    mentions: [user]
                })
            }
        }

        // MEMBER KELUAR
        if (data.action === "remove") {
            for (let user of data.participants) {
                await sock.sendMessage(groupId, {
                    text: `👋 @${user.split("@")[0]} telah keluar dari guild`,
                    mentions: [user]
                })
            }
        }
    })

    // ================== COMMAND OWNER ONLY ==================
    sock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message || msg.key.fromMe) return

        const from = msg.key.remoteJid
        if (!from.endsWith("@g.us")) return

        const text = msg.message.conversation || msg.message.extendedTextMessage?.text
        if (!text) return

        const sender = msg.key.participant || msg.key.remoteJid
        const senderNumber = sender.split("@")[0]

        // ❌ selain owner tidak bisa pakai command
        if (senderNumber !== OWNER) return

        const metadata = await sock.groupMetadata(from)
        const participants = metadata.participants.map(p => p.id)

        // MENU
        if (text === ".menu") {
            await sock.sendMessage(from, {
                text: `🤖 *BOT GUILD MENU*

.open → Pengumuman Open Guild
.close → Pengumuman Close Guild
.hidetag → Tag Semua Member
.menu → Menu Bot`
            })
        }

        // OPEN GUILD
        if (text === ".open") {
            await sock.sendMessage(from, {
                text: "🔥 *GUILD OPEN RECRUITMENT* 🔥",
                mentions: participants
            })
        }

        // CLOSE GUILD
        if (text === ".close") {
            await sock.sendMessage(from, {
                text: "❌ *GUILD CLOSED* ❌",
                mentions: participants
            })
        }

        // HIDETAG
        if (text === ".hidetag") {
            await sock.sendMessage(from, {
                text: "📢 *Pengumuman Guild*",
                mentions: participants
            })
        }
    })
}

// ================== SERVER WEB ==================
app.get("/", async (req,res)=>{
    await startBot()
    res.send("BOT STARTED")
})

app.listen(3000, ()=> console.log("Server running"))