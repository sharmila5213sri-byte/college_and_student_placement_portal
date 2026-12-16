# Problem Statement — Placement and Internship Portal

## Background
College placement activities are currently coordinated through scattered emails,
WhatsApp groups, and standalone spreadsheets. This creates three recurring problems:

1. **Missed opportunities** — drive announcements get buried in chat groups; students
   without reliable notifications miss application windows.
2. **Inconsistent eligibility verification** — CGPA, backlog, and branch criteria are
   checked manually per drive, which is slow and error-prone at scale.
3. **No centralized tracking** — there is no single source of truth for which student
   applied where, who got shortlisted, interview schedules, or final outcomes, making
   placement reporting to the department/institution difficult.

## Objective
Build a web-based Placement and Internship Portal that lets the placement cell publish
drives with machine-checked eligibility criteria, lets students apply only to drives
they qualify for, and gives recruiters/admins a shared workflow to shortlist candidates,
schedule interviews, and publish results — replacing the email/spreadsheet/WhatsApp
patchwork with one system of record.

## Scope (student mini-project level)
In scope:
- Student registration/profile with resume & skills
- Drive posting with eligibility rules (CGPA, backlog, branch)
- Automated eligibility filtering at browse and apply time
- Multi-round shortlisting workflow (applied → shortlisted → offered/rejected)
- Interview scheduling with a downloadable calendar (.ics) invite
- Notifications for shortlist results and interview reminders
- Analytics dashboard: totals, branch-wise offers, package distribution
- Bulk student import (admin) and CSV/report export

Out of scope for this mini-project (noted as future work in the report):
- Payment/verification gateways, SSO with college ERP, native mobile apps,
  real-time push notifications (email/SMS gateways), production-grade load testing.

## Users / Roles
- **Student** — browses eligible drives, applies, tracks status, views interview
  schedule and notifications.
- **Placement Cell Admin** — posts drives, manages eligibility rules, reviews
  applicants, shortlists/rejects/offers, schedules interviews, views analytics,
  bulk-imports student data.
- **Recruiter** (optional extension) — a scoped version of the admin role limited to
  drives from their own company.

## Non-functional requirements
- **Data privacy**: student records (CGPA, contact info, resume) are only visible to
  the student themself and to admin/recruiter roles — enforced via JWT-based role
  checks on every API route, not just hidden in the UI.
- **Responsiveness under load**: connection pooling and indexed queries on the
  hot paths (drive listing, eligibility filter, result announcements) keep the
  system responsive when many students check results at once.
- **Auditability**: every status change (shortlist/reject/offer) writes a
  notification record, giving a traceable history of decisions.
