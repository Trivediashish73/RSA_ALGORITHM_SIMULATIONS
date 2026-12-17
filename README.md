# RSA Algorithm Playground

An interactive, static, client-side-only educational web application for Cyber Security students to explore how the **RSA public-key cryptosystem** works step by step.

## Features

- **RSA Key Generation:**
  - Choose primes `p` and `q` from preset lists or enter custom integers (verified with BigInt primality and distinctness checks).
  - Compute modulus `n = p × q` and Euler's totient `φ(n) = (p − 1)(q − 1)`.
  - Select or enter public exponent `e` coprime to `φ(n)` (`1 < e < φ(n)`).
  - Compute private exponent `d = e⁻¹ mod φ(n)` using the Extended Euclidean Algorithm.
  - Display **Public Key `(e, n)`** and **Private Key `(d, n)`** clearly.
- **Encryption & Decryption:**
  - Encrypt ASCII text messages (character-by-character) or single integer blocks (`M < n`) using `C = M^e mod n`.
  - Decrypt cipher blocks back to the original message using `M = C^d mod n`.
  - Built-in sample messages and validation alerts for invalid primes, exponents, or oversized message values.
- **Step-by-Step Mathematical Visualization:**
  - KaTeX-rendered mathematical formulas and calculated values across all 6 stages of RSA.
  - Expandable Extended Euclidean Algorithm table and binary square-and-multiply modular exponentiation traces.
- **100% Browser-Based:** No backend, no database, and zero runtime network calls.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Zustand**
- **KaTeX** (bundled locally)
- **Vitest**

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit tests
npm test

# Typecheck and build production bundle into dist/
npm run build

# Preview built bundle locally
npm run preview
```

## GitHub Pages Deployment

- [vite.config.ts](./vite.config.ts) sets `base: './'` so assets resolve cleanly under any GitHub Pages subpath.
- [.github/workflows/deploy.yml](./.github/workflows/deploy.yml) automatically runs `npm test` and `npm run build` on every push to `main` and deploys `dist/` to GitHub Pages.
- In your GitHub repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.
