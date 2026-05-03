import { NextResponse } from "next/server";
import { getStatus, initSocket } from "@/lib/whatsapp";
import QRCode from "qrcode";

export async function GET() {
  const { connected, qr } = getStatus();

  if (!connected && !qr) {
    initSocket();
  }

  let qrImage: string | null = null;
  if (qr) {
    qrImage = await QRCode.toDataURL(qr);
  }

  return NextResponse.json({ connected, qrImage });
}
