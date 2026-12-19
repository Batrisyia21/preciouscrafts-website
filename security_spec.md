# PreciousCrafts Security Specification

## 1. Data Invariants
1. **Owner-Only Administration**: Only a Google-authenticated user with `email_verified == true` and verified owner email (`preciousdraws.official@gmail.com`) or a matching `/admins/{uid}` document can create, edit, hide/show, or delete products, collections, and store settings, or read/manage orders.
2. **PII Isolation on Orders**: `/orders/{orderId}` contains customer names, phone numbers, and shipping addresses. Public and non-owner authenticated users MUST NEVER `get`, `list`, `update`, or `delete` orders.
3. **Guest Order Integrity**: Any guest may `create` an order at checkout, but the payload MUST match the strict `isValidOrderCreate` schema: valid `orderNumber` (`^PC-[0-9A-Z]+$`), initial `status == 'New'`, bounded `items` array (1–25 maps), valid `shippingRegion` (`'west' | 'east'`), non-negative numbers bounded to `<= 50000`, and server timestamps (`request.time`).
4. **Public Catalog Visibility**: Customers may only read `products` where `active == true`. Hidden listings (`active == false`) are strictly owner-only.
5. **Relational Integrity**: Creating or updating a product requires `collectionId` to reference an existing document in `/collections/{collectionId}`.
6. **Immutability & Temporal Integrity**: `createdAt` is immutable on update and must equal `request.time` on create; `updatedAt` must equal `request.time` on both create and update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof** — Attacker with `email: "preciousdraws.official@gmail.com"` and `email_verified: false` tries to write `/products/p1` → **PERMISSION_DENIED**.
2. **Self-Assigned Admin Escalation** — Regular signed-in user writes `/admins/{theirUid}` → **PERMISSION_DENIED**.
3. **Order PII Scrape (List)** — Anonymous or non-owner user queries `list /orders` → **PERMISSION_DENIED**.
4. **Order PII Read (Get)** — Non-owner user reads `/orders/ord1` → **PERMISSION_DENIED**.
5. **Order Status Shortcutting on Create** — Guest creates `/orders/ord2` with `status: "Paid"` or `paymentStatus: "Paid"` → **PERMISSION_DENIED**.
6. **Shadow Field Injection** — Attacker creates `/orders/ord3` with extra field `isAdminApproved: true` → **PERMISSION_DENIED**.
7. **ID Poisoning** — Attacker creates `/orders/<150-char-junk-id>` → **PERMISSION_DENIED**.
8. **Hidden Product Leak** — Guest reads or lists `/products` where `active == false` → **PERMISSION_DENIED**.
9. **Orphaned Product Creation** — Admin attempts to create product with non-existent `collectionId: "ghost_col"` → **PERMISSION_DENIED**.
10. **Unbounded Array / DoW** — Guest creates order with `items` containing 50 entries or `customerAddress` of 5,000 chars → **PERMISSION_DENIED**.
11. **Value Poisoning on Price** — Attacker creates product with `price: -50` or `price: "free"` → **PERMISSION_DENIED**.
12. **Timestamp Tampering** — Guest creates order with forged past `createdAt` instead of server `request.time` → **PERMISSION_DENIED**.
