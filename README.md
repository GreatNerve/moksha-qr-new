# Moksha QR — Setup Guide

## Prerequisites

- **Node.js** v20+
- **PostgreSQL** (local or Docker)
- **Redis** (local or Docker)
- **mkcert** (for local HTTPS — required for mobile camera access)

---

## 1. Clone & Install

```bash
git clone https://github.com/GreatNerve/moksha-qr-new
cd moksha-qr-new
npm install
```

---

## 2. PostgreSQL Setup

### Using Docker (recommended)

```bash
docker run -d \
  --name postgres-moksha \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=moksha \
  -p 5432:5432 \
  postgres:16-alpine
```

### Using existing PostgreSQL

```sql
CREATE DATABASE moksha;
```

---

## 3. Redis Setup

### Using Docker (recommended)

```bash
docker run -d \
  --name redis-moksha \
  -p 6379:6379 \
  redis:alpine
```

---

## 4. Generate Secret Keys

Each secret below must be a random 32+ character string. Generate them using one of these commands:

**Node.js (run in terminal):**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**PowerShell:**

```powershell
[System.Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

Run the command **4 times** to get 4 unique secrets for `AUTH_SECRET`, `QR_TOKEN_SECRET`, `QR_SELFIE_SECRET`, and `SECRET_KEY`.


---

## 7. Database Migration

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Seed preset departments (optional):

```bash
npx tsx src/scripts/seedDepartments.ts
```

---

## 8. HTTPS Setup (required for mobile camera)

Browsers block `getUserMedia` (camera) on non-HTTPS connections from non-localhost origins. A local SSL certificate is required to use the scanner and selfie pages from a phone.

### Step 1 — Download mkcert

**Windows:**

Download `mkcert-v1.4.4-windows-amd64.exe` from:

```
https://github.com/FiloSottile/mkcert/releases/download/v1.4.4/mkcert-v1.4.4-windows-amd64.exe
```

Rename the downloaded file to `mkcert.exe` and place it in the **project root** (`D:\@2026\moksha-qr-new\mkcert.exe`).

**Linux / Raspberry Pi:**

```bash
sudo apt install libnss3-tools
wget https://github.com/FiloSottile/mkcert/releases/download/v1.4.4/mkcert-v1.4.4-linux-arm64 -O mkcert
chmod +x mkcert
sudo mv mkcert /usr/local/bin/
```

### Step 2 — Install the local CA

**Windows** — open **PowerShell as Administrator** in the project root:

```powershell
.\mkcert.exe -install
```

**Linux / RPi:**

```bash
mkcert -install
```

> This installs a local Certificate Authority into your system trust store so your browser trusts the generated cert.

### Step 3 — Generate certificates

First find your machine's local IP:

```powershell
# Windows
ipconfig
# Look for "IPv4 Address" under your active adapter

# Linux / RPi
ip addr show | grep "inet "
```

Then generate the cert — replace `192.168.1.7` with your actual IP:

```bash
mkdir certs
```

**Windows:**

```powershell
.\mkcert.exe -key-file certs/key.pem -cert-file certs/cert.pem localhost 192.168.1.7 127.0.0.1
```

**Linux / RPi:**

```bash
mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 192.168.1.7 127.0.0.1
```

> If your IP changes (e.g. on a different network), regenerate the cert with the new IP and restart the server.
> To avoid this permanently, set a **static IP** on your machine.

### Step 4 — Install root CA on mobile

Find the CA root folder:

```powershell
.\mkcert.exe -CAROOT
# Prints: C:\Users\Dheeraj\AppData\Local\mkcert
```

Copy `rootCA.pem` from that folder to your phone:

**Android:** Settings → Security → Encryption & Credentials → Install a certificate → CA Certificate → select `rootCA.pem`

**iPhone:** AirDrop the file → tap Install → Settings → General → About → Certificate Trust Settings → toggle on

> `certs/` is in `.gitignore` — never commit private keys to the repo.

---

## 9. Running the Project

### Development with HTTPS (mobile access)

```bash
npm run dev:https
```

Open on mobile: `https://192.168.1.7:3000`

### Development HTTP (desktop only)

```bash
npm run dev
```

### Production (RPi or local server)

```bash
npm run build
npm run start:https
```

Uses `server.mts` with Node's built-in HTTPS — no reverse proxy needed.

---

## 10. Scripts Reference

| Script | Description |
|---|---|
| `npm run dev` | HTTP dev server (localhost only) |
| `npm run dev:https` | HTTPS dev server (mobile + LAN access) |
| `npm run build` | Production build |
| `npm run start` | HTTP production server |
| `npm run start:https` | HTTPS production server via `server.mts` |
| `npm run lint` | ESLint check |

---

## 11. First Run Checklist

- [ ] PostgreSQL running and `moksha` database created
- [ ] Redis running on port `6379`
- [ ] `.env` file created with all secrets filled in
- [ ] `npx prisma migrate dev` completed successfully
- [ ] `mkcert` installed and CA trusted on development machine
- [ ] `certs/key.pem` and `certs/cert.pem` generated
- [ ] Root CA (`rootCA.pem`) installed on mobile device
- [ ] `NEXT_PUBLIC_BASE_URL` set to `https://YOUR_IP:3000`
- [ ] `DEV_ALLOWED_ORIGINS` set to your machine IP
- [ ] At least one `SUPER_ADMIN` user created

---

## 12. Creating the First Admin User

Open Prisma Studio to manually create a user:

```bash
npx prisma studio
```

Or run the seed script if available:

```bash
npx tsx src/scripts/seedAdmin.ts
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Camera not working on mobile | Must use `https://` — run `npm run dev:https` or `start:https` |
| Camera blocked opening from Gmail | In-app browsers block camera — open the link in Chrome or Safari |
| `ERR_CERT_INVALID` on phone | Root CA not installed — follow Step 8, Step 4 above |
| IP changed, cert shows invalid | Regenerate cert with new IP (`mkcert` command in Step 8, Step 3) |
| Redis connection refused | Start container: `docker start redis-moksha` |
| Prisma migration fails | Check `DATABASE_URL` and ensure PostgreSQL is running |
| `start:https` fails — cert not found | Run `mkdir certs` and generate cert as per Step 8, Step 3 |
| Secrets look identical in `.env` | Run the `node -e` command separately for each secret |
