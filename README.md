# Alushaj Garden — Website + Gallery Backend

This turns your Canva design into a real, working one-page website, plus a
small backend that lets you add/remove gallery photos from a simple admin
page — no code editing required.

## What's inside

```
site/
├── server.js            Backend (Express) — serves the site + gallery API
├── package.json
├── .env.example          Copy to .env and set your own admin password
├── data/
│   └── gallery.json      Where gallery photo info is stored
└── public/
    ├── index.html         The website (Home / Rreth Nesh / Shërbimet / Galleria / Kontaktet — all one page, nav links jump to sections)
    ├── admin.html          Password-protected page to manage gallery photos
    ├── css/style.css
    ├── js/main.js          Hero carousel, services, loads gallery from the API
    ├── js/admin.js         Admin login, upload, edit caption, delete
    ├── images/             Your real photos, pulled from the Canva PDF
    └── uploads/            New photos added via the admin page land here
```

## Running it locally

You'll need [Node.js](https://nodejs.org) installed (version 18 or newer).

```bash
cd site
npm install
cp .env.example .env      # then open .env and change ADMIN_PASSWORD
npm start
```

Open **http://localhost:3000** for the website, and
**http://localhost:3000/admin.html** to manage the gallery.

The default admin password (only if you skip creating `.env`) is
`alushaj2026` — change it before putting this online.

## How the gallery admin works

1. Go to `/admin.html` and enter the admin password.
2. Upload a photo and (optionally) a short caption, click **Ngarko Foton**.
3. The photo instantly appears in the **Galleria** section of the live site.
4. You can edit captions or delete photos any time from the same page.

Photos are stored in `public/uploads/` and tracked in `data/gallery.json` —
no database setup needed. Back up that folder + file if you ever move
servers.

## Putting the site online

This is a normal Node.js app, so it runs on almost any host that supports
Node — for example [Render](https://render.com), [Railway](https://railway.app),
or a small VPS. General steps:

1. Push this folder to a Git repository (or upload it directly).
2. Set the environment variable `ADMIN_PASSWORD` in your host's dashboard —
   don't rely on the `.env` file in production.
3. Set the start command to `npm start`.
4. Point your domain (e.g. alushajgarden.com) at the host once it's live.

If you'd like, I can also help you deploy this to a specific host once
you've picked one.

## Notes

- The contact section currently links directly to phone/email and shows a
  map — no contact-form backend was requested, so it's kept simple. Say the
  word if you'd like a working contact form added (it would email
  submissions to you).
- All text is in Albanian, matching your original design. Let me know if
  you want an English version too.
