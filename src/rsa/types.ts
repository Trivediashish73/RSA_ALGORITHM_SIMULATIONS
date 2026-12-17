export type MessageMode = 'text' | 'number';

export interface EeaStep {
  step: number;
  quotient: string;
  remainder: string;
  xCoeff: string;
  yCoeff: string;
  equation: string;
}

export interface RsaKeyData {
  p: bigint;
  q: bigint;
  n: bigint;
  phi: bigint;
  e: bigint;
  d: bigint;
  eeaSteps: EeaStep[];
  verificationProduct: bigint;
}

export interface ModPowStep {
  bitIndex: number;
  bit: '0' | '1';
  squareFormula: string;
  multiplyFormula: string | null;
  runningResult: string;
}

export interface RsaBlockStep {
  index: number;
  charLabel: string | null;
  inputValue: string;
  outputValue: string;
  formulaTex: string;
  modPowSteps: ModPowStep[];
}

export interface RsaEncryptionResult {
  mode: MessageMode;
  originalInput: string;
  cipherBlocks: string[];
  cipherText: string;
  e: bigint;
  n: bigint;
  blockSteps: RsaBlockStep[];
}

export interface RsaDecryptionResult {
  mode: MessageMode;
  cipherInput: string;
  recoveredText: string;
  d: bigint;
  n: bigint;
  blockSteps: RsaBlockStep[];
}
