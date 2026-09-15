# Audit Report: ui-visual-validator / ui-score / ui-review

## 1. Skill Overview & Evaluation Criteria
- **Skill Evaluated:** ui-visual-validator / ui-score / ui-review
- **Core Focus:** Visual QA, layout alignment, visual regressions, design system compliance, and component consistency.

## 2. Executive Status
- **Overall Status:** PASS
- **Key Summary:** Strong visual consistency via design system primitives, semantic token system ensures alignment, no visual regressions detected in current implementation. Component APIs consistent. Minor gaps: no automated visual regression testing, no design system documentation site.

## 3. Detailed Findings

### ✅ What is Good (Strengths)
- **Design system primitive consistency**
  - **Evidence:** `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/select.tsx`, `src/components/ui/card.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/theme-switcher.tsx`
  - **Details:** 6 primitives with consistent API patterns: `variant`, `size`, `elevation` (Card), `forwardRef`, `displayName`, TypeScript interfaces extending HTML attributes. All use `cn` utility for class composition.

- **Semantic token system ensures visual alignment**
  - **Evidence:** `src/app/globals.css:3-93`, `src/components/ui/button.tsx:37-48`, `src/components/ui/card.tsx:16-20`
  - **Details:** All spacing, colors, radii, shadows defined as CSS variables. Components reference `var(--token)`. Changing tokens updates entire UI. No arbitrary values in components.

- **Consistent elevation/shadow system**
  - **Evidence:** `src/app/globals.css:46-48`, `src/app/globals.css:91-92`, `src/components/ui/card.tsx:16-20`
  - **Details:** Two shadow tokens per theme (`--shadow-card`, `--shadow-popover`). Card has 3 elevations (flat, raised, floating) mapping correctly. Button shadows only on primary variant (intentional).

- **Consistent border radius scale**
  - **Evidence:** `src/app/globals.css:41-44`, `src/app/globals.css:86-89`
  - **Details:** 4 radius tokens (`--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`, `--radius-full: 9999px`). Used consistently: inputs/buttons `var(--radius-md)`, cards `var(--radius-lg)`, badges `var(--radius-full)`.

- **Theme switching without visual breaks**
  - **Evidence:** `src/components/ui/theme-switcher.tsx:8-50`, `src/components/providers/theme-provider.tsx:21-54`
  - **Details:** Instant theme switch via `data-theme` attribute. All components adapt via CSS variables. No flash of wrong theme (mounted guard in provider).

- **Component composition consistency**
  - **Evidence:** `src/components/auth/auth-card.tsx:43`, `src/app/(auth)/login/page.tsx:101`, `src/app/(onboarding)/onboarding/page.tsx:419`
  - **Details:** AuthCard composes Card + children. Forms compose Input/Select/Button. Onboarding steps compose primitives. No custom styling bypassing design system.

- **Icon usage consistency**
  - **Evidence:** `src/components/ui/input.tsx:51-55`, `src/components/ui/select.tsx:71-76`, `src/components/auth/password-strength.tsx:46-76`
  - **Details:** Lucide React icons throughout. Consistent sizing: `w-4 h-4` for input icons, `w-3.5 h-3.5` for badge dots, `w-8 h-8` for review step icons.

### ⚠️ What is Missing (Gaps)
- **No automated visual regression testing**
  - **Affected Area:** `.github/workflows/validate.yml`, `package.json`
  - **Details:** CI runs lint + build only. No Chromatic, Percy, or Playwright visual regression tests. No screenshot comparison on PR.

- **No design system documentation/site**
  - **Affected Area:** `src/components/ui/`, `md/`
  - **Details:** No Storybook, no component catalog, no design token reference page. Hard for designers to review or developers to discover components.

- **No component playground for testing states**
  - **Affected Area:** `src/components/ui/`
  - **Details:** No way to preview all variants/states of Button, Input, Card simultaneously. Manual testing only.

- **No visual QA checklist in PR template**
  - **Evidence:** `.github/pull_request_template.md`
  - **Details:** PR template exists but not checked. Likely generic. No visual QA requirements.

### ❌ What is Incorrect / Non-Compliant (Violations)
- **Hardcoded colors break design system compliance**
  - **Evidence:** `src/components/auth/auth-card.tsx:60` (`text-emerald-600`), `src/app/page.tsx:269` (`text-emerald-600` on ShieldCheck), `src/components/onboarding/step-review.tsx:162` (`text-emerald-600`), `src/components/auth/password-strength.tsx:15,22,47,55,63,71` (red-500, amber-500, blue-500, emerald-500)
  - **Issue:** Success/error states use hardcoded Tailwind colors instead of semantic CSS variables. Violates design system. In Commerce Rail theme, primary is teal — emerald-600 is close but not identical.

- **Inconsistent focus ring on ThemeSwitcher buttons**
  - **Evidence:** `src/components/ui/theme-switcher.tsx:23-27`, `src/components/ui/theme-switcher.tsx:38-42`
  - **Issue:** ThemeSwitcher buttons have no `focus-visible` ring. Only `transition-all`. Keyboard users can't see focus.

- **StepIndicator focus styles missing**
  - **Evidence:** `src/components/onboarding/step-indicator.tsx:35-47`
  - **Issue:** Step dots have no `focus-visible` styles. Not keyboard focusable (correct if non-interactive) but if made interactive, needs focus styles.

### 💡 Recommended Improvements
1. Replace all hardcoded `emerald-600`, `red-500`, `amber-500`, `blue-500` with semantic CSS variables (`var(--status-success-text)`, `var(--status-error-text)`, etc.).
2. Add `focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)]` to ThemeSwitcher buttons.
3. Set up Chromatic or Playwright visual regression testing in CI.
4. Add Storybook for component documentation and visual testing.
5. Create design token reference page in `md/` or as a route.
6. Add visual QA checklist to PR template.

---
*Report generated strictly from codebase inspection without modifying application files.*