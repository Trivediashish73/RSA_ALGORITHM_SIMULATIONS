import { create } from 'zustand';
import {
  decryptRsa,
  encryptRsa,
  generateRsaKeys,
  getValidPublicExponents,
  isPrimeBigInt,
  parseBigIntInput,
} from '../rsa/rsaEngine';
import { SAMPLE_MESSAGES } from '../rsa/presets';
import type {
  MessageMode,
  RsaDecryptionResult,
  RsaEncryptionResult,
  RsaKeyData,
} from '../rsa/types';

interface RsaPlaygroundState {
  pInput: string;
  qInput: string;
  eInput: string;
  messageMode: MessageMode;
  plainText: string;
  cipherText: string;
  decryptedText: string;

  keyData: RsaKeyData | null;
  encryptionResult: RsaEncryptionResult | null;
  decryptionResult: RsaDecryptionResult | null;

  keyError: string | null;
  encryptError: string | null;
  decryptError: string | null;

  setPInput: (val: string, autoPickE?: boolean) => void;
  setQInput: (val: string, autoPickE?: boolean) => void;
  setEInput: (val: string) => void;
  setMessageMode: (mode: MessageMode) => void;
  setPlainText: (val: string) => void;
  setCipherText: (val: string) => void;
  applySampleMessage: (sampleId: string) => void;
  generateKeys: () => void;
  randomizePrimes: () => void;
  encryptMessage: () => void;
  decryptMessage: () => void;
  loadExample: () => void;
  reset: () => void;
}

function tryPickValidE(rawP: string, rawQ: string, currentE: string): string {
  try {
    const p = parseBigIntInput(rawP, 'p');
    const q = parseBigIntInput(rawQ, 'q');
    if (!isPrimeBigInt(p) || !isPrimeBigInt(q) || p === q) return currentE;
    const phi = (p - 1n) * (q - 1n);
    const valid = getValidPublicExponents(phi, 24);
    if (!valid.length) return currentE;
    if (valid.includes(currentE.trim())) return currentE;
    return valid.includes('7') ? '7' : valid[0];
  } catch {
    return currentE;
  }
}

function buildInitialState() {
  const defaultP = '17';
  const defaultQ = '11';
  const defaultE = '7';
  const defaultMsg = 'HELLO';
  const keyData = generateRsaKeys(defaultP, defaultQ, defaultE);
  const encryptionResult = encryptRsa(defaultMsg, 'text', keyData.e, keyData.n);
  const decryptionResult = decryptRsa(
    encryptionResult.cipherText,
    'text',
    keyData.d,
    keyData.n,
  );

  return {
    pInput: defaultP,
    qInput: defaultQ,
    eInput: defaultE,
    messageMode: 'text' as MessageMode,
    plainText: defaultMsg,
    cipherText: encryptionResult.cipherText,
    decryptedText: decryptionResult.recoveredText,
    keyData,
    encryptionResult,
    decryptionResult,
    keyError: null,
    encryptError: null,
    decryptError: null,
  };
}

export const useRsaStore = create<RsaPlaygroundState>((set, get) => ({
  ...buildInitialState(),

  setPInput: (val, autoPickE = false) => {
    const { qInput, eInput } = get();
    const nextE = autoPickE ? tryPickValidE(val, qInput, eInput) : eInput;
    set({
      pInput: val,
      eInput: nextE,
      keyError: null,
    });
  },

  setQInput: (val, autoPickE = false) => {
    const { pInput, eInput } = get();
    const nextE = autoPickE ? tryPickValidE(pInput, val, eInput) : eInput;
    set({
      qInput: val,
      eInput: nextE,
      keyError: null,
    });
  },

  setEInput: (eInput) => set({ eInput, keyError: null }),

  setMessageMode: (messageMode) =>
    set({
      messageMode,
      encryptError: null,
      decryptError: null,
      encryptionResult: null,
      decryptionResult: null,
      cipherText: '',
      decryptedText: '',
    }),

  setPlainText: (plainText) => set({ plainText, encryptError: null }),

  setCipherText: (cipherText) => set({ cipherText, decryptError: null }),

  applySampleMessage: (sampleId) => {
    const sample = SAMPLE_MESSAGES.find((item) => item.id === sampleId);
    if (!sample) return;

    const state = get();
    const nextP = sample.recommendedP ?? state.pInput;
    const nextQ = sample.recommendedQ ?? state.qInput;
    const nextE = tryPickValidE(nextP, nextQ, state.eInput);

    try {
      const keys = generateRsaKeys(nextP, nextQ, nextE);
      const enc = encryptRsa(sample.value, sample.mode, keys.e, keys.n);
      const dec = decryptRsa(enc.cipherText, sample.mode, keys.d, keys.n);
      set({
        pInput: nextP,
        qInput: nextQ,
        eInput: nextE,
        messageMode: sample.mode,
        plainText: sample.value,
        cipherText: enc.cipherText,
        decryptedText: dec.recoveredText,
        keyData: keys,
        encryptionResult: enc,
        decryptionResult: dec,
        keyError: null,
        encryptError: null,
        decryptError: null,
      });
    } catch {
      set({
        pInput: nextP,
        qInput: nextQ,
        eInput: nextE,
        messageMode: sample.mode,
        plainText: sample.value,
        cipherText: '',
        decryptedText: '',
        encryptionResult: null,
        decryptionResult: null,
        keyError: null,
        encryptError: null,
        decryptError: null,
      });
    }
  },

  generateKeys: () => {
    const { pInput, qInput, eInput } = get();
    try {
      const keyData = generateRsaKeys(pInput, qInput, eInput);
      set({
        keyData,
        keyError: null,
        encryptionResult: null,
        decryptionResult: null,
        cipherText: '',
        decryptedText: '',
        encryptError: null,
        decryptError: null,
      });
    } catch (err) {
      set({
        keyError: err instanceof Error ? err.message : 'Invalid RSA key parameters.',
      });
    }
  },

  randomizePrimes: () => {
    const asciiSafePrimes = [13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
    const idx1 = Math.floor(Math.random() * asciiSafePrimes.length);
    let idx2 = Math.floor(Math.random() * asciiSafePrimes.length);
    while (idx2 === idx1) {
      idx2 = Math.floor(Math.random() * asciiSafePrimes.length);
    }
    const pStr = String(asciiSafePrimes[idx1]);
    const qStr = String(asciiSafePrimes[idx2]);
    const phi = (BigInt(pStr) - 1n) * (BigInt(qStr) - 1n);
    const valid = getValidPublicExponents(phi, 12);
    const eStr = valid[Math.floor(Math.random() * Math.min(valid.length, 5))] ?? '7';
    const keyData = generateRsaKeys(pStr, qStr, eStr);

    const { plainText, messageMode } = get();
    try {
      const encryptionResult = plainText
        ? encryptRsa(plainText, messageMode, keyData.e, keyData.n)
        : null;
      const decryptionResult = encryptionResult
        ? decryptRsa(encryptionResult.cipherText, messageMode, keyData.d, keyData.n)
        : null;
      set({
        pInput: pStr,
        qInput: qStr,
        eInput: eStr,
        keyData,
        encryptionResult,
        decryptionResult,
        cipherText: encryptionResult ? encryptionResult.cipherText : '',
        decryptedText: decryptionResult ? decryptionResult.recoveredText : '',
        keyError: null,
        encryptError: null,
        decryptError: null,
      });
    } catch {
      set({
        pInput: pStr,
        qInput: qStr,
        eInput: eStr,
        keyData,
        encryptionResult: null,
        decryptionResult: null,
        cipherText: '',
        decryptedText: '',
        keyError: null,
        encryptError: null,
        decryptError: null,
      });
    }
  },

  encryptMessage: () => {
    const { keyData, plainText, messageMode } = get();
    if (!keyData) {
      set({
        encryptError: 'Generate a valid RSA Public & Private Key pair first.',
      });
      return;
    }

    try {
      const encryptionResult = encryptRsa(plainText, messageMode, keyData.e, keyData.n);
      set({
        encryptionResult,
        cipherText: encryptionResult.cipherText,
        decryptionResult: null,
        decryptedText: '',
        encryptError: null,
        decryptError: null,
      });
    } catch (err) {
      set({
        encryptError: err instanceof Error ? err.message : 'Encryption failed.',
      });
    }
  },

  decryptMessage: () => {
    const { keyData, cipherText, messageMode } = get();
    if (!keyData) {
      set({
        decryptError: 'Generate a valid RSA Public & Private Key pair first.',
      });
      return;
    }

    try {
      const decryptionResult = decryptRsa(cipherText, messageMode, keyData.d, keyData.n);
      set({
        decryptionResult,
        decryptedText: decryptionResult.recoveredText,
        decryptError: null,
      });
    } catch (err) {
      set({
        decryptError: err instanceof Error ? err.message : 'Decryption failed.',
      });
    }
  },

  loadExample: () => set(buildInitialState()),

  reset: () =>
    set({
      pInput: '',
      qInput: '',
      eInput: '',
      plainText: '',
      cipherText: '',
      decryptedText: '',
      keyData: null,
      encryptionResult: null,
      decryptionResult: null,
      keyError: null,
      encryptError: null,
      decryptError: null,
    }),
}));
