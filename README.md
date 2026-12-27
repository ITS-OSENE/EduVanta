This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Course AI helper

The course assistant and AI quiz generator use OpenAI's Responses API. To enable them locally, add a server-side key to `.env.local` in the project root:

```env
OPENAI_API_KEY=your-openai-api-key
```

`OPENAI_MODEL` is optional; it defaults to `gpt-4.1-mini`. Restart the development server after changing environment variables. Never expose the key with a `NEXT_PUBLIC_` prefix.

The OpenAI project associated with the key must have API credits available. On Windows, if the assistant reports a connection error caused by Node not trusting a system certificate, start the development server with Node's system certificate store:

```powershell
npm run dev:system-ca -- --port 3100
```

This keeps TLS certificate verification enabled. Use a Node version that supports `--use-system-ca`.

The catalog currently contains course titles and categories, not syllabi or lesson materials. The assistant and quizzes therefore use general subject knowledge and do not represent any university's syllabus. The chat is not persisted. Before public launch, add authentication and distributed rate/usage limits to protect student privacy and control API costs.

## Google sign-in

EduVanta uses Auth.js with Google OAuth and Neon PostgreSQL for student accounts and database-backed sessions. Keep these values in the server-only `.env.local` file:

```env
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
AUTH_SECRET=your-random-auth-secret
DATABASE_URL=your-neon-postgresql-connection-url
DIRECT_URL=your-neon-direct-connection-url
```

Google OAuth credentials may already be present in your local environment. Never publish or commit `.env.local`. Generate an Auth.js secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

In Google Cloud Console, add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Add the matching callback URL for your production domain before deployment. In Neon, use its pooled connection URL for `DATABASE_URL` and its direct connection URL for `DIRECT_URL`. Generate and apply schema migrations with:

```powershell
npm run db:generate
npm run db:migrate:dev
```

For deployment, run `npm run db:migrate:deploy` as a release step. New Google users receive a student profile on their first successful sign-in; sessions and OAuth account records are stored in PostgreSQL.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
