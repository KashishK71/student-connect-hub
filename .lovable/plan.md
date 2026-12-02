# AI Study Planner UX update

## Scope
Apply the uploaded brief to the existing planner without removing its priority-engine demo, “Why Calculus first?” explanation, or current routes.

## Build
- Expand the home page with a responsive product-preview treatment, clearly labeled sample community stats and student quotes, sample university marks, an explainer for the four scoring factors, data-import choices, three pricing tiers, and a six-question FAQ. Keep the existing demo as the secondary action and use “Start free” for the main signup/onboarding action.
- Add reusable focus controls to scheduled study sessions: a dialog with a 25/5-minute timer, adjustable work/break lengths, current session name, and a progress ring.
- Add mobile navigation with a menu while preserving the existing desktop sidebar and small-screen navigation.
- Add locally saved reminder preferences and data controls in Settings: email/push/calendar toggles, lead time, JSON export, and a confirmation flow to clear stored planner data. Explain the current on-device storage model and label integrations that are not implemented as “Coming soon.”
- Keep current visual tokens, route structure, and planner behavior; do not imply that placeholder claims are real or that unbuilt integrations send reminders, sync calendars, or import files.

## Technical details
- Reuse the existing planner store and shadcn controls; keep new focus UI under the planner component area and reuse it from shared session rows.
- Add small tests for reminder defaults and data-reset behavior alongside existing tests.
- Verify the public landing page and core focus/settings flows at desktop and mobile widths; check current build/runtime signals and route metadata before finishing.
