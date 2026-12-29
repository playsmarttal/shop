# PlaySmart shop

Standalone demo storefront. It reads catalog and availability from the warehouse HTTP API and posts checkout orders to the warehouse. It does not import warehouse domain or database code.

Shared HTTP types and helpers come from [`@playsmart/contract`](https://github.com/playsmarttal/contract) (`github:playsmarttal/contract`).

## Local setup

1. Start the warehouse API.
2. Copy the env template and install:

```bash
cp .env.example .env.local
npm install
npm run dev
```

The shop is at http://localhost:3001. Old `/shop/...` links redirect there.

## Checks

```bash
npm test
npm run build
```

Health check: `GET /api/health`.
