# SS Cake Factory V2 — SRD Appendices (A–C)
*Companion to SRD v1.0. Same approval scope; no implementation code.*

---

## Appendix A — Order State Machine Specification

### A.1 States

| State | Meaning | Customer sees | Terminal? |
|---|---|---|---|
| `PENDING_PAYMENT` | Order created, awaiting online payment (15-min hold) | "Complete your payment" | No |
| `PLACED` | Payment captured (or COD accepted); awaiting branch acceptance | "Order placed" | No |
| `CONFIRMED` | Branch accepted; slot & stock locked | "Confirmed by {branch}" | No |
| `AWAITING_PHOTO_APPROVAL` | Photo-cake image pending staff review (parallel gate) | "Reviewing your photo" | No |
| `IN_PRODUCTION` | Kitchen started (custom cakes now non-cancellable) | "Your cake is being baked" | No |
| `QUALITY_CHECK` | Final QC + finishing | "Finishing touches" | No |
| `READY` | Packed and ready | "Ready!" | No |
| `OUT_FOR_DELIVERY` | Rider assigned & departed (delivery orders) | Rider name + ETA | No |
| `READY_FOR_PICKUP` | At counter with pickup code (pickup orders) | Pickup code + map | No |
| `DELIVERED` / `PICKED_UP` | OTP/code verified handoff | "Enjoy!" + review prompt | **Yes** |
| `CANCELLED` | Cancelled by customer/staff/timeout | Reason + refund status | **Yes** |
| `REFUNDED` | Refund settled (post-cancel or post-complaint) | Refund confirmation | **Yes** |

### A.2 Transition Table

| # | From → To | Trigger | Guard conditions | Side effects |
|---|---|---|---|---|
| T1 | *(create)* → PENDING_PAYMENT | Checkout (online pay) | Cart valid; slot capacity reserved (soft, 15 min); price re-verified server-side | Payment intent created; hold timer started |
| T2 | *(create)* → PLACED | Checkout (COD) | COD eligible (amount cap SEC-13, address serviceable) | Slot booked (hard); notifications fired |
| T3 | PENDING_PAYMENT → PLACED | Payment webhook `captured` | Signature valid; amount matches; idempotency key unused | Slot soft-hold → hard booking; invoice draft; notify customer + branch board |
| T4 | PENDING_PAYMENT → CANCELLED | Hold timer expiry / customer abandon | Timer ≥ 15 min OR explicit cancel | Release slot hold; release stock; no refund needed |
| T5 | PLACED → CONFIRMED | Employee/Admin taps Accept (or auto-accept rule per branch) | Branch scope matches; within operating hours | Production ticket generated; ETA locked |
| T6 | PLACED/CONFIRMED → AWAITING_PHOTO_APPROVAL | Order contains photo item | Photo asset status = pending | Enters photo queue; production clock paused |
| T7 | AWAITING_PHOTO_APPROVAL → CONFIRMED | Staff approves photo | Actor role E/A, branch scope | Clock resumes; customer notified "approved" |
| T8 | AWAITING_PHOTO_APPROVAL → *(same, re-pending)* | Staff rejects photo | Reject reason mandatory | Customer notified with re-upload link; promised time recalculated if needed |
| T9 | CONFIRMED → IN_PRODUCTION | Kitchen taps Start | All photo gates cleared | Custom items flagged non-cancellable; customer notified |
| T10 | IN_PRODUCTION → QUALITY_CHECK | Kitchen taps Done | — | — |
| T11 | QUALITY_CHECK → READY | QC pass | — | Notify customer; pickup code generated (pickup orders) |
| T12 | READY → OUT_FOR_DELIVERY | Rider assigned + dispatched | Order type = delivery; rider active at branch | Delivery OTP generated & sent to customer; rider notified |
| T13 | READY → READY_FOR_PICKUP | Auto on READY for pickup type | Order type = pickup | Code + directions sent |
| T14 | OUT_FOR_DELIVERY → DELIVERED | OTP verified | OTP hash match (3 attempts, then A override w/ reason) | Proof stored; loyalty points event; review prompt scheduled +2 h; invoice finalized |
| T15 | READY_FOR_PICKUP → PICKED_UP | Pickup code/QR verified at counter | Code match | Same as T14 |
| T16 | PLACED/CONFIRMED → CANCELLED | Customer self-serve cancel | Rule: standard items ≥ 4 h before slot; custom/photo cakes only before IN_PRODUCTION | Refund initiated (T18); slot + stock released; branch notified |
| T17 | any pre-terminal → CANCELLED | Staff cancel (A approval if post-production) | Reason code mandatory; A/S role beyond CONFIRMED | Refund per policy; audit log entry |
| T18 | CANCELLED → REFUNDED | Refund webhook settled | Payment existed; refund amount ≤ captured | Customer notified; ledger reversal (loyalty, coupon restored per policy) |

### A.3 Rules
- **Single authority:** all transitions execute through the order module's state machine service; no direct status column updates anywhere else (enforced by making status non-updatable via repositories).
- **Every transition** writes an `order_events` row (from, to, actor, note, timestamp) — this is simultaneously the audit trail and the customer-facing timeline projection.
- **Illegal transitions** return `ORDER_INVALID_TRANSITION` with the allowed next states — the ops UI renders only legal actions, but the server never trusts that.
- **Concurrency:** transitions use optimistic locking on the order row; two employees tapping simultaneously → second gets a friendly "already moved" refresh.
- **Timers:** T4 hold expiry and "promised time at risk" warnings (< 60 min, board card turns red) run via the scheduled-jobs module (§13.11).
- **Notifications matrix:** T3, T5, T7, T8, T9, T11, T12, T14/15, T16–18 notify the customer; T3 additionally alerts the branch board with sound (FR-OPS-01).

---

## Appendix B — Pricing Engine Rules

### B.1 Pipeline (strict order, deterministic)

```
base_price (product)
  → + Σ option deltas            (weight, flavor, shape, tiers)
  → branch price override        (replaces computed base+deltas if set, guarded ±20%)
  → + Σ add-ons                  (candles, card, toppers …)
  = item_subtotal × qty
─ per-cart from here ─
  → promotions (auto-apply, by priority, stacking rules)
  → coupon (one per order; validates scope, window, usage limits)
  → loyalty redemption           (max 20% of post-discount subtotal; 1 pt = ₹0.25)
  → delivery fee                 (zone-based; waived ≥ free-delivery threshold)
  → tax (GST per HSN category, applied on discounted amounts)
  = grand_total
```

### B.2 Rules
1. **One engine, three callers:** product page price hint, cart `price-preview`, and final checkout all invoke the identical pipeline — quoted price and charged price can never diverge (BG-2, §13.6).
2. **Snapshots:** at checkout, every computed line (deltas, promo IDs applied, tax breakdown) is frozen into `order_items` / `orders.totals` — later rule changes never alter placed orders.
3. **Promotion stacking:** each promotion declares `stackable: true|false` and `priority` (int). Evaluation: sort by priority → apply → non-stackable promo ends the promo phase. Coupons apply after auto-promos and never combine with a non-stackable promo unless whitelisted.
4. **Best-for-customer tie-break:** if two same-priority exclusive promos both qualify, the engine picks the higher discount (and records which lost, for analytics).
5. **Rounding:** half-up to ₹1 at line level only; totals are sums of rounded lines (prevents 1-rupee mismatch disputes on invoices).
6. **Branch override guardrail:** Branch Admin overrides limited to ±20% of global price (FR-ADM-03); breach requires Super Admin approval workflow; every override change is audit-logged.
7. **Photo-cake surcharge** is modeled as a mandatory add-on auto-attached when a photo asset exists — no special-case pricing code paths.
8. **Refund math:** refunds reverse in inverse pipeline order (tax component recalculated, loyalty points clawed back before cash) so partial refunds stay consistent with the invoice.
9. **Failure mode:** if the promotion service is degraded, the engine prices without promos and flags the cart ("offers temporarily unavailable") — checkout never blocks on the promo subsystem (PERF-14 ladder).

### B.3 Worked Example (illustrative)
Chocolate Truffle base ₹549 → 1 kg (+₹450) → heart shape (+₹100) = ₹1,099 → branch override none → topper add-on ₹149 → subtotal ₹1,248 → auto promo "Weekday 10%" (−₹125) → coupon `FIRST50` blocked (non-stackable promo won, engine records reason) → 200 loyalty pts (−₹50) → delivery ₹49 (below ₹1,499 threshold) → GST 5% on ₹1,073 = ₹54 → **grand ₹1,176**, every line stored on the order.

---

## Appendix C — Requirements Traceability Matrix (condensed)

| Requirement cluster | SRD sections | Sprint | Verification |
|---|---|---|---|
| Auth, roles, RBAC (FR-ACC-01, SEC-01..03) | 5, 14.1, 16 | 1 | Unit + role-matrix integration tests; pen-test S5 |
| Catalog & discovery (FR-CAT-01..06) | 3.1, 8, 14.2 | 1–2 | API contract tests; SEO audit S6 |
| Customization & pricing (FR-CUS-01..05, App. B) | 3.2, 13.6 | 2 | Golden-file pricing tests (50 scenarios incl. B.3) |
| Branch/slots/serviceability (FR-CHK-02..04) | 3.3, 14.3 | 2–3 | Slot-contention load test (risk #3) |
| Checkout & payments (FR-CHK-05..07, SEC-04) | 3.3, 13.7 | 3 | ₹1 live test order; webhook idempotency tests |
| Order lifecycle & tracking (FR-ORD-01..06, App. A) | 3.4, 14.5–6 | 3–4 | State-machine property tests (no illegal transition reachable) |
| Ops console (FR-OPS-01..07) | 3.5, 7.2 | 4 | Pilot-branch dry run exit criterion |
| Branch Admin (FR-ADM-01..05) | 3.6, 7.3 | 5 | UAT scripts per branch manager |
| Super Admin & CMS (FR-SUP-01..07) | 3.7, 7.4 | 1, 5 | Audit-log completeness check |
| NFRs: perf, availability | 4, 17 | 5 (gate) | k6 20× festival scenario; Lighthouse CI budgets |
| NFRs: security, privacy | 16 | 5 (gate) | ASVS L2 checklist + external pen-test |
| Engagement (loyalty, reminders, reviews) | 3.8 | 6 | Loyalty ledger reconciliation test |
| 3D launch scope (§10.9) | 10.9, 19 | 6 (flagged) | FPS budget test on reference devices; fallback QA |
| AI / advanced 3D | 18, 19 | Post-launch | Phase-2 PRDs, each with its own KPI |

— End of Appendices —
