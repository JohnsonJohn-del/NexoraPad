# NexoraPad — Changelog

All notable changes to this project will be documented in this file.

> [!IMPORTANT]
> **REVERSE CHRONOLOGICAL ORDERING IS MANDATORY.**  
> Newest entries must always be placed at the **TOP** immediately below this header.  
> Older entries move downward.

---

## 2026-09-15 (02:02 IST) — Johnson

* **Developer:** Johnson
* **Role:** Intern
* **Branch:** `main`

### Added
* Created centralized `md/` directory with two dedicated subfolders:
  - `md/Antigravity/` for user-requested specifications, PRDs, research, and plans.
  - `md/Governance/` for the 6 core governance files.

### Changed
* Moved all project documentation (`PRD v0.1`, `Technical Requirements`, `requirements.md`) into `md/Antigravity/`.
* Moved all governance files (`PROJECT_STATE.md`, `HANDOFF.md`, `CHANGELOG.md`, `DECISIONS.md`, `TODO.md`, `CONTRIBUTORS.md`) into `md/Governance/`.
* Updated [AGENTS.md](file:///d:/StartUp/NexoraPad/AGENTS.md) and [.github/workflows/validate.yml](file:///d:/StartUp/NexoraPad/.github/workflows/validate.yml) to reflect new paths.

### Fixed
* Fixed root directory clutter by centralizing markdown files under `md/`.

### Removed
* N/A.

### Technical
* Cleaned git file tree using `git mv` to preserve commit history.

### Git
* Commit(s): `3203f6a`
* Push status: **Pushed & Live on GitHub** (`https://github.com/JohnsonJohn-del/NexoraPad.git`)

---

## 2026-09-15 (01:55 IST) — Johnson

* **Developer:** Johnson
* **Role:** Intern
* **Branch:** `main`

### Added
* Established complete Antigravity Multi-Team Engineering Governance framework.
* Created `.developer_identity.example.json` template and local `.developer_identity.json` for isolated developer session tracking.
* Configured `.github/pull_request_template.md` and automated `.github/workflows/validate.yml` CI workflow.
* Added `.gitignore` with strict rules for environment secrets, build artifacts, and local identity isolation.
* Created `requirements.md` capturing Supabase credentials, database schema blueprint, and integration checklists.

### Changed
* Renamed default branch to `main` and linked remote origin `https://github.com/JohnsonJohn-del/NexoraPad.git`.

### Technical
* Configured and verified Supabase MCP integration for project `slivwfvsnchqdumljppj` (Postgres 17.6 in `ap-northeast-1`).
* Installed Supabase agent skills (`supabase`, `supabase-postgres-best-practices`).

### Git
* Commit(s): `640a6eb`, `0e8a2ee`
* Push status: Ready to push (`git push -u origin main`)
