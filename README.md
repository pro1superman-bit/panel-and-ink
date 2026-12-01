# Panel & Ink — Comic Production Workspace

A warm, local-first comic & webtoon production workspace built with **Next.js 15**, **React 18**, and **TypeScript**.

## What Works Free Today (No Backend Required)
- **Interactive Scroll Front Page (`Home`)**: Hands-on mini ink pad, live phone pacing simulator, 6-platform preview, and live lighting switcher.
- **Comic Studio (`Studio`)**: Multi-project & multi-episode management, scene filtering, 5 page templates, local art import (magic-byte validated), pressure-sensitive **Stylus Draw / Ink** canvas (8 brushes + Sketch & Ink layers), **Phone Scroll** (LTR & RTL Manga), **Single Page**, **Script & Notes**, reusable styles, and live readability/contrast/resolution checks.
- **Creator Planner (`Planner`)**: Progress overview, release calendar, creator-entered readership log, character profiles, panel outlines, credits, content notes, page comments, **Version History** snapshots + diff, opt-in `.json` review packs, private income/expense ledger, support links, and asset license log.
- **Multi-Destination Publish Hub (`Publish`)**: Separate previews and downloads for **WEBTOON Canvas**, **Tapas**, **GlobalComix**, **Instagram 4:5**, **X / Bluesky**, and **Reader PDF**, plus Promo Cards with teaser crops, saved promo drafts, release checklists, and `.ics` reminders.
- **Tools & Backups (`Tools`)**: Browser-only PNG/JPEG/WebP converter, compressor, batch renamer, multi-page PDF bundler, and portable `.json` project backups.
- **Customize & Pricing**: 4 studio lighting modes, custom hex interface colors with live WCAG contrast meter, 6 languages, and 4 transparent plans (1 Free + 3 Planned).

## Local Development
```bash
npm install
npm run dev
# Open http://localhost:4178
```

## Beginner Launch Checklist
1. **Push to GitHub**: Create a new repository on [github.com](https://github.com) and push this folder.
2. **Deploy Free on Vercel**: Import the GitHub repo at [vercel.com](https://vercel.com), add `ALLOWED_ORIGIN=https://your-site.vercel.app`, and click **Deploy**.
3. **Add Cloud Sync Later (Optional)**: Create a free project at [supabase.com](https://supabase.com), run `supabase/schema.sql` in the SQL Editor, and add the keys listed in `.env.example` to Vercel.
4. **Add Paid Plans Later (Optional)**: Create a [stripe.com](https://stripe.com) account, add the 3 plans, and paste the Stripe keys from `.env.example` into Vercel.
