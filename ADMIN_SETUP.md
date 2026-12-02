# Music Club Admin Setup

The admin dashboard is available at `/admin`. Admin access is controlled by the Supabase `profiles.is_admin` flag. Normal members cannot update that flag through the website.

## Grant admin access

1. Create your normal Music Club account using the email you want to administer with.
2. Open the Supabase SQL Editor for this project.
3. Run this statement after replacing the email with your exact sign-in email:

```sql
update public.profiles
set is_admin = true
where id = (
  select id
  from auth.users
  where lower(email) = lower('YOUR-ADMIN-EMAIL@example.com')
);
```

4. Sign out and sign back in, then visit `/admin`.

To remove admin access, run the same statement with `set is_admin = false`.

## Admin capabilities

- Approve or reject YouTube channel submissions.
- Review and resolve or dismiss user reports.
- Remove reported community posts and inappropriate projects.
- View member directory and basic community counts.

## Security notes

- The browser only uses the Supabase publishable key. Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_*` variable.
- Profile update permissions are restricted to public profile fields. The `is_admin` column cannot be changed by normal signed-in users.
- Row Level Security policies enforce ownership and admin-only moderation.
- Keep admin accounts protected with a unique password and email verification.

All core creator features are designed to be free. This build does not include payment processing or paid membership checkout.
