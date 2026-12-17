import { describe, expect, it } from 'vitest';
import {
  decryptRsa,
  encryptRsa,
  generateRsaKeys,
  getValidPublicExponents,
  isPrimeBigInt,
  modPow,
} from './rsaEngine';
import { useRsaStore } from '../store/useRsaStore';

describe('RSA Math Engine', () => {
  it('validates prime numbers accurately', () => {
    expect(isPrimeBigInt(2n)).toBe(true);
    expect(isPrimeBigInt(17n)).toBe(true);
    expect(isPrimeBigInt(61n)).toBe(true);
    expect(isPrimeBigInt(104729n)).toBe(true);
    expect(isPrimeBigInt(1n)).toBe(false);
    expect(isPrimeBigInt(15n)).toBe(false);
    expect(isPrimeBigInt(221n)).toBe(false);
  });

  it('generates textbook RSA keys (p=61, q=53, e=17)', () => {
    const keys = generateRsaKeys('61', '53', '17');
    expect(keys.n).toBe(3233n);
    expect(keys.phi).toBe(3120n);
    expect(keys.d).toBe(2753n);
    expect((keys.e * keys.d) % keys.phi).toBe(1n);

    // Textbook numeric example: M = 65 -> C = 2790 -> M = 65
    const enc = encryptRsa('65', 'number', keys.e, keys.n);
    expect(enc.cipherText).toBe('2790');

    const dec = decryptRsa(enc.cipherText, 'number', keys.d, keys.n);
    expect(dec.recoveredText).toBe('65');
  });

  it('encrypts and decrypts ASCII text messages cleanly', () => {
    const keys = generateRsaKeys('17', '11', '7');
    expect(keys.n).toBe(187n);
    expect(keys.phi).toBe(160n);
    expect(keys.d).toBe(23n);

    const message = 'HELLO CYBER!';
    const enc = encryptRsa(message, 'text', keys.e, keys.n);
    const dec = decryptRsa(enc.cipherText, 'text', keys.d, keys.n);
    expect(dec.recoveredText).toBe(message);
  });

  it('computes valid public exponents coprime to phi(n)', () => {
    const candidates = getValidPublicExponents(160n, 6);
    expect(candidates).toEqual(['3', '7', '9', '11', '13', '17']);
  });

  it('rejects invalid RSA parameters with descriptive errors', () => {
    expect(() => generateRsaKeys('15', '11', '7')).toThrow(/not a prime/i);
    expect(() => generateRsaKeys('17', '17', '7')).toThrow(/distinct prime/i);
    expect(() => generateRsaKeys('2', '3', '2')).toThrow(/too small/i);
    expect(() => generateRsaKeys('17', '11', '10')).toThrow(/gcd/i);
    expect(() => generateRsaKeys('17', '11', '161')).toThrow(/1 < e < φ\(n\)/i);
  });

  it('rejects messages containing codes >= n and invalid cipher blocks', () => {
    const smallKeys = generateRsaKeys('3', '11', '7'); // n = 33
    expect(() => encryptRsa('A', 'text', smallKeys.e, smallKeys.n)).toThrow(/ASCII code 65/i);
    expect(() => encryptRsa('33', 'number', smallKeys.e, smallKeys.n)).toThrow(/strictly less than n/i);
    expect(() => decryptRsa('abc', 'number', smallKeys.d, smallKeys.n)).toThrow(/invalid/i);
    expect(() => decryptRsa('35', 'number', smallKeys.d, smallKeys.n)).toThrow(/strictly less than n/i);
  });

  it('handles large BigInt modular exponentiation without precision loss', () => {
    const keys = generateRsaKeys('1009', '1013', '65537');
    expect(keys.n).toBe(1022117n);
    expect(modPow(123456n, keys.e * keys.d, keys.n)).toBe(123456n);
  });

  it('Zustand store: generates keys, encrypts, decrypts, and resets cleanly', () => {
    const store = useRsaStore.getState();
    store.setPInput('61');
    store.setQInput('53');
    store.setEInput('17');
    store.generateKeys();

    let state = useRsaStore.getState();
    expect(state.keyData?.n).toBe(3233n);
    expect(state.keyData?.d).toBe(2753n);

    store.setMessageMode('number');
    store.setPlainText('65');
    store.encryptMessage();
    state = useRsaStore.getState();
    expect(state.cipherText).toBe('2790');

    store.decryptMessage();
    expect(useRsaStore.getState().decryptedText).toBe('65');

    store.reset();
    state = useRsaStore.getState();
    expect(state.pInput).toBe('');
    expect(state.qInput).toBe('');
    expect(state.eInput).toBe('');
    expect(state.keyData).toBeNull();
    expect(state.cipherText).toBe('');
    expect(state.decryptedText).toBe('');
  });
});
