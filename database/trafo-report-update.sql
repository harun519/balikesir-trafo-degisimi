create or replace function public.trafo_update_from_report2026(
  target_record_id bigint,
  record_changes jsonb,
  report_data jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  rec public.trafo_degisim%rowtype;
begin
  if auth.uid() is null or coalesce(private.current_app_role(), '') not in ('admin', 'editor') then
    raise insufficient_privilege using message = 'Trafo değişimini güncellemek için düzenleme yetkisi gerekir.';
  end if;
  if jsonb_typeof(record_changes) is distinct from 'object'
     or jsonb_typeof(report_data) is distinct from 'object' then
    raise invalid_parameter_value using message = 'Kayıt ve rapor verisi nesne biçiminde olmalıdır.';
  end if;

  select * into rec from public.trafo_degisim where id = target_record_id for update;
  if not found then
    raise no_data_found using message = 'Bağlı trafo kaydı bulunamadı.';
  end if;

  if record_changes <> '{}'::jsonb then
    rec := jsonb_populate_record(rec, record_changes - array['yil', 'ay']);
    if nullif(trim(rec.ilce), '') is null or nullif(trim(rec.degisim_nedeni), '') is null
       or coalesce(nullif(trim(rec.trafo_id), ''), nullif(trim(rec.lokasyon_id), ''), nullif(trim(rec.tr), '')) is null then
      raise invalid_parameter_value using message = 'İlçe, değişim nedeni ve trafo kimliği zorunludur.';
    end if;

    if record_changes ? 'tarih' and rec.tarih is not null then
      rec.yil := extract(year from rec.tarih)::integer;
      rec.ay := (array['OCAK','ŞUBAT','MART','NİSAN','MAYIS','HAZİRAN','TEMMUZ','AĞUSTOS','EYLÜL','EKİM','KASIM','ARALIK'])
        [extract(month from rec.tarih)::integer];
    end if;

    update public.trafo_degisim
       set yil = rec.yil,
           ay = rec.ay,
           tarih = rec.tarih,
           ilce = rec.ilce,
           mahalle = rec.mahalle,
           tr = rec.tr,
           lokasyon_id = rec.lokasyon_id,
           trafo_id = rec.trafo_id,
           trafo_tipi = rec.trafo_tipi,
           sokulen_gucu = rec.sokulen_gucu,
           sokulen_gerilim = rec.sokulen_gerilim,
           sokulen_markasi = rec.sokulen_markasi,
           sokulen_seri_no = rec.sokulen_seri_no,
           sokulen_imal_yili = rec.sokulen_imal_yili,
           sokulen_trafo_tipi = rec.sokulen_trafo_tipi,
           sokulen_tamir_yili = rec.sokulen_tamir_yili,
           sokulen_tamir_firmasi = rec.sokulen_tamir_firmasi,
           takilan_gucu = rec.takilan_gucu,
           takilan_gerilim = rec.takilan_gerilim,
           takilan_markasi = rec.takilan_markasi,
           takilan_seri_no = rec.takilan_seri_no,
           takilan_imal_yili = rec.takilan_imal_yili,
           takilan_trafo_tipi = rec.takilan_trafo_tipi,
           takilan_tamir_yili = rec.takilan_tamir_yili,
           takilan_tamir_firmasi = rec.takilan_tamir_firmasi,
           degisim_nedeni = rec.degisim_nedeni,
           updated_at = clock_timestamp()
     where id = target_record_id;
    if not found then
      raise insufficient_privilege using message = 'Bağlı trafo kaydı güncellenemedi.';
    end if;
  end if;

  insert into public.trafo_degisim_raporlari (record_id, created_by, form_data, updated_at)
  values (target_record_id, auth.uid(), report_data, clock_timestamp())
  on conflict (record_id) do update
    set form_data = excluded.form_data,
        updated_at = excluded.updated_at;
end;
$$;

revoke all on function public.trafo_update_from_report2026(bigint, jsonb, jsonb) from public, anon;
grant execute on function public.trafo_update_from_report2026(bigint, jsonb, jsonb) to authenticated;
