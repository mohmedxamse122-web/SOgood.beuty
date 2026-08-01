# SO GOOD Beauty

Expo + TypeScript shopping + clinic visit app (skincare & hair care).

## Run

```bash
cd sogood-beauty
cp .env.example .env   # then fill keys when ready
npx expo start --ios
```

## Coupons

- `SOGOOD10` — 10% off
- `FREESHIP` — free shipping

## Hard stack (backend / auth / payments / admin)

The app runs in **local demo mode** until env keys are set. With keys, the same UI talks to Supabase.
See `docs/PHASE2_ROADMAP.md` for Phase 2 milestones and the future **web Admin Dashboard**.

| Feature | Without keys | With keys |
| --- | --- | --- |
| Email login / signup | Local session | Supabase Auth |
| Google / Apple | Message to configure providers | OAuth via Supabase |
| Products | Bundled demo catalog | `products` table |
| Orders | Device storage | `orders` table |
| Clinic tickets | Shared local desk | `visit_tickets` table |
| Payments | Demo paid refs / COD | `EXPO_PUBLIC_PAYMENTS_API_URL` or Stripe |
| Shipping | Flat $5 + admin tracking | Shipping API URL |
| Push | Permission + Expo token when possible | Stored in `push_tokens` |
| Admin (mobile) | Profile → Admin desk, PIN `sogood` | Same + cloud rows (`profiles.role = 'admin'`) |
| Place order (cloud) | Guests OK in demo | Guests browse/cart; **must sign in** to checkout |

### Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. SQL Editor → run `supabase/schema.sql`, then `supabase/migrations/002_phase2.sql`
3. Copy Project URL + anon key into `.env`
4. Auth → Providers: enable Email; optionally Google / Apple
5. Restart Expo (`npx expo start -c`)
6. Check mode: `npm run env:check`

Promote a staff user to admin:

```sql
update public.profiles set role = 'admin' where email = 'you@clinic.com';
```

### Payments

- COD works offline.
- Card / Mobile Money call `POST {PAYMENTS_API_URL}/charge` when set.
- Or set `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` and finish with Stripe PaymentSheet + a secret Edge Function (not bundled — keys stay server-side).

### Admin

Open **Account → Admin desk**, PIN from `EXPO_PUBLIC_ADMIN_PIN` (default `sogood`).

- Clinic tab: call / done on visit tickets  
- Orders tab: advance status + save tracking numbers  

### Push

Toggle Notifications in Settings. Real remote push needs an EAS project id + device build for production; Expo Go is limited.
