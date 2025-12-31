# AI-opinto-ohjaaja

Next.js (App Router) + TypeScript + Tailwind + Postgres + pgvector.
Chat (streaming) + RAG (ohjelmatietokanta) + Admin CSV upload.

## 1) Local-käynnistys

### A) Ympäristö
1. Kopioi `.env.example` → `.env.local`
2. Täytä ainakin:
   - DATABASE_URL
   - AUTH_JWT_SECRET
   - OPENAI_API_KEY

### B) DB ylös
```bash
docker compose up -d
```

### C) Install + dev
```bash
npm i
npm run dev
```

Avaa: [http://localhost:3000](http://localhost:3000)

## 2) Admin-käyttäjä (seed)

Tee admin DB:hen ajamalla tämä kerran:

```bash
npm run db:init
```

Se käyttää `.env.local` arvoja:
- ADMIN_SEED_EMAIL
- ADMIN_SEED_PASSWORD

## 3) Ohjelmadatan lisääminen (CSV upload)

1. Kirjaudu: `/admin/login`
2. Mene: `/admin/programs`
3. Liitä CSV-teksti ja lähetä.

CSV header:
```
name,institution,city,level,duration,description,tags,prerequisites,outcomes,url
```

tags erotellaan `|`-merkillä.

Valmis seed-data löytyy: `data/programs.seed.csv`

## 4) Chat + RAG

Chat endpoint:
- POST `/api/chat/stream`

Se:
1. tekee embeddingin käyttäjän viestistä
2. hakee top-k ohjelmat pgvectorilla
3. syöttää ne mallille "lähdemuistiinpanoina"
4. pakottaa JSON-vastauksen:
   - final_answer (Markdown)
   - summary_json (JSON)
   - uncertainty (list)
   - citations (Program-id lista)

UI näyttää Markdownin + avaa JSON-paneelin.

## 5) Deploy (Vercel + Supabase)

### Supabase
1. Luo Supabase projekti
2. Ota connection string ja laita Vercelin env:iin:
   - DATABASE_URL
3. Suorita `docker/init.sql` Supabase SQL editorissa (pgvector ext + taulut)

### Vercel
1. Import repo Verceliin
2. Set env vars:
   - DATABASE_URL
   - AUTH_JWT_SECRET
   - OPENAI_API_KEY
   - OPENAI_MODEL
   - OPENAI_EMBED_MODEL
3. Deploy.

Huom:
- Supabase vaatii pgvectorin: `CREATE EXTENSION IF NOT EXISTS vector;`
- Indeksit kannattaa ajaa kun dataa kertyy.

## 6) Tietosuoja

- UI varoittaa: "Älä jaa arkaluonteista tietoa"
- STORE_ANON_CHAT voidaan kytkeä pois envillä:
  ```
  STORE_ANON_CHAT=false
  ```

## 7) Projektin rakenne

```
ai-opinto-ohjaaja/
├── docker/
│   └── init.sql          # Tietokantaskeema + pgvector
├── data/
│   └── programs.seed.csv # Demo-ohjelmat (34 kpl)
├── tools/
│   └── db-init.mjs       # Admin-käyttäjän luonti
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── page.tsx      # Landing
│   │   ├── chat/
│   │   │   └── page.tsx  # Chat UI
│   │   ├── admin/
│   │   │   ├── login/
│   │   │   ├── programs/
│   │   │   └── ping/
│   │   └── api/
│   │       ├── chat/stream/
│   │       ├── sessions/
│   │       └── admin/
│   ├── components/
│   │   ├── Chat.tsx
│   │   ├── ChatComposer.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── ProfileForm.tsx
│   │   ├── QuickActions.tsx
│   │   ├── RecommendationCards.tsx
│   │   ├── JsonPanel.tsx
│   │   ├── HeaderBar.tsx
│   │   ├── Banner.tsx
│   │   └── AdminGuard.tsx
│   ├── lib/
│   │   ├── db.ts
│   │   ├── env.ts
│   │   ├── auth.ts
│   │   ├── llm/
│   │   │   ├── LLMClient.ts
│   │   │   └── OpenAIClient.ts
│   │   ├── rag/
│   │   │   ├── embed.ts
│   │   │   ├── retrieve.ts
│   │   │   └── prompt.ts
│   │   ├── parsing/
│   │   │   └── responseSchema.ts
│   │   └── logging/
│   │       └── logger.ts
│   └── server/
│       └── repositories/
│           ├── sessionsRepo.ts
│           ├── programsRepo.ts
│           └── adminRepo.ts
├── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 8) Ominaisuudet

- **Landing page** - Suomenkielinen etusivu
- **Chat UI** - Mobiili-ensin, streaming, pikavalintanapit
- **RAG** - pgvector-pohjainen ohjelmahaku
- **Profiililomake** - Valinnainen, parantaa suosituksia
- **AI-vastausformaatti** - Neliosainen rakenne + JSON-yhteenveto
- **Admin** - JWT-autentikointi, CSV upload
- **Tietosuoja** - Varoitusbannerit, poista keskustelu -toiminto

## 9) Teknologiat

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- PostgreSQL + pgvector
- OpenAI API (Chat + Embeddings)
- jose (JWT)
- bcryptjs
- zod (validointi)
