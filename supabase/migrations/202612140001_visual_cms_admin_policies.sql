-- Public visitors may read published portfolio content. Only users with the
-- trusted app_metadata role claim can edit the CMS or upload portfolio media.
-- Assign role=admin to trusted users through Supabase Auth administration; never
-- accept this claim from client-controlled user metadata.
drop policy if exists "Authenticated users can insert portfolio content" on public.portfolio_content;
drop policy if exists "Authenticated users can update portfolio content" on public.portfolio_content;
drop policy if exists "Portfolio administrator uploads" on storage.objects;

create policy "CMS admins can insert portfolio content"
  on public.portfolio_content for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "CMS admins can update portfolio content"
  on public.portfolio_content for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "CMS admins can upload portfolio images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "CMS admins can update portfolio images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'portfolio-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'portfolio-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "CMS admins can delete portfolio images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'portfolio-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
