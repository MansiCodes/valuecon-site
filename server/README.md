# VALUECON API

Express + MongoDB backend for WhatsApp OTP auth, cart/wishlist/orders, recent views, and Sensay chat.

## Setup

1. Install MongoDB locally (or set `MONGODB_URI` to Atlas).
2. `cd server && npm install`
3. Copy `.env.example` → `.env` and fill secrets.
4. `npm run dev` → `http://localhost:4000`

Frontend Vite proxies `/api` → `:4000`.

## Auth

- `POST /api/auth/otp/request` `{ phone }` — sends WhatsApp OTP  
  - Prefer **AiSensy** (same as Centralisation / P&L): set `AISENSY_API_KEY` + `AISENSY_OTP_CAMPAIGN`
  - Else `OTP_DEV_MODE=true` logs OTP and returns `devCode` (local testing)
  - Else Twilio WhatsApp when `TWILIO_*` is set and `OTP_DEV_MODE=false`
- `POST /api/auth/otp/verify` `{ phone, code }` → JWT
- `POST /api/auth/email/otp/request` `{ email }` — emails a 6-digit code (SMTP via `SMTP_*`; dev fallback prints it)
- `POST /api/auth/email/otp/verify` `{ email, code }` → JWT
- `GET /api/auth/config` → `{ googleClientId }`; `POST /api/auth/google` `{ credential }` → JWT (needs `GOOGLE_CLIENT_ID`)
- `GET /api/auth/me` Bearer token

## Shop (auth required)

Cart, wishlist, checkout, buy-now, recent views under `/api/shop/*`.

## Sensay

Set `SENSAY_API_KEY` + `SENSAY_REPLICA_UUID`. Chat falls back to local replies if unset.
