# Hammad Hanif Portfolio — Admin publishing setup

This project uses GitHub as the content store and Vercel's serverless function for protected admin actions. It does **not** use MongoDB, Supabase, or a separately managed database/server. The admin password and GitHub token are never placed in frontend JavaScript.

## 1. Push this project to GitHub and connect it to Vercel

Deploy the repository on Vercel with the project root set to the folder containing `index.html`, `api/`, and `portfolio-data.json`. Keep the Vercel project connected to the same GitHub repository/branch that the admin will update.

## 2. Create a GitHub token

Create a GitHub fine-grained personal access token for **only this portfolio repository**. Grant repository **Contents: Read and write** permission. Do not paste this token into any website file or share it publicly.

## 3. Add Vercel Environment Variables

In Vercel → Project → Settings → Environment Variables, add these values for Production (and Preview if you need admin access on previews):

- `ADMIN_EMAIL` — your private admin email
- `ADMIN_PASSWORD` — a long, unique password
- `ADMIN_SESSION_SECRET` — a random secret string, at least 32 characters
- `GITHUB_TOKEN` — the fine-grained GitHub token from step 2
- `GITHUB_OWNER` — GitHub account/organization that owns the repository
- `GITHUB_REPO` — repository name (not the URL)
- `GITHUB_BRANCH` — branch Vercel deploys, usually `main`
- `GITHUB_CONTENT_PATH` — `portfolio-data.json` (optional; this is the default)

After adding/changing variables, redeploy the Vercel project so the function receives them.

## 4. Use the admin panel

Open `https://YOUR-DOMAIN/admin.html`. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Add/edit projects or profile details. These are drafts in the current browser until you press **Publish Changes**. Publishing writes `portfolio-data.json` to GitHub; Vercel's Git integration then builds and deploys the updated portfolio.

## Notes and limitations

- Admin authentication is checked by `/api/admin` and the session cookie is HttpOnly, Secure, and signed. Credentials and GitHub token are server-side environment variables.
- CV uploads are embedded in the published JSON as a PDF data URL. Keep the PDF under 3 MB. This makes the public content file larger; for a large CV, replace the PDF in the repository and use its file path instead.
- Project image field accepts a path already present in the repository (for example `images/my-project.png`) or a publicly accessible image URL. The admin panel does not upload new image binaries to GitHub.
- The Publish button commits content to the configured GitHub branch. Vercel must be connected to that repository/branch with automatic deployments enabled.
- Keep the GitHub token private and give it access only to this repository.
