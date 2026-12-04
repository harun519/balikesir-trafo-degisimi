"use client";

import { useEffect, useMemo, useState } from "react";
import type { HTMLInputTypeAttribute, ReactNode } from "react";

type TransformerRecord = {
  id: number;
  sira_no?: number | null;
  yil?: number | null;
  ay?: string | null;
  ilce?: string | null;
  mahalle?: string | null;
  tr?: string | null;
  lokasyon_id?: string | null;
  trafo_id?: string | null;
  trafo_tipi?: string | null;
  sokulen_gucu?: string | null;
  sokulen_gerilim?: string | null;
  sokulen_markasi?: string | null;
  sokulen_seri_no?: string | null;
  sokulen_imal_yili?: string | null;
  sokulen_trafo_tipi?: string | null;
  sokulen_tamir_yili?: string | null;
  sokulen_tamir_firmasi?: string | null;
  takilan_gucu?: string | null;
  takilan_gerilim?: string | null;
  takilan_markasi?: string | null;
  takilan_seri_no?: string | null;
  takilan_imal_yili?: string | null;
  takilan_trafo_tipi?: string | null;
  takilan_tamir_yili?: string | null;
  takilan_tamir_firmasi?: string | null;
  tarih?: string | null;
  degisim_nedeni?: string | null;
};

type TransformerInfo = {
  marka: string;
  seriNo: string;
  imalYili: string;
  gerilim: string;
  guc: string;
  baglantiGrubu: string;
  kisaDevreGerilimi: string;
  tipi: string;
  tamirFirmasi: string;
  tamirTarihi: string;
};

type PostStatus = { sokulen: string; takilan: string; aciklama: string };

type ReportForm = {
  raporTarihi: string;
  raporNo: string;
  degisimTarihi: string;
  trafoId: string;
  sistemDegisimNedeni: string;
  isletmeMudurlugu: string;
  isletmeSefligi: string;
  il: string;
  ilce: string;
  belde: string;
  mahalle: string;
  koy: string;
  trafoBolgeAdi: string;
  trafoBolgeNo: string;
  montajYeri: string;
  degisimNedenleri: string[];
  digerNeden: string;
  arizaTarihi: string;
  arizaSaati: string;
  enerjiVermeTarihi: string;
  enerjiVermeSaati: string;
  sokulen: TransformerInfo;
  takilan: TransformerInfo;
  sokulenOmu: string;
  degisimFasli: string;
  posta: Record<string, PostStatus>;
  teiasTm: string;
  teiasFider: string;
  rakim: string;
  havaDurumu: string;
  disEtkiler: string;
  gorunurHasar: string;
  muhtemelNeden: string;
  tanzimTarihi: string;
  tanzimEden: string;
  tanzimUnvan: string;
  kontrolTarihi: string;
  kontrolEden: string;
  kontrolUnvan: string;
  onayTarihi: string;
  onaylayan: string;
  onayUnvan: string;
  onayNotu: string;
};

const POST_ROWS = [
  { key: "agPanoGucu", label: "AG Dağıtım Panosu Gücü", unit: "kVA" },
  { key: "sekonderAkimi", label: "Trafo AG (Sekonder) Nominal Akımı", unit: "A" },
  { key: "panoSalterAkimi", label: "Pano Giriş Term.Many.Oto. Şalter Nominal Akımı", unit: "A" },
  { key: "fazAkimi", label: "Pano Giriş AG (R, S, T) Faz Akımları", unit: "A" },
  { key: "puantAkimi", label: "Puant Akımları", unit: "A" },
  { key: "olcumTarihSaat", label: "Ölçüm Tarihi / Saati", unit: "" },
  { key: "zatiKoruma", label: "Trafo Zati Koruması (500 kVA ve üstü trafolarda)", unit: "Var / Yok" },
  { key: "ogKoruma", label: "Trafo OG Koruma", unit: "Var / Yok" },
  { key: "ogKorumaTipi", label: "OG Koruma Tipi (Sigortalı Ayırıcı / Yük Ayırıcı / Kesici)", unit: "" },
  { key: "bushing", label: "Trafo Buşing Ark Ekolatörleri ve Aralıklar", unit: "Yok / Var-Ayarsız / Var-Ayarlı" },
  { key: "ogParafudr", label: "OG Parafudr", unit: "Var / Yok / Eksik adet" },
  { key: "korumaTopraklama", label: "Trafo ve AG Pano Koruma Topraklaması ve Direnci", unit: "Var-Ohm / Topraklama Yok" },
  { key: "isletmeTopraklama", label: "Trafo İşletme Topraklaması ve Direnci", unit: "Var-Ohm / Topraklama Yok" },
  { key: "parafudrTopraklama", label: "Parafudr Topraklaması ve Direnci", unit: "Var-Ohm / Topraklama Yok" },
  { key: "binaTopraklama", label: "Trafo Binası ise Bina Topraklaması ve Direnci", unit: "Var-Ohm / Topraklama Yok" },
  { key: "yagSeviye", label: "Trafonun Yağ Seviye Durumu", unit: "Eksik / Normal" },
] as const;

const EMPTY_TRANSFORMER: TransformerInfo = {
  marka: "", seriNo: "", imalYili: "", gerilim: "", guc: "", baglantiGrubu: "",
  kisaDevreGerilimi: "", tipi: "", tamirFirmasi: "", tamirTarihi: "",
};

function today() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

function emptyPost(): Record<string, PostStatus> {
  return Object.fromEntries(POST_ROWS.map(row => [row.key, { sokulen: "", takilan: "", aciklama: "" }]));
}

function baseForm(record: TransformerRecord): ReportForm {
  return {
    raporTarihi: today(),
    raporNo: "",
    degisimTarihi: record.tarih || today(),
    trafoId: record.trafo_id || "",
    sistemDegisimNedeni: record.degisim_nedeni || "",
    isletmeMudurlugu: "",
    isletmeSefligi: "",
    il: "BALIKESİR",
    ilce: record.ilce || "",
    belde: "",
    mahalle: record.mahalle || "",
    koy: "",
    trafoBolgeAdi: record.tr || "",
    trafoBolgeNo: record.lokasyon_id || "",
    montajYeri: record.trafo_tipi || "",
    degisimNedenleri: [],
    digerNeden: record.degisim_nedeni || "",
    arizaTarihi: "",
    arizaSaati: "",
    enerjiVermeTarihi: "",
    enerjiVermeSaati: "",
    sokulen: {
      ...EMPTY_TRANSFORMER,
      marka: record.sokulen_markasi || "",
      seriNo: record.sokulen_seri_no || "",
      imalYili: record.sokulen_imal_yili || "",
      gerilim: record.sokulen_gerilim || "",
      guc: record.sokulen_gucu || "",
      tipi: record.sokulen_trafo_tipi || "",
      tamirFirmasi: record.sokulen_tamir_firmasi || "",
      tamirTarihi: record.sokulen_tamir_yili || "",
    },
    takilan: {
      ...EMPTY_TRANSFORMER,
      marka: record.takilan_markasi || "",
      seriNo: record.takilan_seri_no || "",
      imalYili: record.takilan_imal_yili || "",
      gerilim: record.takilan_gerilim || "",
      guc: record.takilan_gucu || "",
      tipi: record.takilan_trafo_tipi || "",
      tamirFirmasi: record.takilan_tamir_firmasi || "",
      tamirTarihi: record.takilan_tamir_yili || "",
    },
    sokulenOmu: "",
    degisimFasli: "",
    posta: emptyPost(),
    teiasTm: "",
    teiasFider: "",
    rakim: "",
    havaDurumu: "",
    disEtkiler: "",
    gorunurHasar: "",
    muhtemelNeden: "",
    tanzimTarihi: today(),
    tanzimEden: "",
    tanzimUnvan: "",
    kontrolTarihi: "",
    kontrolEden: "",
    kontrolUnvan: "",
    onayTarihi: "",
    onaylayan: "",
    onayUnvan: "",
    onayNotu: "",
  };
}

function mergeForm(base: ReportForm, saved: Partial<ReportForm>): ReportForm {
  return {
    ...base,
    ...saved,
    sokulen: { ...base.sokulen, ...(saved.sokulen || {}) },
    takilan: { ...base.takilan, ...(saved.takilan || {}) },
    posta: { ...base.posta, ...(saved.posta || {}) },
    degisimNedenleri: Array.isArray(saved.degisimNedenleri) ? saved.degisimNedenleri : base.degisimNedenleri,
  };
}

function value(v: unknown) {
  return v === null || v === undefined || String(v).trim() === "" ? "—" : String(v);
}

function formatDate(v: string) {
  if (!v) return "—";
  const parts = v.split("-");
  return parts.length === 3 ? parts.reverse().join(".") : v;
}

export default function TrafoDegisimRaporu({
  supabase, kayitlar, userId, onBack, onCreated,
}: {
  supabase: any;
  kayitlar: TransformerRecord[];
  userId: string;
  onBack: () => void;
  onCreated: (recordId: number) => Promise<void> | void;
}) {
  const [recordId, setRecordId] = useState("");
  const [form, setForm] = useState<ReportForm | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const [hata, setHata] = useState("");
  const [kayitDurumu, setKayitDurumu] = useState("");

  const kayit = useMemo(() => kayitlar.find(item => String(item.id) === recordId) || null, [kayitlar, recordId]);

  async function kayitSec(id: string) {
    setRecordId(id);
    setMesaj("");
    setHata("");
    setKayitDurumu("");
    if (id === "__new__") {
      setForm(baseForm({ id: 0 }));
      setKayitDurumu("Yeni değişim · Boş form hazır. Kaydedince ana trafo kayıtlarına eklenecek.");
      return;
    }
    const secilen = kayitlar.find(item => String(item.id) === id);
    if (!secilen) { setForm(null); return; }
    const ilkForm = baseForm(secilen);
    setForm(ilkForm);
    setYukleniyor(true);
    try {
      const { data, error } = await supabase
        .from("trafo_degisim_raporlari")
        .select("form_data,updated_at")
        .eq("record_id", secilen.id)
        .maybeSingle();
      if (error) throw error;
      if (data?.form_data && typeof data.form_data === "object") {
        setForm(mergeForm(ilkForm, data.form_data as Partial<ReportForm>));
        setKayitDurumu(data.updated_at ? "Kayıtlı rapor yüklendi · " + new Date(data.updated_at).toLocaleString("tr-TR") : "Kayıtlı rapor yüklendi");
      } else {
        setKayitDurumu("Yeni form · Trafo kaydından temel bilgiler getirildi");
      }
    } catch (e: any) {
      setHata("Rapor bilgisi okunamadı: " + (e?.message || "Bilinmeyen hata"));
    } finally {
      setYukleniyor(false);
    }
  }

  useEffect(() => {
    void kayitSec("__new__");
    // Form ilk açılışta yeni değişim hazırlama modunda başlar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patch<K extends keyof ReportForm>(key: K, next: ReportForm[K]) {
    setForm(old => old ? { ...old, [key]: next } : old);
    setMesaj("");
  }

  function patchTransformer(side: "sokulen" | "takilan", key: keyof TransformerInfo, next: string) {
    setForm(old => old ? { ...old, [side]: { ...old[side], [key]: next } } : old);
    setMesaj("");
  }

  function patchPost(key: string, column: keyof PostStatus, next: string) {
    setForm(old => old ? {
      ...old,
      posta: {
        ...old.posta,
        [key]: { ...(old.posta[key] || { sokulen: "", takilan: "", aciklama: "" }), [column]: next },
      },
    } : old);
    setMesaj("");
  }

  async function kaydet() {
    if (!form) return;
    setKaydediliyor(true);
    setHata("");
    setMesaj("");
    try {
      const payload = { form_data: form, updated_at: new Date().toISOString() };
      if (kayit) {
        const { data: existing, error: readError } = await supabase
          .from("trafo_degisim_raporlari")
          .select("record_id")
          .eq("record_id", kayit.id)
          .maybeSingle();
        if (readError) throw readError;
        const result = existing
          ? await supabase.from("trafo_degisim_raporlari").update(payload).eq("record_id", existing.record_id)
          : await supabase.from("trafo_degisim_raporlari").insert({ record_id: kayit.id, created_by: userId, ...payload });
        if (result.error) throw result.error;
        setKayitDurumu("Son kaydetme: " + new Date().toLocaleString("tr-TR"));
        setMesaj("Form mevcut trafo değişim kaydına kaydedildi.");
        return;
      }

      if (recordId !== "__new__") throw new Error("Önce yeni değişim hazırlama modunu veya mevcut bir trafo kaydını seçin.");
      const eksikler: string[] = [];
      if (!form.degisimTarihi) eksikler.push("Değişim tarihi");
      if (!form.ilce.trim()) eksikler.push("İlçe");
      if (!form.trafoId.trim() && !form.trafoBolgeNo.trim() && !form.trafoBolgeAdi.trim()) eksikler.push("Trafo ID / Lokasyon ID / TR");
      if (!form.sistemDegisimNedeni) eksikler.push("Sistemdeki değişim sınıfı");
      if (eksikler.length) throw new Error("Yeni değişim için zorunlu alanlar: " + eksikler.join(", "));

      const recordData = {
        tarih: form.degisimTarihi,
        ilce: form.ilce,
        mahalle: form.mahalle || null,
        tr: form.trafoBolgeAdi || null,
        lokasyon_id: form.trafoBolgeNo || null,
        trafo_id: form.trafoId || null,
        trafo_tipi: form.montajYeri || null,
        sokulen_gucu: form.sokulen.guc || null,
        sokulen_gerilim: form.sokulen.gerilim || null,
        sokulen_markasi: form.sokulen.marka || null,
        sokulen_seri_no: form.sokulen.seriNo || null,
        sokulen_imal_yili: form.sokulen.imalYili || null,
        sokulen_trafo_tipi: form.sokulen.tipi || null,
        sokulen_tamir_yili: form.sokulen.tamirTarihi || null,
        sokulen_tamir_firmasi: form.sokulen.tamirFirmasi || null,
        takilan_gucu: form.takilan.guc || null,
        takilan_gerilim: form.takilan.gerilim || null,
        takilan_markasi: form.takilan.marka || null,
        takilan_seri_no: form.takilan.seriNo || null,
        takilan_imal_yili: form.takilan.imalYili || null,
        takilan_trafo_tipi: form.takilan.tipi || null,
        takilan_tamir_yili: form.takilan.tamirTarihi || null,
        takilan_tamir_firmasi: form.takilan.tamirFirmasi || null,
        degisim_nedeni: form.sistemDegisimNedeni,
        aciklama: [
          form.degisimNedenleri.length ? "Form değişim nedenleri: " + form.degisimNedenleri.join(", ") : "",
          form.digerNeden ? "Diğer neden: " + form.digerNeden : "",
          form.muhtemelNeden ? "Muhtemel arıza nedeni: " + form.muhtemelNeden : "",
        ].filter(Boolean).join("\n") || null,
      };
      const { data: newRecordId, error: createError } = await supabase.rpc("trafo_create_from_report2026", { record_data: recordData });
      if (createError) throw createError;
      const createdId = Number(newRecordId);
      if (!Number.isSafeInteger(createdId) || createdId <= 0) throw new Error("Yeni kayıt oluşturuldu ancak kayıt numarası alınamadı. Kayıtlar sayfasından kontrol edin.");
      const { error: reportError } = await supabase.from("trafo_degisim_raporlari").insert({
        record_id: createdId,
        created_by: userId,
        ...payload,
      });
      if (reportError) throw new Error("Yeni değişim #" + createdId + " oluşturuldu; ancak ayrıntılı form kaydedilemedi: " + reportError.message);
      setKayitDurumu("Yeni değişim #" + createdId + " oluşturuldu ve form kaydedildi.");
      setMesaj("Yeni trafo değişim kaydı ve raporu başarıyla oluşturuldu.");
      await onCreated(createdId);
    } catch (e: any) {
      setHata("Form kaydedilemedi: " + (e?.message || "Bilinmeyen hata"));
    } finally {
      setKaydediliyor(false);
    }
  }

  function sifirla() {
    if (!window.confirm("Formdaki değişiklikler silinip başlangıç bilgileri yeniden yüklensin mi?")) return;
    setForm(baseForm(kayit || { id: 0 }));
    setMesaj(kayit ? "Form temel trafo kayıt bilgileriyle sıfırlandı." : "Boş yeni değişim formu sıfırlandı.");
    setHata("");
  }

  return <div className="trafo-report-module">
    <div className="trafo-report-screen">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[10px] font-black uppercase tracking-[.18em] text-blue-600">Saha işlemleri · Form girişi</div>
          <h1 className="mt-1 text-2xl font-black text-slate-900">OG / AG Trafo Değişim / Montaj Raporu</h1>
          <p className="mt-1 text-sm text-slate-500">Yeni değişimi sıfırdan oluşturun veya mevcut bir trafo kaydına rapor ekleyin.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onBack} className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-600">← Geri</button>
          <button type="button" onClick={sifirla} disabled={!form || yukleniyor} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-800 disabled:opacity-50">Temel Bilgileri Yenile</button>
          <button type="button" onClick={() => window.print()} disabled={!form || yukleniyor} className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-black text-blue-700 disabled:opacity-50">PDF / Yazdır</button>
          <button type="button" onClick={kaydet} disabled={!form || (recordId !== "__new__" && !kayit) || yukleniyor || kaydediliyor} className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-black text-white shadow-sm hover:bg-blue-800 disabled:opacity-50">{kaydediliyor ? "Kaydediliyor…" : recordId === "__new__" ? "Yeni Değişimi Oluştur" : "Formu Kaydet"}</button>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">Form türü / bağlanacağı trafo kaydı</span>
            <select value={recordId} onChange={e => void kayitSec(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500">
              <option value="__new__">➕ Yeni trafo değişimi hazırla (boş form)</option>
              {kayitlar.map(item => <option key={item.id} value={String(item.id)}>{(item.ilce || "İlçe yok") + " / " + (item.mahalle || "Mahalle yok") + " · " + (item.trafo_id || item.tr || ("Kayıt #" + item.id)) + " · " + (item.tarih || "Tarih yok")}</option>)}
            </select>
          </label>
          <div className="text-xs text-slate-500 md:max-w-[360px]">{kayitDurumu || "Yeni değişim için boş formu doldurun; mevcut değişim için listeden kayıt seçin."}</div>
        </div>
        {yukleniyor && <p className="mt-3 text-xs font-semibold text-blue-700">Form bilgileri yükleniyor…</p>}
        {hata && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{hata}</p>}
        {mesaj && <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{mesaj}</p>}
      </div>

      {!form || (recordId !== "__new__" && !kayit) ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Form hazırlanıyor; mevcut bir kayıt seçin veya yeni değişim modunu açın.</div> : <>
        <Section title="1 · Rapor ve işletme bilgileri" subtitle="Form üst başlığındaki kayıt bilgileri">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Rapor Tarihi" type="date" value={form.raporTarihi} onChange={v => patch("raporTarihi", v)}/>
            <Field label="Değişim Tarihi *" type="date" value={form.degisimTarihi} onChange={v => patch("degisimTarihi", v)}/>
            <Field label="Rapor Tarihi ve No.su" value={form.raporNo} onChange={v => patch("raporNo", v)}/>
            <Field label="İşletme Müdürlüğü" value={form.isletmeMudurlugu} onChange={v => patch("isletmeMudurlugu", v)}/>
            <Field label="İşletme Şefliği" value={form.isletmeSefligi} onChange={v => patch("isletmeSefligi", v)}/>
          </div>
        </Section>

        <Section title="2 · Trafo değişim / montaj yeri" subtitle="İl, ilçe, mahalle ve trafo konum bilgileri">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="İl" value={form.il} onChange={v => patch("il", v)}/>
            <Field label="İlçesi" value={form.ilce} onChange={v => patch("ilce", v)}/>
            <Field label="Beldesi" value={form.belde} onChange={v => patch("belde", v)}/>
            <Field label="Mahallesi" value={form.mahalle} onChange={v => patch("mahalle", v)}/>
            <Field label="Köyü" value={form.koy} onChange={v => patch("koy", v)}/>
            <Field label="Trafo Bölge Adı / TR" value={form.trafoBolgeAdi} onChange={v => patch("trafoBolgeAdi", v)}/>
            <Field label="Trafo ID" value={form.trafoId} onChange={v => patch("trafoId", v)}/>
            <Field label="Trafo Bölge No / Lokasyon ID" value={form.trafoBolgeNo} onChange={v => patch("trafoBolgeNo", v)}/>
            <SelectField label="Montaj yeri" value={form.montajYeri} onChange={v => patch("montajYeri", v)} options={["BİNA","DİREK"]}/>
          </div>
        </Section>

        <Section title="3 · Trafo değişim nedeni" subtitle="Formdaki nedenler ve ana kayıt ekranındaki sınıflandırma birlikte tutulur.">
          <div className="mb-3 max-w-xl"><SelectField label="Uygulamadaki değişim sınıfı *" value={form.sistemDegisimNedeni} onChange={v => patch("sistemDegisimNedeni", v)} options={["","ARIZA","DÖNÜŞÜM","GÜÇ DEĞİŞİMİ","TRAFO İPTAL","YATIRIM","YENİ TESİS","ARIZA RİSKİ","KISMİ ARIZALI"]}/></div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {["Yanık","Kısmi Arızalı","Arıza Riski/İhtimali","Güç Değişimi","Yeni Montaj","Diğer"].map(reason => <label key={reason} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={form.degisimNedenleri.includes(reason)} onChange={e => patch("degisimNedenleri", e.target.checked ? [...form.degisimNedenleri, reason] : form.degisimNedenleri.filter(x => x !== reason))} className="h-4 w-4 accent-blue-700"/>
              {reason}
            </label>)}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Diğer neden / uygulamadaki değişim nedeni" value={form.digerNeden} onChange={v => patch("digerNeden", v)}/>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Arıza / Kesinti Tarihi" type="date" value={form.arizaTarihi} onChange={v => patch("arizaTarihi", v)}/>
              <Field label="Saati" type="time" value={form.arizaSaati} onChange={v => patch("arizaSaati", v)}/>
              <Field label="Enerji Verme Tarihi" type="date" value={form.enerjiVermeTarihi} onChange={v => patch("enerjiVermeTarihi", v)}/>
              <Field label="Saati" type="time" value={form.enerjiVermeSaati} onChange={v => patch("enerjiVermeSaati", v)}/>
            </div>
          </div>
        </Section>

        <Section title="4 · Değişen trafo bilgileri" subtitle="Sökülen ve takılan trafoyu karşılaştırmalı doldurun">
          <div className="grid gap-4 xl:grid-cols-2">
            <TransformerEditor title="Sökülen trafo" tone="red" value={form.sokulen} onChange={(key, v) => patchTransformer("sokulen", key, v)}/>
            <TransformerEditor title="Takılan trafo" tone="green" value={form.takilan} onChange={(key, v) => patchTransformer("takilan", key, v)}/>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Sökülen trafonun ömrü (yıl)" value={form.sokulenOmu} onChange={v => patch("sokulenOmu", v)}/>
            <SelectField label="Değişim faslı" value={form.degisimFasli} onChange={v => patch("degisimFasli", v)} options={["İŞLETME","YATIRIM"]}/>
          </div>
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">Form notu: 30 yıl ve üzeri yaştaki trafoların değişimi yatırım faslı kapsamında değerlendirilmelidir.</p>
        </Section>

        <Section title="5 · Trafo postasının mevcut durumu" subtitle="Sökülen / takılan trafo bilgileri ve açıklamalar">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-[820px] w-full border-collapse text-left text-xs">
              <thead className="bg-slate-100 text-slate-700">
                <tr><th className="w-[28%] border-b border-slate-200 p-3">Kontrol kalemi</th><th className="w-[22%] border-b border-slate-200 p-3">Sökülen</th><th className="w-[22%] border-b border-slate-200 p-3">Takılan</th><th className="w-[28%] border-b border-slate-200 p-3">Açıklama</th></tr>
              </thead>
              <tbody>
                {POST_ROWS.map((row, index) => <tr key={row.key} className={index % 2 ? "bg-slate-50" : "bg-white"}>
                  <th className="border-b border-slate-100 p-3 align-top font-semibold text-slate-700">{row.label}{row.unit && <span className="mt-1 block text-[10px] font-normal text-slate-400">{row.unit}</span>}</th>
                  {(["sokulen","takilan","aciklama"] as const).map(col => <td key={col} className="border-b border-slate-100 p-2 align-top"><input value={form.posta[row.key]?.[col] || ""} onChange={e => patchPost(row.key, col, e.target.value)} aria-label={row.label + " " + col} className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500"/></td>)}
                </tr>)}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="6 · Değişen trafonun / yerinin durumu ve muhtemel arıza nedeni" subtitle="Saha değerlendirmesi">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Enerjiyi aldığı TEİAŞ TM adı" value={form.teiasTm} onChange={v => patch("teiasTm", v)}/>
            <Field label="TM fider adı" value={form.teiasFider} onChange={v => patch("teiasFider", v)}/>
            <Field label="Trafo yerinin yükseltisi / rakımı (m)" value={form.rakim} onChange={v => patch("rakim", v)}/>
            <Field label="Arıza esnasındaki hava durumu ve tahmini sıcaklığı" value={form.havaDurumu} onChange={v => patch("havaDurumu", v)}/>
            <TextArea label="Trafonun arızada maruz kaldığı başka dış etkiler (varsa)" value={form.disEtkiler} onChange={v => patch("disEtkiler", v)}/>
            <TextArea label="Sökülen hasarlı trafodaki görünür hasarlar / kusurlar" value={form.gorunurHasar} onChange={v => patch("gorunurHasar", v)}/>
            <div className="sm:col-span-2"><TextArea label="Muhtemel arızalanma nedeni" value={form.muhtemelNeden} onChange={v => patch("muhtemelNeden", v)} rows={3}/></div>
          </div>
        </Section>

        <Section title="7 · Tanzim, kontrol ve onay" subtitle="İmza alanları çıktı üzerinde boş bırakılabilir">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Tanzim tarihi" type="date" value={form.tanzimTarihi} onChange={v => patch("tanzimTarihi", v)}/>
            <Field label="Tanzim eden · Ad Soyad" value={form.tanzimEden} onChange={v => patch("tanzimEden", v)}/>
            <Field label="Tanzim eden · Unvan" value={form.tanzimUnvan} onChange={v => patch("tanzimUnvan", v)}/>
            <Field label="Kontrol tarihi" type="date" value={form.kontrolTarihi} onChange={v => patch("kontrolTarihi", v)}/>
            <Field label="Kontrol eden · Ad Soyad" value={form.kontrolEden} onChange={v => patch("kontrolEden", v)}/>
            <Field label="Kontrol eden · Unvan" value={form.kontrolUnvan} onChange={v => patch("kontrolUnvan", v)}/>
            <Field label="Onay tarihi" type="date" value={form.onayTarihi} onChange={v => patch("onayTarihi", v)}/>
            <Field label="Onaylayan · Ad Soyad" value={form.onaylayan} onChange={v => patch("onaylayan", v)}/>
            <Field label="Onaylayan · Unvan" value={form.onayUnvan} onChange={v => patch("onayUnvan", v)}/>
            <TextArea label="Onay notu" value={form.onayNotu} onChange={v => patch("onayNotu", v)} rows={2}/>
          </div>
        </Section>

        <div className="flex flex-wrap justify-end gap-2 rounded-2xl border border-slate-200 bg-white p-4">
          <button type="button" onClick={() => window.print()} className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-black text-blue-700">PDF / Yazdır</button>
          <button type="button" onClick={kaydet} disabled={kaydediliyor || yukleniyor} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-black text-white disabled:opacity-50">{kaydediliyor ? "Kaydediliyor…" : "Formu Kaydet"}</button>
        </div>
      </>}
    </div>

    {form && <PrintableReport record={kayit} form={form}/>} 
  </div>;
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <section className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="mb-4 border-b border-slate-100 pb-3"><h2 className="text-sm font-black text-slate-900">{title}</h2><p className="mt-1 text-xs text-slate-500">{subtitle}</p></div>
    {children}
  </section>;
}

function Field({ label, value: current, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: HTMLInputTypeAttribute }) {
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span><input type={type} value={current} onChange={e => onChange(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>;
}

function SelectField({ label, value: current, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span><select value={current} onChange={e => onChange(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500">{options.map(option => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function TextArea({ label, value: current, onChange, rows = 2 }: { label: string; value: string; onChange: (value: string) => void; rows?: number }) {
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span><textarea rows={rows} value={current} onChange={e => onChange(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>;
}

function TransformerEditor({ title, tone, value: data, onChange }: { title: string; tone: "red" | "green"; value: TransformerInfo; onChange: (key: keyof TransformerInfo, value: string) => void }) {
  const accent = tone === "red" ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800";
  const fields: { key: keyof TransformerInfo; label: string; type?: string }[] = [
    { key: "marka", label: "Markası" }, { key: "seriNo", label: "Seri No" },
    { key: "imalYili", label: "İmal yılı" }, { key: "gerilim", label: "Gerilimi (OG / AG)" },
    { key: "guc", label: "Gücü (kVA)" }, { key: "baglantiGrubu", label: "Bağlantı grubu" },
    { key: "kisaDevreGerilimi", label: "Kısa devre gerilimi (%Uk)" }, { key: "tipi", label: "Tipi" },
    { key: "tamirFirmasi", label: "Tamir görmüş ise firma adı" }, { key: "tamirTarihi", label: "Tamir tarihi" },
  ];
  return <div className="rounded-2xl border border-slate-200 p-4">
    <div className={"mb-3 rounded-xl border px-3 py-2 text-xs font-black uppercase tracking-wide " + accent}>{title}</div>
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map(field => field.key === "tipi" ? <SelectField key={field.key} label={field.label} value={data[field.key]} onChange={v => onChange(field.key, v)} options={["", "GEN.DEPOLU", "HERMETİK", "KURU TİP", "DÖKME REÇİNELİ"]}/> : <Field key={field.key} label={field.label} type={field.type || "text"} value={data[field.key]} onChange={v => onChange(field.key, v)}/>)}
    </div>
  </div>;
}

function PrintableReport({ record, form }: { record: TransformerRecord | null; form: ReportForm }) {
  const cell = (v: unknown) => <td>{value(v)}</td>;
  const transformerRows: { label: string; key: keyof TransformerInfo }[] = [
    { label: "Markası", key: "marka" }, { label: "Seri No", key: "seriNo" },
    { label: "İmal Yılı", key: "imalYili" }, { label: "Gerilimi (OG / AG)", key: "gerilim" },
    { label: "Gücü (kVA)", key: "guc" }, { label: "Bağlantı Grubu", key: "baglantiGrubu" },
    { label: "Kısa Devre Gerilimi (%Uk)", key: "kisaDevreGerilimi" }, { label: "Tipi", key: "tipi" },
    { label: "Tamir Firması", key: "tamirFirmasi" }, { label: "Tamir Tarihi", key: "tamirTarihi" },
  ];
  return <div className="trafo-report-print">
    <header className="tr-print-header">
      <div><b>ULUDAĞ ELEKTRİK DAĞITIM A.Ş.</b><span>SAHA TEKNİK RAPORU</span></div>
      <h1>OG / AG TRAFO DEĞİŞİM / MONTAJ RAPORU</h1>
      <div className="tr-print-meta"><span>Rapor Tarihi: {formatDate(form.raporTarihi)}</span><span>Rapor No: {value(form.raporNo)}</span><span>Kayıt No: {value(record?.sira_no || record?.id || "Yeni değişim")}</span></div>
    </header>

    <table className="tr-print-table">
      <tbody>
        <tr><th colSpan={4}>İŞLETME BİLGİLERİ</th></tr>
        <tr><th>İşletme Müdürlüğü</th>{cell(form.isletmeMudurlugu)}<th>İşletme Şefliği</th>{cell(form.isletmeSefligi)}</tr>
        <tr><th colSpan={4}>TRAFO DEĞİŞİM / MONTAJ YERİ</th></tr>
        <tr><th>İl</th>{cell(form.il)}<th>İlçesi</th>{cell(form.ilce)}</tr>
        <tr><th>Beldesi</th>{cell(form.belde)}<th>Mahallesi</th>{cell(form.mahalle)}</tr>
        <tr><th>Köyü</th>{cell(form.koy)}<th>Trafo Bölge Adı</th>{cell(form.trafoBolgeAdi)}</tr>
        <tr><th>Trafo Bölge No</th>{cell(form.trafoBolgeNo)}<th>Trafo ID</th>{cell(form.trafoId)}</tr>
        <tr><th>Montaj Yeri</th>{cell(form.montajYeri)}<th>Değişim Tarihi</th>{cell(formatDate(form.degisimTarihi))}</tr>
        <tr><th>Sistem Değişim Sınıfı</th><td colSpan={3}>{value(form.sistemDegisimNedeni)}</td></tr>
        <tr><th>TRAFO DEĞİŞİM NEDENİ</th><td colSpan={3}>{form.degisimNedenleri.length ? form.degisimNedenleri.join(" · ") : "—"}{form.digerNeden ? " / " + form.digerNeden : ""}</td></tr>
        <tr><th>Arıza / Kesinti Tarihi</th><td>{formatDate(form.arizaTarihi)} {value(form.arizaSaati)}</td><th>Enerji Verme Tarihi</th><td>{formatDate(form.enerjiVermeTarihi)} {value(form.enerjiVermeSaati)}</td></tr>
        <tr><th colSpan={4}>DEĞİŞEN TRAFO BİLGİLERİ</th></tr>
        <tr><th>Bilgi</th><th>Sökülen Trafo</th><th>Takılan Trafo</th><th>Not</th></tr>
        {transformerRows.map(row => <tr key={row.key}><th>{row.label}</th>{cell(form.sokulen[row.key])}{cell(form.takilan[row.key])}<td>—</td></tr>)}
        <tr><th>Sökülen Trafonun Ömrü</th>{cell(form.sokulenOmu)}<th>Değişim Faslı</th>{cell(form.degisimFasli)}</tr>
        <tr><th colSpan={4}>TRAFO POSTASININ MEVCUT DURUMU</th></tr>
        <tr><th>Kontrol Kalemi</th><th>Sökülen</th><th>Takılan</th><th>Açıklama</th></tr>
        {POST_ROWS.map(row => <tr key={row.key}><th>{row.label}{row.unit ? " (" + row.unit + ")" : ""}</th>{cell(form.posta[row.key]?.sokulen)}{cell(form.posta[row.key]?.takilan)}{cell(form.posta[row.key]?.aciklama)}</tr>)}
        <tr><th colSpan={4}>DEĞİŞEN TRAFONUN / YERİNİN DURUMU VE MUHTEMEL YANMA / ARIZALANMA NEDENİ</th></tr>
        <tr><th>Enerjiyi aldığı TEİAŞ TM adı</th><td colSpan={3}>{value(form.teiasTm)}</td></tr>
        <tr><th>TM Fider Adı</th><td colSpan={3}>{value(form.teiasFider)}</td></tr>
        <tr><th>Yükselti / Rakım (m)</th>{cell(form.rakim)}<th>Hava durumu / tahmini sıcaklık</th>{cell(form.havaDurumu)}</tr>
        <tr><th>Arızada maruz kaldığı dış etkiler</th><td colSpan={3}>{value(form.disEtkiler)}</td></tr>
        <tr><th>Hasarlı trafodaki görünür hasarlar / kusurlar</th><td colSpan={3}>{value(form.gorunurHasar)}</td></tr>
        <tr><th>Muhtemel arızalanma nedeni</th><td colSpan={3}>{value(form.muhtemelNeden)}</td></tr>
      </tbody>
    </table>

    <table className="tr-print-table tr-signatures">
      <tbody>
        <tr><th colSpan={4}>TANZİM · KONTROL · ONAY</th></tr>
        <tr><th>TANZİM EDEN</th><th>KONTROL EDEN</th><th>ONAYLAYAN</th><th>ONAY NOTU</th></tr>
        <tr>
          <td>Tarih: {formatDate(form.tanzimTarihi)}<br/>Ad Soyad: {value(form.tanzimEden)}<br/>Unvan: {value(form.tanzimUnvan)}<br/>İmza: __________________</td>
          <td>Tarih: {formatDate(form.kontrolTarihi)}<br/>Ad Soyad: {value(form.kontrolEden)}<br/>Unvan: {value(form.kontrolUnvan)}<br/>İmza: __________________</td>
          <td>Tarih: {formatDate(form.onayTarihi)}<br/>Ad Soyad: {value(form.onaylayan)}<br/>Unvan: {value(form.onayUnvan)}<br/>İmza: __________________</td>
          <td>{value(form.onayNotu)}</td>
        </tr>
      </tbody>
    </table>
    <footer className="tr-print-footer">Balıkesir Trafo Değişim Sistemi · Uygulama kaydı: {value(record?.id || "Henüz oluşturulmadı")} · Çıktı tarihi: {new Date().toLocaleDateString("tr-TR")}</footer>
  </div>;
}
