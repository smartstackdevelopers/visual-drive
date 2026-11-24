## Test Swap Community

A new student-only space to post a driving test date + centre and find someone to swap with. Gated by a new **paid student tier**.

### 1. New paid student tier
- Add Stripe product **"Student Community Pass"** — suggested **£2.99/month** (you can change before I create it — tell me the price you want).
- New columns on `profiles`: `student_subscription_active boolean`, `student_subscription_end timestamptz`.
- Edge functions:
  - `create-student-checkout` — Stripe Checkout in same tab.
  - `check-student-subscription` — refreshes flag from Stripe.
- AuthContext extended to expose `studentSubscribed`.

### 2. Database
New tables (with RLS):
- `test_swaps` — `user_id, test_date, test_time, centre_name, test_type (practical|theory), preferred_dates_from, preferred_dates_to, notes, status (open|swapped|cancelled)`.
- `test_swap_replies` — `swap_id, user_id, content` (public comments).

RLS:
- **SELECT** on both: `student_subscription_active = true` **OR** `has_role(admin)`.
- **INSERT**: own row + must be subscribed (or admin).
- **UPDATE/DELETE**: own row or admin.

### 3. UI
**Student Dashboard → new "Test Swap" section**
- If not subscribed → upgrade card with "Unlock Test Swap — £X.XX/mo" button → Stripe checkout.
- If subscribed:
  - "Post your test date" form (date, time, centre, type, preferred swap window, notes).
  - Feed of open posts (filter by centre/type/date range).
  - Each post: poster initials, details, public reply thread, "Message" button → opens existing DM.
  - Own posts: edit / mark as swapped / delete.

**Admin Panel → new "Test Swaps" tab**
- All posts + replies, filter, soft-delete any post/reply, mark resolved.

### 4. Notifications
- Reply on your post → in-app notification (existing `notifications` table) + email via existing `notify-user`.

### Technical notes
- Reuse existing messaging (`messages` table) for DMs — no new chat plumbing.
- Reuse Premium Light + Logo Blue design tokens (bento tiles, eyebrow-pill, btn-brand).
- Stripe API version stays consistent with other functions (2023-10-16 per memory).
- Same-tab redirect for checkout per memory.

### Open questions
1. **Price** for the Student Community Pass? (default I'll use if you say "go": **£2.99/mo**)
2. **Free trial** for students? (default: **no trial**)

Reply "go" to ship with the defaults, or give me the price/trial choice first.