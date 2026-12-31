# Hammad Hanif Portfolio — Admin publishing setup

This portfolio uses GitHub as its content/file store and Vercel serverless functions for protected admin actions. It does **not** use MongoDB, Supabase, or a separately managed backend server.

## Vercel environment variables

Set these in Vercel → Project → Settings → Environment Variables, then redeploy:

- `ADMIN_EMAIL` — private admin email
- `ADMIN_PASSWORD` — long, unique admin password
- `ADMIN_SESSION_SECRET` — random secret, at least 32 characters
- `GITHUB_TOKEN` — fine-grained token for this repository only
- `GITHUB_OWNER` — GitHub account/organization name
- `GITHUB_REPO` — repository name
- `GITHUB_BRANCH` — deployment branch, normally `main`
- `GITHUB_CONTENT_PATH` — optional; defaults to `portfolio-data.json`

The GitHub token needs repository Contents: Read and write and Metadata: Read-only. Keep the token only in Vercel environment variables. Never put it in frontend JavaScript or commit it to GitHub.

## Admin panel

Open `/admin.html`, sign in, and manage:

- Projects: add, edit, delete, set an image URL/path, or upload an image from your computer.
- CV & Skills: edit personal details, summary, technical skills, experience, education, certifications and languages.
- Preview CV: opens `/resume.html`, a printable CV generated from the same published portfolio data. Use the browser's Print → Save as PDF option to download the latest CV.
- Optional PDF upload: replaces `Hammad_Hanif_Resume.pdf` in the repository as an archived PDF copy. The dynamic `/resume.html` CV is the version that automatically reflects project/skill/experience edits.

Draft content is stored in the current browser until **Publish Changes** is pressed. Publishing writes `portfolio-data.json` to GitHub; Vercel's Git integration must be connected to this same repository/branch with automatic deployments enabled.

## Image and PDF uploads

The admin panel uploads image/PDF binaries through the protected `/api/admin` Vercel function directly to GitHub. No manual GitHub image upload is required. Supported project images: JPG, PNG, WEBP, GIF and AVIF. Maximum upload size: 2.8 MB per file. Uploaded binaries are committed to GitHub immediately; project/CV content remains a draft until Publish Changes.

## Security and deployment notes

- Authentication is checked server-side by `/api/admin`.
- The session cookie is HttpOnly, Secure, SameSite=Lax and signed.
- Credentials and GitHub token are read only from Vercel environment variables.
- Vercel must deploy from the repository branch configured in `GITHUB_BRANCH`.
- A custom 404 page is provided as `404.html`; `500.html` is included for use as a generic server-error page.
- Favicon and Open Graph/social preview assets on the public portfolio are preserved.


## CV editing and PDF export
- Edit all CV/profile sections from Admin → CV & Skills. Add another entry using the Add buttons below each list editor; projects are managed in the Projects tab and automatically appear in the CV.
- Use Preview / Download CV to open the same A4 CV layout. The admin preview reads the current browser draft (`?draft=1`); the public resume page reads published data.
- To download the updated CV, use Download / Save as PDF and select “Save as PDF” in the browser print dialog. The PDF is generated from the exact same HTML/CSS shown in preview, so the downloaded layout matches the preview.
- Facebook, Instagram and WhatsApp links are shown in the homepage contact / Hire Me section.
