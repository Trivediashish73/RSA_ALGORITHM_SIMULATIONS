import { Lock, Radio, ShieldCheck, Unlock, User } from 'lucide-react';
import type { RsaKeyData } from '../rsa/types';

interface CyberPacketFlowProps {
  keyData: RsaKeyData | null;
  plainText: string;
  cipherText: string;
  decryptedText: string;
}

function truncatePreview(text: string, max = 22): string {
  if (!text) return '—';
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function CyberPacketFlow({
  keyData,
  plainText,
  cipherText,
  decryptedText,
}: CyberPacketFlowProps) {
  const hasCipher = Boolean(cipherText.trim());
  const hasDecrypted = Boolean(decryptedText);

  return (
    <section className="animate-slide-up overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/90 via-slate-900/75 to-indigo-950/50 p-5 shadow-2xl backdrop-blur-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30">
            <Radio className="h-4 w-4 animate-pulse" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold tracking-tight text-white">
              Live Asymmetric Transmission Simulation
            </h2>
            <p className="text-[11px] text-slate-400">
              Anyone can lock a message with Bob&apos;s Public Key, only Bob&apos;s Private Key can
              unlock it.
            </p>
          </div>
        </div>

        <span className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-[11px] font-bold text-slate-300">
          {hasDecrypted
            ? 'Transmission Complete & Verified'
            : hasCipher
              ? 'Encrypted Packet Ready to Decrypt'
              : keyData
                ? 'Keys Ready — Encrypt a Message'
                : 'Generate Keys to Start'}
        </span>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[1fr,1.25fr,1fr]">
        {/* Alice (Sender) */}
        <div className="rounded-2xl border border-sky-500/35 bg-slate-950/80 p-3.5 transition hover:border-sky-400/60">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-300">
              <User className="h-3.5 w-3.5" />
              ALICE (Sender)
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
              <Lock className="h-2.5 w-2.5" />
              Pub ({keyData ? `${keyData.e}, ${keyData.n}` : 'e, n'})
            </span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-xs font-bold text-sky-100">
            M: {truncatePreview(plainText)}
          </div>
        </div>

        {/* Animated Network Channel */}
        <div className="flex flex-col items-center justify-center px-2 py-2">
          <div className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-fuchsia-300">
            {hasCipher ? `Cipher Packet: ${truncatePreview(cipherText, 24)}` : 'Public Channel (Unencrypted)'}
          </div>

          <div className="relative h-9 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950/90 px-3">
            {/* Glowing Track */}
            <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-sky-500/60 via-fuchsia-500/80 to-emerald-400/60" />

            {/* Animated Traveling Packet */}
            {hasCipher ? (
              <div className="animate-packet-travel absolute top-1/2 flex h-7 items-center gap-1 rounded-full border border-fuchsia-400 bg-fuchsia-600/90 px-2.5 text-[10px] font-black text-white shadow-[0_0_16px_rgba(217,70,239,0.8)]">
                <Lock className="h-3 w-3" />
                <span>C</span>
              </div>
            ) : (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-700 bg-slate-900 px-3 py-0.5 text-[10px] font-bold text-slate-400">
                Waiting for Cipher…
              </div>
            )}
          </div>

          <div className="mt-1.5 text-[10px] text-slate-500">
            Eavesdroppers only see integer blocks C
          </div>
        </div>

        {/* Bob (Receiver) */}
        <div
          className={`rounded-2xl border bg-slate-950/80 p-3.5 transition ${
            hasDecrypted
              ? 'animate-pulse-ring border-emerald-400/60'
              : 'border-emerald-500/35 hover:border-emerald-400/60'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              BOB (Receiver)
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
              <Unlock className="h-2.5 w-2.5" />
              Priv ({keyData ? `${keyData.d}, ${keyData.n}` : 'd, n'})
            </span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-xs font-bold text-emerald-100">
            M: {truncatePreview(decryptedText)}
          </div>
        </div>
      </div>
    </section>
  );
}
