-- CoreGen 2027: campaign starts on 11 December 2026, 17:00 Europe/Istanbul.
-- Run after the initial campaign schema migration. Does not change wish reveal date.
ALTER TABLE coregen_campaign.settings ALTER COLUMN starts_at SET DEFAULT '2026-12-11T14:00:00Z'::timestamptz;
UPDATE coregen_campaign.settings SET starts_at = '2026-12-11T14:00:00Z'::timestamptz WHERE id = 2027;
