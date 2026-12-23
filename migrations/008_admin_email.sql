-- Existing hosted databases already applied the earlier seed.
UPDATE accounts
SET email = 'milan@fusionlets.co.uk', updated_at = now()
WHERE id = '33333333-3333-4333-8333-333333333301'
  AND email <> 'milan@fusionlets.co.uk';
