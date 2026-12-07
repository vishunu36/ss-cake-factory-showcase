# SS Cake Factory V2
## Software Requirements & Design Document (SRD)

| | |
|---|---|
| **Document Version** | 1.0 (For Approval) |
| **Product** | SS Cake Factory V2 — Multi-Branch Bakery Commerce Platform |
| **Branches Covered** | 4 physical branches + unified online storefront |
| **Prepared By** | Software Architecture & Product Design Team |
| **Status** | Draft — Pending Stakeholder Sign-off |
| **Scope of This Document** | Requirements, UX, design system, architecture blueprints, API/DB inventories, security, performance, roadmap. **No implementation code.** |

---

## 1. Executive Summary

SS Cake Factory V2 is the second-generation digital platform for a commercial bakery operating four physical branches. Version 1 (assumed: basic catalog + phone ordering) will be replaced by a full-fledged, branch-aware e-commerce and operations platform.

The platform consists of three surfaces built on one backend:

1. **Customer Web App** — a visually rich, 3D-accented storefront where customers browse cakes, customize them (size, flavor, tiers, message, photo print), schedule delivery or pickup from a chosen branch, pay online, and track their order in real time.
2. **Operations Console (Employee + Branch Admin)** — a task-oriented dashboard for order intake, kitchen production queues, inventory, and dispatch per branch.
3. **Super Admin Console** — cross-branch analytics, catalog governance, pricing, promotions, staff management, and system configuration.

**Technology direction (approved stack):** React SPA frontend, Spring Boot (Java 21) backend, PostgreSQL, Redis, S3-compatible object storage, WebSocket/SSE for live order tracking. 3D product experiences via Three.js/react-three-fiber are treated as a progressive enhancement layer (Section 10.9, Section 19).

**Delivery horizon:** 6 sprints (12 weeks) to production launch of the customer storefront and operations console; AI and advanced 3D features are staged as post-launch phases (Sections 18–19).

**Success definition:** ≥ 30% of total orders placed online within 6 months of launch, order-processing time per branch reduced by 40%, and a single source of truth for catalog, pricing, and inventory across all four branches.

---

## 2. Business Goals

| # | Goal | KPI / Target |
|---|------|--------------|
| BG-1 | Shift order volume from phone/walk-in to online self-service | ≥ 30% of orders online in 6 months; ≥ 50% in 12 months |
| BG-2 | Unify catalog & pricing across all 4 branches | 100% catalog parity; price changes propagate < 1 minute |
| BG-3 | Reduce order errors (wrong flavor, wrong message on cake) | Order error rate < 1% (from customization written by the customer, not transcribed by staff) |
| BG-4 | Increase average order value via customization & upsells | AOV +20% (add-ons: candles, cards, toppers, combos) |
| BG-5 | Improve kitchen throughput with production queues | 40% reduction in intake-to-ready time |
| BG-6 | Build a customer database for retention marketing | 25k registered customers in year 1; repeat-purchase rate ≥ 35% |
| BG-7 | Brand differentiation via premium visual experience (3D cake preview, glass UI) | Bounce rate < 35%; session duration > 3 min |
| BG-8 | Enable data-driven decisions for the owner (Super Admin) | Daily cross-branch dashboard adoption; weekly automated reports |
| BG-9 | Support occasion-driven demand spikes (Valentine's, New Year, wedding season) | Zero downtime during peak; pre-order scheduling up to 30 days ahead |
| BG-10 | Regulatory & payment compliance | PCI-DSS scope minimization (hosted payment fields), tax-compliant invoicing (GST-ready) |

---

## 3. Functional Requirements

Requirements use MoSCoW priority: **M** = Must, **S** = Should, **C** = Could (post-launch candidate).

### 3.1 Catalog & Product Discovery
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-CAT-01 | Browse products by category (Birthday, Wedding, Cupcakes, Pastries, Desserts, Breads, Seasonal) | M |
| FR-CAT-02 | Product detail page with image gallery, description, weight/size options, flavor options, allergen info, prep-time | M |
| FR-CAT-03 | Full-text search with typo tolerance and suggestions | M |
| FR-CAT-04 | Filters: price range, flavor, egg/eggless, dietary tags (sugar-free, vegan), occasion, same-day availability | M |
| FR-CAT-05 | Branch-aware availability — a product may be available at some branches only | M |
| FR-CAT-06 | Best-sellers, new arrivals, and seasonal collections on the home page | M |
| FR-CAT-07 | Product ratings & reviews with photos (moderated) | S |
| FR-CAT-08 | 360° / 3D preview of hero products | S |
| FR-CAT-09 | Wishlist / favorites | S |

### 3.2 Cake Customization
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-CUS-01 | Configure size/weight (0.5 kg – 5 kg), shape, flavor, frosting, tiers | M |
| FR-CUS-02 | Message on cake (character limit, live preview of text) | M |
| FR-CUS-03 | Photo-print cake: customer uploads image; validation of resolution & content; staff approval step | M |
| FR-CUS-04 | Dynamic price calculation as options change | M |
| FR-CUS-05 | Add-ons: candles, knife, greeting card, toppers, balloons | M |
| FR-CUS-06 | "Design your own cake" request form (freeform brief + reference images) with quote workflow | S |
| FR-CUS-07 | Real-time 3D configurator that renders the customized cake | C (Phase 2, Section 19) |

### 3.3 Cart, Checkout & Payments
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-CHK-01 | Persistent cart (guest cart merges on login) | M |
| FR-CHK-02 | Delivery OR pickup; branch auto-suggested by pincode/geo, user can override | M |
| FR-CHK-03 | Date & time-slot scheduling with per-branch capacity limits; same-day cutoff rules per product prep-time | M |
| FR-CHK-04 | Address book with saved addresses; serviceability check per branch delivery zone | M |
| FR-CHK-05 | Online payment via gateway (UPI, cards, netbanking, wallets); Cash on Delivery for eligible orders | M |
| FR-CHK-06 | Promo codes, first-order discounts, and loyalty point redemption | M/S |
| FR-CHK-07 | GST invoice generation (PDF) | M |
| FR-CHK-08 | Gift options: hide price on invoice slip, gift message, sender-anonymous delivery | S |

### 3.4 Orders & Fulfillment
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-ORD-01 | Order lifecycle: PLACED → CONFIRMED → IN_PRODUCTION → QUALITY_CHECK → READY → OUT_FOR_DELIVERY / READY_FOR_PICKUP → DELIVERED / PICKED_UP → (CANCELLED / REFUNDED) | M |
| FR-ORD-02 | Real-time order tracking for the customer (status timeline + notifications) | M |
| FR-ORD-03 | Cancellation & refund rules (time-based, product-based; custom cakes non-cancellable after production starts) | M |
| FR-ORD-04 | Reorder in one tap from order history | S |
| FR-ORD-05 | Notifications: SMS/WhatsApp/email/push at key status changes | M |
| FR-ORD-06 | Delivery OTP / pickup code verification | M |

### 3.5 Branch Operations (Employee)
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-OPS-01 | Live order board per branch (new / accepted / in production / ready / dispatched) with audio alert on new order | M |
| FR-OPS-02 | Kitchen production queue sorted by promised time; printable production ticket (customization details, cake message, photo) | M |
| FR-OPS-03 | POS-lite: employees can create walk-in/phone orders on behalf of customers | M |
| FR-OPS-04 | Inventory: stock levels for finished goods & key ingredients; low-stock alerts; mark item out-of-stock (auto-hides from storefront for that branch) | M |
| FR-OPS-05 | Delivery assignment to in-house riders or 3rd-party (manual at launch) | M |
| FR-OPS-06 | Photo-print approval queue (approve/reject uploaded images with reason) | M |
| FR-OPS-07 | Shift-wise daily summary (orders, revenue, cancellations) | S |

### 3.6 Branch Admin
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-ADM-01 | Manage branch profile: hours, holiday calendar, delivery zones (pincode list / radius), slot capacity | M |
| FR-ADM-02 | Manage branch staff accounts & roles | M |
| FR-ADM-03 | Branch-level pricing overrides & local availability toggles (within Super Admin guardrails) | S |
| FR-ADM-04 | Branch dashboards: sales, top products, slot utilization, cancellation reasons | M |
| FR-ADM-05 | Handle refunds/complaints within branch scope | M |

### 3.7 Super Admin
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-SUP-01 | Global catalog management: products, categories, options, add-ons, images, allergens | M |
| FR-SUP-02 | Global pricing, tax rules, promotions & coupon engine | M |
| FR-SUP-03 | Cross-branch analytics: revenue, AOV, product performance, branch comparison, cohort retention | M |
| FR-SUP-04 | User & role management across all branches; audit log of admin actions | M |
| FR-SUP-05 | CMS: home banners, seasonal collections, announcement bar, static pages (About, FAQ, Policies) | M |
| FR-SUP-06 | Review moderation & customer support ticket overview | S |
| FR-SUP-07 | System configuration: payment gateway keys, notification templates, feature flags | M |

### 3.8 Accounts & Engagement
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-ACC-01 | Signup/login: mobile OTP (primary), email+password, Google sign-in | M |
| FR-ACC-02 | Profile: name, birthday/anniversary (for occasion reminders), addresses, saved preferences (eggless etc.) | M |
| FR-ACC-03 | Loyalty points: earn per order, redeem at checkout | S |
| FR-ACC-04 | Occasion reminders ("Riya's birthday in 7 days — order now") | S |
| FR-ACC-05 | Referral program | C |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-01 | Performance | See Section 17 (LCP < 2.5 s, API p95 < 300 ms, etc.) |
| NFR-02 | Availability | 99.9% monthly uptime for customer storefront & order APIs; graceful degradation (3D → static image, live tracking → polling) |
| NFR-03 | Scalability | Handle 20× normal load on festival days (target: 500 concurrent checkouts, 5k concurrent browsers) via horizontal scaling & caching |
| NFR-04 | Security | See Section 16 (OWASP ASVS L2, PCI scope minimization, RBAC, audit trails) |
| NFR-05 | Usability | Customer app usable one-handed on mobile; core purchase flow ≤ 5 screens; WCAG 2.1 AA (contrast, focus states, reduced-motion support) |
| NFR-06 | Localization | English at launch; architecture i18n-ready (string externalization, currency/locale formatting); Telugu/Hindi in Phase 2 |
| NFR-07 | Compatibility | Last 2 versions of Chrome/Safari/Firefox/Edge; Android ≥ 10, iOS ≥ 15; responsive from 360 px to 1920 px |
| NFR-08 | Observability | Centralized logs, metrics, traces; alerting on error rate, latency, payment failure spikes; order-flow business dashboards |
| NFR-09 | Maintainability | Modular monolith backend with enforced module boundaries; ≥ 75% unit-test coverage on domain services; ADRs for key decisions |
| NFR-10 | Data retention & privacy | PII encrypted at rest; uploaded customer photos auto-purged 30 days after delivery; right-to-erasure workflow |
| NFR-11 | Backup & recovery | Daily automated DB backups, 30-day retention; RPO ≤ 24 h (≤ 1 h for orders via WAL/PITR); RTO ≤ 4 h |
| NFR-12 | Auditability | Immutable audit log for price changes, refunds, role changes, catalog edits |
| NFR-13 | Offline resilience (ops) | Order board tolerates brief connectivity loss (queue + resync); production tickets printable in advance |
| NFR-14 | SEO | Storefront pages server-renderable/prerendered for product & category pages; structured data (Product, Review, LocalBusiness) |

---

## 5. User Roles

### 5.1 Role Matrix

| Capability | Customer | Employee | Admin (Branch) | Super Admin |
|---|---|---|---|---|
| Browse / order / track own orders | ✔ | — | — | — |
| Create orders on behalf of customers (POS-lite) | — | ✔ | ✔ | ✔ |
| View branch order board & production queue | — | ✔ (own branch) | ✔ (own branch) | ✔ (all) |
| Update order status | — | ✔ | ✔ | ✔ |
| Approve photo-print uploads | — | ✔ | ✔ | ✔ |
| Manage branch inventory & availability | — | ✔ (limited) | ✔ | ✔ |
| Manage branch settings (hours, zones, slots) | — | — | ✔ | ✔ |
| Manage branch staff | — | — | ✔ | ✔ |
| Refunds | — | request | approve (branch) | approve (all) |
| Global catalog / pricing / promotions | — | — | propose | ✔ |
| Cross-branch analytics | — | — | own branch | ✔ |
| System config, payment keys, feature flags | — | — | — | ✔ |
| Audit log access | — | — | own branch (read) | ✔ |

### 5.2 Role Descriptions

**Customer** — Anonymous or registered buyer. Goals: find the right cake fast, customize confidently, trust the delivery time. Guest checkout allowed (mobile OTP verification at payment). Registered customers gain order history, addresses, loyalty, reminders.

**Employee** — Counter staff, kitchen staff, riders at one branch. Goals: zero-ambiguity production info, fast status updates (big tap targets, tablet-friendly), minimal training. Scope is strictly their assigned branch. Sub-role flags: `COUNTER`, `KITCHEN`, `RIDER` control which board views are default.

**Admin (Branch Admin)** — Manager of a single branch. Goals: keep the branch profitable and on time. Controls branch configuration, staff, local availability, and branch-scope refunds. Sees analytics for their branch only.

**Super Admin** — Owner / head office. Goals: consistency, margin, growth. Full authority over catalog, pricing, promotions, users, configuration, and cross-branch analytics. All Super Admin mutations are audit-logged and protected by mandatory 2FA.

---

## 6. Complete Customer Journey

### Stage 0 — Discovery (outside the app)
Google search ("birthday cake near me"), Instagram ads, WhatsApp shared links, Google Business profile of each branch. → Deep links land on product or collection pages with branch pre-selected by geo.

### Stage 1 — First Impression (Home)
1. Splash-fast load; hero section with seasonal 3D/parallax cake visual and one primary CTA ("Order a Cake").
2. Location prompt (soft): "Deliver to?" → pincode/GPS → nearest branch chosen silently; visible as a small chip ("Serving from: Banjara Hills branch").
3. Rows: Best Sellers, Occasions (Birthday / Anniversary / Wedding), Same-Day Cakes, New Arrivals.

### Stage 2 — Browse & Evaluate
4. Category or search → filter (eggless, price, flavor) → product grid with price-from and "same-day" badges.
5. Product detail: gallery (or 3D spin for hero items), weight selector updates price live, flavor selector, allergen note, delivery-date estimator ("Order in the next 2 h 10 m for today 7–9 PM").
6. Trust builders: rating summary, photo reviews, "made fresh at your branch" note.

### Stage 3 — Customize
7. Choose weight → flavor → eggless toggle → "Message on cake" with live text preview → optional photo upload (guidelines + instant quality check) → add-ons (candles ₹49, card ₹99...).
8. Price recalculates on every change; sticky bottom bar shows total + "Add to Cart".

### Stage 4 — Cart & Checkout
9. Cart: item summary with customization recap, edit-in-place, upsell strip ("People also add").
10. Fulfillment step: Delivery vs Pickup → address (serviceability check) or branch pickup → date picker → time slots (capacity-aware; unavailable slots greyed with reason).
11. Login wall only now (OTP, 10 seconds) if guest.
12. Payment: UPI/cards/netbanking/COD → gateway hosted fields → success screen with order number, timeline preview, and "Track order".

### Stage 5 — Anticipation (Tracking)
13. Timeline: Confirmed → Baking → Quality check → Ready → Out for delivery (rider name + OTP) — with push/WhatsApp updates.
14. Photo-print orders: "Your photo was approved ✅" (or a fix-request with re-upload link).

### Stage 6 — Delivery / Pickup
15. Delivery: OTP handoff; Pickup: QR/code at counter, branch map & parking note.
16. Immediately after: "How did we do?" rating prompt (deferred 2 hours for delivery orders — let them eat the cake first).

### Stage 7 — Retention
17. Loyalty points credited notification; invoice PDF in email.
18. 30 days before saved birthday/anniversary: reminder with a curated collection and a returning-customer coupon.
19. Win-back: 60-day inactivity → offer; review request → photo review earns bonus points.

### Edge Journeys (must be designed, not improvised)
- **Slot full:** suggest nearest slot / nearest other branch with availability.
- **Out of stock after add-to-cart:** cart flags item, suggests closest alternative.
- **Payment failure:** order held 15 min in PENDING_PAYMENT with retry; auto-release stock after timeout.
- **Photo rejected:** notification + one-tap re-upload; order clock pauses.
- **Cancellation:** self-serve within rules; otherwise routed to branch support with reason codes.
- **Address not serviceable:** offer pickup at nearest branch or "notify me when you deliver here".

---

## 7. Complete Screen Flow

### 7.1 Customer App — Screen Inventory & Flow

```
[S00 Splash/Loader]
   └─> [S01 Home]
         ├─> [S02 Location/Branch Selector] (modal)
         ├─> [S03 Category Listing] ──> [S05 Product Detail]
         ├─> [S04 Search + Results] ──> [S05 Product Detail]
         ├─> [S06 Collection/Occasion Page] ──> [S05]
         └─> [S05 Product Detail]
                ├─> [S07 Customization Sheet]  (weight → flavor → message → photo → add-ons)
                │       └─> [S08 Photo Upload & Crop]
                ├─> [S09 Reviews]
                └─> Add to Cart ──> [S10 Cart]
[S10 Cart]
   └─> [S11 Fulfillment: Delivery/Pickup]
         ├─> [S12 Address Book / New Address (map pin)]
         ├─> [S13 Date & Slot Picker]
         └─> [S14 Login/OTP] (only if guest)
               └─> [S15 Payment]
                     ├─ success ─> [S16 Order Success] ─> [S17 Order Tracking]
                     └─ failure ─> [S15a Payment Retry / Change Method]
[Account Hub S20]
   ├─> [S21 Orders List] ─> [S17 Tracking / S22 Order Detail ─> Reorder]
   ├─> [S23 Addresses]  ├─> [S24 Wishlist]  ├─> [S25 Loyalty & Coupons]
   ├─> [S26 Profile & Occasions]  └─> [S27 Support / Chat / FAQ]
Static: [S30 About] [S31 Branch Locator+Map] [S32 Policies] [S33 Custom Cake Request]
```

**Screen count (customer): ~24.** Core purchase path S01→S05→S07→S10→S11→S15→S16 = 7 touchpoints, ≤ 5 full screens (S07 is a sheet, S13 is inline).

### 7.2 Employee Console (tablet-first)

```
[E00 Login] ─> [E01 Order Board (Kanban: New/Accepted/In Production/Ready/Dispatch)]
   ├─> [E02 Order Detail: customization, cake message, photo, allergy notes, print ticket]
   ├─> [E03 Production Queue (time-sorted)]
   ├─> [E04 Photo Approval Queue]
   ├─> [E05 POS-Lite New Order (walk-in/phone)]
   ├─> [E06 Inventory & Availability Toggles]
   ├─> [E07 Dispatch / Rider Assignment]
   └─> [E08 Day Summary]
```

### 7.3 Branch Admin Console

```
[A00 Login+2FA] ─> [A01 Branch Dashboard]
   ├─> [A02 Orders (advanced filters, refunds)]
   ├─> [A03 Slot & Capacity Planner]      ├─> [A04 Delivery Zones]
   ├─> [A05 Staff Management]             ├─> [A06 Local Availability & Price Overrides]
   ├─> [A07 Branch Reports]               └─> [A08 Branch Settings (hours, holidays)]
```

### 7.4 Super Admin Console

```
[X00 Login+2FA] ─> [X01 Global Dashboard]
   ├─> [X02 Catalog Studio (products/options/add-ons/media)]
   ├─> [X03 Pricing & Tax]     ├─> [X04 Promotions & Coupons]
   ├─> [X05 CMS (banners, collections, pages)]
   ├─> [X06 Users & Roles]     ├─> [X07 Reviews & Support]
   ├─> [X08 Analytics Suite]   ├─> [X09 Audit Log]
   └─> [X10 System Settings (gateways, templates, feature flags)]
```

---

## 8. Information Architecture

### 8.1 Customer IA (sitemap)

```
Home
├── Cakes
│   ├── Birthday │ Anniversary │ Wedding & Tiered │ Kids & Themed
│   ├── Eggless  │ Sugar-free / Healthy │ Photo Cakes
│   └── By Flavor (Chocolate, Vanilla, Red Velvet, Fruit, Butterscotch…)
├── Cupcakes & Jar Cakes
├── Pastries & Desserts
├── Breads & Savouries
├── Seasonal / Collections (Valentine, Rakhi, Christmas, New Year)
├── Custom Cake Studio (request form → quote)
├── Track Order
├── Branches (4 branch pages: map, hours, contact, gallery)
├── Account (Orders, Addresses, Wishlist, Loyalty, Profile, Support)
└── Info (About, FAQ, Policies: refund/shipping/privacy/terms, Contact)
```

### 8.2 Content Model (key objects & relationships)

- **Product** —(1..n)→ **VariantOption groups** (Weight, Flavor, Shape, Tiers) —(n..n)→ **Add-ons**
- **Product** —(n..n)→ **Category**, **Collection**, **Tag (eggless, same-day, bestseller)**
- **Branch** —(1..n)→ **BranchProduct** (availability + price override + prep-time override)
- **Branch** —(1..n)→ **DeliveryZone**, **SlotTemplate**, **Staff**
- **Order** —(1..n)→ **OrderItem** (frozen snapshot of product + customization) —(0..1)→ **PhotoAsset**
- **Customer** —(1..n)→ **Address**, **Order**, **Occasion**, **LoyaltyLedger**
- **Promotion** → rules (scope: global/branch/category/product; type: %, flat, BOGO, free add-on)

### 8.3 Taxonomy Principles
- One canonical category per product; unlimited tags/collections for merchandising.
- Occasions are collections (marketing-editable), not categories (structural).
- Branch never forks the catalog — it only overlays availability/price/prep-time.

---

## 9. Navigation Structure

### 9.1 Customer — Mobile (primary)
- **Bottom tab bar (5):** Home · Categories · Cart (badge) · Orders · Account.
- **Top app bar:** branch/location chip (left), search (persistent), wishlist icon.
- **Contextual:** sticky "Add to Cart" bar on product; step indicator in checkout (Fulfillment → Payment); back always preserves state (filters, scroll).
- **Gestures:** pull-to-refresh on tracking; swipe between product images; bottom sheets for customization and slot picking.

### 9.2 Customer — Desktop
- Top mega-menu (Cakes dropdown w/ imagery), centered search, right cluster (Track, Wishlist, Cart, Account).
- Footer: full sitemap, branch addresses, policies, social.
- Breadcrumbs on category/product pages (SEO + orientation).

### 9.3 Operations Consoles
- **Employee (tablet):** left icon rail (Board, Queue, Photo, POS, Inventory, Dispatch, Summary); global "New Order" button; audible + visual alert banner for new orders; each Kanban card advances status with one tap + confirm.
- **Branch Admin / Super Admin (desktop):** collapsible left sidebar grouped by domain; top bar with branch switcher (Super Admin only), date-range picker, notifications, profile. Command palette (⌘K) to jump to any order/product/customer.

### 9.4 Navigation Rules
- Max depth for customers: 3 taps from Home to any product.
- Cart and Track Order reachable from every screen.
- Checkout is a focused flow: navigation chrome minimized; exit requires confirm.
- Deep-link scheme: `/p/{slug}`, `/c/{category}`, `/collections/{slug}`, `/track/{orderNo}`, `/branch/{slug}`.

---

## 10. Design System — "Frosting DS"

### 10.1 Colors

**Brand palette (warm patisserie + modern glass):**

| Token | Hex | Usage |
|---|---|---|
| `--brand-primary` (Raspberry Rose) | `#D64570` | Primary CTAs, active states, price highlights |
| `--brand-primary-deep` | `#A82E56` | Hover/pressed, gradients end |
| `--brand-secondary` (Pistachio) | `#7FB77E` | Success, eggless/veg tags, confirmations |
| `--brand-accent` (Honey Gold) | `#E8B04B` | Ratings, loyalty, premium badges |
| `--brand-cocoa` | `#4A2C2A` | Headings on light, footer bg |
| `--cream-bg` | `#FFF9F4` | App background (light) |
| `--surface` | `#FFFFFF` | Cards |
| `--night-bg` | `#1B1210` | Dark-mode background (cocoa-black) |
| `--night-surface` | `#2A1E1B` | Dark-mode cards |
| Neutrals | `#2D2422 / #6B5E5A / #A79C98 / #E9E0DB` | Text-high / text-mid / text-low / dividers |
| Semantic | `#2E9E5B` success · `#E0A400` warning · `#D64545` error · `#3B82C4` info | Alerts, statuses |

**Gradients:** `--grad-cta: linear-gradient(135°, #D64570 → #E8735A)`; `--grad-hero: soft radial cream→blush behind 3D hero`.
**Rules:** WCAG AA minimum 4.5:1 for text; primary never used for body text; each order status has a fixed color chip (PLACED info-blue, IN_PRODUCTION gold, READY green, CANCELLED red).

### 10.2 Typography

| Role | Typeface | Weights | Sizes (mobile / desktop) |
|---|---|---|---|
| Display / headings | **Fraunces** (soft serif, warm, "bakery" character) | 600, 700 | H1 32/48 · H2 24/34 · H3 20/26 |
| Body & UI | **Inter** | 400, 500, 600 | Body 15/16 · Small 13/14 · Caption 12 |
| Numeric (prices, timers) | Inter tabular-nums | 600 | Price L 22 · Price M 18 |
| Cake-message preview | **Pacifico** (script) — preview only, never UI | 400 | dynamic |

Line-height 1.5 body / 1.2 display; max line length 68ch; minimum touch text 13px. Ops consoles use Inter only (speed over charm).

### 10.3 Icons
- **Library:** Lucide (outline, 1.5px stroke) for UI; custom filled set for bakery domain (cake tiers, whisk, oven, piping bag, egg/eggless, candle) drawn on the same 24px grid.
- Sizes: 16 / 20 / 24 / 32. Interactive icons always inside ≥ 44×44 px hit area.
- Status icons pair with color + label (never color alone — accessibility).

### 10.4 Buttons

| Variant | Look | Use |
|---|---|---|
| Primary | `--grad-cta`, white text, radius 14, subtle raspberry shadow | Add to Cart, Pay |
| Secondary | Cocoa outline 1.5px on cream | Alternatives ("Save for later") |
| Tertiary/Ghost | Text-only raspberry | Inline actions |
| Destructive | Error red, always with confirm dialog | Cancel order, delete |
| Glass | Glassmorphic (10.8) | On imagery/3D hero only |
| FAB (ops) | 56px round | "New Order" on tablet |

Sizes S 32 / M 44 / L 52 px height. States: hover (+4% lift, shadow grow), pressed (scale .97), loading (spinner replaces label, width locked), disabled (40% opacity, no shadow). One primary button per view region.

### 10.5 Cards
- **Product card:** 4:5 image, radius 20, badges top-left (Same-day / Bestseller / Eggless dot), wishlist top-right, name (2-line clamp), price-from, rating; hover lifts 4px (desktop) — entire card tappable.
- **Order card:** status chip, promised time countdown, item thumbnails, primary action per status.
- **Ops Kanban card:** high-density — order #, promised time (turns red < 60 min), item count, customization flags (📷 photo, ✍ message, 🥚 eggless), one-tap advance.
- Elevation scale: e0 flat · e1 `0 2px 8px rgba(74,44,42,.06)` · e2 `0 8px 24px rgba(74,44,42,.10)` · e3 modals.

### 10.6 Forms
- Floating labels; 48px input height; radius 12; 1.5px borders (`--divider` → raspberry on focus with 3px soft focus ring).
- Inline validation on blur; error = red border + icon + message below (never placeholder-only, never color-only).
- Cake-message field: live character counter + rendered script preview on a cake-board graphic.
- Photo upload: drag/drop + camera; instant checks (min 1000×1000, < 10 MB, face/print guidance overlay); crop to print ratio.
- Slot picker: chip grid; disabled chips show reason on tap ("Full", "Past cutoff").
- OTP: 6 boxes, auto-advance, SMS autofill (WebOTP).
- Address: map-pin first, then form; pincode auto-fills city/state and triggers serviceability check.

### 10.7 Animations
- **Timing tokens:** `fast 120ms` (state), `base 200ms` (most), `slow 320ms` (sheets/pages), spring for playful moments. Easing `cubic-bezier(.2,.8,.2,1)`.
- Signature moments: add-to-cart → item image arcs into cart tab (400ms, once); order success → confetti + cake-slice lottie (1.2s, skippable); tracking timeline step fills with progress draw; skeleton shimmer for loading.
- Micro: button press scale, heart pop on wishlist, price count-up on customization change.
- **Rules:** `prefers-reduced-motion` → all decorative motion off, crossfades only. Nothing blocks input; no looping animation > 3 loops; ops console limits motion to status-change flashes.

### 10.8 Glassmorphism
Used as a **garnish, not the plate** — on top of imagery/3D scenes only, never glass-on-glass, never for dense data (ops consoles excluded entirely).

- Recipe: `background: rgba(255,255,255,.55–.65)` (dark: `rgba(42,30,27,.55)`), `backdrop-filter: blur(18px) saturate(1.4)`, 1px inner border `rgba(255,255,255,.5)`, radius 20, soft shadow.
- Approved surfaces: top app bar over hero, bottom tab bar, customization bottom sheet header, price bar over 3D configurator, branch chip.
- Text on glass must still hit AA → apply an extra scrim if imagery is busy. Fallback for non-supporting browsers: solid `--cream-bg` at 96% opacity. Performance: max 2 blurred layers per viewport; blur disabled on low-end devices (device-memory heuristic).

### 10.9 3D Usage Guidelines
**Philosophy:** 3D sells appetite and premium feel; it must never tax the purchase flow.

1. **Where:** Home hero (one slow-rotating signature cake), Product Detail for ≤ 12 hero SKUs (360° viewer), future Cake Configurator (Section 19). Nowhere in checkout or ops.
2. **Budget:** ≤ 1.5 MB per model (Draco-compressed GLB), ≤ 60k triangles, 1k–2k PBR textures (KTX2), target 60fps on mid-range mobile, hard floor 30fps.
3. **Loading:** poster image first (LCP-safe), lazy-load 3D on idle/interaction; canvas never blocks first paint; `IntersectionObserver` mounts/unmounts scenes.
4. **Interaction:** drag to rotate (y-axis clamp ±30° x), pinch zoom limits, auto-idle rotation 0.15 rad/s pauses on touch; always a "view photos" escape hatch.
5. **Lighting:** one HDRI environment shared across all cake models for consistency; no runtime shadows on mobile (baked AO).
6. **Fallbacks:** WebGL unavailable / low battery / reduced-motion / data-saver → 8-frame sprite spin or static gallery. Feature-flagged per SKU.
7. **Content pipeline:** photogrammetry or modeled in Blender → naming convention `cake_{sku}_lod{n}.glb` → validated by an asset lint (size, tris, materials) before CMS upload.

### 10.10 Spacing, Radius, Grid
4-pt spacing scale (4…64). Radius: 8 inputs-small / 12 inputs / 14 buttons / 20 cards / 28 sheets. Grid: 4-col @360, 8-col @768, 12-col @1200 (max content 1280px, gutter 24).

---

## 11. Final Folder Structure

### 11.1 Repository Layout (monorepo)
```
ss-cake-factory/
├── apps/
│   ├── storefront/            # React customer app
│   ├── ops-console/           # React employee + branch admin app
│   └── hq-console/            # React super admin app
├── packages/
│   ├── ui/                    # Frosting DS components (shared)
│   ├── api-client/            # Generated OpenAPI client + hooks
│   ├── config/                # eslint, tsconfig, prettier presets
│   └── utils/                 # shared formatting, validation, constants
├── backend/                   # Spring Boot service (11.3)
├── infra/                     # IaC, docker-compose, k8s manifests, CI/CD
├── assets-3d/                 # GLB sources, HDRI, asset-lint config
└── docs/                      # ADRs, this SRD, API docs, runbooks
```

### 11.2 Storefront (representative React app)
```
apps/storefront/src/
├── app/                # app shell, providers, router, error boundaries
├── pages/              # route-level screens (home, category, product, cart,
│                       #   checkout, tracking, account/*, branch, static)
├── features/           # vertical slices: catalog/ search/ customization/
│                       #   cart/ checkout/ orders/ auth/ loyalty/ reviews/
│                       #   (each: components + hooks + state + api + types)
├── entities/           # domain models & mappers (Product, Order, Branch…)
├── three/              # 3D: scenes/, models/, hooks/, fallbacks/
├── shared/             # lib/, hooks/, ui-local/, constants/, i18n/
├── styles/             # tokens bridge, global styles
└── test/               # setup, factories, e2e specs
```
(ops-console and hq-console mirror this: `pages/ + features/{orderboard,production,inventory,pos,…}`.)

### 11.3 Backend (Spring Boot modular monolith)
```
backend/src/main/java/com/sscakefactory/
├── SsCakeFactoryApplication.java
├── common/             # errors, money, ids, pagination, events, security utils
├── config/             # security, cache, async, websocket, openapi, flags
├── identity/           # auth, users, roles, otp, sessions
├── catalog/            # products, categories, options, addons, media, collections
├── branch/             # branches, staff, zones, slots, branch-product overlay
├── inventory/          # stock, availability, low-stock alerts
├── cart/               # carts, pricing engine, promotions application
├── order/              # order lifecycle, state machine, tickets, tracking events
├── payment/            # gateway integration, webhooks, refunds, invoices
├── fulfillment/        # delivery assignment, pickup codes, OTP verification
├── engagement/         # loyalty, occasions, reviews, notifications
├── cms/                # banners, pages, seasonal collections
├── analytics/          # reporting queries, exports, dashboards
└── admin/              # audit log, system settings, feature flags
    └── (each module: api/ · application/ · domain/ · infra/)
```
```
backend/src/main/resources/
├── application.yml (+ -dev/-staging/-prod)
├── db/migration/       # Flyway V1__init.sql …
└── templates/          # invoice PDF, email/WhatsApp templates
```

---

## 12. React Architecture

*(Architecture description only — no code, per scope.)*

1. **Three SPAs, one design system.** `storefront`, `ops-console`, `hq-console` share `packages/ui` (Frosting DS) and `packages/api-client`. Independent deploys; ops/hq gated behind auth at the edge.
2. **Rendering strategy.** Storefront uses SPA + prerendering (SSG at build for category/product/static pages via a prerender step, hydrated client-side) to satisfy SEO (NFR-14) without operating a Node SSR tier; consoles are pure SPA.
3. **Feature-Sliced structure.** Vertical slices (`features/checkout` owns its components, hooks, state, api calls). Cross-slice imports only via `entities/` and `shared/` — enforced by lint rules.
4. **State management, three lanes:**
   - **Server state:** TanStack Query — caching, retries, optimistic status updates (ops board), invalidation on WebSocket events.
   - **Client/UI state:** Zustand stores per slice (cart draft, customization draft, filters); persisted cart in localStorage, merged server-side on login.
   - **URL state:** filters, category, slot date live in the URL (shareable, back-button-safe).
5. **Routing:** React Router with route-based code splitting; checkout and 3D bundles are separate chunks; route guards by role for consoles.
6. **Real-time:** WebSocket (STOMP) subscription per branch channel on ops board and per order on customer tracking; falls back to 15s polling on connection failure (NFR-02).
7. **3D layer:** react-three-fiber + drei, isolated in `three/`; loaded via dynamic import only when a 3D-flagged component enters viewport; suspense with poster fallback; asset URLs from CMS.
8. **Forms & validation:** React Hook Form + Zod schemas shared with API client types (generated from OpenAPI) — one source of truth for shapes.
9. **Design tokens:** CSS custom properties emitted from a token JSON (Style Dictionary) → consumed by DS components; dark mode via `data-theme`.
10. **Error handling:** route-level error boundaries; global toast bus; Sentry with release tagging; payment/checkout errors mapped to human recovery actions.
11. **Testing:** Vitest + Testing Library (units), Playwright (checkout, order-board e2e), Chromatic/visual snapshots for DS, axe for a11y CI gate.
12. **Performance guardrails:** bundle budget 180 KB gz initial (storefront), image CDN with responsive `srcset` + AVIF/WebP, font subsetting + `font-display: swap`, list virtualization on ops board.
13. **PWA:** storefront installable; offline shell for tracking page; ops console caches board snapshot for brief offline (NFR-13).

## 13. Spring Boot Architecture

1. **Style: modular monolith** (Spring Boot 3.x, Java 21) with the modules of 11.3. Rationale: 4 branches ≠ microservices scale; strict module boundaries (ArchUnit-enforced, Spring Modulith-style events) keep a future extraction path open (payment and analytics are first candidates).
2. **Layering per module:** `api` (REST controllers, DTOs) → `application` (use-case services, transactions) → `domain` (entities, value objects — Money, OrderStatus state machine, PromotionRule) → `infra` (JPA repositories, gateway adapters). Domain never depends outward.
3. **Data:** PostgreSQL 16, Flyway migrations, JPA/Hibernate with explicit fetch plans; read-heavy catalog endpoints served from Redis cache (write-through invalidation on catalog events). Order tables partitioned by month at scale.
4. **Domain events (in-process, transactional outbox):** `OrderPlaced`, `PaymentCaptured`, `StatusChanged`, `PhotoApproved`, `StockLow` → consumed by notification, loyalty, analytics modules; outbox relayed to WebSocket broadcaster and external channels. Guarantees no lost notifications on crash.
5. **Order state machine:** single authority for transitions (guards: payment status, branch scope, role); every transition writes an `order_event` row (audit + customer timeline are projections of it).
6. **Pricing engine:** deterministic pipeline — base price → variant deltas → branch override → promotions (priority + stacking rules) → tax; same engine prices cart preview and final order (no drift).
7. **Payments:** gateway (e.g., Razorpay) via adapter interface; server creates payment intent, client uses hosted fields; **webhook is the source of truth** for capture (idempotent, signature-verified); refunds asynchronous with saga-style compensation.
8. **Security stack:** Spring Security + JWT access (15 min) / rotating refresh (14 d), OTP service with rate limits, method-level `@PreAuthorize` on role + branch scope; branch scoping additionally enforced by a mandatory `branch_id` filter in repositories for ops roles (defense in depth).
9. **Real-time:** Spring WebSocket/STOMP with Redis pub/sub bridge so any instance can broadcast; channels `branch.{id}.orders` and `order.{id}.status`.
10. **Files:** S3-compatible storage; pre-signed upload URLs for customer photos (never through the app server); async virus/quality scan; lifecycle rule purges photos 30 days post-delivery (NFR-10).
11. **Jobs:** Spring Scheduler + ShedLock — payment-timeout release, slot capacity recalc, occasion reminders, daily reports, backups verification.
12. **Observability:** Actuator + Micrometer → Prometheus/Grafana; OpenTelemetry traces; structured JSON logs with orderNo/branchId correlation; alert rules on payment failure %, p95 latency, queue lag.
13. **API contract:** OpenAPI 3.1 generated from annotations, versioned `/api/v1`; the same spec generates the frontend client (Section 12.8).
14. **Deployment:** Docker → managed k8s or ECS; min 2 replicas behind ALB; horizontal autoscaling on CPU + RPS; blue-green deploys; Redis + Postgres managed services; nightly PITR-verified backups.

---

## 14. API List

Base: `/api/v1` · Auth: Bearer JWT unless marked **P** (public). Roles: C=Customer, E=Employee, A=Branch Admin, S=Super Admin.

### 14.1 Auth & Identity
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/auth/otp/request` | Send login OTP to mobile | P |
| POST | `/auth/otp/verify` | Verify OTP → tokens | P |
| POST | `/auth/login` | Email/password (staff) | P |
| POST | `/auth/refresh` · `/auth/logout` | Token lifecycle | any |
| POST | `/auth/2fa/verify` | 2FA for A/S | A,S |
| GET/PATCH | `/me` | Profile read/update | C,E,A,S |
| GET/POST/PATCH/DELETE | `/me/addresses[/{id}]` | Address book | C |
| GET/POST/DELETE | `/me/occasions[/{id}]` | Birthday/anniversary reminders | C |

### 14.2 Catalog & Discovery
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/catalog/categories` | Category tree | P |
| GET | `/catalog/products` | List w/ filters, sort, pagination, `branchId` availability | P |
| GET | `/catalog/products/{slug}` | Product detail + options + add-ons | P |
| GET | `/catalog/search?q=` | Search + suggestions | P |
| GET | `/catalog/collections/{slug}` | Seasonal/occasion collections | P |
| GET | `/catalog/products/{id}/reviews` · POST same | Read / write review | P / C |
| GET/POST/DELETE | `/me/wishlist[/{productId}]` | Wishlist | C |

### 14.3 Branches & Serviceability
| GET | `/branches` · `/branches/{slug}` | Branch info, hours | P |
| GET | `/branches/serviceability?pincode=&lat=&lng=` | Resolve serving branch / pickup options | P |
| GET | `/branches/{id}/slots?date=&type=` | Available slots (capacity-aware) | P |

### 14.4 Cart, Pricing, Checkout
| POST | `/carts` · GET `/carts/{id}` | Create/read cart (guest or bound) | P/C |
| POST/PATCH/DELETE | `/carts/{id}/items[/{itemId}]` | Manage items incl. customization payload | P/C |
| POST | `/carts/{id}/photo-uploads` | Pre-signed URL for photo cake image | P/C |
| POST | `/carts/{id}/apply-coupon` · DELETE same | Coupons | C |
| POST | `/carts/{id}/price-preview` | Full priced breakdown (engine §13.6) | P/C |
| POST | `/checkout` | Validate + create order (PENDING_PAYMENT/CONFIRMED for COD) | C |
| POST | `/payments/intent` | Create gateway payment intent | C |
| POST | `/payments/webhook` | Gateway webhook (signature-verified) | P* |
| POST | `/orders/{id}/retry-payment` | Retry within hold window | C |

### 14.5 Orders (Customer)
| GET | `/me/orders` · `/me/orders/{orderNo}` | History / detail+timeline | C |
| GET | `/orders/{orderNo}/track` | Public tracking (tokenized link) | P |
| POST | `/me/orders/{id}/cancel` | Rule-checked cancel | C |
| POST | `/me/orders/{id}/reorder` | Clone to new cart | C |
| GET | `/me/orders/{id}/invoice` | GST invoice PDF | C |

### 14.6 Operations (branch-scoped; server enforces branch)
| GET | `/ops/orders?status=&date=` | Order board feed | E,A |
| PATCH | `/ops/orders/{id}/status` | Advance state machine | E,A |
| GET | `/ops/orders/{id}` · `/ticket` | Full detail / printable ticket | E,A |
| POST | `/ops/orders` | POS-lite order creation | E,A |
| GET/PATCH | `/ops/photo-approvals[/{id}]` | Photo queue approve/reject | E,A |
| GET/PATCH | `/ops/inventory[/{itemId}]` | Stock levels, out-of-stock toggle | E,A |
| POST | `/ops/orders/{id}/assign-rider` | Dispatch | E,A |
| POST | `/ops/orders/{id}/verify-otp` | Delivery/pickup handoff | E |
| GET | `/ops/summary?date=` | Day summary | E,A |
| WS | `/ws` topics `branch.{id}.orders`, `order.{id}.status` | Real-time | E,A / C |

### 14.7 Branch Admin
| GET/PATCH | `/admin/branch` | Hours, holidays, settings | A |
| GET/PUT | `/admin/branch/zones` · `/slot-templates` | Zones & slot capacity | A |
| GET/POST/PATCH | `/admin/branch/staff[/{id}]` | Staff accounts | A |
| GET/PATCH | `/admin/branch/products[/{id}]` | Availability & price overrides | A |
| POST | `/admin/orders/{id}/refund` | Branch-scope refund | A |
| GET | `/admin/reports?type=&range=` | Branch reports | A |

### 14.8 Super Admin
| CRUD | `/hq/products`, `/hq/categories`, `/hq/options`, `/hq/addons`, `/hq/collections`, `/hq/media` | Catalog studio | S |
| CRUD | `/hq/promotions`, `/hq/coupons`, `/hq/tax-rules` | Commercial rules | S |
| CRUD | `/hq/cms/banners`, `/hq/cms/pages` | CMS | S |
| CRUD | `/hq/users`, `/hq/roles` | Global user mgmt | S |
| GET | `/hq/analytics/{overview|branches|products|cohorts}` | Cross-branch analytics | S |
| GET | `/hq/audit-log` | Audit trail | S |
| GET/PATCH | `/hq/settings`, `/hq/feature-flags` | System config | S |
| PATCH | `/hq/reviews/{id}/moderate` | Review moderation | S |

**Conventions:** cursor pagination (`?cursor=&limit=`); envelope `{ data, meta, error }`; error codes namespaced (`ORDER_SLOT_FULL`, `PAYMENT_TIMEOUT`); idempotency keys required on `/checkout`, `/payments/*`, refunds; all mutations audit-logged for A/S roles.

---

## 15. Database Entity List

*(PostgreSQL; key columns only — full DDL comes from Flyway migrations at build time.)*

**Identity & Access**
1. `users` — id, phone (uniq), email, password_hash (staff), name, status, created_at
2. `roles` / 3. `user_roles` — role, user_id, branch_id (nullable for S)
4. `refresh_tokens` — token_hash, user_id, expires_at, revoked
5. `otp_challenges` — phone, code_hash, purpose, attempts, expires_at
6. `customer_profiles` — user_id, dob, preferences(jsonb: eggless, flavors)
7. `addresses` — user_id, label, line1/2, pincode, lat/lng, is_default
8. `occasions` — user_id, name, date, relation, remind_days

**Catalog**
9. `categories` — id, parent_id, name, slug, sort, image
10. `products` — id, sku, name, slug, description, category_id, base_price, prep_time_min, is_eggless_available, allergens(jsonb), status, has_3d_model
11. `product_media` — product_id, type(image|model3d|video), url, sort
12. `option_groups` — product_id, name(Weight/Flavor/Shape/Tiers), type, required
13. `option_values` — group_id, label, price_delta, is_default
14. `addons` — id, name, price, image / 15. `product_addons` — product_id, addon_id
16. `tags` / 17. `product_tags`
18. `collections` — slug, title, banner, starts_at, ends_at / 19. `collection_products`
20. `reviews` — product_id, user_id, order_item_id, rating, text, photos(jsonb), status(moderation)

**Branch & Inventory**
21. `branches` — id, name, slug, address, lat/lng, phone, hours(jsonb), status
22. `branch_holidays` — branch_id, date, reason
23. `branch_products` — branch_id, product_id, is_available, price_override, prep_time_override
24. `delivery_zones` — branch_id, pincode / polygon, delivery_fee, min_order
25. `slot_templates` — branch_id, weekday, start, end, capacity, type(delivery|pickup)
26. `slot_bookings` — branch_id, date, slot_ref, booked_count (capacity ledger)
27. `inventory_items` — branch_id, sku/ingredient, qty, unit, low_threshold
28. `stock_movements` — item_id, delta, reason, actor, at

**Cart & Commerce**
29. `carts` — id, user_id (nullable), branch_id, status, expires_at
30. `cart_items` — cart_id, product_id, qty, customization(jsonb: options, message, photo_ref, addons), unit_price_snapshot
31. `coupons` — code, promo_id, max_uses, per_user_limit, valid window
32. `promotions` — type, rules(jsonb), scope, priority, stackable, active window
33. `coupon_redemptions` — coupon_id, user_id, order_id, at

**Orders & Fulfillment**
34. `orders` — id, order_no (human), user_id, branch_id, type(delivery|pickup), status, promised_date, slot, address_snapshot(jsonb), totals(sub, discount, tax, delivery_fee, grand), payment_status, gift(jsonb), placed_via(web|pos), created_at
35. `order_items` — order_id, product_snapshot(jsonb), customization(jsonb), qty, line_total
36. `order_events` — order_id, from_status, to_status, actor_id, note, at  *(timeline + audit)*
37. `photo_assets` — order_item_id, url, status(pending|approved|rejected), reject_reason, purge_after
38. `payments` — order_id, gateway, intent_id, method, amount, status, webhook_payload_ref, at
39. `refunds` — payment_id, amount, reason, status, approved_by, at
40. `invoices` — order_id, invoice_no, gstin, pdf_url, issued_at
41. `deliveries` — order_id, rider_id, otp_hash, assigned_at, delivered_at, proof_url
42. `riders` — branch_id, name, phone, status

**Engagement & Platform**
43. `loyalty_ledger` — user_id, order_id, points_delta, reason, expires_at
44. `notifications` — user_id, channel, template, payload(jsonb), status, sent_at
45. `support_tickets` — user_id, order_id, category, status, assigned_branch
46. `cms_banners` / 47. `cms_pages` — slug, content(jsonb), publish window
48. `audit_logs` — actor_id, action, entity, entity_id, before/after(jsonb), ip, at (append-only)
49. `feature_flags` — key, enabled, rules(jsonb)
50. `outbox_events` — aggregate, event_type, payload(jsonb), status, created_at (§13.4)

**Key relationships & rules:** `orders.branch_id` mandatory; `order_items` store *snapshots* (catalog edits never mutate history); `slot_bookings` uses optimistic locking to prevent overselling capacity; `order_events` is the single audit/timeline source; row-level branch scoping applied for E/A queries.

---

## 16. Security Requirements

| # | Area | Requirement |
|---|------|-------------|
| SEC-01 | Authentication | Mobile OTP (rate-limited: 3/10 min per number, 5 verify attempts), bcrypt/argon2 for staff passwords, mandatory TOTP 2FA for Admin & Super Admin |
| SEC-02 | Session | JWT access 15 min + rotating refresh 14 d; refresh reuse detection revokes family; logout-all-devices |
| SEC-03 | Authorization | RBAC with branch scope enforced server-side on every ops/admin endpoint (never trust client branch id); method-level checks + repository-level branch filter (defense in depth) |
| SEC-04 | Payments | No card data touches our servers — gateway hosted fields/redirect (PCI SAQ-A scope); webhook signature verification; idempotency keys; amount always recomputed server-side at capture |
| SEC-05 | Input & API | Centralized validation (Zod client / Bean Validation server), output encoding, parameterized queries only, strict CORS allow-list, security headers (CSP w/ nonces, HSTS, X-Frame-Options DENY), JSON body size limits |
| SEC-06 | Rate limiting & abuse | Per-IP + per-user limits on auth, search, checkout; coupon brute-force lockout; bot protection (honeypot + optional captcha on anomaly, never in happy path) |
| SEC-07 | Uploads | Pre-signed URLs, content-type + magic-byte validation, image re-encode (strips EXIF/steganography risk), AV scan, private bucket + short-lived signed reads |
| SEC-08 | Data protection | TLS 1.2+ everywhere; AES-256 at rest for DB & object storage; PII field-level encryption (phone, address); secrets in a vault, never in code/env files committed |
| SEC-09 | Privacy | Consent for marketing comms; photo purge 30 d post-delivery; right-to-erasure job (anonymize orders, delete PII); privacy policy surfaced at signup & checkout |
| SEC-10 | Auditing | Append-only audit log for all A/S mutations, refunds, price changes, role grants; log integrity via hash chaining; 1-year retention |
| SEC-11 | Ops security | Least-privilege IAM, separate prod/staging, dependency scanning (OWASP dep-check, npm audit) in CI, container image scanning, quarterly access review |
| SEC-12 | Verification | Pre-launch penetration test; OWASP ASVS Level 2 checklist; annual re-test; vulnerability disclosure contact |
| SEC-13 | Fraud controls | COD limits (amount cap, blocklist after repeated refusals), velocity checks on coupons/loyalty, manual-review flag on anomalous orders |
| SEC-14 | Incident response | Runbook: detect → contain → notify (owner within 1 h, users per law) → post-mortem; immutable log export for forensics |

---

## 17. Performance Requirements

| # | Metric | Target |
|---|--------|--------|
| PERF-01 | Storefront LCP (mobile 4G, mid device) | < 2.5 s (p75) |
| PERF-02 | INP / CLS | < 200 ms / < 0.1 |
| PERF-03 | Initial JS (storefront) | ≤ 180 KB gz; 3D chunk lazy, ≤ 300 KB + models streamed |
| PERF-04 | API latency | p95 < 300 ms reads, < 500 ms writes; checkout end-to-end < 2 s excl. gateway |
| PERF-05 | Search | Results < 400 ms; suggestions < 150 ms |
| PERF-06 | Real-time | Status change visible to customer/ops < 2 s |
| PERF-07 | 3D | 60 fps target / 30 fps floor on mid-range mobile; scene interactive < 3 s after opt-in |
| PERF-08 | Concurrency | 5,000 concurrent browsing sessions, 500 concurrent checkouts, 100 orders/min peak without degradation |
| PERF-09 | Ops board | Renders 300 open orders smoothly (virtualized); status tap → visual ack < 100 ms (optimistic) |
| PERF-10 | Images | CDN, AVIF/WebP, responsive sizes; product image ≤ 120 KB above the fold |
| PERF-11 | Cache strategy | Catalog reads ≥ 90% cache hit (Redis/CDN); cache invalidation propagation < 60 s (BG-2) |
| PERF-12 | DB | Slow-query budget: 0 queries > 500 ms in checkout path; monthly partitioning plan for orders beyond 1M rows |
| PERF-13 | Load testing | k6 scenarios (festival spike 20×) in CI before each release; capacity report per quarter |
| PERF-14 | Degradation ladder | Under stress: disable 3D → disable animations → queue non-critical notifications → static home; checkout is protected last |

---

## 18. AI Features (Future — Phase 2/3, post-launch)

| # | Feature | Description | Prereqs / Phase |
|---|---------|-------------|-----------------|
| AI-01 | Cake Design Assistant | Conversational assistant that turns a brief ("golf-themed 40th birthday, eggless, ₹2500") into product suggestions + a pre-filled customization | Catalog embeddings; Phase 2 |
| AI-02 | Semantic + visual search | "Pink minimal 2-tier" natural-language search; upload a reference photo → find similar cakes | Image embeddings; Phase 2 |
| AI-03 | Message writer | Suggest cake messages by occasion/tone/language, within character limits | Phase 2 (low effort, high delight) |
| AI-04 | Photo-print pre-check | Auto-assess uploads (resolution, faces cut off, copyright flags) before staff review — cuts approval queue | Phase 2 |
| AI-05 | Demand forecasting | Per-branch, per-SKU daily forecasts (seasonality, festivals, weather) driving production planning & inventory | ≥ 6 months order data; Phase 3 |
| AI-06 | Dynamic slot & capacity optimization | Recommend slot capacities and cutoffs from historical throughput | Phase 3 |
| AI-07 | Personalized home & offers | Ranked collections and coupon targeting per customer segment/occasion | Consent + data; Phase 3 |
| AI-08 | Review intelligence | Summarize reviews per product; flag quality issues per branch ("late deliveries at Branch 3 in evening slots") | Phase 3 |
| AI-09 | Support copilot | Draft replies for support tickets; auto-resolve tracking/invoice FAQs | Phase 3 |
| AI-10 | AI cake visualizer | Generate a concept image from the custom-cake brief for approval before quoting | Phase 3; pairs with 3D-03 |

**Guardrails:** every AI output is suggest-only at first (human confirms); customer data used for personalization only with explicit consent; model outputs never set prices; measurable KPI attached to each feature before build.

## 19. 3D Features (Future)

| # | Feature | Description | Phase |
|---|---------|-------------|-------|
| 3D-01 | Hero SKU 360° viewers | Extend from launch's ~12 models to full premium range via photogrammetry pipeline | Phase 2 |
| 3D-02 | Real-time Cake Configurator | Assemble tiers/shape/frosting/color/toppers/message in 3D with live price; output = exact production spec sheet for the kitchen | Phase 2–3 (flagship) |
| 3D-03 | Configurator → production ticket | Render turntable snapshots of the configured cake onto the kitchen ticket (eliminates interpretation errors, BG-3) | With 3D-02 |
| 3D-04 | AR "on your table" preview | WebAR (model-viewer / WebXR) to view true-size cake on the customer's table | Phase 3 |
| 3D-05 | Seasonal 3D storytelling | Interactive hero scenes for festival campaigns (scroll-driven) | Phase 3, marketing |
| 3D-06 | Wedding cake studio | Multi-tier configurator with consultation booking + shareable 3D link to the couple/planner | Phase 3 |

**Constraints carried from §10.9:** budgets, fallbacks, feature flags, and the asset pipeline apply to all of the above; configurator options are data-driven from the same option groups as the 2D flow (one pricing engine, one truth).

---

## 20. Sprint Plan

**Cadence:** 6 sprints × 2 weeks = 12 weeks to launch. Team assumption: 2 frontend, 2 backend, 1 full-stack/DevOps, 1 designer, 1 QA, 1 PM. Each sprint ends with a demo + stakeholder sign-off.

| Sprint | Theme | Key Deliverables | Exit Criteria |
|---|---|---|---|
| **0 (wk 0)** | Foundations *(pre-sprint week)* | Repo + CI/CD, environments, design tokens & Figma library, DB baseline migration, auth skeleton, ADRs for stack decisions | Deploy pipeline green to staging; SRD approved |
| **1** | Identity & Catalog Core | OTP + staff auth, RBAC, user/profile APIs; catalog schema + CRUD (HQ Catalog Studio v1); storefront shell, Home + Category + Product Detail (static data → live API); Frosting DS core components | Browse real catalog on staging; roles enforced |
| **2** | Customization, Cart & Branch Awareness | Option groups + pricing engine, customization sheet (message preview, photo upload + pre-signed flow), cart APIs + persistent cart; branches, serviceability, branch-product overlay, slot templates | Configured cake priced correctly end-to-end; branch availability reflected |
| **3** | Checkout, Payments & Orders | Slot booking w/ capacity ledger, checkout orchestration, gateway integration + webhooks, COD rules, order state machine, invoices; customer order history + tracking page (polling) | ₹1 real test order placed, paid, visible in DB with timeline |
| **4** | Operations Console | Order board (WebSocket real-time), production queue + printable ticket, photo approval queue, POS-lite, inventory toggles, dispatch + OTP handoff, notifications (SMS/WhatsApp/email) | A branch can run a full day's orders on staging; pilot branch dry-run |
| **5** | Admin, Analytics & Hardening | Branch Admin console (zones, slots, staff, refunds, reports); HQ promotions/coupons, CMS, audit log, analytics v1; performance pass (budgets §17), pen-test fixes, load test 20×, accessibility audit | All §16 SEC items verified; k6 festival scenario passes; UAT sign-off |
| **6** | Launch & Delight | 3D hero (home + 12 SKUs) behind flag, reviews & wishlist, loyalty v1, occasion reminders, SEO/prerender, PWA, content load (all 4 branches), staff training, go-live runbook | **Production launch, all 4 branches**; hypercare rota active |

**Post-launch (weeks 13+):** 2-week hypercare → Phase 2 kickoff (AI-01..04, 3D-01/02) prioritized by launch analytics.

**Cross-sprint tracks:** QA automation grows every sprint (Playwright on the golden checkout path from Sprint 3); documentation (runbooks, API docs) updated per sprint; weekly stakeholder demo; risk register reviewed bi-weekly.

**Top risks & mitigations:**
1. *Payment gateway approval delays* → apply for merchant account in Sprint 0.
2. *Photo-cake content liability* → mandatory staff approval + AI pre-check later (AI-04).
3. *Slot overselling on festivals* → optimistic-lock capacity ledger + load test scenario dedicated to slot contention.
4. *3D scope creep* → hard-flagged, launch-optional; degradation ladder §17 PERF-14.
5. *Staff adoption* → pilot branch in Sprint 4, training + printed quick-cards in Sprint 6.

---

## Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Owner / Super Admin | | | |
| Product Design Lead | | | |
| Engineering Lead | | | |

*Development begins only after all three signatures. Changes after approval follow the change-request log in `/docs`.*

— End of Document —
