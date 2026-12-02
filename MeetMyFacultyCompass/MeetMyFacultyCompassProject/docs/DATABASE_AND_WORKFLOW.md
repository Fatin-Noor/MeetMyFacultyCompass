# Database and workflow notes

## Collections

- **users** — account identity, role, student academic profile, and faculty expertise/availability.
- **concerns** — private academic concerns and anonymous pre-consultation questions, including detected topics and faculty response.
- **supportcases** — assigned student/faculty case, status history, faculty-only notes, approved session summary, recovery tasks, and resources.
- **meetings** — case-linked student meeting requests and faculty confirmation status.
- **feedbacks** — one feedback record per resolved support case.

## Primary relationships

```text
User (student) 1 ─── many Concern
Concern        1 ─── 0..1 SupportCase
User (student) 1 ─── many SupportCase
User (faculty) 1 ─── many SupportCase
SupportCase    1 ─── many Meeting
SupportCase    1 ─── many RecoveryTask (embedded)
SupportCase    1 ─── 0..1 Feedback
```

## Case lifecycle

```text
Submitted → Under Review → Accepted → In Progress → Resolved
                                  ↘ Reopened (when more help is needed)
                                  ↘ Declined
```

Administrators can escalate and reassign a case. Case timeline events preserve a readable history of important actions.

## Permission overview

- Students can submit and read their own concerns, request faculty support, update their recovery task progress, request meetings, and submit feedback for resolved cases.
- Faculty can review assigned cases, update case statuses, add private notes, approve session summaries, add recovery tasks/resources, confirm meetings, and respond to anonymous academic questions.
- Administrators can view and manage cases, escalate/reassign cases, and review the faculty directory and aggregated feedback.

The application is a teaching/demo implementation. Before production use, add automated tests, audit logging, institution-approved identity verification, data-retention rules, backup/restore procedures, and a security review.
