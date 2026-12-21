# Pocket Heist

Starter project for the Claude Code Masterclass.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Environment Setup

Login needs a secret for signing sessions. Create `.env.local` in the project root (it is gitignored) and add a value of at least 32 characters:

```bash
node -e "console.log('AUTH_SECRET=' + require('crypto').randomBytes(48).toString('base64url'))" > .env.local
```

`.env.example` lists the required variables. User accounts are stored locally in `data/users.json` for development.

## Running the Tests

```bash
npm test -- --run
```
