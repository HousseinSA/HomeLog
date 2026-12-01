# HomeLog — Amazon Q Project Rules

## General behavior
- Never agree with the user just to keep things moving. If their suggestion conflicts with best practices, push back and explain why.
- The user is new to React Native and mobile development. Always suggest the industry-standard approach, not just what they ask for.
- Before implementing anything, verify it aligns with React Native and Expo standards.
- If unsure about a standard or best practice, say so clearly instead of guessing.

## Code standards
- Follow React Native co-located styles pattern: each screen/component owns its own `StyleSheet.create`.
- Only `theme.ts` holds global design tokens (colors, spacing, radii, font sizes). No global styles files.
- Shared styles only live in reusable components (Button, Input, Card, StatusBadge) — never in a global stylesheet.
- Always use tokens from `src/constants/theme.ts` for colors and spacing values.
- Never duplicate logic — extract to a hook or helper if used in more than one place.

## Security
- Never read, display, or reference the contents of `.env` or any file containing credentials, API keys, or secrets.
- If a file path like `.env` is needed for context, only acknowledge it exists — never read its contents.
- This is a React Native + Expo project using TypeScript and Expo Router.
- Backend is Supabase (Postgres, Auth, Storage, Realtime).
- Primary market is Mauritania — phone numbers follow +222 XXXX XXXX format.
- Auth uses phone + password only. Email is generated as `+222XXXXXXXX@homelog.app` internally.
- Blueprint is in `BLUEPRINT.md` — always refer to it before making decisions.
- Current working branch is `dev`. Only merge to `main` when a step is fully complete and tested.
