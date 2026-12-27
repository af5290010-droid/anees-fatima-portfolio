# Anees Fatima — Developer Portfolio

Production-ready portfolio website for **Anees Fatima** (Lahore, Pakistan), built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Three Fiber, and Firebase (Authentication, Firestore, Storage).

## Features

- **Interactive 3D Hero**: Lazy-loaded neural-network sphere with floating geometry, mouse parallax, adaptive particle count (mobile vs desktop), reduced-motion fallback, and WebGL error boundary.
- **Dynamic Accent Switcher**: Switch between Cyan, Violet, Magenta, and Emerald themes site-wide.
- **Real-time Admin CMS (`/admin`)**: Owner-only dashboard with 11 tabs to edit Profile, Resume/CV, Projects, Achievements/Experience, Certifications, Skills, Services, Education, Contact Links, Messages Inbox, and SEO/Settings.
- **End-to-End File Uploads**: Client-side WebP compression (max 1600px wide), file type & size validation (5 MB images / 10 MB PDFs), preview before confirmation, progress percentage, cancel support, unique filenames, and cleanup of replaced files.
- **Privacy First**: Phone number is hidden by default (`showPhone: false`). Father's name, date of birth, marital status, and declaration are strictly excluded from the entire codebase and seed data.
- **Contact Form Protection**: Zod + React Hook Form validation, honeypot spam trap, client-side rate limiting, and Firestore security-rule validation.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure `firebase-applet-config.json` (or `.env` variables from `.env.example`) points to your Firebase project.
3. Run unit tests:
   ```bash
   npx tsx --test src/lib/portfolioMath.test.ts
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Production Build & Vercel Deployment

1. Push this repository to GitHub.
2. Import the repository in **Vercel**:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add environment variables from `.env.example` (`VITE_FIREBASE_*`, `VITE_ADMIN_UID`, `VITE_ADMIN_EMAIL`).
4. In **Firebase Console**:
   - Enable **Google** and **Email/Password** under *Authentication > Sign-in method*.
   - Add your Vercel domain to *Authentication > Settings > Authorized domains*.
   - Create Firestore and Storage databases.
   - Deploy rules:
     ```bash
     firebase deploy --only firestore:rules,storage
     ```
5. Optionally connect your custom domain under *Vercel Project Settings > Domains*.

## How to Edit Content

1. Visit `/admin/login` and sign in with the verified owner account (`af5290010@gmail.com`).
2. Open **SEO & Settings** and click **Initialize Database with Seed Data** once (if Firestore is empty).
3. Use any of the 11 tabs to update text, upload screenshots/certificates/CV, toggle phone visibility, or read visitor messages. Changes publish live immediately.

## Things the Owner Must Replace

- Profile photo (upload in **Admin > Profile**)
- Clean, redacted CV PDF without private personal details (upload in **Admin > Resume**)
- Certificate files and dates for Python (Kaggle), PHP Programming Course, Data Analytics & Microsoft Excel, and AWS Workshop (upload in **Admin > Certifications**)
- NASA Space Apps Challenge year and venue (**Admin > Projects** and **Admin > Experience**)
- Raswars Hackathon event type confirmation and date (**Admin > Experience**)
- Confirm spelling of **Team Medtronyx** (**Admin > Experience** and **About**)
- AWS Workshop date (**Admin > Experience** and **Admin > Certifications**)
- AI Commander technologies list and project screenshot (**Admin > Projects**)
- LinkedIn and GitHub profile URLs (**Admin > Contact Links**)
- Optional starting prices for services (**Admin > Services**)
- Optional 0–100 proficiency levels for skills (**Admin > Skills**)
- PHP Programming Course and Data Analytics & Excel issuing organizations (**Admin > Certifications**)
