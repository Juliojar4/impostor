import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import path from "path";

type WASocket = ReturnType<typeof makeWASocket>;

let sock: WASocket | null = null;
let qrCode: string | null = null;
let connected = false;
let initializing = false;

export function getStatus() {
  return { connected, qr: qrCode };
}

export async function initSocket() {
  if (initializing) return;
  initializing = true;

  const authDir = path.join(process.cwd(), "wa_auth");
  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    browser: ["Impostor Game", "Chrome", "1.0"],
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      qrCode = qr;
      connected = false;
    }
    if (connection === "open") {
      connected = true;
      qrCode = null;
      initializing = false;
    }
    if (connection === "close") {
      connected = false;
      initializing = false;
      const code = (lastDisconnect?.error as Boom)?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) {
        initSocket();
      } else {
        sock = null;
        qrCode = null;
      }
    }
  });
}

export async function sendMessage(phone: string, message: string) {
  if (!sock || !connected) throw new Error("WhatsApp não conectado");

  const digits = phone.replace(/\D/g, "");
  const jid = digits.startsWith("55") ? `${digits}@s.whatsapp.net` : `55${digits}@s.whatsapp.net`;

  await sock.sendMessage(jid, { text: message });
}
