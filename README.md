# Ball Owl — Personal AI Butler (Coral Hackathon)

Ball Owl is a personal AI butler that recommends what the user should do next by combining calendar, tasks, preferences, and developer activity using Coral as the integration layer.

Key demo points
- Coral-powered data sources: `google_calendar`, `github`, and a custom `ballowl` source (schedules, tasks, preferences).
- Deterministic recommendation engine (no LLM required) using live Coral SQL queries.
- Lightweight Next.js frontend demonstrating the "Follow my schedule" flow with real recommendations.

Quick start
1. Start the dev server:
```bash
npm run dev
```
2. Ensure Coral is installed and authenticated locally.
3. Run example Coral queries:
```bash
coral sql --format json "SELECT * FROM ballowl.tasks"
coral sql --format json "SELECT * FROM google_calendar.events LIMIT 5"
coral sql --format json "SELECT * FROM github.events LIMIT 10"
```
4. Open the app and select the "Follow my schedule" intent to see recommendations.

Why this wins the hackathon
- Demonstrates Coral's SQL interface and multi-source reasoning with a custom source.
- Uses live data (calendar + GitHub + Supabase) to produce actionable recommendations.
- Easy demo path for judges: show Coral queries → show app recommending actions.

Files of interest
- `src/app/api/assistant/recommendation/route.ts` — Coral queries + recommendation logic
- `src/components/assistant/assistant-panel.tsx` — UI wiring for the follow-schedule flow
- `src/lib/coral.ts` — helper that runs `coral.exe sql --format json`

Contact / Notes
For the demo, have Coral installed locally and the configured sources available. The repo uses `coral.exe` on Windows; adjust commands for other platforms.
