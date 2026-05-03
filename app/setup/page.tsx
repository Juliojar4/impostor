"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function SetupPage() {
  const [status, setStatus] = useState<"loading" | "qr" | "connected">("loading");
  const [qrImage, setQrImage] = useState<string | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    async function poll() {
      const res = await fetch("/api/wa-status");
      const data = await res.json();

      if (data.connected) {
        setStatus("connected");
        clearInterval(interval);
      } else if (data.qrImage) {
        setStatus("qr");
        setQrImage(data.qrImage);
      } else {
        setStatus("loading");
      }
    }

    poll();
    interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm text-center space-y-6">
        <h1 className="text-2xl font-bold">🔗 Conectar WhatsApp</h1>
        <p className="text-gray-400 text-sm">
          Abra o WhatsApp no celular do número <span className="text-white font-medium">15 996273799</span> e escaneie o QR
        </p>

        {status === "loading" && (
          <div className="bg-gray-900 rounded-2xl p-8 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gray-600 border-t-white rounded-full animate-spin" />
          </div>
        )}

        {status === "qr" && qrImage && (
          <div className="bg-white rounded-2xl p-4 inline-block">
            <Image src={qrImage} alt="QR Code WhatsApp" width={240} height={240} />
          </div>
        )}

        {status === "connected" && (
          <div className="space-y-4">
            <div className="bg-green-900/30 border border-green-700 rounded-2xl p-6">
              <p className="text-green-400 text-lg font-semibold">✓ Conectado!</p>
              <p className="text-gray-400 text-sm mt-1">WhatsApp pronto para enviar</p>
            </div>
            <Link
              href="/"
              className="block w-full bg-green-600 hover:bg-green-500 rounded-xl px-4 py-3 font-semibold transition-colors"
            >
              Iniciar Jogo →
            </Link>
          </div>
        )}

        {status === "qr" && (
          <p className="text-gray-500 text-xs">
            WhatsApp → Dispositivos Vinculados → Vincular um Dispositivo
          </p>
        )}
      </div>
    </div>
  );
}
