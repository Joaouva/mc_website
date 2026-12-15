-- Remove the legacy single-user upload allowance after role-based CMS policies
-- are installed by the preceding migration.
drop policy if exists "Portfolio administrator uploads" on storage.objects;
