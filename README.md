# Neuron — AI Community Blog

A professional, SEO-optimized blogging platform built with **Next.js 16**, where
anyone can sign up, write articles in Markdown, and publish them publicly.

Built for the AI community — but you can write about anything.

---

## ✨ Features

- **Accounts** — sign up / log in (secure JWT sessions, hashed passwords)
- **Write & publish** — Markdown editor with live preview, cover images, tags
- **Drafts** — save privately, publish when ready
- **Public blog** — clean homepage, featured post, article pages
- **Author profiles** — every writer gets a public profile page
- **Dashboard** — manage your posts, see view counts
- **Kadak SEO** — per-page meta tags, Open Graph, Twitter cards, JSON-LD
  structured data, automatic `sitemap.xml` and `robots.txt`
- **Professional UI** — responsive, Tailwind CSS, polished design

---

## 🚀 Run it locally

```bash
# 1. Install dependencies (already done)
npm install

# 2. Set up the database (already done — creates dev.db)
npx prisma migrate dev

# 3. (Optional) Add demo articles
npm run seed

# 4. Start the dev server
npm run dev
```

Open **http://localhost:3000**

> Demo login (after `npm run seed`): `demo@synapse.blog` / `demo1234`

---

## 🌍 Deploy to Vercel + your custom domain

Vercel runs on serverless functions, so you **cannot** use the local SQLite file
in production. Use a free hosted Postgres database instead (takes 2 minutes).

### Step 1 — Create a free Postgres database

Use **[Neon](https://neon.tech)** (recommended) or **[Supabase](https://supabase.com)**.
Copy the connection string, which looks like:

```
postgresql://user:password@host/dbname?sslmode=require
```

### Step 2 — Switch Prisma to Postgres

In [`prisma/schema.prisma`](prisma/schema.prisma) change the provider:

```prisma
datasource db {
  provider = "postgresql"   // was "sqlite"
  url      = env("DATABASE_URL")
}
```

### Step 3 — Push your code to GitHub

```bash
git init
git add .
git commit -m "Neuron AI blog"
# create a repo on github.com, then:
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### Step 4 — Import the project on Vercel

1. Go to **[vercel.com/new](https://vercel.com/new)** and import your GitHub repo.
2. Add these **Environment Variables** (Settings → Environment Variables):

   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | your Neon/Supabase connection string |
   | `AUTH_SECRET` | a long random string (see below) |
   | `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` |

   Generate a secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Click **Deploy**.

### Step 5 — Create the database tables

After the first deploy, run the migration against your production DB once
(from your local machine, with the production `DATABASE_URL` set):

```bash
# PowerShell
$env:DATABASE_URL="postgresql://...your prod url..."
npx prisma migrate deploy
```

### Step 6 — Connect your custom domain

1. In Vercel → your project → **Settings → Domains**, add your domain.
2. At your domain registrar, add the DNS records Vercel shows you
   (usually an `A` record to Vercel's IP, or a `CNAME` to `cname.vercel-dns.com`).
3. Wait for DNS to propagate — HTTPS is automatic.
4. Update `NEXT_PUBLIC_SITE_URL` to your final domain and redeploy.

---

## 🔎 SEO checklist (already done for you)

- ✅ Unique title + description per page
- ✅ Open Graph & Twitter card tags
- ✅ JSON-LD `BlogPosting` structured data on articles
- ✅ Canonical URLs
- ✅ `sitemap.xml` (auto-generated from published posts)
- ✅ `robots.txt`
- ✅ Mobile-friendly, fast (server-rendered)

After deploying, submit your site to
**[Google Search Console](https://search.google.com/search-console)** and add
your `sitemap.xml` there for indexing.

---

## 🗂 Project structure

```
src/
  app/
    page.tsx              Home (article feed)
    blog/[slug]/          Single article (SEO + JSON-LD)
    author/[id]/          Public author profile
    write/                Create a post (protected)
    edit/[id]/            Edit a post (protected)
    dashboard/            Manage your posts (protected)
    login/ signup/        Auth pages
    api/                  Auth + posts REST endpoints
    sitemap.ts robots.ts  SEO
  components/             Navbar, Footer, PostCard, editor, etc.
  lib/                    prisma, auth, validation, helpers
prisma/
  schema.prisma          Database models (User, Post)
  seed.ts                Demo content
```

## 🛠 Tech

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Prisma · SQLite/Postgres ·
JWT auth (jose + bcrypt) · react-markdown
