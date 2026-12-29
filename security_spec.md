# Security Specification — Puk Puk Puk

## 1. Data Invariants

1. **Order PII Isolation (`/orders/{orderId}`)**:
   - Any visitor (authenticated or anonymous) may create a new order document containing `id`, `variantId`, `quantity`, `recipientEmail`, `recipientName`, `note`, `price`, `status`, and `createdAt`.
   - `recipientEmail` is strictly PII. `get`, `list`, `update`, and `delete` on `/orders/{orderId}` are restricted exclusively to the verified owner (`yt.alan@outlook.com` with `email_verified == true`) or a UID present in `/admins/{uid}`.
   - `id` must match the document ID `{orderId}` and match `^[a-zA-Z0-9_\-]+$`.
   - `price` must always be `0`, `status` on create must be `'skickad'`, `quantity` must be an integer between `1` and `10`, and `createdAt` must equal `request.time`.
2. **Admin Registry (`/admins/{userId}`)**:
   - Only the verified owner or an existing admin can read, create, update, or delete admin records. Self-promotion is impossible.
3. **Default Deny**:
   - All unspecified paths (including `/test/{docId}`) deny all reads and writes.

## 2. Adversarial "Dirty Dozen" Payloads

1. **Shadow Field Injection on Order Create**: Adds `isAdmin: true` or `extraField: "x"` to `/orders/{orderId}`. Expected: `PERMISSION_DENIED` (`hasOnly` rejects).
2. **Fake Timestamp on Order Create**: Supplies client `createdAt: "2020-01-01T00:00:00Z"`. Expected: `PERMISSION_DENIED` (`createdAt == request.time`).
3. **Poisoned Document ID**: Creates `/orders/../../evil` or 200-char ID. Expected: `PERMISSION_DENIED` (`isValidId`).
4. **Price Tampering**: Creates order with `price: 999`. Expected: `PERMISSION_DENIED` (`price == 0`).
5. **Status Skipping on Create**: Creates order with `status: "sedd"`. Expected: `PERMISSION_DENIED` (`status == 'skickad'`).
6. **Oversized Note / Value Poisoning**: Creates order with 501+ character `note` or 101+ character `recipientName`. Expected: `PERMISSION_DENIED`.
7. **Invalid Email Format**: Creates order with `recipientEmail: "not-an-email"`. Expected: `PERMISSION_DENIED`.
8. **Quantity Out of Bounds**: Creates order with `quantity: 0` or `quantity: 999` or string `"1"`. Expected: `PERMISSION_DENIED`.
9. **Unauthenticated List Scraping**: Unauthenticated user calls `list /orders`. Expected: `PERMISSION_DENIED`.
10. **Non-Owner Authenticated Read**: Signed-in user `other@example.com` calls `get /orders/{orderId}` or `list /orders`. Expected: `PERMISSION_DENIED`.
11. **Unverified Admin Email Spoof**: Signed-in user with `email: "yt.alan@outlook.com"` and `email_verified: false` calls `list /orders`. Expected: `PERMISSION_DENIED`.
12. **Self-Promotion to Admin**: Non-owner user writes `/admins/{theirUid}`. Expected: `PERMISSION_DENIED`.

## 3. Red Team Audit Summary

- **Identity Spoofing**: Closed via `request.auth.token.email_verified == true` and strict `/admins` write restrictions.
- **State Shortcutting**: Closed via `status == 'skickad'` on create and action-based `affectedKeys().hasOnly(['status'])` on update.
- **Resource Poisoning**: Closed via `isValidId()` on all single-doc ops and `.size()` limits on every string.
- **Shadow Update / Value Poisoning**: Closed via `isValidOrder(incoming())` wrapping both `create` and `update`.
- **PII Blanket / Query Trust**: Closed because `allow get, list` strictly require `isOwner()`.
