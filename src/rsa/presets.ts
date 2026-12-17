export const COMMON_PRIMES: number[] = [
  3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
  101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193,
  197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293,
];

export interface SampleMessage {
  id: string;
  label: string;
  mode: 'text' | 'number';
  value: string;
  recommendedP?: string;
  recommendedQ?: string;
}

export const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: 'hello',
    label: '"HELLO" (ASCII Text)',
    mode: 'text',
    value: 'HELLO',
    recommendedP: '17',
    recommendedQ: '11',
  },
  {
    id: 'cyber',
    label: '"CYBER 101" (ASCII Text)',
    mode: 'text',
    value: 'CYBER 101',
    recommendedP: '17',
    recommendedQ: '11',
  },
  {
    id: 'rsa',
    label: '"RSA Key!" (ASCII Text)',
    mode: 'text',
    value: 'RSA Key!',
    recommendedP: '61',
    recommendedQ: '53',
  },
  {
    id: 'num-65',
    label: '65 (Single Integer Block)',
    mode: 'number',
    value: '65',
    recommendedP: '17',
    recommendedQ: '11',
  },
  {
    id: 'num-4',
    label: '4 (Small Textbook Example)',
    mode: 'number',
    value: '4',
    recommendedP: '3',
    recommendedQ: '11',
  },
];
