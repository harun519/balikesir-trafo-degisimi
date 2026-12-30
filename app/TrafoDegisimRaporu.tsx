"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { HTMLInputTypeAttribute, ReactNode } from "react";
import { saveTrafoFormPdf } from "./record-report-pdf";
import { normalizeTrafoRecord } from "./record-validation";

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
  sokulen_baglanti_grubu?: string | null;
  sokulen_uk?: string | null;
  takilan_baglanti_grubu?: string | null;
  takilan_uk?: string | null;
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
  panoDegisimiVar?: boolean;
  eskiPanoSeriNo?: string;
  yeniPanoSeriNo?: string;
  islemTuru?: string;
};

const IMZA_VARSAYILAN_KEY = "trafo_degisim_imza_varsayilan_v1";

type ImzaVarsayilan = {
  tanzimEden?: string;
  tanzimUnvan?: string;
  kontrolEden?: string;
  kontrolUnvan?: string;
  onaylayan?: string;
  onayUnvan?: string;
};

function readImzaDefaults(): ImzaVarsayilan {
  try {
    const raw = localStorage.getItem(IMZA_VARSAYILAN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ImzaVarsayilan;
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {}
  return {};
}

function saveImzaDefaults(form: ReportForm) {
  try {
    const payload: ImzaVarsayilan = {
      tanzimEden: form.tanzimEden.trim(),
      tanzimUnvan: form.tanzimUnvan.trim(),
      kontrolEden: form.kontrolEden.trim(),
      kontrolUnvan: form.kontrolUnvan.trim(),
      onaylayan: form.onaylayan.trim(),
      onayUnvan: form.onayUnvan.trim(),
    };
    localStorage.setItem(IMZA_VARSAYILAN_KEY, JSON.stringify(payload));
  } catch {}
}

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

function postComboOptions(key: string): string[] {
  if (["zatiKoruma", "ogKoruma"].includes(key)) return ["", "VAR", "YOK"];
  if (key === "ogKorumaTipi") return ["", "SİGORTALI AYIRICI", "SİGORTALI YÜK AYIRICI", "KESİCİ"];
  if (key === "bushing") return ["", "YOK", "VAR-AYARSIZ", "VAR-AYARLI"];
  if (key === "ogParafudr") return ["", "VAR", "YOK", "1 ADET EKSİK", "2 ADET EKSİK", "3 ADET EKSİK"];
  if (["korumaTopraklama", "isletmeTopraklama", "parafudrTopraklama", "binaTopraklama"].includes(key)) return ["", "TOPRAKLAMA YOK", "VAR"];
  if (key === "yagSeviye") return ["", "NORMAL", "EKSİK"];
  return [];
}

function postInputType(key: string): string {
  if (postComboOptions(key).length > 0) return "text";
  if (key === "fazAkimi" || key === "olcumTarihSaat") return "text";
  return "number";
}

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

function normalizeMontajYeri(raw?: string | null): string {
  if (!raw) return "";
  if (/bina/i.test(raw)) return "BİNA";
  if (/direk/i.test(raw)) return "DİREK";
  return raw;
}

function computeTransformerAge(imalYili: string, degisimTarihi: string): string {
  const mYear = Number(imalYili);
  const dYear = Number((degisimTarihi || "").slice(0, 4));
  if (!Number.isInteger(mYear) || !Number.isInteger(dYear) || mYear < 1940 || dYear < mYear || dYear - mYear > 100) {
    return "";
  }
  return String(dYear - mYear);
}

function computeNominalSecondaryCurrent(gucKva: string): string {
  const kva = Number(String(gucKva).replace(",", "."));
  if (!Number.isFinite(kva) || kva <= 0) return "";
  const amps = kva / (Math.sqrt(3) * 0.4);
  return String(Math.round(amps));
}

function baseForm(record: TransformerRecord): ReportForm {
  const degisimTarihi = record.tarih || today();
  const sokulenImal = record.sokulen_imal_yili || "";
  const age = computeTransformerAge(sokulenImal, degisimTarihi);
  const imza = typeof window !== "undefined" ? readImzaDefaults() : {};
  const posta = emptyPost();
  const sSekonder = computeNominalSecondaryCurrent(record.sokulen_gucu || "");
  const tSekonder = computeNominalSecondaryCurrent(record.takilan_gucu || "");
  if (sSekonder) posta.sekonderAkimi.sokulen = sSekonder;
  if (tSekonder) posta.sekonderAkimi.takilan = tSekonder;

  return {
    raporTarihi: today(),
    raporNo: "",
    degisimTarihi,
    trafoId: record.trafo_id || "",
    sistemDegisimNedeni: record.degisim_nedeni || "",
    isletmeMudurlugu: "BALIKESİR",
    isletmeSefligi: record.ilce || "",
    il: "BALIKESİR",
    ilce: record.ilce || "",
    belde: "",
    mahalle: record.mahalle || "",
    koy: "",
    trafoBolgeAdi: record.tr || "",
    trafoBolgeNo: record.lokasyon_id || "",
    montajYeri: normalizeMontajYeri(record.trafo_tipi),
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
      imalYili: sokulenImal,
      gerilim: record.sokulen_gerilim || "",
      guc: record.sokulen_gucu || "",
      baglantiGrubu: record.sokulen_baglanti_grubu || "",
      kisaDevreGerilimi: record.sokulen_uk || "",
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
      baglantiGrubu: record.takilan_baglanti_grubu || "",
      kisaDevreGerilimi: record.takilan_uk || "",
      tipi: record.takilan_trafo_tipi || "",
      tamirFirmasi: record.takilan_tamir_firmasi || "",
      tamirTarihi: record.takilan_tamir_yili || "",
    },
    sokulenOmu: age,
    degisimFasli: age ? (Number(age) >= 30 ? "YATIRIM" : "İŞLETME") : "",
    posta,
    teiasTm: "",
    teiasFider: "",
    rakim: "",
    havaDurumu: "",
    disEtkiler: "",
    gorunurHasar: "",
    muhtemelNeden: "",
    tanzimTarihi: today(),
    tanzimEden: imza.tanzimEden || "",
    tanzimUnvan: imza.tanzimUnvan || "",
    kontrolTarihi: "",
    kontrolEden: imza.kontrolEden || "",
    kontrolUnvan: imza.kontrolUnvan || "",
    onayTarihi: "",
    onaylayan: imza.onaylayan || "",
    onayUnvan: imza.onayUnvan || "",
    onayNotu: "",
    panoDegisimiVar: false,
    eskiPanoSeriNo: "",
    yeniPanoSeriNo: "",
    islemTuru: "Sadece Trafo",
  };
}

function mergeForm(base: ReportForm, saved: Partial<ReportForm>): ReportForm {
  return {
    ...base,
    ...saved,
    montajYeri: normalizeMontajYeri(saved.montajYeri ?? base.montajYeri),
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

function formaAitKayitAlanlari(form: ReportForm) {
  return {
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
    sokulen_baglanti_grubu: form.sokulen.baglantiGrubu || null,
    sokulen_uk: form.sokulen.kisaDevreGerilimi || null,
    takilan_baglanti_grubu: form.takilan.baglantiGrubu || null,
    takilan_uk: form.takilan.kisaDevreGerilimi || null,
    degisim_nedeni: form.sistemDegisimNedeni,
  };
}

function degisimFasliEtiketi(val: string) {
  const anahtar = val.trim().toLocaleLowerCase("tr-TR").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
  return anahtar === "isletme" ? "İŞLETME" : anahtar === "yatirim" ? "YATIRIM" : "";
}

export default function TrafoDegisimRaporu({
  supabase, kayitlar, userId, onBack, onSaved, initialRecordId = null, initialPrefill = null,
}: {
  supabase: any;
  kayitlar: TransformerRecord[];
  userId: string;
  onBack: () => void;
  onSaved: (recordId: number, created: boolean) => Promise<void> | void;
  initialRecordId?: number | null;
  initialPrefill?: {
    ilce?: string;
    mahalle?: string;
    tr?: string;
    lokasyonId?: string;
    trafoId?: string;
    montajYeri?: string;
    guc?: string;
    sokulen?: {
      marka?: string;
      seriNo?: string;
      imalYili?: string;
      gerilim?: string;
      guc?: string;
      baglantiGrubu?: string;
      kisaDevreGerilimi?: string;
      tipi?: string;
      tamirFirmasi?: string;
      tamirTarihi?: string;
    };
  } | null;
}) {
  const previewRef = useRef<HTMLDialogElement>(null);
  const previewPageRef = useRef<HTMLDivElement>(null);
  const [pdfIndiriliyor, setPdfIndiriliyor] = useState(false);
  const [pdfHata, setPdfHata] = useState("");
  const previewTitleId = useId();
  const [previewZoom, setPreviewZoom] = useState(100);
  const [recordId, setRecordId] = useState("");
  const [form, setForm] = useState<ReportForm | null>(null);
  const [kayitliForm, setKayitliForm] = useState<ReportForm | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const [hata, setHata] = useState("");
  const [kayitDurumu, setKayitDurumu] = useState("");
  const [taslakDurumu, setTaslakDurumu] = useState("Taslak henüz yok");
  const taslakKey = "trafo_degisim_rapor_taslak_v1_" + (userId || "local");
  const autoPreviewDoneRef = useRef(false);
  useEffect(() => {
    if (!initialRecordId || autoPreviewDoneRef.current) return;
    if (yukleniyor || !form || recordId !== String(initialRecordId)) return;
    autoPreviewDoneRef.current = true;
    const t = window.setTimeout(() => {
      if (previewRef.current && !previewRef.current.open) {
        previewRef.current.showModal();
      }
    }, 80);
    return () => window.clearTimeout(t);
  }, [initialRecordId, yukleniyor, form, recordId]);

  const kayit = useMemo(() => kayitlar.find(item => String(item.id) === recordId) || null, [kayitlar, recordId]);

  async function kayitSec(id: string) {
    setRecordId(id);
    setKayitliForm(null);
    setMesaj("");
    setHata("");
    setKayitDurumu("");
    if (id === "__new__") {
      const fresh = baseForm({ id: 0 });
      try {
        const raw = localStorage.getItem(taslakKey);
        if (raw) {
          const saved = JSON.parse(raw) as { form?: Partial<ReportForm>; savedAt?: string };
          if (saved?.form && typeof saved.form === "object") {
            setForm(mergeForm(fresh, saved.form));
            setTaslakDurumu(saved.savedAt ? "Taslak kaydedildi · " + new Date(saved.savedAt).toLocaleString("tr-TR") : "Taslak geri yüklendi");
            setKayitDurumu("Kaydedilmemiş taslak açıldı; kaldığınız yerden devam edebilirsiniz.");
            return;
          }
        }
      } catch {}
      setForm(fresh);
      setTaslakDurumu("Taslak otomatik kaydedilecek");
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
        const kayitli = mergeForm(ilkForm, data.form_data as Partial<ReportForm>);
        setForm(kayitli);
        setKayitliForm(kayitli);
        setKayitDurumu(data.updated_at ? "Kayıtlı rapor yüklendi · " + new Date(data.updated_at).toLocaleString("tr-TR") : "Kayıtlı rapor yüklendi");
      } else {
        setKayitliForm(ilkForm);
        setKayitDurumu("Yeni form · Trafo kaydından temel bilgiler getirildi");
      }
    } catch (e: any) {
      setHata("Rapor bilgisi okunamadı: " + (e?.message || "Bilinmeyen hata"));
    } finally {
      setYukleniyor(false);
    }
  }

  useEffect(() => {
    if (initialRecordId) {
      void kayitSec(String(initialRecordId));
      return;
    }
   if (initialPrefill) {
      const fresh = baseForm({ id: 0 });
      setRecordId("__new__");
      setKayitliForm(null);
      setMesaj("");
      setHata("");
      setForm({
        ...fresh,
        ilce: initialPrefill.ilce || fresh.ilce,
        mahalle: initialPrefill.mahalle || fresh.mahalle,
        trafoBolgeAdi: initialPrefill.tr || fresh.trafoBolgeAdi,
        trafoBolgeNo: initialPrefill.lokasyonId || fresh.trafoBolgeNo,
        trafoId: initialPrefill.trafoId || fresh.trafoId,
        montajYeri: initialPrefill.montajYeri || fresh.montajYeri,
        sokulen: initialPrefill.sokulen
          ? {
              ...fresh.sokulen,
              marka: initialPrefill.sokulen.marka || "",
              seriNo: initialPrefill.sokulen.seriNo || "",
              imalYili: initialPrefill.sokulen.imalYili || "",
              gerilim: initialPrefill.sokulen.gerilim || "",
              guc: initialPrefill.sokulen.guc || "",
              baglantiGrubu: initialPrefill.sokulen.baglantiGrubu || "",
              kisaDevreGerilimi: initialPrefill.sokulen.kisaDevreGerilimi || "",
              tipi: initialPrefill.sokulen.tipi || "",
              tamirFirmasi: initialPrefill.sokulen.tamirFirmasi || "",
              tamirTarihi: initialPrefill.sokulen.tamirTarihi || "",
            }
          : fresh.sokulen,
      });
      setTaslakDurumu("Haritadan dolduruldu · Taslak otomatik kaydedilecek");
      setKayitDurumu(
        initialPrefill.sokulen
          ? "Bu lokasyondaki en son takılan trafo bilgileri SÖKÜLEN TRAFO alanına aktarıldı. Kaydedince yeni kayıt olarak eklenecek."
          : "Bu lokasyonda önceki değişim kaydı yok. Konum bilgileri aktarıldı, trafo alanları boş bırakıldı."
      );
      return;
    }
    void kayitSec("__new__");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!form || recordId !== "__new__") return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(taslakKey, JSON.stringify({ form, savedAt: new Date().toISOString() }));
        setTaslakDurumu("Taslak otomatik kaydedildi · " + new Date().toLocaleTimeString("tr-TR"));
      } catch {
        setTaslakDurumu("Taslak bu cihazda kaydedilemedi");
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [form, recordId, taslakKey]);

  function taslagiSil() {
    if (!window.confirm("Kaydedilmiş taslak tamamen silinsin mi?")) return;
    try { localStorage.removeItem(taslakKey); } catch {}
    setForm(baseForm({ id: 0 }));
    setTaslakDurumu("Taslak silindi");
    setKayitDurumu("Yeni boş form hazır.");
  }

  function patch<K extends keyof ReportForm>(key: K, next: ReportForm[K]) {
    setForm(old => {
      if (!old) return old;
      const updated = { ...old, [key]: next };
      if (key === "ilce" && typeof next === "string") {
        if (!old.isletmeSefligi || old.isletmeSefligi === old.ilce) {
          updated.isletmeSefligi = next;
        }
      }
      if (key === "degisimTarihi" && typeof next === "string") {
        const age = computeTransformerAge(old.sokulen.imalYili, next);
        if (age) {
          updated.sokulenOmu = age;
          updated.degisimFasli = Number(age) >= 30 ? "YATIRIM" : "İŞLETME";
        }
      }
      return updated;
    });
    setMesaj("");
  }

  function patchTransformer(side: "sokulen" | "takilan", key: keyof TransformerInfo, next: string) {
    setForm(old => {
      if (!old) return old;
      const updated: ReportForm = { ...old, [side]: { ...old[side], [key]: next } };
      if (side === "sokulen" && key === "imalYili") {
        const age = computeTransformerAge(next, old.degisimTarihi);
        if (age) {
          updated.sokulenOmu = age;
          updated.degisimFasli = Number(age) >= 30 ? "YATIRIM" : "İŞLETME";
        }
      }
      if (key === "guc") {
        const secCurrent = computeNominalSecondaryCurrent(next);
        if (secCurrent) {
          updated.posta = {
            ...old.posta,
            sekonderAkimi: {
              ...(old.posta.sekonderAkimi || { sokulen: "", takilan: "", aciklama: "" }),
              [side]: secCurrent,
            },
          };
        }
      }
      return updated;
    });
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
      saveImzaDefaults(form);
      const recordData = formaAitKayitAlanlari(form);
      if (kayit) {
        if (!kayitliForm) throw new Error("Kaydetmeden önce raporu yeniden açın.");
        const onceki = formaAitKayitAlanlari(kayitliForm);
        const edit = Object.fromEntries(
          Object.entries(recordData).filter(([key, val]) => val !== onceki[key as keyof typeof onceki]),
        );
        if (Object.keys(edit).length) {
          const normalized = normalizeTrafoRecord({
            yil: kayit.yil, ay: kayit.ay, tarih: kayit.tarih, ilce: kayit.ilce,
            degisim_nedeni: kayit.degisim_nedeni, trafo_id: kayit.trafo_id,
            lokasyon_id: kayit.lokasyon_id, tr: kayit.tr, ...edit,
          });
          if (normalized.errors.length) throw new Error(normalized.errors.join(" "));
          for (const key of Object.keys(edit)) edit[key] = normalized.value[key] as string | null;
        }
        const raporVerisi: ReportForm = {
          ...form,
          panoDegisimiVar: Boolean(form.panoDegisimiVar),
          eskiPanoSeriNo: form.panoDegisimiVar ? (form.eskiPanoSeriNo || "").trim() : "",
          yeniPanoSeriNo: form.panoDegisimiVar ? (form.yeniPanoSeriNo || "").trim() : "",
          islemTuru: form.panoDegisimiVar ? "Trafo + Pano" : "Sadece Trafo",
        };
        const { error } = await supabase.rpc("trafo_update_from_report2026", {
          target_record_id: kayit.id, record_changes: edit, report_data: raporVerisi,
        });
        if (error) throw error;
        setKayitliForm(form);
        setKayitDurumu("Son kaydetme: " + new Date().toLocaleString("tr-TR"));
        setMesaj("Form ve trafo değişim kaydı kaydedildi.");
        await onSaved(kayit.id, false);
        return;
      }

      if (recordId !== "__new__") throw new Error("Önce yeni değişim hazırlama modunu veya mevcut bir trafo kaydını seçin.");
      const eksikler: string[] = [];
      if (!form.degisimTarihi) eksikler.push("Değişim tarihi");
      if (!form.ilce.trim()) eksikler.push("İlçe");
      if (!form.trafoId.trim() && !form.trafoBolgeNo.trim() && !form.trafoBolgeAdi.trim()) eksikler.push("Trafo ID / Lokasyon ID / TR");
      if (!form.sistemDegisimNedeni) eksikler.push("Sistemdeki değişim sınıfı");
      if (eksikler.length) throw new Error("Yeni değişim için zorunlu alanlar: " + eksikler.join(", "));

      const aciklama = [
        form.degisimNedenleri.length ? "Form değişim nedenleri: " + form.degisimNedenleri.join(", ") : "",
        form.digerNeden ? "Diğer neden: " + form.digerNeden : "",
        form.muhtemelNeden ? "Muhtemel arıza nedeni: " + form.muhtemelNeden : "",
      ].filter(Boolean).join("\n") || null;
      const raporVerisi: ReportForm = {
        ...form,
        panoDegisimiVar: Boolean(form.panoDegisimiVar),
        eskiPanoSeriNo: form.panoDegisimiVar ? (form.eskiPanoSeriNo || "").trim() : "",
        yeniPanoSeriNo: form.panoDegisimiVar ? (form.yeniPanoSeriNo || "").trim() : "",
        islemTuru: form.panoDegisimiVar ? "Trafo + Pano" : "Sadece Trafo",
      };
      const { data: newRecordId, error: createError } = await supabase.rpc("trafo_create_from_report2026", { record_data: { ...recordData, aciklama }, report_data: raporVerisi });
      if (createError) throw createError;
      const createdId = Number(newRecordId);
      if (!Number.isSafeInteger(createdId) || createdId <= 0) throw new Error("Yeni kayıt oluşturuldu ancak kayıt numarası alınamadı. Kayıtlar sayfasından kontrol edin.");
      try { localStorage.removeItem(taslakKey); } catch {}
      setRecordId(String(createdId));
      setKayitliForm(form);
      setTaslakDurumu("Taslak yeni kayda dönüştürüldü");
      setKayitDurumu("Yeni değişim #" + createdId + " oluşturuldu ve form kaydedildi.");
      setMesaj("Yeni trafo değişim kaydı ve raporu başarıyla oluşturuldu.");
      await onSaved(createdId, true);
    } catch (e: any) {
      setHata("Form kaydedilemedi: " + (e?.message || "Bilinmeyen hata"));
    } finally {
      setKaydediliyor(false);
    }
  }

  async function pdfIndir() {
    const page = previewPageRef.current;
    if (!form || !page || pdfIndiriliyor) return;
    setPdfIndiriliyor(true);
    setPdfHata("");
    try {
      const name = (form.trafoBolgeAdi || form.trafoId || form.degisimTarihi || "Rapor").replace(/[^\p{L}\p{N}_-]+/gu, "_");
      await saveTrafoFormPdf(page, `Trafo_Degisim_${name}.pdf`);
    } catch {
      setPdfHata("PDF indirilemedi. Tekrar deneyebilir veya PDF / Yazdır seçeneğini kullanabilirsiniz.");
    } finally {
      setPdfIndiriliyor(false);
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
          {recordId === "__new__" && <button type="button" onClick={taslagiSil} disabled={!form || yukleniyor} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600 disabled:opacity-50">Taslağı Sil</button>}
          <button type="button" onClick={() => previewRef.current?.showModal()} disabled={!form || yukleniyor} className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-black text-blue-700 disabled:opacity-50">PDF Önizleme</button>
          <button type="button" onClick={kaydet} disabled={!form || (recordId !== "__new__" && !kayit) || yukleniyor || kaydediliyor} className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-black text-white shadow-sm hover:bg-blue-800 disabled:opacity-50">{kaydediliyor ? "Kaydediliyor…" : recordId === "__new__" ? "Yeni Değişimi Oluştur" : "Formu Kaydet"}</button>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">Form türü / bağlanacağı trafo kaydı</span>
            <select value={recordId} disabled={yukleniyor || kaydediliyor} onChange={e => void kayitSec(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500">
              <option value="__new__">➕ Yeni trafo değişimi hazırla (boş form)</option>
              {kayitlar.map(item => <option key={item.id} value={String(item.id)}>{(item.ilce || "İlçe yok") + " / " + (item.mahalle || "Mahalle yok") + " · " + (item.trafo_id || item.tr || ("Kayıt #" + item.id)) + " · " + (item.tarih || "Tarih yok")}</option>)}
            </select>
          </label>
          <div className="text-xs text-slate-500 md:max-w-[360px]"><div>{kayitDurumu || "Yeni değişim için boş formu doldurun; mevcut değişim için listeden kayıt seçin."}</div>{recordId === "__new__" && <div className="mt-1 font-semibold text-emerald-700">● {taslakDurumu}</div>}</div>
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
            <Field label="Rapor No.su" value={form.raporNo} onChange={v => patch("raporNo", v)}/>
            <Field label="İşletme Müdürlüğü" value={form.isletmeMudurlugu} onChange={v => patch("isletmeMudurlugu", v)}/>
            <Field label="İşletme Şefliği" value={form.isletmeSefligi} onChange={v => patch("isletmeSefligi", v)}/>
          </div>
        </Section>

        <Section title="2 · Trafo değişim / montaj yeri" subtitle="İl, ilçe, mahalle ve trafo konum bilgileri">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ComboField label="İl" value={form.il} onChange={v => patch("il", v)} options={["BALIKESİR"]}/>
            <ComboField label="İlçesi" value={form.ilce} onChange={v => patch("ilce", v)} options={["BALYA","İVRİNDİ","SAVAŞTEPE","SINDIRGI","BİGADİÇ","DURSUNBEY","KEPSUT","SUSURLUK","ALTIEYLÜL","KARESİ"]}/>
            <Field label="Beldesi" value={form.belde} onChange={v => patch("belde", v)}/>
            <Field label="Mahallesi" value={form.mahalle} onChange={v => patch("mahalle", v)}/>
            <Field label="Köyü" value={form.koy} onChange={v => patch("koy", v)}/>
            <Field label="Trafo Bölge Adı / TR" value={form.trafoBolgeAdi} onChange={v => patch("trafoBolgeAdi", v)}/>
            <Field label="Trafo ID" value={form.trafoId} onChange={v => patch("trafoId", v)}/>
            <Field label="Trafo Bölge No / Lokasyon ID" value={form.trafoBolgeNo} onChange={v => patch("trafoBolgeNo", v)}/>
            <SelectField label="Montaj yeri" value={form.montajYeri} onChange={v => patch("montajYeri", v)} options={["","BİNA","DİREK"]}/>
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
            <SelectField label="Değişim faslı" value={degisimFasliEtiketi(form.degisimFasli)} onChange={v => patch("degisimFasli", v)} options={["","İŞLETME","YATIRIM"]}/>
          </div>
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">Form notu: 30 yıl ve üzeri yaştaki trafoların değişimi yatırım faslı kapsamında değerlendirilmelidir.</p>
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label className="flex items-center gap-2.5 cursor-pointer text-sm font-bold text-slate-800">
              <input
                type="checkbox"
                checked={Boolean(form.panoDegisimiVar)}
                onChange={e => {
                  const secili = e.target.checked;
                  patch("panoDegisimiVar", secili);
                  patch("islemTuru", secili ? "Trafo + Pano" : "Sadece Trafo");
                  if (!secili) {
                    patch("eskiPanoSeriNo", "");
                    patch("yeniPanoSeriNo", "");
                  }
                }}
                className="h-4 w-4 accent-blue-700"
              />
              <span>Bu işlemde AG pano da değişti (Trafo + Pano)</span>
            </label>
            {form.panoDegisimiVar && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Eski Pano Seri No" value={form.eskiPanoSeriNo || ""} onChange={v => patch("eskiPanoSeriNo", v)}/>
                <Field label="Yeni Pano Seri No" value={form.yeniPanoSeriNo || ""} onChange={v => patch("yeniPanoSeriNo", v)}/>
              </div>
            )}
          </div>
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
                  {(["sokulen","takilan","aciklama"] as const).map(col => <td key={col} className="border-b border-slate-100 p-2 align-top">{col === "aciklama" ? <input value={form.posta[row.key]?.[col] || ""} onChange={e => patchPost(row.key, col, e.target.value)} aria-label={row.label + " " + col} className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500"/> : <ComboField label={row.label + " " + col} value={form.posta[row.key]?.[col] || ""} onChange={v => patchPost(row.key, col, v)} options={postComboOptions(row.key)} type={postInputType(row.key)}/>}</td>)}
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

        <Section title="7 · Tanzim, kontrol ve onay" subtitle="İmza alanları çıktı üzerinde boş bırakılabilir (son girilen isimler otomatik hatırlanır)">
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
          <button type="button" onClick={() => previewRef.current?.showModal()} disabled={yukleniyor} className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-black text-blue-700 disabled:opacity-50">PDF Önizleme</button>
          <button type="button" onClick={kaydet} disabled={kaydediliyor || yukleniyor} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-black text-white disabled:opacity-50">{kaydediliyor ? "Kaydediliyor…" : recordId === "__new__" ? "Yeni Değişimi Oluştur" : "Formu Kaydet"}</button>
        </div>
      </>}
    </div>

    {form && <PrintableReport form={form}/>}
    <dialog ref={previewRef} onClose={()=>setPdfHata("")} aria-labelledby={previewTitleId} className="trafo-report-preview m-auto w-[calc(100%_-_1rem)] max-w-6xl overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/60">
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <h2 id={previewTitleId} className="text-base font-black">PDF Önizleme</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-semibold">
              Yakınlaştırma
              <select value={previewZoom} onChange={e => setPreviewZoom(Number(e.target.value))} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm">
                {[75, 100, 125, 150, 200].map(zoom => <option key={zoom} value={zoom}>%{zoom}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => previewRef.current?.close()} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold">Kapat</button>
            <button type="button" onClick={pdfIndir} disabled={pdfIndiriliyor} className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800 disabled:opacity-50">{pdfIndiriliyor ? "PDF hazırlanıyor…" : "PDF İndir"}</button>
            <button type="button" onClick={() => window.print()} className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-bold text-white">PDF / Yazdır</button>
          </div>
        </header>
        {pdfHata && <p role="alert" className="bg-red-50 px-4 py-2 text-sm text-red-800">{pdfHata}</p>}
        <div tabIndex={0} aria-label="Rapor sayfası" className="min-h-0 overflow-auto bg-slate-100 p-3 sm:p-6">
          {form && <div ref={previewPageRef} className="mx-auto box-border min-h-[297mm] w-[210mm] bg-white px-[9mm] pt-[8mm] pb-[7mm] shadow-md" style={{ zoom: previewZoom / 100 }}>
            <PrintableReport form={form} preview/>
          </div>}
        </div>
      </div>
    </dialog>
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

const TRAFO_MARKALARI = ["ABB","AEG-ETİ","ALSTOM","ANKARA","AREVA","ASTOR","ATLAS","AZP","BESE","BEST","BETA","BEZ","DTS","ELEKTROMEKANİK","ELEKTROSAN","ELKİMA","ELTAŞ","EREN","ESAŞ","ESİTAŞ","ETİKETSİZ","ETİTAŞ","KAPLAN","MAKSAN","MEKSAN","MMS AŞ","ÖZÇELİK","ÖZGÜNEY","ÖZTRAFO","SEM","SÖNMEZ","STS","TİMSAN","TRAFOSAN","TRANSTEK","TEK TRAFO","MERLİNGERİN","DELFİN","NİLKAR","ELKT.MECANİCA","EFACEC","EKOS ELECTRİC","EUROPOWER"];
const YILLAR = ["", ...Array.from({length: 77}, (_,i)=>String(1950+i)), "2027","2028","2029","2030"];
const GÜÇLER = ["","10","16","25","40","50","63","80","100","125","160","200","250","315","400","500","630","800","1000","1250","1600","2000","2500","3150","4000","5000","6300","10000"];
const GERILIMLER = ["","6,3 / 0,4","10 / 0,4","15,8 / 0,4","31,5 / 0,4","34,5 / 0,4","34,5 / 6,3"];
const BAĞLANTI_GRUPLARI = ["","DYN-11","DYN-5","YZN-11","YZN-5"];
const TRAFO_TIPLERI = ["","GEN. DEPOLU","HERMETİK","KURU TİP","DÖKME REÇİNELİ"];
function ComboField({ label, value: current, onChange, options, type = "text" }: { label: string; value: string; onChange: (value: string) => void; options: string[]; type?: string }) {
  const values = Array.from(new Set([...(current ? [current] : []), ...options]));
  const controlClass = "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>{options.length ? <select value={current} onChange={e => onChange(e.target.value)} className={controlClass}><option value="">Seçiniz…</option>{values.filter(Boolean).map(option => <option key={option} value={option}>{option}</option>)}</select> : <input type={type} value={current} onChange={e => onChange(e.target.value)} className={controlClass}/>}</label>;
}
function SelectField({ label, value: current, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  const allOptions = current && !options.includes(current) ? [current, ...options] : options;
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span><select value={current} onChange={e => onChange(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500">{allOptions.map(option => <option key={option} value={option}>{option || "Seçiniz…"}</option>)}</select></label>;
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
      {fields.map(field => {
        const opts: Partial<Record<keyof TransformerInfo, string[]>> = {
          marka: TRAFO_MARKALARI, imalYili: YILLAR, gerilim: GERILIMLER, guc: GÜÇLER,
          baglantiGrubu: BAĞLANTI_GRUPLARI,
          kisaDevreGerilimi: [], tipi: TRAFO_TIPLERI,
          tamirFirmasi: [], tamirTarihi: [],
        };
        return <ComboField key={field.key} label={field.label} value={data[field.key]} onChange={v => onChange(field.key, v)} options={opts[field.key] || []}/>;
      })}
    </div>
  </div>;
}

function PrintableReport({ form, preview = false }: { form: ReportForm; preview?: boolean }) {
  const cell = (v: unknown, span = 1, cls = "") => <td colSpan={span} className={cls}>{v === null || v === undefined ? "" : String(v)}</td>;
  const head = (v: ReactNode, span = 1) => <th colSpan={span}>{v}</th>;
  const reason = (name: string) => form.degisimNedenleri.some(x => x.toLocaleUpperCase("tr-TR").includes(name))
    ? <span className="tr-reason-check" aria-label="Seçili">✓</span>
    : <span className="tr-reason-empty"/>;
  const reasonLabel = (label: string, name: string) => <span className="tr-reason-option"><span>{label}:</span>{reason(name)}</span>;
  const row = (n: number, children: ReactNode, cls = "") => <tr key={n} className={cls}>{children}</tr>;
  const nedenOzeti = Array.from(new Set([...form.degisimNedenleri, form.digerNeden].map(x => x.trim()).filter(Boolean))).join(" · ") || "—";
  return <div className={preview ? undefined : "trafo-report-print"}>
    <table className="tr-excel-template">
      <colgroup>{[15.7,18.3,15.7,17.1,18.1,19,19,15.7].map((w,i)=><col key={i} style={{width:(w/138.69*100)+"%"}}/>)}</colgroup>
      <tbody>
        {row(1,<th colSpan={8} className="tr-title">OG / AG TRAFO DEĞİŞİM /MONTAJ RAPORU</th>)}
        {row(2,<>{head("ULUDAĞ ELEKTRİK DAĞITIM A.Ş.",3)}{cell("")}{cell("Rapor Tarihi ve No.su "+formatDate(form.raporTarihi)+" / "+value(form.raporNo),4)}</>)}
        {row(3,<>{head("İşletme Müdürlüğü",2)}{cell(form.isletmeMudurlugu || "BALIKESİR",6)}</>)}
        {row(4,<>{head("İşletme Şefliği",2)}{cell(form.isletmeSefligi || form.ilce,6)}</>)}
        {row(5,<th colSpan={3} className="tr-section">TRAFO DEĞİŞİM /MONTAJ YERİ:</th>)}
        {row(6,<>{"İli,İlçesi,Beldesi,Mahallesi,Köyü,Trafo Bölge Adı,Trafo Bölge No,Montaj yeri (Bina/Direk)".split(",").map((x,i)=>head(x))}</>, "tr-colheads")}
        {row(7,<> {cell(form.il)}{cell(form.ilce)}{cell(form.belde)}{cell(form.mahalle)}{cell(form.koy)}{cell(form.trafoBolgeAdi)}{cell(form.trafoBolgeNo)}{cell(form.montajYeri)}</>)}
        {row(8,<th colSpan={8} className="tr-section">TRAFO DEĞİŞİM NEDENİ: {nedenOzeti}</th>)}
        {row(9,<>{head(reasonLabel("Yanık","YANIK"))}{head(reasonLabel("Kısmi Arızalı","KISMİ"))}{head(reasonLabel("Arıza Riski/İhtimali","RİSK"),2)}{head(reasonLabel("Güç Değişimi","GÜÇ"))}{head(reasonLabel("Yeni Montaj","YENİ"))}{head(<span className="tr-reason-option"><span>Diğer:</span>{reason("DİĞER")}</span>,2)}</>)}
        {row(10,<> {head("Arıza/Kesinti Tarihi: Saati:",2)}{cell(formatDate(form.arizaTarihi),2)}{head("Enerji Verme Tarihi: Saati:",2)}{cell(formatDate(form.enerjiVermeTarihi),2)}</>)}
        {row(11,<> {cell("",2)}{cell(form.arizaSaati,2)}{cell("",2)}{cell(form.enerjiVermeSaati,2)}</>)}
        {row(13,<>{head("DEĞİŞEN TRAFO BİLGİLERİ:",3)}{head("Sökülen",1)}{head("Takılan",1)}{head("Sökülen Trafonun",3)}</>)}
        {row(14,<> {head("Markası",3)}{cell(form.sokulen.marka)}{cell(form.takilan.marka)}{head("Ömrü: "+value(form.sokulenOmu)+" yıl",3)}</>)}
        {row(15,<> {head("Seri No",3)}{cell(form.sokulen.seriNo)}{cell(form.takilan.seriNo)}{head("Değişim Faslı")}{cell("")}{cell("")}</>)}
        {row(16,<> {head("İmal Yılı",3)}{cell(form.sokulen.imalYili)}{cell(form.takilan.imalYili)}{head(degisimFasliEtiketi(form.degisimFasli),3)}</>)}
        {row(17,<> {head("Gerilimi (OG/AG)",3)}{cell(form.sokulen.gerilim)}{cell(form.takilan.gerilim)}{head("Not: 30 yıl ve üzeri trafolar yatırım faslından değiştirilecektir.",3)}</>)}
        {row(18,<> {head("Gücü (KVA)",3)}{cell(form.sokulen.guc)}{cell(form.takilan.guc)}<td colSpan={3} rowSpan={8}/></>)}
        {row(19,<> {head("Bağlantı Grubu",3)}{cell(form.sokulen.baglantiGrubu)}{cell(form.takilan.baglantiGrubu)}</>)}
        {row(20,<> {head("Kısa Devre Gerilimi (%Uk)",3)}{cell(form.sokulen.kisaDevreGerilimi)}{cell(form.takilan.kisaDevreGerilimi)}</>)}
        {row(21,<> {head("Tipi (Gen.Dep/Hermetik/Kuru Tip)",3)}{cell(form.sokulen.tipi)}{cell(form.takilan.tipi)}</>)}
        {row(22,<> {head("Tamir Görmüş ise ;Firma Adı",3)}{cell(form.sokulen.tamirFirmasi)}{cell(form.takilan.tamirFirmasi)}</>)}
        {row(23,<> {head("Tamir Tarihi",3)}{cell(form.sokulen.tamirTarihi)}{cell(form.takilan.tamirTarihi)}</>)}
        {row(24,<>{cell("")}{cell("")}{cell("")}{cell("")}{cell("")}</>)}
        {row(25,<>{cell("")}{cell("")}{cell("")}{cell("")}{cell("")}</>)}
        {row(26,<> {head("TRAFO POSTASININ MEVCUT DURUMU:",5)}{head("Sökülen")}{head("Takılan")}{head("Açıklama")}</>, "tr-section")}
        {row(27,<> {head("AG Dağıtım Panosu Gücü (KVA)",5)}{cell(form.posta.agPanoGucu?.sokulen)}{cell(form.posta.agPanoGucu?.takilan)}{cell(form.posta.agPanoGucu?.aciklama)}</>)}
        {form.panoDegisimiVar && row(270,<> {head("AG Pano Seri No (Sökülen / Takılan)",5)}{cell(form.eskiPanoSeriNo)}{cell(form.yeniPanoSeriNo)}{cell("Trafo + Pano")}</>)}
        {row(28,<> {head("Trafo AG (Sekonder) Nominal Akımı (A)",5)}{cell(form.posta.sekonderAkimi?.sokulen)}{cell(form.posta.sekonderAkimi?.takilan)}{cell(form.posta.sekonderAkimi?.aciklama)}</>)}
        {row(29,<> {head("Pano Giriş Term.Many.Oto. Şalter Nominal Akımı (A)",5)}{cell(form.posta.panoSalterAkimi?.sokulen)}{cell(form.posta.panoSalterAkimi?.takilan)}{cell(form.posta.panoSalterAkimi?.aciklama)}</>)}
        {row(30,<> {head("Pano Giriş AG (R,S,T) Faz Akımları (A)",5)}{cell(form.posta.fazAkimi?.sokulen)}{cell(form.posta.fazAkimi?.takilan)}{cell(form.posta.fazAkimi?.aciklama)}</>)}
        {row(31,<> {head("Puant Akımları (A)",5)}{cell(form.posta.puantAkimi?.sokulen)}{cell(form.posta.puantAkimi?.takilan)}{cell(form.posta.puantAkimi?.aciklama)}</>)}
        {row(32,<> {head("Ölçüm Tarihi ve Saati",5)}{cell(form.posta.olcumTarihSaat?.sokulen)}{cell(form.posta.olcumTarihSaat?.takilan)}{cell(form.posta.olcumTarihSaat?.aciklama)}</>)}
        {row(33,<> {head("Trafo Zati Koruması (500 KVA ve üstü trafolarda) (Var/Yok)",5)}{cell(form.posta.zatiKoruma?.sokulen)}{cell(form.posta.zatiKoruma?.takilan)}{cell(form.posta.zatiKoruma?.aciklama)}</>)}
        {row(34,<> {head("Trafo OG Koruma (Var/Yok) (Var;Sig.Ayırıcı/Sig.Yük Ayr/kesici)",5)}{cell([form.posta.ogKoruma?.sokulen,form.posta.ogKorumaTipi?.sokulen].filter(Boolean).join(" / "))}{cell([form.posta.ogKoruma?.takilan,form.posta.ogKorumaTipi?.takilan].filter(Boolean).join(" / "))}{cell(form.posta.ogKoruma?.aciklama || form.posta.ogKorumaTipi?.aciklama)}</>)}
        {row(35,<> {head("Trafo Buşing Ark Ekolatörleri ve Aralıklar (Yok/Var-Ayarsız/Var-Ayarlı)",5)}{cell(form.posta.bushing?.sokulen)}{cell(form.posta.bushing?.takilan)}{cell(form.posta.bushing?.aciklama)}</>)}
        {row(36,<> {head("OG Parafudr (Var/Yok/….adedi Eksik)",5)}{cell(form.posta.ogParafudr?.sokulen)}{cell(form.posta.ogParafudr?.takilan)}{cell(form.posta.ogParafudr?.aciklama)}</>)}
        {row(37,<> {head("Trafo ve AG Pano Kor.Topraklaması ve Direnci (Var-Ohm/Topr.Yok)",5)}{cell(form.posta.korumaTopraklama?.sokulen)}{cell(form.posta.korumaTopraklama?.takilan)}{cell(form.posta.korumaTopraklama?.aciklama)}</>)}
        {row(38,<> {head("Trafo İşletme Topraklaması ve Direnci (Var-Ohm/Topr.Yok)",5)}{cell(form.posta.isletmeTopraklama?.sokulen)}{cell(form.posta.isletmeTopraklama?.takilan)}{cell(form.posta.isletmeTopraklama?.aciklama)}</>)}
        {row(39,<> {head("Parafudr Topraklaması ve Direnci (Var-Ohm/Topr.Yok)",5)}{cell(form.posta.parafudrTopraklama?.sokulen)}{cell(form.posta.parafudrTopraklama?.takilan)}{cell(form.posta.parafudrTopraklama?.aciklama)}</>)}
        {row(40,<> {head("Trafo Binası ise,Bina Topraklaması ve Direnci (Var-Ohm/Topr.Yok)",5)}{cell(form.posta.binaTopraklama?.sokulen)}{cell(form.posta.binaTopraklama?.takilan)}{cell(form.posta.binaTopraklama?.aciklama)}</>)}
        {row(41,<> {head("Trafonun Yağ Seviye Durumu (Eksik/Normal)",5)}{cell(form.posta.yagSeviye?.sokulen)}{cell(form.posta.yagSeviye?.takilan)}{cell(form.posta.yagSeviye?.aciklama)}</>)}
        {row(42,<th colSpan={8} className="tr-section">DEĞİŞEN Trafonun /Yerinin DURUMU ve MUHTEMEL YANMA /ARIZALANMA NEDENİ:</th>)}
        {row(43,<> {head("Trafonun Enerji Aldığı TEİAŞ TM Adı/TM Fider Adı",4)}{cell([form.teiasTm,form.teiasFider].filter(Boolean).join(" - "),4)}</>)}
        {row(44,<> {head("Trafonun Yerinin Yükseltisi /Rakımı (m)",4)}{cell(form.rakim,4)}</>)}
        {row(45,<> {head("Arıza Esnasındaki Hava Durumu ve Tahmini Sıcaklığı",4)}{cell(form.havaDurumu,4)}</>)}
        {row(46,<> {head("Trafonun Arızada Maruz Kaldığı Başka Dış Etkiler (Varsa)",4)}{cell(form.disEtkiler,4)}</>)}
        {row(47,<> {head("Sökülen Hasarlı Trafodaki görünür hasarlar/kusurlar",4)}{cell(form.gorunurHasar,4)}</>)}
        {row(48,<> {head("Muhtemel Arızalanma Nedeni",4)}{cell(form.muhtemelNeden,4)}</>)}
        {row(50,<td colSpan={8} className="tr-signature-wrap">
          <table className="tr-signature-excel" style={{width:"100%",tableLayout:"fixed",borderCollapse:"collapse"}}>
            <colgroup>{Array.from({length:6},(_,i)=><col key={i} style={{width:"16.6667%"}}/>)}</colgroup>
            <tbody>
              <tr className="tr-signature-head"><th colSpan={2}>Tanzim Eden</th><th colSpan={2}>Kontrol Eden</th><th colSpan={2}>Onaylayan</th></tr>
              <tr className="tr-signature-row">
                <th>Tarih</th><td>{formatDate(form.tanzimTarihi)}</td>
                <th>Tarih</th><td>{form.kontrolTarihi ? formatDate(form.kontrolTarihi) : ""}</td>
                <th>Tarih</th><td>{form.onayTarihi ? formatDate(form.onayTarihi) : ""}</td>
              </tr>
              <tr className="tr-signature-row">
                <th>Adı Soyadı</th><td>{form.tanzimEden || ""}</td>
                <th>Adı Soyadı</th><td>{form.kontrolEden || ""}</td>
                <th>Adı Soyadı</th><td>{form.onaylayan || ""}</td>
              </tr>
              <tr className="tr-signature-row">
                <th>Unvan</th><td>{form.tanzimUnvan || ""}</td>
                <th>Unvan</th><td>{form.kontrolUnvan || ""}</td>
                <th>Unvan</th><td>{form.onayUnvan || ""}</td>
              </tr>
              <tr className="tr-signature-row tr-signature-sign">
                <th>İmzası</th><td className="tr-signature-line"></td>
                <th>İmzası</th><td className="tr-signature-line"></td>
                <th>İmzası</th><td className="tr-signature-line"></td>
              </tr>
              <tr className="tr-signature-row"><td colSpan={6} className="tr-signature-note">Onay Notu (Varsa): {form.onayNotu || ""}</td></tr>
            </tbody>
          </table>
        </td>, "tr-signature-outer")}
      </tbody>
    </table>
  </div>;
}
