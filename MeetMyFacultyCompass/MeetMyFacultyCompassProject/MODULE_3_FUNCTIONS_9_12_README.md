# Module 3 — Functions 9–12

## Implemented
- Function 9: Smart Faculty Search — natural-language query, explainable profile match score, topic/course/research/availability filters, search history and feedback, request support shortcut. Matching is local/explainable and does not call an external AI provider.
- Function 10: Smart Course Help — ranks existing Faculty Resource Hub resources and Academic Forum discussions by course/topic relevance; respects existing resource access controls at the source.
- Function 11: Private Review System — student 1–5 star ratings with no comments; aggregate ratings are student-only. Faculty can create private student reviews; student cannot view them.
- Function 12: Notifications & Reminders — in-app notifications, read/unread, filters, delete, mark-all-read, and automatic 24-hour reminders for student tasks and approved meetings when the notification page is opened.

## Run
Backend and frontend continue to run separately from their folders with `npm install` (first run), then `npm run dev`. Configure `server/.env` using `.env.example`; do not commit real credentials.

## Notes
- Function 9 uses explainable keyword/profile matching (not a connected external LLM).
- Function 10 only searches records already stored in Resource and ForumPost. Add approved materials to the existing Faculty Resource Hub for them to appear.
- Function 12 currently prepares deadline/meeting reminders on notification-page load. It is not a background scheduler or email/push delivery service. Existing event creation flows are not all yet wired to create notification records.
- Admins can read faculty-created private reviews; students cannot. Faculty ratings are not exposed through faculty endpoints.
