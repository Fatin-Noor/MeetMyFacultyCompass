# MeetMyFaculty Compass — Module Ownership

This is the agreed ownership map from the project requirements. Ownership comments are also placed beside the matching backend routes, controllers, services, and models.

## Module 1

| Function | Owner | Current implementation |
|---|---|---|
| 1. Secure login and role-based dashboard | Fatin | MongoDB registration/login, JWT protection, role authorization, and dashboard data |
| 2. Student & faculty academic profile management | Makib | Role-aware student/faculty profile fields and profile update endpoints; CGPA excluded |
| 3. Faculty Resource Hub | Rafin | Resource publishing, course/category filtering, bookmarks and restricted-resource access foundation |
| 4. Teacher and student public forum | Fatin | Forum posts, comments, faculty announcements and anonymous student posts |

## Module 2

| Function | Owner | Current implementation |
|---|---|---|
| 5. Course and Faculty Network | Fatin | Faculty discovery/search, connection requests, approve/reject, saved faculty and profile comparison |
| 6. Private Academic Support Request | Makib | Private request records with category, urgency, explanation, and faculty response |
| 7. Faculty Meeting Management System | Rafin | Meeting requests, confirmation, 8:30 AM–5:30 PM working-day guard, faculty routine and meeting-overlap checks |
| 8. Academic Progress Tracker | Makib | Class-wide task assignment, percentage progress, subtasks, progress history, submission review and advisory insights |

## Module 3 — deferred placeholders

| Function | Owner | Status |
|---|---|---|
| 9. Smart Faculty Search Using AI | Fatin | Placeholder only; no AI claim or production route |
| 10. Smart Course Help Using AI | Makib | Placeholder only; no AI claim or production route |
| 11. Reserved | Rafin | Placeholder only |
| 12. Reserved | Rafin | Placeholder only |

## Shared integration files

`server/app.js`, `server/server.js`, `server/config/db.js`, `server/models/User.js`, authentication middleware, environment examples, seed data, Axios configuration, and the React shell are shared integration work. Frontend styles and page layout are intentionally preserved from the supplied Compass project.
