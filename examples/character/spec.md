# Animate a Character

In Studio, open a saved Character and choose Publish → Just the character. Enable Developer Features and register http://localhost:4011 on each project. For browser-only use, enable public client-only embeds. All eligible Characters share the project policy and visitors can spend its credits.

From `sveltekit`, copy `.env.example` to `.env`, set PROJECT_ID and CHARACTER_ID and run `npm install` and `npm run dev`. Requires the Character-enabled SDK release. Open http://localhost:4011. Select a project, load the character, press Start and speak text. Choose a short recording to play the file or stream it as a MediaStreamTrack. No microphone access is requested.

To compare two pipelines, enable the same Character in another project and set SECOND_PROJECT_ID. Close the session before switching. Each project resolves its own website access, speech settings and billing. Audio uses no voice synthesis.

For server authentication, set LIFORMA_API_KEY to a server key with the required project grants and DEMO_PASSWORD to a long random secret. Restart. Select server authentication, sign in and load the Character. The same-origin endpoint validates the session cookie, configured origin and permitted IDs. Public embeds can stay off. Use your own identity, rate limits and per-user authorisation in production.

Verify a blocked origin or incorrect password cannot launch. An unsuccessful server request must never retry as a public embed.
