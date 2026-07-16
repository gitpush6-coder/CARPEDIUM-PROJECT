# CARPE DIEM

Premium everyday clothing with custom printing for teams, creators, events, and businesses.

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

3. Run development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Build

```bash
npm run build
npm run lint
```

## Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment instructions.

## Tech Stack

- Next.js 16
- Firebase (Auth, Firestore, Storage)
- Razorpay
- Playwright
- Vitest