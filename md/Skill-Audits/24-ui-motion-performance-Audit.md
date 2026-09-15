# Audit Report: ui-motion / motion / fixing-motion-performance

## 1. Skill Overview & Evaluation Criteria
- **Skill Evaluated:** ui-motion / motion / fixing-motion-performance
- **Core Focus:** Framer Motion / CSS motion choreography, transition timing curves, 60fps performance, and `prefers-reduced-motion` handling.

## 2. Executive Status
- **Overall Status:** NEEDS ATTENTION
- **Key Summary:** CSS-only motion with basic transitions. No Framer Motion. Good 60fps performance currently (simple transitions). Critical gap: no `prefers-reduced-motion` handling. `transition-all` anti-pattern used. No spring curves or choreography.

## 3. Detailed Findings

### ✅ What is Good (Strengths)
- **60fps performance on current transitions**
  - **Evidence:** `src/components/ui/button.tsx:56`, `src/components/ui/input.tsx:64`, `src/components/onboarding/step-indicator.tsx:37`
  - **Details:** Transitions only on `color`, `background-color`, `border-color`, `box-shadow`, `opacity` — all GPU-accelerated. No `width`/`height`/`top`/`left` transitions. Duration 300ms appropriate.

- **Consistent timing (300ms)**
  - **Evidence:** `src/components/ui/button.tsx:56`, `src/components/ui/input.tsx:64`, `src/components/onboarding/step-identity.tsx:89`
  - **Details:** `duration-300` used consistently. Not too fast (jarring) or slow (laggy feel).

- **No layout-triggering animations**
  - **Evidence:** All components
  - **Details:** No `animate-width`, `animate-height`, `animate-margin`. No layout thrashing risk.

### ⚠️ What is Missing (Gaps)
- **No `prefers-reduced-motion` handling**
  - **Affected Area:** `src/app/globals.css`, all components
  - **Details:** All transitions run regardless of user preference. Violates WCAG 2.3.3. Critical accessibility gap.

- **No Framer Motion or animation library**
  - **Affected Area:** `package.json`, all components
  - **Details:** No spring physics, no layout animations, no shared element transitions, no gesture-driven motion, no `AnimatePresence` for exit animations.

- **No spring/easing curves beyond default `ease`**
  - **Evidence:** `src/components/ui/button.tsx:56` (`transition-all` = `ease`), `src/components/onboarding/step-indicator.tsx:37` (`duration-300` = `ease`)
  - **Details:** Default `ease` (cubic-bezier(0.25, 0.1, 0.25, 1)). No `ease-out`, `ease-in-out`, `ease-out-expo`, or spring curves.

- **No motion choreography/stagger**
  - **Affected Area:** `src/components/onboarding/step-review.tsx:82-100`, `src/app/page.tsx:273-332`
  - **Details:** Multiple elements animate simultaneously. No staggered delays.

- **No exit animations**
  - **Affected Area:** `src/app/(onboarding)/onboarding/page.tsx:419-454`
  - **Details:** Step components unmount instantly. No exit transition. Content flashes.

### ❌ What is Incorrect / Non-Compliant (Violations)
- **`transition-all` anti-pattern**
  - **Evidence:** `src/components/ui/button.tsx:56`, `src/components/ui/input.tsx:64`, `src/components/onboarding/step-identity.tsx:89`
  - **Issue:** `transition-all` forces browser to monitor all properties. Can cause unexpected transitions on layout changes. Should be explicit: `transition-colors`, `transition-shadow`, `transition-transform`, `transition-opacity`.

- **No focus ring animation**
  - **Evidence:** `src/components/ui/button.tsx:39`, `src/components/ui/input.tsx:65`
  - **Issue:** Focus ring appears instantly. No `ring-offset` pulse or animated expansion.

- **Theme switch instant (no transition)**
  - **Evidence:** `src/components/providers/theme-provider.tsx:36-40`
  - **Issue:** `data-theme` attribute changes instantly. Entire UI flashes. No cross-fade.

### 💡 Recommended Improvements
1. **Immediate (critical):** Add `@media (prefers-reduced-motion: reduce)` to `globals.css`:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important;
     }
   }
   ```
2. Replace all `transition-all` with explicit properties (`transition-colors`, `transition-shadow`, `transition-transform`).
3. Install Framer Motion for spring animations, layout transitions, exit animations.
4. Add stagger to review grid/workspace cards (Framer Motion variants or CSS `delay-*`).
5. Add `AnimatePresence` for step exit animations in onboarding.
6. Add theme cross-fade transition (CSS `@starting-style` or Framer Motion).
7. Define spring timing curves: `--ease-spring: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-out-expo: cubic-bezier(0.19, 1, 0.22, 1)`.

---
*Report generated strictly from codebase inspection without modifying application files.*