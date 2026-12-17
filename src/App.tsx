import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Unlock,
  Zap,
} from 'lucide-react';
import { CyberPacketFlow } from './components/CyberPacketFlow';
import { MathFormula } from './components/MathFormula';
import { RsaStepVisualizer } from './components/RsaStepVisualizer';
import { COMMON_PRIMES, SAMPLE_MESSAGES } from './rsa/presets';
import { getValidPublicExponents, isPrimeBigInt, parseBigIntInput } from './rsa/rsaEngine';
import { useRsaStore } from './store/useRsaStore';

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable outside secure contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      title={`Copy ${label}`}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-300">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export function App() {
  const {
    pInput,
    qInput,
    eInput,
    messageMode,
    plainText,
    cipherText,
    decryptedText,
    keyData,
    encryptionResult,
    decryptionResult,
    keyError,
    encryptError,
    decryptError,
    setPInput,
    setQInput,
    setEInput,
    setMessageMode,
    setPlainText,
    setCipherText,
    applySampleMessage,
    generateKeys,
    randomizePrimes,
    encryptMessage,
    decryptMessage,
    loadExample,
    reset,
  } = useRsaStore();

  const validExponents = useMemo(() => {
    try {
      const p = parseBigIntInput(pInput, 'p');
      const q = parseBigIntInput(qInput, 'q');
      if (!isPrimeBigInt(p) || !isPrimeBigInt(q) || p === q) return [];
      const phi = (p - 1n) * (q - 1n);
      return getValidPublicExponents(phi, 24);
    } catch {
      return [];
    }
  }, [pInput, qInput]);

  const isExactRecovery =
    Boolean(decryptedText) &&
    Boolean(plainText) &&
    (messageMode === 'text'
      ? decryptedText === plainText
      : decryptedText.trim() === plainText.trim());

  const pipelineStages = [
    { label: 'Primes p, q', active: Boolean(keyData), tone: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10' },
    { label: 'n & φ(n)', active: Boolean(keyData), tone: 'text-amber-300 border-amber-500/40 bg-amber-500/10' },
    { label: 'Keys (e, d)', active: Boolean(keyData), tone: 'text-rose-300 border-rose-500/40 bg-rose-500/10' },
    { label: 'Encrypt C', active: Boolean(encryptionResult), tone: 'text-fuchsia-300 border-fuchsia-500/40 bg-fuchsia-500/10' },
    { label: 'Decrypt M', active: Boolean(decryptionResult), tone: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' },
  ];

  return (
    <div className="cyber-grid-bg relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Ambient Animated Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -left-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="animate-float-reverse absolute -right-24 top-24 h-96 w-96 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="animate-float-slow absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      {/* Hero Header */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 p-3 text-white shadow-[0_0_25px_-4px_rgba(34,211,238,0.65)]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                  <Zap className="h-3 w-3" />
                  Interactive Cyber Security Lab
                </div>
                <h1 className="animate-gradient-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 bg-clip-text text-xl font-black tracking-tight text-transparent sm:text-3xl">
                  RSA Algorithm EXPLAINED BY ASHISH TRIVEDI
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Test primes, watch modular math come alive, and trace every bit from key gen to
                  decryption.
                </p>
              </div>
            </div>

            {/* Neon Color Legend */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-cyan-200">
                <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                Public Key
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-rose-200">
                <span className="h-2 w-2 rounded-full bg-rose-400 shadow-[0_0_8px_#fb7185]" />
                Private Key
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-sky-200">
                <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                Plain Text
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-1 text-fuchsia-200">
                <span className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_8px_#e879f9]" />
                Cipher Text
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                Decrypted
              </span>
            </div>
          </div>

          {/* Live RSA Pipeline Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {pipelineStages.map((stage, idx) => (
              <div key={stage.label} className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition duration-300 ${
                    stage.active
                      ? stage.tone
                      : 'border-slate-800 bg-slate-900/60 text-slate-500'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      stage.active ? 'animate-pulse bg-current' : 'bg-slate-600'
                    }`}
                  />
                  {stage.label}
                </span>
                {idx < pipelineStages.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-slate-600" />
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
        {/* SECTION 1: RSA KEY GENERATION */}
        <section className="animate-slide-up rounded-3xl border border-slate-800 bg-slate-900/75 p-6 shadow-2xl backdrop-blur-xl">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_20px_-4px_rgba(251,191,36,0.65)]">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold tracking-tight text-white">
                  1. RSA Key Generation
                </h2>
                <p className="text-xs text-slate-400">
                  Pick or type two distinct primes <span className="font-mono text-cyan-300">p, q</span>{' '}
                  and a coprime public exponent <span className="font-mono text-cyan-300">e</span>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={randomizePrimes}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:-translate-y-0.5 hover:bg-amber-500/20 active:scale-95"
              >
                <Shuffle className="h-3.5 w-3.5 text-amber-300" />
                Random Primes
              </button>
              <button
                type="button"
                onClick={loadExample}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-200 transition hover:-translate-y-0.5 hover:bg-cyan-500/20 active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                Load Example
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-500/20 active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {/* Prime p */}
            <div className="space-y-1.5">
              <label htmlFor="prime-p-input" className="block text-xs font-bold text-slate-300">
                Prime Number (p)
              </label>
              <div className="flex gap-2">
                <input
                  id="prime-p-input"
                  type="text"
                  inputMode="numeric"
                  value={pInput}
                  onChange={(e) => setPInput(e.target.value)}
                  placeholder="e.g. 17"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm font-bold text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
                />
                <select
                  aria-label="Select preset prime p"
                  value={COMMON_PRIMES.includes(Number(pInput)) ? pInput : ''}
                  onChange={(e) => e.target.value && setPInput(e.target.value, true)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-bold text-slate-200 outline-none transition hover:border-slate-500 focus:border-cyan-400"
                >
                  <option value="">Primes</option>
                  {COMMON_PRIMES.map((prime) => (
                    <option key={prime} value={String(prime)}>
                      {prime}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Prime q */}
            <div className="space-y-1.5">
              <label htmlFor="prime-q-input" className="block text-xs font-bold text-slate-300">
                Prime Number (q)
              </label>
              <div className="flex gap-2">
                <input
                  id="prime-q-input"
                  type="text"
                  inputMode="numeric"
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                  placeholder="e.g. 11"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm font-bold text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
                />
                <select
                  aria-label="Select preset prime q"
                  value={COMMON_PRIMES.includes(Number(qInput)) ? qInput : ''}
                  onChange={(e) => e.target.value && setQInput(e.target.value, true)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-bold text-slate-200 outline-none transition hover:border-slate-500 focus:border-cyan-400"
                >
                  <option value="">Primes</option>
                  {COMMON_PRIMES.map((prime) => (
                    <option key={prime} value={String(prime)}>
                      {prime}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Public exponent e */}
            <div className="space-y-1.5">
              <label htmlFor="exponent-e-input" className="block text-xs font-bold text-slate-300">
                Public Exponent (e)
              </label>
              <div className="flex gap-2">
                <input
                  id="exponent-e-input"
                  type="text"
                  inputMode="numeric"
                  value={eInput}
                  onChange={(e) => setEInput(e.target.value)}
                  placeholder="e.g. 7"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm font-bold text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
                />
                <select
                  aria-label="Select valid public exponent e"
                  value={validExponents.includes(eInput.trim()) ? eInput.trim() : ''}
                  onChange={(e) => e.target.value && setEInput(e.target.value)}
                  disabled={validExponents.length === 0}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-bold text-slate-200 outline-none transition hover:border-slate-500 focus:border-cyan-400 disabled:opacity-40"
                >
                  <option value="">Valid e</option>
                  {validExponents.map((cand) => (
                    <option key={cand} value={cand}>
                      {cand}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Generate Keys Button */}
            <div className="flex items-end">
              <button
                type="button"
                onClick={generateKeys}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_0_24px_-4px_rgba(99,102,241,0.7)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
              >
                <KeyRound className="h-4 w-4" />
                Generate Key
              </button>
            </div>
          </div>

          {keyError && (
            <div
              role="alert"
              className="animate-pop-in mt-4 rounded-2xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-xs font-semibold text-rose-200"
            >
              {keyError}
            </div>
          )}

          {/* Generated Key Cards */}
          {keyData && (
            <div
              key={`${keyData.n}-${keyData.d}`}
              className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="animate-pop-in rounded-2xl border border-slate-700/80 bg-slate-950/75 p-4 transition hover:border-slate-500">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Modulus (n = p × q)
                </div>
                <div
                  data-testid="modulus-value"
                  className="mt-1.5 font-mono text-2xl font-black text-white"
                >
                  {keyData.n.toString()}
                </div>
              </div>

              <div
                style={{ animationDelay: '60ms' }}
                className="animate-pop-in rounded-2xl border border-amber-500/35 bg-amber-950/25 p-4 transition hover:border-amber-400/60"
              >
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  Totient φ(n)
                </div>
                <div
                  data-testid="totient-value"
                  className="mt-1.5 font-mono text-2xl font-black text-amber-200"
                >
                  {keyData.phi.toString()}
                </div>
              </div>

              <div
                style={{ animationDelay: '120ms' }}
                className="animate-pop-in rounded-2xl border-2 border-cyan-500/50 bg-cyan-950/30 p-4 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)] transition hover:-translate-y-0.5"
              >
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                  Public Key (e, n)
                </div>
                <div
                  data-testid="public-key-value"
                  className="mt-1.5 font-mono text-xl font-black text-cyan-100"
                >
                  ({keyData.e.toString()}, {keyData.n.toString()})
                </div>
              </div>

              <div
                style={{ animationDelay: '180ms' }}
                className="animate-pop-in rounded-2xl border-2 border-rose-500/50 bg-rose-950/30 p-4 shadow-[0_0_24px_-8px_rgba(244,63,94,0.45)] transition hover:-translate-y-0.5"
              >
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-300">
                  Private Key (d, n)
                </div>
                <div
                  data-testid="private-key-value"
                  className="mt-1.5 font-mono text-xl font-black text-rose-100"
                >
                  ({keyData.d.toString()}, {keyData.n.toString()})
                </div>
              </div>
            </div>
          )}
        </section>

        {/* LIVE PACKET TRANSMISSION VISUALIZER */}
        <CyberPacketFlow
          keyData={keyData}
          plainText={plainText}
          cipherText={cipherText}
          decryptedText={decryptedText}
        />

        {/* SECTION 2 & 3: ENCRYPTION AND DECRYPTION */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* ENCRYPTION SECTION */}
          <section className="animate-slide-up flex flex-col rounded-3xl border-2 border-sky-500/40 bg-slate-900/75 p-6 shadow-2xl backdrop-blur-xl transition duration-200 hover:border-sky-400/60">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)]">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-white">2. Encryption</h2>
                  <p className="text-xs text-slate-400">
                    Public Key <span className="font-mono font-bold text-cyan-300">(e, n)</span> ·{' '}
                    <MathFormula tex="C = M^{e} \bmod n" className="text-sky-300" />
                  </p>
                </div>
              </div>

              {keyData && (
                <span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-bold text-cyan-200">
                  Key: ({keyData.e.toString()}, {keyData.n.toString()})
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col space-y-4">
              {/* Mode Toggle + Sample Message Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950/90 p-1">
                  <button
                    type="button"
                    onClick={() => setMessageMode('text')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      messageMode === 'text'
                        ? 'bg-sky-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ASCII Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageMode('number')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      messageMode === 'number'
                        ? 'bg-sky-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Integer M
                  </button>
                </div>

                <select
                  aria-label="Select a sample message"
                  value=""
                  onChange={(e) => e.target.value && applySampleMessage(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 outline-none transition hover:border-slate-500 focus:border-sky-400"
                >
                  <option value="">Sample messages...</option>
                  {SAMPLE_MESSAGES.map((sample) => (
                    <option key={sample.id} value={sample.id}>
                      {sample.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plaintext-input"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-sky-300"
                >
                  {messageMode === 'text' ? 'Plain Text Message' : 'Plain Integer M (M < n)'}
                </label>
                <textarea
                  id="plaintext-input"
                  rows={2}
                  value={plainText}
                  onChange={(e) => setPlainText(e.target.value)}
                  placeholder={
                    messageMode === 'text'
                      ? 'Enter plain text (e.g. HELLO)...'
                      : 'Enter non-negative integer(s) < n (e.g. 65)...'
                  }
                  className="w-full rounded-2xl border border-sky-500/35 bg-slate-950/90 px-4 py-3 font-mono text-sm font-semibold text-sky-100 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <button
                type="button"
                onClick={encryptMessage}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-extrabold text-white shadow-[0_0_24px_-4px_rgba(56,189,248,0.6)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
              >
                <Lock className="h-4 w-4" />
                Encrypt
              </button>

              {encryptError && (
                <div
                  role="alert"
                  className="animate-pop-in rounded-2xl border border-rose-500/40 bg-rose-950/60 px-4 py-2.5 text-xs font-semibold text-rose-200"
                >
                  {encryptError}
                </div>
              )}

              <div className="mt-auto rounded-2xl border border-fuchsia-500/40 bg-fuchsia-950/25 p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
                    Generated Cipher Text (Blocks)
                  </span>
                  <CopyButton value={cipherText} label="Cipher Text" />
                </div>
                <p
                  key={`cipher-${cipherText}`}
                  data-testid="cipher-output"
                  className="animate-pop-in min-h-[2.75rem] break-all font-mono text-sm font-bold text-fuchsia-100"
                >
                  {cipherText ? (
                    cipherText
                  ) : (
                    <span className="font-sans font-normal text-slate-500">
                      Click &ldquo;Encrypt&rdquo; to compute cipher blocks.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* DECRYPTION SECTION */}
          <section className="animate-slide-up flex flex-col rounded-3xl border-2 border-emerald-500/40 bg-slate-900/75 p-6 shadow-2xl backdrop-blur-xl transition duration-200 hover:border-emerald-400/60">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-[0_0_20px_-4px_rgba(52,211,153,0.65)]">
                  <Unlock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-white">3. Decryption</h2>
                  <p className="text-xs text-slate-400">
                    Private Key <span className="font-mono font-bold text-rose-300">(d, n)</span> ·{' '}
                    <MathFormula tex="M = C^{d} \bmod n" className="text-emerald-300" />
                  </p>
                </div>
              </div>

              {keyData && (
                <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 font-mono text-xs font-bold text-rose-200">
                  Key: ({keyData.d.toString()}, {keyData.n.toString()})
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col space-y-4">
              <div>
                <label
                  htmlFor="ciphertext-input"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-fuchsia-300"
                >
                  Cipher Text Input (Space-Separated Integers)
                </label>
                <textarea
                  id="ciphertext-input"
                  rows={3}
                  value={cipherText}
                  onChange={(e) => setCipherText(e.target.value)}
                  placeholder="Cipher text blocks appear here (or enter integers < n)..."
                  className="w-full rounded-2xl border border-fuchsia-500/35 bg-slate-950/90 px-4 py-3 font-mono text-sm font-semibold text-fuchsia-100 outline-none transition focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-400/20"
                />
              </div>

              <button
                type="button"
                onClick={decryptMessage}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-[0_0_24px_-4px_rgba(52,211,153,0.6)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
              >
                <Unlock className="h-4 w-4" />
                Decrypt
              </button>

              {decryptError && (
                <div
                  role="alert"
                  className="animate-pop-in rounded-2xl border border-rose-500/40 bg-rose-950/60 px-4 py-2.5 text-xs font-semibold text-rose-200"
                >
                  {decryptError}
                </div>
              )}

              <div className="mt-auto rounded-2xl border border-emerald-500/40 bg-emerald-950/25 p-4">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                      Recovered Plain Text
                    </span>
                    {isExactRecovery && (
                      <span className="animate-pop-in inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        Exact Match
                      </span>
                    )}
                  </div>
                  <CopyButton value={decryptedText} label="Decrypted Message" />
                </div>
                <p
                  key={`decrypted-${decryptedText}`}
                  data-testid="decrypted-output"
                  className="animate-pop-in min-h-[2.75rem] break-all font-mono text-sm font-bold text-emerald-100"
                >
                  {decryptedText ? (
                    decryptedText
                  ) : (
                    <span className="font-sans font-normal text-slate-500">
                      Click &ldquo;Decrypt&rdquo; to recover the original message.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* SECTION 4: STEP-BY-STEP VISUALIZATION */}
        <RsaStepVisualizer
          keyData={keyData}
          encryptionResult={encryptionResult}
          decryptionResult={decryptionResult}
        />
      </main>
    </div>
  );
}

export default App;
