-- Due dates were calculated as last period + 9 months, which is 4 to 7 days early.
-- Recalculate only those rows as last period + 280 days (40 weeks).
UPDATE pregnancies
SET expected_due_date = last_menstrual_period + 280, updated_at = NOW()
WHERE expected_due_date = (last_menstrual_period + INTERVAL '9 months')::date;
