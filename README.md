# Expanse

Expanse is a static personal finance tracker built with React, Vite, Tailwind CSS, Recharts, and Lucide. It works on GitHub Pages without a backend. Profiles and finance records are stored in browser `localStorage`; receipt images and videos are stored in IndexedDB.

## Run locally

On Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. Select **Launch live demo** or create an account. The account is local to the current browser profile.

On macOS/Linux, replace `npm.cmd` with `npm`.

## GitHub Actions and Pages

The workflow in `.github/workflows/pages.yml` runs on pull requests and pushes to `main`. It installs the exact versions from `package-lock.json`, runs the production build, and publishes the `dist` artifact to GitHub Pages after a successful push to `main`. Pull requests run the build but do not deploy.

1. Create an empty repository on GitHub. Use a separate repository for this app. The app folder is nested under `Downloads`, which may already belong to another Git repository; run the following commands from the **Personal Expanse Tracker** folder, not from `Downloads`.
2. Replace `YOUR_GITHUB_USERNAME` and `YOUR_REPOSITORY` below, then push the `main` branch:

   ```powershell
   git init
   git add .
   git commit -m "Build Expanse personal finance tracker"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

3. In GitHub, open **Settings → Pages**, select **Build and deployment → Source → GitHub Actions**, and save. Pages must be enabled for the repository before the first deployment; otherwise the deploy step returns a 404.
4. Open the repository's **Actions** tab and wait for **Build and deploy to GitHub Pages** to finish. The deployed URL is shown on the workflow run and under **Settings → Pages**. For a project repository, it normally looks like `https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY/`.
5. For later updates, commit and push to `main`; Actions will build and deploy automatically.

If an earlier run failed with a Pages deployment 404, enable Pages as in step 3, push this updated workflow, then select **Actions → Build and deploy to GitHub Pages → Re-run all jobs** if no new run starts.

Each pull request checks that the app builds. Only pushes to `main` publish the site. Hash routing and Vite's relative asset base support GitHub Pages project URLs.

## Features

- Overview dashboard with income, spending, balance, cash-flow chart, category chart, and budget progress.
- Add, edit, search, filter, and delete income or expense transactions.
- Attach images or short videos to transactions; preview attachments in the media vault.
- Edit profile name, email, and intended use (Personal, Student, or Family). Student presets add Books, Transport, and Campus food categories.
- Add and remove spending categories, edit budgets, and choose display currency.
- New accounts default to INR. Existing accounts using the previous USD default switch to INR on next load; transaction numbers stay as entered and are not exchange-rate converted.
- English and Marathi interface labels, plus a warm light theme and dark theme.
- Export transactions as CSV; export and restore JSON transaction/budget backups.

## Browser storage and security

After sign-in, `expanse_session` keeps the user signed in across refreshes until sign-out. Account records, including passwords, are in `localStorage` under `expanse_users`. Finance data uses `expanse_data_<userId>`. Theme and language preferences use `expanse_theme` and `expanse_language`. Receipt files are in the IndexedDB database `expanse-media-v1` and are not included in JSON backups.

This is simulated client-side authentication, not production security: passwords are stored without encryption. Do not use a real password. Each visitor has separate storage in their own browser; sharing the Pages URL does not share login details or expenses. Clearing site data removes the local account and records.

## Service layer

`src/services/authService.js` and `src/services/expenseService.js` provide async operations with simulated network delay. Call `setSimulation(false)` on either service to disable the shared delay, or `setSimulation(true)` to enable it. Replace the service methods with API requests when adding a backend; UI components continue calling the services. `src/services/storage.js` contains the localStorage and IndexedDB adapters. Attachments are limited to 40 MB each in the UI.

## Project structure

```text
.
├── .github/workflows/pages.yml
├── public/
│   ├── demo-tech.svg
│   └── demo-trip.svg
├── src/
│   ├── services/
│   │   ├── authService.js
│   │   ├── expenseService.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── i18n.js
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```
