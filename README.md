# Life OS 2027

## Run it
1. Install Node.js (LTS) from nodejs.org.
2. Create a free project at supabase.com.
3. In Supabase, open SQL Editor, paste `supabase/schema.sql`, and run it once.
4. Copy `.env.example` to `.env`. Add your project URL and anon (publishable) key. Never use the service-role key.
5. In a terminal in this folder: `npm install`, then `npm run dev`.

## Deploy
Push to GitHub, import into Vercel, add the two variables from `.env`.
Then in Supabase > Authentication > URL Configuration, set the Site URL to your Vercel address
(use http://localhost:5173 while developing).
