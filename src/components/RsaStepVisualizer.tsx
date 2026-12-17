import type {
  RsaDecryptionResult,
  RsaEncryptionResult,
  RsaKeyData,
} from '../rsa/types';
import { BlockTraceList } from './BlockTraceList';
import { MathFormula } from './MathFormula';

interface RsaStepVisualizerProps {
  keyData: RsaKeyData | null;
  encryptionResult: RsaEncryptionResult | null;
  decryptionResult: RsaDecryptionResult | null;
}

function StepBadge({ number, glowClass }: { number: number; glowClass: string }) {
  return (
    <span
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black tracking-tight shadow-md ${glowClass}`}
    >
      0{number}
    </span>
  );
}

export function RsaStepVisualizer({
  keyData,
  encryptionResult,
  decryptionResult,
}: RsaStepVisualizerProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-block rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
            Interactive Math Breakdown
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-white">
            Step-by-Step RSA Mathematical Walkthrough
          </h2>
          <p className="text-xs text-slate-400">
            Follow every stage from choosing two primes to decrypting the original message.
          </p>
        </div>
      </div>

      {!keyData ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
          Enter valid primes <span className="font-mono font-bold text-cyan-300">p</span>,{' '}
          <span className="font-mono font-bold text-cyan-300">q</span>, and public exponent{' '}
          <span className="font-mono font-bold text-cyan-300">e</span>, then click{' '}
          <span className="font-bold text-white">Generate Key</span> to unlock the step-by-step
          breakdown.
        </div>
      ) : (
        <div key={`${keyData.p}-${keyData.q}-${keyData.e}`} className="space-y-5">
          {/* Steps 1-3 Grid */}
          <div className="grid gap-4 md:grid-cols-3">
            {/* Step 1: Prime Selection */}
            <div className="animate-slide-up rounded-3xl border border-slate-800 bg-slate-900/75 p-5 shadow-xl backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-cyan-500/40">
              <div className="mb-3 flex items-center gap-3">
                <StepBadge
                  number={1}
                  glowClass="bg-gradient-to-br from-cyan-400 to-blue-500 text-slate-950"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-white">Prime Selection</h3>
                  <p className="text-[11px] text-slate-400">Two distinct primes (secret)</p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-cyan-500/20 bg-slate-950/80 p-3 text-sm text-cyan-200">
                <MathFormula
                  displayMode
                  tex={`p = ${keyData.p}, \\quad q = ${keyData.q}, \\quad p \\neq q`}
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-400">
                Both <span className="font-mono font-bold text-cyan-300">{keyData.p.toString()}</span>{' '}
                and <span className="font-mono font-bold text-cyan-300">{keyData.q.toString()}</span>{' '}
                are verified prime numbers.
              </p>
            </div>

            {/* Step 2: Modulus n */}
            <div
              style={{ animationDelay: '70ms' }}
              className="animate-slide-up rounded-3xl border border-slate-800 bg-slate-900/75 p-5 shadow-xl backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40"
            >
              <div className="mb-3 flex items-center gap-3">
                <StepBadge
                  number={2}
                  glowClass="bg-gradient-to-br from-indigo-400 to-violet-500 text-white"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-white">Modulus Calculation</h3>
                  <p className="text-[11px] text-slate-400">Shared by both keys</p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-indigo-500/25 bg-indigo-950/35 p-3 text-sm text-indigo-200">
                <MathFormula
                  displayMode
                  tex={`n = p \\times q = ${keyData.p} \\times ${keyData.q} = ${keyData.n}`}
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-400">
                Every message integer <span className="font-mono text-slate-200">M</span> must
                satisfy <MathFormula tex={`0 \\le M < ${keyData.n}`} className="text-indigo-300" />.
              </p>
            </div>

            {/* Step 3: Euler's Totient */}
            <div
              style={{ animationDelay: '140ms' }}
              className="animate-slide-up rounded-3xl border border-slate-800 bg-slate-900/75 p-5 shadow-xl backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-amber-500/40"
            >
              <div className="mb-3 flex items-center gap-3">
                <StepBadge
                  number={3}
                  glowClass="bg-gradient-to-br from-amber-300 to-orange-500 text-slate-950"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-white">Euler&apos;s Totient φ(n)</h3>
                  <p className="text-[11px] text-slate-400">Coprime count (secret)</p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-amber-500/25 bg-amber-950/25 p-3 text-sm text-amber-200">
                <MathFormula
                  displayMode
                  tex={`\\varphi(n) = (p - 1)(q - 1) = ${keyData.p - 1n} \\times ${keyData.q - 1n} = ${keyData.phi}`}
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-400">
                Defines the modular arithmetic ring used to solve for{' '}
                <span className="font-mono font-bold text-rose-300">d</span>.
              </p>
            </div>
          </div>

          {/* Step 4: Public & Private Key Generation */}
          <div
            style={{ animationDelay: '180ms' }}
            className="animate-slide-up space-y-4 rounded-3xl border border-slate-800 bg-slate-900/75 p-5 shadow-xl backdrop-blur"
          >
            <div className="flex items-center gap-3">
              <StepBadge
                number={4}
                glowClass="bg-gradient-to-br from-cyan-400 via-indigo-500 to-rose-500 text-white"
              />
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Public &amp; Private Key Generation
                </h3>
                <p className="text-xs text-slate-400">
                  Confirm gcd(e, φ(n)) = 1 and solve d = e⁻¹ mod φ(n) via Extended Euclidean
                  Algorithm
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2">
              <div className="space-y-2 rounded-2xl border border-cyan-500/30 bg-cyan-950/25 p-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                  Public Key Pair (Shared Openly)
                </div>
                <div className="overflow-x-auto py-1 text-sm text-cyan-100">
                  <MathFormula
                    tex={`1 < e < ${keyData.phi}, \\quad \\gcd(${keyData.e}, ${keyData.phi}) = 1`}
                  />
                </div>
                <div className="overflow-x-auto text-sm font-bold text-cyan-300">
                  <MathFormula
                    tex={`K_{\\text{pub}} = (e, n) = (${keyData.e}, ${keyData.n})`}
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-rose-500/30 bg-rose-950/25 p-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-300">
                  Private Key Pair (Modular Inverse)
                </div>
                <div className="overflow-x-auto py-1 text-sm text-rose-100">
                  <MathFormula
                    tex={`e \\cdot d \\equiv 1 \\pmod{\\varphi(n)} \\implies ${keyData.e} \\times ${keyData.d} = ${keyData.verificationProduct} \\equiv 1 \\pmod{${keyData.phi}}`}
                  />
                </div>
                <div className="overflow-x-auto text-sm font-bold text-rose-300">
                  <MathFormula
                    tex={`K_{\\text{priv}} = (d, n) = (${keyData.d}, ${keyData.n})`}
                  />
                </div>
              </div>
            </div>

            {keyData.eeaSteps.length > 0 && (
              <details>
                <summary className="cursor-pointer text-xs font-bold text-cyan-300 transition hover:text-cyan-200">
                  Show Extended Euclidean Algorithm Steps for d = {keyData.d.toString()}
                </summary>
                <div className="custom-scrollbar mt-2.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/90">
                  <table className="w-full border-collapse text-left font-mono text-xs">
                    <thead className="border-b border-slate-800 bg-slate-900 font-sans text-[11px] font-bold text-slate-400">
                      <tr>
                        <th className="px-3.5 py-2.5">Step</th>
                        <th className="px-3.5 py-2.5">Division Equation</th>
                        <th className="px-3.5 py-2.5">Quotient</th>
                        <th className="px-3.5 py-2.5">Remainder</th>
                        <th className="px-3.5 py-2.5">t (Candidate d)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keyData.eeaSteps.map((row) => (
                        <tr
                          key={row.step}
                          className="border-b border-slate-800/70 last:border-b-0 hover:bg-slate-900/60"
                        >
                          <td className="px-3.5 py-2 font-bold text-slate-300">{row.step}</td>
                          <td className="px-3.5 py-2 text-slate-200">{row.equation}</td>
                          <td className="px-3.5 py-2 text-slate-400">{row.quotient}</td>
                          <td className="px-3.5 py-2 text-slate-400">{row.remainder}</td>
                          <td className="px-3.5 py-2 font-bold text-rose-300">{row.yCoeff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>

          {/* Steps 5 & 6: Encryption & Decryption Process */}
          <div className="grid gap-5 xl:grid-cols-2">
            {/* Step 5: Encryption */}
            <div className="animate-slide-up space-y-4 rounded-3xl border border-fuchsia-500/30 bg-slate-900/75 p-5 shadow-xl backdrop-blur">
              <div className="flex items-center gap-3">
                <StepBadge
                  number={5}
                  glowClass="bg-gradient-to-br from-sky-400 to-fuchsia-500 text-white"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-white">Encryption Process</h3>
                  <p className="text-xs text-slate-400">
                    Raise each message block M to power e modulo n
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-fuchsia-500/25 bg-fuchsia-950/25 p-3 text-center text-fuchsia-200">
                <MathFormula
                  displayMode
                  tex={`C = M^{e} \\bmod n = M^{${keyData.e}} \\bmod ${keyData.n}`}
                />
              </div>

              {!encryptionResult ? (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/50 p-6 text-center text-xs text-slate-400">
                  Click <span className="font-bold text-sky-300">Encrypt</span> above to trace
                  each encrypted block.
                </div>
              ) : (
                <BlockTraceList mode="encrypt" steps={encryptionResult.blockSteps} />
              )}
            </div>

            {/* Step 6: Decryption */}
            <div className="animate-slide-up space-y-4 rounded-3xl border border-emerald-500/30 bg-slate-900/75 p-5 shadow-xl backdrop-blur">
              <div className="flex items-center gap-3">
                <StepBadge
                  number={6}
                  glowClass="bg-gradient-to-br from-fuchsia-500 to-emerald-400 text-slate-950"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-white">Decryption Process</h3>
                  <p className="text-xs text-slate-400">
                    Raise each cipher block C to power d modulo n to recover M
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/25 p-3 text-center text-emerald-200">
                <MathFormula
                  displayMode
                  tex={`M = C^{d} \\bmod n = C^{${keyData.d}} \\bmod ${keyData.n}`}
                />
              </div>

              {!decryptionResult ? (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/50 p-6 text-center text-xs text-slate-400">
                  Click <span className="font-bold text-emerald-300">Decrypt</span> above to trace
                  how the original message is recovered.
                </div>
              ) : (
                <BlockTraceList mode="decrypt" steps={decryptionResult.blockSteps} />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
