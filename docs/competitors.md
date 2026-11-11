<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Competitor comparison (chat 5; agent research, 2026-11-07)
Sites: holiday-optimizer.com (free indie, GitHub 513★ archived Jul 2026, now closed; ~2K visits/mo) ·
calamari.io/maximize-vacation-days (lead-magnet for Calamari HR SaaS) · stretchmytimeoff.com (free, MIT,
225★; very low traffic) · vacationtracker.io/tools/pto-planner (lead-magnet; 2027 only; 107 countries +
states; break-style slider; .ics, share link, share image, print; 9 languages; busy-week shading from
booking data). Traffic figures are rough third-party estimates.
- **They have, we lack:** country/state selection (3 of 4); strategy selector; .ics + share link;
  multilingual; 12-months-from-any-month period; busy-week data; one ranked whole-year plan.
- **We have, none/few have:** a **selectable employer holiday schedule** with the Fed K.8 and OPM
  Saturday rules both expressed (PTO-053) · 2027 + 2028 side by side · running
  PTO/Available/Selected/Remaining · HR-ready request text with Copy/PDF · personal reminders that can
  **become PTO days and anchor their own bridge suggestions** (PTO-091 + PTO-010a) · zero network
  calls · the ~10k observance context layer, which is what lets a break name itself · **and now a
  suggester that answers in named moves rather than a price list.**
- **Market read:** two of four are marketing funnels; the one serious open-source tool just closed. A
  free, open, privacy-clean planner has a vacant slot. **Revised by Lief, chat 15:** his employer should
  not shape the tool, so the bank niche is a launch audience rather than the product.

### Fifth competitor: ptomaximizer.com (PTO-051, chat 7)
**Not a live competitor.** A client-side React SPA branded "PTO Max", free, no business model, and
partially broken — "Generate Plan" does nothing and the console logs two `402 Payment Required`
failures, so the AI core appears to be an unpaid server-side model call. No sitemap, no robots.txt,
empty body to crawlers, zero search presence. Reads as an unlaunched or abandoned side project.
- **Harvested →** PTO-053 (**shipped**), PTO-054 (**merged into PTO-095 via PTO-057**), PTO-055
  (**placeholder in PTO-095 Advanced**), PTO-056 (**confirmed, but narrowed to left-pane cueing**).
- **Do NOT copy:** the AI framing and server dependency — it is precisely what broke; the single imposed
  plan; the 9-step gate before any output; the empty-to-crawlers SPA shell.
