# >>> 30 Kasım 2026'dan itibaren geçerli plan: series/PLAN_30KASIM.md (bunu ÖNCE oku) <<<
# Altyazı: beyaz kelimeler, söylenen kelime SİYAH, boşluklu · Karakterler: blok (Roblox-benzeri, orijinal) · Eşya alınca HUSS! (sfx 70) · Kaan dizisi DURDU

# @namigx — Namiq'in bütün kuralları, planı ve kaynakları (tek dosya)

Son güncelleme: 29 Kasım 2026 02:40 (Bakü). Çelişki olursa EN YENİ kural geçerlidir. Bu dosya, bugüne kadar Namiq'in sohbette verdiği her şeyin özetidir (prompt dosyaları, resimler, linkler, ses paketi `docs/reference/` ve `prompts/` içinde).

## 1. Günlük plan (Bakü saati) — 30 Kasım'dan itibaren
Üretim her gün **05:00**'te başlar (29 Kas'ta sadece 10:00 videosu).

| Saat | Video | Dil | Ses |
|---|---|---|---|
| 10:00 | 30 Kas–2 Ara: öğretici video (~1:00). **3 Ara–12 Ara: "Glow Up" 10 bölümlük film** (`series/glowup10.md`) | Türkçe | ElevenLabs Emin |
| 11:00 | 20 bölümlük aile dizisi, ana karakter OĞLAN Kaan, günde 1 bölüm (29 Kas = bölüm 1) `series/aile20.md` | Türkçe | Voice Studio karakter sesleri |
| 12:00 | Hikaye, kız sesi + kız ana karakter (devam planları: `series/en_stories.md`) | İngilizce | Voice Studio en_kiz1 |
| 13:00 | Hikaye, erkek sesi + erkek anlatıcı | İngilizce | Voice Studio en_erkek1 |

- Akşam devam bölümleri yok. Bölüm sayısına Claude karar verir; devam ertesi gün aynı saatte.
- İzleyici Part 2 isterse yapılır; aile dizisi isterlerse 35–40 bölüme uzar.
- ElevenLabs kredisi bitince 10:00 slotu durur.

## 2. Para / kredi
- Namiq'in kartından **bir kuruş bile** çıkmamalı.
- ElevenLabs SADECE ses için (10:00). ElevenLabs veya başka kredili araçla ASLA resim/video üretme (bir kez 406 kredi harcandı, Namiq çok kızdı).
- Ses metnini ÖNCEDEN hesapla; ElevenLabs sesini asla yeniden üretme.

## 3. İçerik kuralları
- Sadece Türkçe veya İngilizce. Asla Azerbaycanca.
- Komedi YOK, gerilim/korku YOK. Türler: içi ısıtan, aile, dostluk, merak, şaşırtıcı bilgi, umut, başarı, iyilik, korkutucu olmayan gizem-macera.
- Karanlık/siyah ekranda ışık halkası içinde karakter ASLA.
- Herkese hitap eden konular (kız, erkek, çocuk, yetişkin, yaşlı). Hedef: yüz binlerce / milyonlarca izlenme; izleyici sonuna kadar izlesin.
- Ana karakter: 12:00 İngilizce kız; 13:00 İngilizce erkek; aile dizisi ve Glow Up oğlan; öğretici videoda serbest.
- Konu seçmeden önce YouTube'da şu an çok izlenen Shorts temalarına bak (tubealfred); kopyalama yok, özgün hikaye.

## 4. Görsel stil
- **29 Kas 13:45 — EN YENİ, ZORUNLU:** `prompts/mandatory_video_rules.md` (görüntü anlatılanı birebir göstermeli, 6 animasyon skill'i `animation-skills/`, sinematik kamera, tutarlı karakterler, kültüre uygun kıyafet) + `prompts/style_2d_cartoon.md` (2D düz çizgi film, kalın siyah çizgiler, sıcak turuncu-sarı ışık, yuvarlak kafalı ama kıyafetli karakterler, detaylı odalar, 3D yok). Aşağıdaki eski stil maddeleriyle çelişirse bunlar geçerli.
- Namiq'in iki prompt'u HER videoda: `prompts/studio_prompt.md` (stilize 3D çizgi film stickman stüdyosu) ve `prompts/cinematic_effects.md` (dinamik kamera, vurgu, zoom, efektler).
- Stickman: siyah çubuk kollar/bacaklar, beyaz yuvarlak kafa, ifadeli yüz; kıyafet/saç/aksesuarla ayrışan karakterler.
- Seçilen stiller: **1, 2, 3 beğenildi; 4 (kıyafetli çizgi film) kötü**. `voices/choice.json`.
- Eski oda (tema "a") değiştirildi → yeni odalar "b" (yeşil, varsayılan) ve "c" (lavanta). Story json'da `"room": "b"`.
- Altyazı kelime kelime: söylenen kelime SARI, diğerleri beyaz, kalın, siyah kenar; karakterleri örtmez.
- 9:16, 1080x1920. Kanca ilk 1–3 sn, "Merhaba bu videoda" girişi yok, ölü sessizlik yok, her 3–5 sn görsel değişim.
- Duygular güçlü: ağlama = mavi gözyaşı, utanma = kırmızı yüz, mutlu = büyük ağız.
- Stil referansı: `docs/reference/stil_referans_ricksclips.jpg`; eski usta brief: `docs/reference/master_upgrade_brief.txt`.

## 5. Ses
- Türkçe ücretsiz: Voice Studio "Ses 1" (net, boğuk değil — Namiq boğuk sesi sevmedi).
- İngilizce: Namiq 4 sesten **1 (kız) ve 3 (erkek)** seçti → `en_kiz1`, `en_erkek1`.
- 54'lük ses paketi (`docs/reference/ses_paketi_54.zip`; kullanılabilen 28 ses `sfx/`). Kullanma: 11,12,14,17,18,22,23,25,27,29,30,31,33,34,36,37,38,40-44,50-52,54. 13/46 uyanma/hatırlama, 48 zafer, 39 sahne geçişi kısık, 24 sadece 0,7–1,0 sn, 26 sadece ilk 0,6 sn.

## 6. Yükleme (Uplika → YouTube)
- Hesap conn_df0ecee8e8850c6f. private + publishAt + containsSyntheticMedia true; madeForKids ASLA.
- Başlık ≤70 karakter, anahtar kelime başta (SEO), "(Bölüm N)/(Part N)"; açıklamada AI etiketi + önceki bölüm linki; 3–5 hashtag, 8–15 etiket.
- update_post'ta options.youtube TAM gönderilir.

## 7. Yorumlar ve analiz
- 07:00–24:00 her saat yeni yorumlara MUTLAKA cevap; kibar, yorumun dilinde. Bildirim yok.
- Her 3 saatte izlenme analizi (günde 8): tablo `analytics/retention.csv`, düşüş saniyeleri + nedenleri, düzeltmeler hafızaya. Bildirim yok.
- Bulunan kurallar: 4–12 sn arası "önceki bölümde"/geçmişe dönüş/isim-yaş tanıtımı YOK; TTS'e sadece konuşulan metin; 1. satır somut problem; her cümlede yeni olay; like/abone çağrısıyla bitirme; 4. bölümler çok az izleniyor.

## 8. GitHub (hesabın kapanmaması için hafif kullanım)
- Depo: mrreza001-debug/namigx-video (eski bsnamiq2010-coder kapandı).
- Günün bütün videoları TEK push ile (`jobs/run.txt`), render sıralı (max-parallel 1). Gereksiz test yok. Bir video en fazla 2 kez yeniden render. 2 günden eski release'ler her gece silinir (`cleanup.yml`). Analiz günde en fazla 1 commit.

## 9. Araçlar ve linkler (Namiq'in gönderdikleri)
- Bağlantılar: Uplika, Composio (YouTube), ElevenLabs (Starter ~30k karakter/ay), Vercel, Claude in Chrome.
- Voice Studio: github.com/debpalash/voicestudio · Stickman Video Director: github.com/kaomei/stickman-video-director (B Code Engine).
- 9 ücretsiz uygulama (`docs/reference/9_ucretsiz_uygulama.jpg`): ComfyUI, VoiceStudio, OpenSEO, AppFlowy, OpenWhispr, OpenProject, Cal.diy, Chatwoot, Cap.
- Diğer linkler: github.com/Leonxlnx/earshot, github.com/lemomo-ai/lemo-opuscar, github.com/feitangyuan/onetake, github.com/pyang5166/gbro-collage-broll, github.com/JohnHeibel/ClaudeAnimationBase, github.com/heygen-com/hyperframes, github.com/multica-ai/andrej-karpathy-skills, github.com/obra/superpowers, github.com/mattpocock/skills, github.com/affaan-m/everything-claude-code, github.com/nextlevelbuilder/ui-ux-pro-max-skill, vercel-labs/skills (find-skills).
- CLI: FFmpeg, Faster Whisper, Playwright, Auto-Editor, uv. 100 depoluk kaynak listesi: `RESOURCES.md`.
