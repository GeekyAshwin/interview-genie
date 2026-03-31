# Interview Genie

Interview Genie is a production-oriented AI mock interview SaaS built with Next.js 14 App Router, TypeScript, MongoDB Atlas, Prisma, Auth.js, Tailwind CSS, and OpenAI.

## Features

- Email/password auth with Google OAuth and password reset flow
- Resume-aware AI-generated mock interviews with 20 questions
- Per-answer AI evaluation and final report generation
- Dashboard, history, profile, and PDF report export
- Prisma models for users, interviews, questions, answers, reports, and resumes

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your credentials.

3. Generate Prisma client and push schema:

```bash
npm run prisma:generate
npm run prisma:push
```

4. Start the app:

```bash
npm run dev
```

## Environment Variables

- `DATABASE_URL`
- `OPENAI_API_KEY`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `MAIL_FROM`

## Deployment

- Deploy the app to Vercel
- Use MongoDB Atlas for the database
- Add the same environment variables in Vercel project settings
