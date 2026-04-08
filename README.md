# Omen Studio Archive

Private photo session archive for Omen Photo Studio — structured upload, fast retrieval, and resilient background uploads of RAW files backed by Cloudflare R2.

---

## Prerequisites

- Node.js 18+
- Docker (for local MinIO storage simulation — no R2 account needed during development)
- A Cloudflare account with an R2 bucket created (production only)
- `pnpm` (recommended) or `npm`

---

## Setup

### 1. Install dependencies

```bash
pnpm install
# or
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in every variable:

| Variable | Where to find it |
|---|---|
| `R2_ACCOUNT_ID` | Cloudflare Dashboard → right sidebar |
| `R2_ACCESS_KEY_ID` | R2 → Manage R2 API Tokens → Create Token |
| `R2_SECRET_ACCESS_KEY` | Same token creation screen |
| `R2_BUCKET_NAME` | The name of the bucket you created |
| `R2_ENDPOINT_URL` | `https://<account_id>.r2.cloudflarestorage.com` |
| `NEXTAUTH_SECRET` | Run: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` for dev, your domain in prod |
| `ADMIN_EMAIL` | Your login email |
| `ADMIN_PASSWORD_HASH` | See below |
| `DATABASE_URL` | `file:./dev.db` (default SQLite) |

#### Generating the admin password hash

```bash
node -e "const b=require('bcryptjs'); b.hash('YOUR_PASSWORD_HERE', 10).then(console.log)"
```

Copy the output and paste it as the value of `ADMIN_PASSWORD_HASH` in `.env.local`.

---

### 3. Set up the database

```bash
pnpm db:migrate
# or
npx prisma migrate dev --name init
```

This creates a `prisma/dev.db` SQLite file locally.

---

### 4. Set up object storage

#### Option A — MinIO (local dev, no R2 account needed)

Requires Docker. Run:

```bash
docker run -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  quay.io/minio/minio server /data --console-address ":9001"
```

| URL | Purpose |
|---|---|
| `http://localhost:9000` | S3 API endpoint used by the app |
| `http://localhost:9001` | MinIO browser console — create buckets, inspect files |

One-time bucket setup:
1. Open `http://localhost:9001` and log in with `minioadmin` / `minioadmin`
2. Create a bucket named `omen-archive`
3. Set the bucket access policy to **Private**

Then set these values in `.env.local`:

```env
R2_ACCOUNT_ID=local
R2_ACCESS_KEY_ID=minioadmin
R2_SECRET_ACCESS_KEY=minioadmin
R2_BUCKET_NAME=omen-archive
R2_ENDPOINT_URL=http://localhost:9000
```

To switch to production R2 later, replace these five variables with real Cloudflare credentials — no code changes required.

---

#### Option B — Cloudflare R2 (production)

### 4. Set up Cloudflare R2

1. Create a bucket in the Cloudflare R2 dashboard.
2. Under **Settings → CORS Policy**, add:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

3. For production, replace `http://localhost:3000` with your actual domain.

---

### 5. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to `/login`.

---

## Production build

```bash
pnpm build
pnpm start
```

### Environment variables in production

Set all variables from `.env.local.example` in your hosting provider's environment config. Never commit `.env.local` to version control.

### Recommended hosting

- **Vercel** — zero-config Next.js deployment, works with R2 via server-side API routes
- **Railway / Render** — if you want to keep the SQLite file on a persistent volume
- For persistence with SQLite, ensure the build environment mounts a persistent volume at the path where `DATABASE_URL` points

---

## Project structure

```
omen-studio-archive/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth.js handler
│   │   ├── sessions/              # POST (create), search/GET
│   │   ├── sessions/[id]/         # DELETE
│   │   ├── sessions/[id]/presign/ # GET presigned share URLs
│   │   ├── sessions/[id]/tags/    # PATCH tags
│   │   └── upload/presign/        # POST presigned PUT URL
│   ├── (protected)/               # Auth-gated pages
│   │   ├── page.tsx               # Dashboard
│   │   ├── sessions/page.tsx      # Session library
│   │   ├── sessions/[id]/page.tsx # Session detail
│   │   └── upload/page.tsx        # Upload form
│   ├── login/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── sessions/                  # SessionCard, SessionGrid, FileList, etc.
│   ├── upload/                    # UploadDropzone, UploadQueuePanel, etc.
│   └── shared/                    # NavBar, TagBadge, SearchBar, etc.
├── lib/
│   ├── auth.ts                    # NextAuth config
│   ├── db.ts                      # Prisma client singleton
│   ├── r2.ts                      # R2/S3 helpers (server-only)
│   ├── stores/uploadStore.ts      # Zustand upload queue
│   └── utils/
│       ├── cn.ts                  # clsx + tailwind-merge
│       └── folderName.ts          # Folder name generation + formatters
├── prisma/schema.prisma
├── types/index.ts
├── middleware.ts                  # Route protection
├── .cursorrules
├── .env.local.example
└── package.json
```

---

## Phase 2 TODOs (flagged in code)

- `lib/r2.ts` → `deleteFolder()` — implement actual R2 object deletion
- `app/api/sessions/[id]/route.ts` → add R2 cleanup on session delete
- Migrate SQLite to PostgreSQL when scaling beyond single-server

---

## License

Private — Omen Photo Studio, Tacloban City, Philippines.
