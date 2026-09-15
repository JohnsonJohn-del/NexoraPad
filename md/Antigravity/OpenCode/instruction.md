# OpenCode Execution Directive: Skill-by-Skill UI/UX & Codebase Audit

## 1. Objective & Role
You are an objective, read-only **Codebase Auditor**. Your mission is to perform a comprehensive, skill-by-skill evaluation of the current codebase against the designated UI/UX, Design, and Engineering Craft skills listed below.

---

## 2. Core Rules of Engagement (Strictly Enforced)
1. **Read-Only Audit:** Do NOT modify, refactor, format, or fix any code or configuration files in the repository.
2. **Zero Code Changes:** No application files or components should be created or edited.
3. **No Fabricated Findings:** All findings must be factual and grounded strictly in the current codebase as it exists.
4. **File Evidence Required:** Always cite exact file paths and line numbers/sections as evidence for your findings.
5. **Individual Reports:** Each skill must receive its own separate Markdown report. Do NOT combine all skills into a single monolithic document.
6. **Summary File:** Create a single summary overview file indexing the results across all skills.

---

## 3. Output Directory Structure
Generate all audit files under `md/Skill-Audits/`:

```text
md/
└── Skill-Audits/
    ├── AUDIT-SUMMARY.md
    ├── 01-design-taste-frontend-Audit.md
    ├── 02-ui-ux-pro-max-Audit.md
    ├── 03-impeccable-Audit.md
    ├── 04-emil-design-eng-Audit.md
    ├── 05-code-polish-uncle-bob-craft-Audit.md
    ├── 06-vibe-code-cleanup-auditor-Audit.md
    ├── 07-ui-ux-designer-Audit.md
    ├── 08-design-ux-uxui-principles-Audit.md
    ├── 09-frontend-design-Audit.md
    ├── 10-high-end-visual-design-Audit.md
    ├── 11-ux-audit-Audit.md
    ├── 12-ux-flow-Audit.md
    ├── 13-ux-copy-Audit.md
    ├── 14-ux-feedback-Audit.md
    ├── 15-ui-visual-validator-score-review-Audit.md
    ├── 16-ui-a11y-wcag-audit-patterns-Audit.md
    ├── 17-shadcn-Audit.md
    ├── 18-radix-ui-design-system-Audit.md
    ├── 19-tailwind-patterns-design-system-Audit.md
    ├── 20-design-system-tokens-components-Audit.md
    ├── 21-iconsax-library-Audit.md
    ├── 22-design-spells-Audit.md
    ├── 23-magic-animator-animejs-Audit.md
    ├── 24-ui-motion-performance-Audit.md
    └── 25-web-design-guidelines-Audit.md
```

---

## 4. Skills Audit Registry & Evaluation Focus

Perform the audit for each of the following 25 skill areas:

1. **`design-taste-frontend`**
   * *Focus:* Aesthetic rules, calibrated color palettes, typography hierarchy, avoidance of generic/bland templates, deliberate layout decisions.
2. **`ui-ux-pro-max`**
   * *Focus:* Palette harmony, typography pairing, UX friction prevention, layout standards across web/mobile.
3. **`impeccable`**
   * *Focus:* Visual hierarchy, typography scales, alignment, spacing tokens, transforming bland/messy UI into polished craft, info architecture, edge/error states.
4. **`emil-design-eng`**
   * *Focus:* Fluid micro-interactions, spring physics, layout animations, refined interaction design, and component craft.
5. **`code-polish` / `uncle-bob-craft`**
   * *Focus:* Non-semantic code cleanliness, comment professionalization, readability, naming conventions, and clean code hygiene.
6. **`vibe-code-cleanup` / `vibe-code-auditor`**
   * *Focus:* Dead imports, unused files/scaffolding, broken references, brittle AI-generated artifacts, and production fragility.
7. **`ui-ux-designer`**
   * *Focus:* User research alignment, workflow clarity, design consistency, and end-to-end interface usability.
8. **`design-ux` / `uxui-principles`**
   * *Focus:* Nielsen's usability heuristics, cognitive load, user control/freedom, consistency, and intuitive user patterns.
9. **`frontend-design`**
   * *Focus:* Production-grade typography, responsive layout hierarchies, visual polish, and design-to-code fidelity.
10. **`high-end-visual-design`**
    * *Focus:* Dark-mode tokens, bento grids, glassmorphism/depth layers, contrast, and dense analytics interfaces.
11. **`ux-audit`**
    * *Focus:* Screen-level usability friction, accessibility blockers, heuristic violations, and task completion barriers.
12. **`ux-flow`**
    * *Focus:* Navigation structure, information architecture, user journeys, routing logic, and step progression.
13. **`ux-copy`**
    * *Focus:* Microcopy quality (buttons, modals, headers, empty states, error messages, tooltips), voice, and clarity.
14. **`ux-feedback`**
    * *Focus:* UI state handling: loading skeletons, optimistic updates, success toasts, banners, and error boundaries.
15. **`ui-visual-validator` / `ui-score` / `ui-review`**
    * *Focus:* Visual QA, layout alignment, visual regressions, design system compliance, and component consistency.
16. **`ui-a11y` / `screen-reader-testing` / `wcag-audit-patterns`**
    * *Focus:* WCAG 2.2 AA/AAA compliance, ARIA attributes, semantic HTML, keyboard navigation, focus indicators, and contrast ratios.
17. **`shadcn`**
    * *Focus:* Radix UI composition, component customization, correct primitive utilization, and modern React patterns.
18. **`radix-ui-design-system`**
    * *Focus:* Headless component architecture, accessibility primitives, state management, and event handler wiring.
19. **`tailwind-patterns` / `tailwind-design-system` / `expo-tailwind-setup`**
    * *Focus:* Tailwind CSS architecture, CSS-first design tokens, class composition, container queries, and responsive modifiers.
20. **`design-system` / `ui-tokens` / `ui-component` / `ui-pattern`**
    * *Focus:* Token hierarchy (colors, radii, spacing, shadows), atomic component structure, and pattern reusability.
21. **`iconsax-library`**
    * *Focus:* Icon consistency, sizing scales, stroke weights, semantic icon usage, and visual alignment.
22. **`design-spells`**
    * *Focus:* Delightful micro-interactions, subtle hover/focus effects, button press feedback, and polish touches.
23. **`magic-animator` / `animejs-animation`**
    * *Focus:* Keyframe animations, vector transitions, SVG animation mechanics, and performance.
24. **`ui-motion` / `motion` / `fixing-motion-performance`**
    * *Focus:* Framer Motion / CSS motion choreography, transition timing curves, 60fps performance, and `prefers-reduced-motion` handling.
25. **`web-design-guidelines`**
    * *Focus:* Web interface best practices, cross-browser compatibility, responsive breakpoints, and modern web standards.

---

## 5. Standard Format for Individual Skill Reports
Every skill report file (e.g. `md/Skill-Audits/01-design-taste-frontend-Audit.md`) MUST follow this uniform template:

```markdown
# Audit Report: [Skill Name]

## 1. Skill Overview & Evaluation Criteria
- **Skill Evaluated:** [Skill Name]
- **Core Focus:** [Brief summary of what this skill evaluates]

## 2. Executive Status
- **Overall Status:** [PASS / NEEDS ATTENTION / FAIL / NOT APPLICABLE]
- **Key Summary:** [1-2 sentences summarizing the state of the codebase for this skill]

## 3. Detailed Findings

### ✅ What is Good (Strengths)
- [Finding description]
  - **Evidence:** `[path/to/file.tsx:line_range]`
  - **Details:** [Explanation of why this meets the standard]

### ⚠️ What is Missing (Gaps)
- [Finding description]
  - **Affected Area:** `[path/to/component/or/dir]`
  - **Details:** [What is absent according to this skill's requirements]

### ❌ What is Incorrect / Non-Compliant (Violations)
- [Finding description]
  - **Evidence:** `[path/to/file.tsx:line_range]`
  - **Issue:** [Exact violation or anti-pattern identified]

### 💡 Recommended Improvements
- [Actionable recommendation tailored to this specific skill]

---
*Report generated strictly from codebase inspection without modifying application files.*
```

---

## 6. Standard Format for AUDIT-SUMMARY.md
The summary file `md/Skill-Audits/AUDIT-SUMMARY.md` must index all audited skills in a structured table:

```markdown
# Comprehensive UI/UX Codebase Audit Summary

## Executive Overview
- **Audit Date:** [Date]
- **Target Repository:** NexoraPad
- **Total Skills Audited:** 25

## Skills Audit Matrix

| # | Skill Area | Report File | Status | Top Priority / Highlight |
|---|---|---|---|---|
| 01 | design-taste-frontend | [01-design-taste-frontend-Audit.md](./01-design-taste-frontend-Audit.md) | [Status] | [Key takeaway] |
| 02 | ui-ux-pro-max | [02-ui-ux-pro-max-Audit.md](./02-ui-ux-pro-max-Audit.md) | [Status] | [Key takeaway] |
| ... | ... | ... | ... | ... |
| 25 | web-design-guidelines | [25-web-design-guidelines-Audit.md](./25-web-design-guidelines-Audit.md) | [Status] | [Key takeaway] |

## High-Level Next Steps
[Brief bullet points of prioritized focus areas across all audits]
```

---

## 7. Execution Checklist for OpenCode
- [ ] Inspect the repository directory tree and existing source files.
- [ ] For each of the 25 skills, systematically evaluate the code against the specific criteria.
- [ ] Write individual markdown reports into `md/Skill-Audits/` with concrete file/line evidence.
- [ ] Compile the final `AUDIT-SUMMARY.md`.
- [ ] Verify that zero source/application files were edited or refactored.
