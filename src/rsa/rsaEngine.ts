import type {
  EeaStep,
  MessageMode,
  ModPowStep,
  RsaBlockStep,
  RsaDecryptionResult,
  RsaEncryptionResult,
  RsaKeyData,
} from './types';

function modBigInt(a: bigint, m: bigint): bigint {
  return ((a % m) + m) % m;
}

export function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus === 1n) return 0n;
  let result = 1n;
  let b = modBigInt(base, modulus);
  let exp = exponent;

  while (exp > 0n) {
    if (exp % 2n === 1n) {
      result = (result * b) % modulus;
    }
    exp >>= 1n;
    if (exp > 0n) {
      b = (b * b) % modulus;
    }
  }
  return result;
}

export function modPowDetailed(
  base: bigint,
  exponent: bigint,
  modulus: bigint,
): { result: bigint; steps: ModPowStep[] } {
  if (modulus === 1n) {
    return { result: 0n, steps: [] };
  }

  const bits = exponent.toString(2);
  let result = 1n;
  const steps: ModPowStep[] = [];
  const baseMod = modBigInt(base, modulus);

  for (let i = 0; i < bits.length; i++) {
    const bit = bits[i] as '0' | '1';
    const prev = result;
    const squared = (prev * prev) % modulus;
    const squareFormula = `${prev}² mod ${modulus} = ${squared}`;

    if (bit === '1') {
      result = (squared * baseMod) % modulus;
      steps.push({
        bitIndex: i,
        bit,
        squareFormula,
        multiplyFormula: `${squared} × ${baseMod} mod ${modulus} = ${result}`,
        runningResult: result.toString(),
      });
    } else {
      result = squared;
      steps.push({
        bitIndex: i,
        bit,
        squareFormula,
        multiplyFormula: null,
        runningResult: result.toString(),
      });
    }
  }

  return { result, steps };
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function isPrimeBigInt(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n || n === 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;

  if (n <= 1_000_000_000_000n) {
    for (let i = 5n; i * i <= n; i += 6n) {
      if (n % i === 0n || n % (i + 2n) === 0n) {
        return false;
      }
    }
    return true;
  }

  // Deterministic Miller-Rabin for 64-bit integers and strong check beyond
  let d = n - 1n;
  let s = 0n;
  while (d % 2n === 0n) {
    d >>= 1n;
    s += 1n;
  }

  const bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const a of bases) {
    if (a >= n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let r = 1n; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

export function parseBigIntInput(raw: string, fieldName: string): bigint {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    throw new Error(`${fieldName} must be a valid integer.`);
  }
  return BigInt(trimmed);
}

export function extendedGcd(
  e: bigint,
  phi: bigint,
): { gcd: bigint; d: bigint; steps: EeaStep[] } {
  let oldR = phi;
  let r = e;
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  const steps: EeaStep[] = [];
  let stepNum = 0;

  while (r !== 0n) {
    const quotient = oldR / r;
    const nextR = oldR - quotient * r;
    const nextS = oldS - quotient * s;
    const nextT = oldT - quotient * t;

    stepNum += 1;
    steps.push({
      step: stepNum,
      quotient: quotient.toString(),
      remainder: nextR.toString(),
      xCoeff: nextS.toString(),
      yCoeff: nextT.toString(),
      equation: `${oldR} = (${quotient} × ${r}) + ${nextR}`,
    });

    oldR = r;
    r = nextR;
    oldS = s;
    s = nextS;
    oldT = t;
    t = nextT;
  }

  const d = modBigInt(oldT, phi);
  return { gcd: oldR, d, steps };
}

export function getValidPublicExponents(phi: bigint, limit = 24): string[] {
  if (phi <= 2n) return [];
  const results: string[] = [];
  for (let candidate = 3n; candidate < phi && results.length < limit; candidate += 2n) {
    if (gcdBigInt(candidate, phi) === 1n) {
      results.push(candidate.toString());
    }
  }
  if (phi > 65537n && gcdBigInt(65537n, phi) === 1n && !results.includes('65537')) {
    results.push('65537');
  }
  return results;
}

export function generateRsaKeys(rawP: string, rawQ: string, rawE: string): RsaKeyData {
  const p = parseBigIntInput(rawP, 'Prime p');
  const q = parseBigIntInput(rawQ, 'Prime q');

  if (!isPrimeBigInt(p)) {
    throw new Error(`p = ${p} is not a prime number. Please enter or select a prime number.`);
  }
  if (!isPrimeBigInt(q)) {
    throw new Error(`q = ${q} is not a prime number. Please enter or select a prime number.`);
  }
  if (p === q) {
    throw new Error(`p and q must be distinct prime numbers (both are currently ${p}).`);
  }

  const n = p * q;
  const phi = (p - 1n) * (q - 1n);

  if (phi <= 2n) {
    throw new Error(
      `φ(n) = ${phi} is too small (no integer e exists with 1 < e < φ(n)). Choose larger primes.`,
    );
  }

  const e = parseBigIntInput(rawE, 'Public exponent e');
  if (e <= 1n || e >= phi) {
    throw new Error(`Public exponent e must satisfy 1 < e < φ(n) (${phi}).`);
  }

  const { gcd, d, steps } = extendedGcd(e, phi);
  if (gcd !== 1n) {
    throw new Error(
      `Invalid public exponent e = ${e}: gcd(${e}, ${phi}) = ${gcd}, but it must equal 1.`,
    );
  }

  return {
    p,
    q,
    n,
    phi,
    e,
    d,
    eeaSteps: steps,
    verificationProduct: e * d,
  };
}

export function encryptRsa(
  rawInput: string,
  mode: MessageMode,
  e: bigint,
  n: bigint,
): RsaEncryptionResult {
  if (!rawInput.length) {
    throw new Error('Enter a plain text message or number to encrypt.');
  }

  const blockSteps: RsaBlockStep[] = [];
  const cipherBlocks: string[] = [];

  if (mode === 'number') {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      throw new Error('Enter an integer (or space-separated integers) to encrypt.');
    }
    const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
    tokens.forEach((token, idx) => {
      if (!/^\d+$/.test(token)) {
        throw new Error(`"${token}" is not a valid non-negative integer.`);
      }
      const m = BigInt(token);
      if (m >= n) {
        throw new Error(
          `Message integer M = ${m} must be strictly less than n = ${n}. Choose larger primes p and q or a smaller number.`,
        );
      }
      const { result: c, steps } = modPowDetailed(m, e, n);
      cipherBlocks.push(c.toString());
      blockSteps.push({
        index: idx,
        charLabel: null,
        inputValue: m.toString(),
        outputValue: c.toString(),
        formulaTex: `${m}^{${e}} \\bmod ${n} = ${c}`,
        modPowSteps: steps,
      });
    });
  } else {
    for (let i = 0; i < rawInput.length; i++) {
      const ch = rawInput[i];
      const code = BigInt(ch.charCodeAt(0));
      if (code >= n) {
        throw new Error(
          `Character '${ch}' has ASCII code ${code}, which is >= n (${n}). Select larger primes p and q so n > ${code}.`,
        );
      }
      const { result: c, steps } = modPowDetailed(code, e, n);
      cipherBlocks.push(c.toString());
      blockSteps.push({
        index: i,
        charLabel: ch,
        inputValue: code.toString(),
        outputValue: c.toString(),
        formulaTex: `${code}^{${e}} \\bmod ${n} = ${c}`,
        modPowSteps: steps,
      });
    }
  }

  return {
    mode,
    originalInput: rawInput,
    cipherBlocks,
    cipherText: cipherBlocks.join(' '),
    e,
    n,
    blockSteps,
  };
}

export function decryptRsa(
  cipherInput: string,
  mode: MessageMode,
  d: bigint,
  n: bigint,
): RsaDecryptionResult {
  const trimmed = cipherInput.trim();
  if (!trimmed) {
    throw new Error('Enter or generate cipher text integers to decrypt.');
  }

  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  const blockSteps: RsaBlockStep[] = [];
  const recoveredPieces: string[] = [];

  tokens.forEach((token, idx) => {
    if (!/^\d+$/.test(token)) {
      throw new Error(
        `Cipher token "${token}" is invalid. RSA cipher text must be space-separated integers.`,
      );
    }
    const c = BigInt(token);
    if (c >= n) {
      throw new Error(`Cipher value C = ${c} must be strictly less than n = ${n}.`);
    }

    const { result: m, steps } = modPowDetailed(c, d, n);
    let charLabel: string | null = null;

    if (mode === 'text') {
      if (m > 1_114_111n) {
        throw new Error(`Decrypted code ${m} exceeds valid Unicode range.`);
      }
      charLabel = String.fromCharCode(Number(m));
      recoveredPieces.push(charLabel);
    } else {
      recoveredPieces.push(m.toString());
    }

    blockSteps.push({
      index: idx,
      charLabel,
      inputValue: c.toString(),
      outputValue: m.toString(),
      formulaTex: `${c}^{${d}} \\bmod ${n} = ${m}`,
      modPowSteps: steps,
    });
  });

  return {
    mode,
    cipherInput: trimmed,
    recoveredText: mode === 'text' ? recoveredPieces.join('') : recoveredPieces.join(' '),
    d,
    n,
    blockSteps,
  };
}
