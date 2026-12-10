# Frontend Architecture

## Technology Stack
- **Framework**: Next.js 16.3.5 (App Router), React 19.3.0
- **Language**: TypeScript 5 (Strict mode: `noImplicitAny`, strict null checks)
- **Styling**: Tailwind CSS v4, Motion (v14.0.0), Lucide React Icons
- **Fonts**: Plus Jakarta Sans (body/display), JetBrains Mono (data/code) via `next/font/google`
- **State Management**: React hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`) — no external state library
- **Data Fetching**: Supabase client (`@supabase/ssr`) with 2.5-4.5s timeouts, demo mode fallback

---

## Component Architecture

### Design System Primitives (`src/components/ui/`)
| Component | File | Key Features |
|-----------|------|--------------|
| **Button** | `button.tsx` | Variants: primary, outline, ghost; sizes: sm, md, lg; loading state; left/right icons; 44px min touch target |
| **Card** | `card.tsx` | Double-bezel depth, hover-lift animation, shadow system |
| **Badge** | `badge.tsx` | Semantic variants (success, warning, error, info, neutral); sizes; hasDot option; squircle geometry |
| **Input** | `input.tsx` | Label, helper text, error state, leftIcon, password toggle (Eye/EyeOff), required indicator, 44px height |
| **Select** | `select.tsx` | Native select with consistent styling |
| **Skeleton** | `skeleton.tsx` | Layout-shaped loaders matching component geometry |
| **EmptyState** | `empty-state.tsx` | Icon, title, description, action button |
| **Toast** | `toast.tsx` | ToastProvider + useToast hook; success/error/info variants; auto-dismiss |

### Dashboard Layout Components (`src/components/dashboard/`)
| Component | File | Responsibility |
|-----------|------|----------------|
| **DashboardSidebar** | `dashboard-sidebar.tsx` | Persistent rail (38 modules, 7 categories), collapsible sections, Quick Search (⌘K), mobile drawer, live sync heartbeat |
| **DashboardHeader** | `dashboard-header.tsx` | Page title, subtitle, mobile menu trigger, action slot |
| **MetricsBentoGrid** | `metrics-bento-grid.tsx` | 5-card Bento: True Net Profit (hero), Gross Revenue, Blended ROAS, Logistics, Inventory; animated capital allocation bar |
| **GrowthIntelligenceHub** | `growth-intelligence-hub.tsx` | 4-tab engine: Profit Waterfall, Blended ROAS, RTO Bleed, Inventory Velocity; motion layoutId tab animation |
| **MissingRequirementsBanner** | `missing-requirements-banner.tsx` | Standardized banner for modules needing external config; reads `MODULE_REQUIREMENTS_REGISTRY` |

### Modal Components (`src/components/dashboard/modals/`)
| Modal | File | Purpose |
|-------|------|---------|
| **AddProductModal** | `add-product-modal.tsx` | Product creation with SKU, COGS, price, stock, reorder point |
| **CreateOrderModal** | `create-order-modal.tsx` | Order creation with product selector, customer details, payment method |
| **AddShipmentModal** | `add-shipment-modal.tsx` | Shipment logging with courier, AWB, fee, status |
| **LogMarketingModal** | `log-marketing-modal.tsx` | Marketing spend entry (date, platform, campaign, amount) |
| **ConnectShopifyModal** | `connect-shopify-modal.tsx` | 3-field Shopify connect (domain, clientId, clientApi) + developer guide |
| **ConnectRazorpayModal** | `connect-razorpay-modal.tsx` | Razorpay connect (env toggle, keyId, keySecret, webhookSecret) |
| **ConnectShiprocketModal** | `connect-shiprocket-modal.tsx` | Shiprocket API User auth (email/password) |
| **AdjustStockModal** | `adjust-stock-modal.tsx` | Stock adjustment with audit reason |

### Auth Components (`src/components/auth/`)
| Component | File | Purpose |
|-----------|------|---------|
| **AuthCard** | `auth-card.tsx` | Consistent card wrapper for auth pages |
| **GoogleButton** | `google-button.tsx` | Google OAuth button with loading state |
| **PasswordStrength** | `password-strength.tsx` | Visual strength meter (entropy-based) |

### Onboarding Components (`src/components/onboarding/`)
| Component | File | Step |
|-----------|------|------|
| **StepIndicator** | `step-indicator.tsx` | Progress tracker (4 steps) |
| **StepContact** | `step-contact.tsx` | 1. Personal identity (name, phone, role) |
| **StepBusiness** | `step-business.tsx` | 2. Brand profile (name, type, category, store URL) |
| **StepIdentity** | `step-identity.tsx` | 3. Tax ID (GSTIN/PAN) |
| **StepReview** | `step-review.tsx` | 4. Persisted summary with edit/delete |

### Shopify Components (`src/components/shopify/`)
| Component | File | Purpose |
|-----------|------|---------|
| **ShopifyEmbeddedBridge** | `shopify-embedded-bridge.tsx` | Lightweight status card for Shopify Admin iframe |

---

## Page Structure Patterns

### Dashboard Pages (All follow same pattern)
```tsx
'use client';

export default function XPage({ onOpenMobileSidebar }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Data[]>([]);
  const [modalStates] = useState({...});

  const loadData = useCallback(async () => {
    const supabase = createClient();
    const [data1, data2] = await Promise.all([
      fetchX(supabase),
      fetchY(supabase)
    ]);
    setData(data1);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader title="..." subtitle="..." onOpenMobileSidebar={...} action={...} />
      <main className="p-4 md:p-8 space-y-6 flex-1">
        {loading ? <Skeletons /> : data.length === 0 ? <EmptyState /> : (
          <Card>...Table/List...</Card>
        )}
      </main>
      <Modals />
    </div>
  );
}
```

### Key Patterns
1. **Client Components** — All dashboard pages use `'use client'` for interactivity
2. **Supabase Client** — `createClient()` from `@/lib/supabase/client` for browser queries
3. **Service Layer** — Data fetching via `@/lib/services/commerce-service` functions
4. **Timeout Fallbacks** — 2.5-4.5s `Promise.race` with demo/fallback data
5. **Skeleton Loading** — Layout-matched skeletons during fetch
6. **Empty States** — Consistent `EmptyState` component with action button
6. **Modal Composition** — Modals rendered at page level, controlled by local state
7. **Refresh Pattern** — `loadData` callback + header refresh button + `onXCreated` callbacks from modals

---

## State Management

### Local Component State
- `useState` for modal visibility, form inputs, loading states
- `useCallback` for memoized data loading functions
- `useMemo` for derived computations (velocity maps, filtered lists)

### Cross-Component Communication
- **Props drilling** — Parent page passes `onXCreated` callbacks to modals
- **Refresh callbacks** — Modals call `onProductCreated={() => loadData()}` to refresh parent
- **No global store** — No Context, Redux, Zustand; intentional simplicity

### Demo Mode State
- `localStorage.setItem('nexora_demo_mode', 'true')` + cookie
- Checked in `commerce-service.ts` and `dashboard-layout.tsx`
- Returns `FALLBACK_METRICS/ORDERS/PRODUCTS` when active

---

## Data Fetching Strategy

### Service Layer (`src/lib/services/commerce-service.ts`)
```typescript
// All functions accept SupabaseClient, return typed data
export async function fetchDashboardMetrics(supabase): Promise<DashboardMetrics>
export async function fetchProducts(supabase): Promise<Product[]>
export async function fetchProductsWithVelocity(supabase): Promise<SkuInventoryVelocity[]>
export async function fetchOrders(supabase): Promise<Order[]>
export async function fetchShipments(supabase): Promise<Shipment[]>
export async function fetchMarketingSpends(supabase): Promise<MarketingSpend[]>

// Mutations return { success, data?, error? }
export async function createProduct(supabase, input): Promise<Result<Product>>
export async function createOrder(supabase, input): Promise<Result<Order>>
export async function createShipment(supabase, input): Promise<Result<Shipment>>
export async function adjustInventory(supabase, productId, newQty, reason): Promise<Result>
export async function createMarketingSpend(supabase, input): Promise<Result<MarketingSpend>>
```

### Timeout & Fallback Pattern
```typescript
const fetchPromise = supabase.from('table').select('*');
const timeoutPromise = new Promise((_, reject) => 
  setTimeout(() => reject(new Error('timeout')), 2500)
);
const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);
if (error || !data) return FALLBACK_DATA;
```

### Demo Mode Detection
```typescript
if (typeof window !== 'undefined') {
  const isDemo = localStorage.getItem('nexora_demo_mode') === 'true' ||
                 document.cookie.includes('nexora_demo_mode=true');
  if (isDemo) return FALLBACK_DATA;
}
```

---

## Styling & Motion

### Design Tokens (CSS Variables)
```css
:root {
  --primary: #2563eb;
  --primary-hover: #1d4ed8;
  --primary-tint: #dbeafe;
  --bg-canvas: #0a0f1a;
  --bg-surface: #111827;
  --bg-surface-subtle: #1f2937;
  --bg-subtle: #1e293b;
  --bg-muted: #0f172a;
  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #64748b;
  --border-subtle: #1f2937;
  --border-strong: #374151;
  --status-success-bg: #d1fae5;
  --status-success-text: #065f46;
  --status-success-border: #a7f3d0;
  --status-warning-bg: #fef3c7;
  --status-warning-text: #92400e;
  --status-warning-border: #fde68a;
  --status-error-bg: #fee2e2;
  --status-error-text: #991b1b;
  --status-error-border: #fecaca;
  --radius-card-outer: 16px;
  --radius-md: 8px;
  --radius-sm: 6px;
  --radius-xs: 4px;
  --shadow-card: 0 1px 3px 0 rgb(0 0 0 / 0.1);
  --shadow-card-hover: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.05);
}
.dark { /* same tokens, automatic via Tailwind v4 */ }
```

### Motion (Framer Motion v14)
- **Layout animations**: `layoutId` for tab transitions in GrowthIntelligenceHub
- **Hover/tap**: `whileHover={{ y: -2 }}`, `whileTap={{ scale: 0.98 }}`
- **Spring config**: `stiffness: 400-450, damping: 25-30` for snappy feel
- **AnimatePresence**: Modal/drawer enter/exit animations
- **Staggered**: `transition={{ delay: 0.08 }}` for capital allocation bar segments
- **Pulse**: `animate-ping` for live sync indicator

### Accessibility (WCAG 2.2 AA)
- **44px minimum touch targets** on all interactive elements
- **Semantic HTML**: `<button>`, `<Link>`, `<table>`, `<thead>`, `<th scope="col">`
- **ARIA labels**: `aria-label`, `aria-modal`, `role="dialog"`, `role="tablist"`
- **Focus management**: `focus-visible:ring-2`, auto-focus on modal open
- **Color contrast**: Semantic tokens ensure 4.5:1 ratio
- **Reduced motion**: Respects `prefers-reduced-motion` via Tailwind

---

## Responsive Breakpoints
| Breakpoint | Width | Usage |
|------------|-------|-------|
| `sm` | 640px | 2-column grids, inline flex actions |
| `md` | 768px | Sidebar visible, 4-column Bento, full padding |
| `lg` | 1024px | 4-column Bento, expanded tables |
| `xl` | 1280px | Hero Bento spans 2 columns |

---

## Performance Optimizations

1. **Dynamic Imports** — Modals loaded with page (could be optimized with `next/dynamic`)
2. **Memoization** — `useCallback` for loadData, `useMemo` for velocity maps
3. **Parallel Fetches** — `Promise.all([fetchX, fetchY])` in loadData
4. **Timeout Fallbacks** — Prevents UI freeze on DB pause (2.5-4.5s)
5. **Skeleton Loading** — Layout-matched prevents layout shift
6. **Image Optimization** — `next/image` not used (no external images in dashboard)

---

## Known Frontend Limitations

1. **No Real-time Updates** — Supabase Realtime not implemented for live order/metric updates
2. **No Virtualized Tables** — Large datasets may impact performance (consider `@tanstack/react-virtual`)
3. **Modal State in Parent** — Modals controlled by page-level state; could use portal/Context for scale
4. **No Optimistic UI** — Mutations wait for server response before refresh
4. **Demo Mode in Service Layer** — Business logic mixed with demo detection (violates separation)
5. **Hardcoded Fallback Data** — `FALLBACK_METRICS/ORDERS/PRODUCTS` in service file (should be separate)