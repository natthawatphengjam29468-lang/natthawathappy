# Happy Scoop Ice Cream — Security Specification (Phase 0)

## 1. Data Invariants
1. **Menu Catalog Integrity (`/menu_items/{itemId}`)**: Only verified administrators (`isAdmin()`) may create, update, or delete menu items. Public list queries are restricted to `isPublished == true` unless queried by an admin.
2. **Order Ownership & PII Isolation (`/orders/{orderId}`)**: An order always belongs to a verified authenticated user (`customerUid == request.auth.uid`). Customers may only read or list orders where `resource.data.customerUid == request.auth.uid`. Admins may read/list all orders to fulfill them.
3. **Order Creation & Mathematical Integrity**: New orders must start in `status == 'pending'`, must satisfy `total == subtotal + deliveryFee`, must use server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and must bound `items` to `1..20` entries.
4. **Terminal State & Action Transitions**: Customers may only cancel their own order when `existing().status == 'pending'`, modifying only `['status', 'updatedAt']` to `'cancelled'`. Only admins can advance orders through `preparing`, `ready`, `completed`, or `cancelled`.
5. **Admin Privilege Escalation Prevention (`/admins/{adminUid}`)**: Only the bootstrapped owner (`natthawatphengjam29468@gmail.com` with `email_verified == true`) can create, update, or remove `/admins/{adminUid}` documents.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Order Creation**: `create /orders/ord-1` with `auth = null`.
2. **Unverified Email Spoofing**: `create /orders/ord-1` with `email = natthawatphengjam29468@gmail.com`, `email_verified = false`.
3. **UID Impersonation on Order**: `create /orders/ord-1` where `customerUid` does not match `request.auth.uid`.
4. **Pre-Approved Status Injection**: `create /orders/ord-1` with `status: "completed"` instead of `"pending"`.
5. **Price Tampering on Order**: `create /orders/ord-1` with `subtotal: 100, deliveryFee: 15, total: 1`.
6. **Shadow Field Injection on Order**: `create /orders/ord-1` with extra ghost key `"isDiscounted": true`.
7. **Cross-Customer PII Read**: `get /orders/ord-other` as a non-admin user whose `uid != resource.data.customerUid`.
8. **Blanket Order Scraping**: `list /orders` by a regular customer without a matching `customerUid == request.auth.uid` filter.
9. **Customer Status Escalation**: `update /orders/ord-1` by customer changing `status` from `"pending"` to `"completed"`.
10. **Terminal State Re-opening**: `update /orders/ord-1` by customer trying to change `"cancelled"` back to `"pending"`.
11. **Non-Admin Menu Manipulation**: `update /menu_items/rich-chocolate` changing `price: 1` as a regular customer.
12. **Self-Assigned Admin Escalation**: `create /admins/attacker-uid` by a non-owner user setting `role: "owner"`.
