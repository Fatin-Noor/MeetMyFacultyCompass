# MeetMyFaculty Compass — Expanded Functional Scope

This document records the agreed scope from the project planning discussion. It does not claim that every optional feature is implemented. The implementation status below distinguishes working code from planned extensions.

## Module 1

### Function 1 — Secure Login and Role-Based Dashboard (Fatin)
- Student/faculty registration and login, password hashing, JWT-protected APIs, role-specific navigation and administrator user management are part of the existing authentication foundation.
- Backend role checks remain authoritative; hiding a button in React is not a security boundary.

### Function 2 — Student & Faculty Academic Profile Management (Makib)
- Shared personal details: name, institutional email (read-only), department, phone, profile picture, preferred support type and learning goals.
- Student profile: student ID, semester, registered courses, difficult subjects/topics, academic qualifications and technical skills/interests.
- Faculty profile: designation, courses taught, expertise, support topics, academic qualifications, teaching experience, research interests, publications, awards/scholarships and consultation availability.
- CGPA management is intentionally excluded, as requested.
- Future extensions: profile completion indicator, verified badge, document uploads and per-field visibility controls.

### Function 3 — Faculty Resource Hub (Rafin)
- Faculty publish resource links with title, course name/code, semester, category, description and optional restricted access.
- Students and faculty search by keyword and filter by category/course; users can bookmark resources locally in their browser.
- Faculty can remove their own resources. Existing restricted-resource access request endpoints remain available.
- Future extensions: actual file storage, version history, expiration, rating/feedback and richer access scopes.

### Function 4 — Teacher and Student Public Forum (Fatin)
- Users publish questions, discussions, course-help posts and faculty announcements; users can comment on posts.
- Students can choose anonymous display for a post. The API hides the author's name in the forum list response for anonymous posts.
- The interface supports keyword and category filters.
- Trending Discussions is intentionally excluded, as requested.
- Future extensions: nested replies, likes/reactions, polls, post pinning controls, reporting/moderation workflow and real-time notifications.

## Module 2

### Function 5 — Course and Faculty Network (Fatin)
- Browse/search approved faculty by name, department, courses taught, expertise and research interests.
- Students send connection requests with a message; faculty approve or reject incoming requests.
- Students can save favorite faculty and compare up to three faculty profiles in the browser.
- Course discovery uses course names already listed in faculty profiles. A separate centrally managed course catalogue is a future extension.
- Future extensions: saved courses, formal recommendation scoring and administrator course catalogue management.

### Function 7 — Faculty Meeting Management System (Rafin)
- Students request meetings through an active academic support case; faculty confirm, complete or cancel meetings.
- Typical faculty working hours are 8:30 AM–5:30 PM. Meeting requests have a selectable duration (30, 45 or 60 minutes).
- The backend rejects a meeting outside the typical working day, overlapping a published faculty routine entry, or overlapping another requested/confirmed meeting for that faculty member.
- Routine conflict checking uses routine records that include the faculty member, weekday, start time and end time. It cannot detect a class if the routine record has no faculty assigned.
- A class's actual published start/end times are authoritative; the common 90-minute class period is a planning convention, not a substitute for the timetable data.
- Future extensions: recurring availability templates, rescheduling proposals, calendar export, reminder delivery and meeting feedback.

### Function 8 — Academic Progress Tracker (Makib)
- Faculty create academic tasks for selected students or all active approved students, with course, instructions, deadline, priority and optional milestones/subtasks.
- Each student has an individual task record and can update completion percentage, progress notes, milestone checkboxes and a submission link/description.
- When subtasks are defined, student progress is calculated from completed subtasks; otherwise students can update the percentage manually.
- Progress history records percentage updates and notes. Faculty can review submissions, accept them or request revisions with written feedback.
- Faculty dashboard summary includes assigned/completed/in-progress/not-started counts, average progress, overdue tasks and stale-progress advisory counts.
- A 100% progress value is not the same as faculty acceptance of the submitted work.
- Future extensions: physical file upload/storage, downloadable PDF/XLSX reports, email/push notifications, richer risk scoring and task dependency enforcement.

## Typical faculty day and class timing
- Typical working day: 8:30 AM to 5:30 PM.
- A typical class block is around 1 hour 30 minutes, but the planner checks actual timetable start/end values rather than assuming every class has an identical duration.


## Module 2 – Function 6: Private Academic Support Request

Implemented in this update using the existing SupportRequest model and `/api/support` routes. Students can submit a private request to an approved faculty member with course, category, urgency, preferred support method/time, and an explanation. Students can view their own requests; faculty can view requests assigned to them; administrators can review all requests. Faculty/admin can update status and provide a response. The student and assigned faculty can exchange private messages while the request is open. Request access is scoped to the student and assigned faculty (admin review is separately authorized).

Statuses: pending, under review, accepted, rejected, more information needed, in progress, resolved, and closed. This feature is separate from the longer-running Support Cases workflow.
