# WeekendBuddyPK: booking operations

## Before accepting bookings

- In Supabase Authentication, allow the deployed app’s `/auth/callback` URL. This callback can carry booking and guide query parameters. For Google, enable the provider with your Google OAuth credentials and authorize the Supabase Google callback in Google Cloud. For mobile registration, enable Phone and configure a supported SMS provider. For public email registration, configure production SMTP and confirm that email confirmation links use the requested redirect URL.
- Before collecting government IDs, publish your privacy, data retention and booking/cancellation terms. Restrict dashboard access to authorized reviewers. Do not send identity photos or permanent/shared links outside the review workflow. Use Storage to remove documents and receipts in accordance with your retention policy, including earlier rejected submissions and orphaned uploads.
- Verify ownership of the merchant account and confirm that the QR and recipient display contain no personal information before enabling checkout. Keep payment instructions out of public pages and support messages.

## Daily review in Supabase

1. **Verify identity.** In Table Editor → `profiles`, filter `verification_status` to `pending`. Use `selfie_path` and `identity_path` to review the matching files in Storage → `private-identities`. Set `verification_status` to `verified` only after a successful review; set it to `rejected` if clearer photos or another document are required. The customer can refresh their status.
2. **Quote the outing.** In Table Editor → `bookings`, filter `status` to `awaiting_quote`. Check companion availability and confirm the road route between the requested locations. Record the reviewed route as a whole number in `distance_km`, then set `status` to `quoted`. Do not change the distance after the customer opens checkout and the fare is locked. If a quote must change, resolve any pending transfer before cancelling and creating a new request.
3. **Review payment.** Filter `bookings` to `payment_review`. Reconcile `transaction_id` and/or `receipt_path` (Storage → `private-receipts`) against the actual merchant ledger, including the required `amount_now`, recipient, and any reused transaction. Only then set `status` to `confirmed`. For the split option, `amount_at_meetup` is the remaining balance. The app does not move funds or automatically verify transfers.
4. **Handle cancellations.** Before changing a booking with a locked quote or submitted payment to `cancelled`, reconcile any transfer and resolve refunds with the customer. A cancelled booking releases its reserved welcome promo slot. Check expired and abandoned quotes regularly so unused slots do not remain reserved indefinitely.

Customers can track each step in **My bookings**. Staff review currently happens in the Supabase dashboard; the app does not automatically assign companions, calculate road distances, or send status notifications.
