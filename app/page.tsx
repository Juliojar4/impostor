"use client";

import { useState } from "react";
import Link from "next/link";

type Phase = "setup" | "sending" | "done";

const WORD_PAIRS = [
  { main: "Praia", alt: "Deserto" },
  { main: "Hospital", alt: "Escola" },
  { main: "Avião", alt: "Trem" },
  { main: "Piscina", alt: "Lago" },
  { main: "Pizza", alt: "Hambúrguer" },
  { main: "Cinema", alt: "Teatro" },
  { main: "Floresta", alt: "Savana" },
  { main: "Neve", alt: "Chuva" },
  { main: "Castelo", alt: "Navio" },
  { main: "Academia", alt: "Parque" },
  { main: "Museu", alt: "Biblioteca" },
  { main: "Sushi", alt: "Churrasco" },
  { main: "Dentista", alt: "Médico" },
  { main: "Metrô", alt: "Ônibus" },
  { main: "Safari", alt: "Aquário" },
];

function buildMessages(
  phones: string[],
  impostorIndex: number,
  wordPair: { main: string; alt: string }
) {
  return phones.map((phone, i) => ({
    phone,
    text:
      i === impostorIndex
        ? `🎮 *Impostor Game*\nSua palavra secreta é: *${wordPair.alt}*\nDescubra quem é o impostor! 🕵️`
        : `🎮 *Impostor Game*\nSua palavra secreta é: *${wordPair.main}*\nDescubra quem é o impostor! 🕵️`,
  }));
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [phones, setPhones] = useState(["", "", ""]);
  const [wordPair, setWordPair] = useState<{ main: string; alt: string } | null>(null);
  const [impostorIndex, setImpostorIndex] = useState<number | null>(null);
  const [showReveal, setShowReveal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startGame() {
    if (phones.some((p) => p.trim() === "")) return;
    setError(null);
    setPhase("sending");

    const pair = WORD_PAIRS[Math.floor(Math.random() * WORD_PAIRS.length)];
    const impostor = Math.floor(Math.random() * 3);
    setWordPair(pair);
    setImpostorIndex(impostor);
    setShowReveal(false);

    const messages = buildMessages(phones, impostor, pair);

    const res = await fetch("/api/wa-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    const data = await res.json();

    if (!data.ok) {
      setError(data.errors?.[0] ?? "Erro ao enviar mensagens");
      setPhase("setup");
      return;
    }

    setPhase("done");
  }

  function reset() {
    setPhase("setup");
    setPhones(["", "", ""]);
    setWordPair(null);
    setImpostorIndex(null);
    setShowReveal(false);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">🕵️ Impostor</h1>
          <p className="text-gray-500 text-sm mt-1">Mediador do jogo</p>
        </div>

        {phase === "setup" && (
          <div className="space-y-4">
            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error === "WhatsApp não conectado" ? (
                  <>
                    WhatsApp não conectado.{" "}
                    <Link href="/setup" className="underline font-medium">
                      Conectar agora →
                    </Link>
                  </>
                ) : (
                  error
                )}
              </div>
            )}

            <p className="text-gray-400 text-sm text-center">
              Digite os números dos 3 jogadores
            </p>

            {[0, 1, 2].map((i) => (
              <div key={i}>
                <label className="text-xs text-gray-500 mb-1 block">
                  Jogador {i + 1}
                </label>
                <input
                  type="tel"
                  placeholder="Ex: 11 99999-9999"
                  value={phones[i]}
                  onChange={(e) =>
                    setPhones((prev) =>
                      prev.map((v, idx) => (idx === i ? e.target.value : v))
                    )
                  }
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 text-base"
                />
              </div>
            ))}

            <button
              onClick={startGame}
              disabled={phones.some((p) => p.trim() === "")}
              className="w-full mt-2 bg-green-600 hover:bg-green-500 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed rounded-xl px-4 py-3 font-semibold text-base transition-colors"
            >
              Iniciar Jogo
            </button>

            <Link
              href="/setup"
              className="block text-center text-xs text-gray-600 hover:text-gray-400 transition-colors"
            >
              Configurar WhatsApp
            </Link>
          </div>
        )}

        {phase === "sending" && (
          <div className="text-center space-y-4">
            <div className="w-10 h-10 border-2 border-gray-600 border-t-green-500 rounded-full animate-spin mx-auto" />
            <p className="text-gray-400">Enviando mensagens...</p>
          </div>
        )}

        {phase === "done" && wordPair && impostorIndex !== null && (
          <div className="space-y-4">
            <div className="bg-green-900/20 border border-green-800 rounded-xl px-4 py-3 text-center">
              <p className="text-green-400 font-medium">✓ Mensagens enviadas!</p>
              <p className="text-gray-500 text-xs mt-1">
                Os 3 jogadores já receberam suas palavras
              </p>
            </div>

            {!showReveal ? (
              <button
                onClick={() => setShowReveal(true)}
                className="w-full bg-yellow-600 hover:bg-yellow-500 rounded-xl px-4 py-3 font-semibold transition-colors"
              >
                🔍 Revelar Impostor
              </button>
            ) : (
              <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 text-center space-y-3">
                <p className="text-gray-500 text-xs uppercase tracking-widest">
                  Impostor era
                </p>
                <p className="text-3xl font-bold text-yellow-400">
                  Jogador {impostorIndex + 1}
                </p>
                <div className="text-sm text-gray-400 space-y-1 pt-1">
                  <p>
                    Palavra do grupo:{" "}
                    <span className="text-white font-medium">{wordPair.main}</span>
                  </p>
                  <p>
                    Palavra do impostor:{" "}
                    <span className="text-yellow-300 font-medium">{wordPair.alt}</span>
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={reset}
              className="w-full bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-400 transition-colors"
            >
              Novo Jogo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
