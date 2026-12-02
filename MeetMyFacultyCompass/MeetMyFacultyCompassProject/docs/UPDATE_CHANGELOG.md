# Expanded update changelog

Updated from the latest supplied `MeetMyFacultyCompass` project archive.

## Included in this update
- Function 2: expanded student and faculty profile fields, with CGPA intentionally omitted.
- Function 3: corrected resource API field mapping; faculty resource publishing; category/course/keyword filters; browser-local bookmarks; faculty resource deletion.
- Function 4: corrected forum API paths and comment field mapping; category/search filters; anonymous student posts with author-name masking; faculty-only announcement creation. Trending Discussions is intentionally omitted.
- Function 5: corrected faculty directory and connection-request API paths; search by faculty/course/expertise; department filter; student request message; faculty approve/reject; browser-local favorite faculty and compare up to three profiles.
- Function 7: meeting duration selector; 8:30 AM–5:30 PM Bangladesh-time working-day guard; published faculty routine overlap check; existing meeting overlap check; stricter meeting update permissions.
- Function 8: task priority/course fields; assign to selected or all active students; milestones/subtasks; percentage progress; progress notes/history; share-link submissions; faculty review/accept/revision feedback; overview counts and overdue/stale advisory indicators.
- Added `docs/EXPANDED_FUNCTIONS.md` and `docs/LOCAL_SETUP_AND_SECURITY.md`.

## Not included / future work
Binary file uploads, email/push notifications, real-time chat, full poll/reporting workflows, and exportable PDF/Excel analytics need additional storage or service integrations and are documented as future extensions rather than represented as already working.

## Validation
- All backend JavaScript files passed `node --check`.
- Frontend production build could not be run in this environment because npm package installation timed out and the required packages were not available in the local npm cache. Run `npm install` and `npm run build` in `client/` on the development PC to complete that check.
- The uploaded `.env` and `node_modules` folders were deliberately excluded from the ZIP. Copy `server/.env.example` to `server/.env` and enter your own current credentials locally.
