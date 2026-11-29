# Günlük plan — 30 Kasım 2026'dan itibaren (Namiq 29 Kasım 14:59 mesajı)

Üretim: 00:00–09:00 (Bakü) arası, her video ayrı, aralarda ~1,5 saat. Hepsi mult motoru, 4K (2160x3840), parlak 2D çizgi film.
TÜM videolar bir şey ÖĞRETİR. Ekranda ne anlatılıyorsa O görünür (uçak deniyorsa uçak).

| Yayın | Üretim | Dil / ses | Konu |
|---|---|---|---|
| 10:00 | 06:00 | TR — ElevenLabs Emin (eleven_v4) | Ünlü yapılar nasıl yapıldı → series/yapilar.md (~20 gün, kredi ~20 video) |
| 11:00 | 00:00 | TR — VoiceStudio ses1 | 81 İl 81 Yemek → series/81il81yemek.md (tarih + son 15 sn yapılışı) |
| 12:00 | 02:00 | EN — VoiceStudio en_erkek1 (erkek) | PARA KAZANMA PARODİSİ (kurgu, abartılı) → series/en_money_parody.md; 30 Kas = src/story/huss1.json (HAZIR) |
| 13:00 | 04:00 | EN — VoiceStudio en_erkek1 (erkek) | Bir şeyin tarihi → series/en_history.md |

DURDURULDU: Kaan 20 bölüm dizisi (aile20) — 2. bölüm YOK. glowup10 ve lily/jar devamları iptal. Kız sesi (en_kiz1) kullanılmıyor.

## Zorunlu görsel kurallar
- Karakterler: BLOK stil (Roblox-benzeri ama ORİJİNAL; logo/marka yok) → `mult/lib.js blocky()`; story'de `"charStyle": "block"` (varsayılan). Yaşlılar yaşlı görünsün (`age:"old"`, gri saç, bıyık, kasket, hırka). Anlamsız kol kaldırma YOK: poz konuşmaya uysun (talk/explain/point/think), cheer sadece gerçek sevinçte.
- Altyazı: kelimeler BEYAZ, o an söylenen kelime SİYAH, aralarında boşluk (player.js hallediyor).
- HUSS!: karakter bir eşya/para aldığında hızlı "HUSS!" sesi (sfx 70). Otomatik: sahnede yeni holdR/holdL belirdiğinde; elle: satıra `"grab": 0.3`.
- Müzik yok (rüzgar/hüzünlü fon YASAK). Karanlık ekran yok, korku/gerilim yok, komedi yok.
- Kanca 1–3 sn, 4–12 sn arası özet yok, like/abone çağrısı yok.
- Gerçek kişiler (Trump vb.): sadece doğrulanmış olgular, karikatür/alay yok, iftira yok. Marka logoları çizilmez, sadece isim yazılır.

## 29 Kasım 15:12 ek kurallar
- Karakter motoru: mult/rbx.js (referans: docs/reference/rbx/karakter_referans.jpg). 18 ifade, ~40 poz, görünüm view: 3q/front/side/back, vücut tipi build: kid/teen/adult/tall/heavy/slim/old. Yatan karakter: actor "rot": -90 ve z > yatak.
- Boğaz/köprü: bg "bosphorus" (bgOpt: dig, flood, sink, build) — alt yarı cam gibi toprak kesiti, tünel denize girer.
- McDonald's: bg "burgerExt"/"burgerIn" (bgOpt.name = "McDonald's"; logo/kemer ÇİZİLMEZ, isim düz yazı) + prop "bagRain" (her paket kapanınca HUSS yazısı + ses 72 otomatik).
- HUSS sesleri: 72 = tek hızlı HUSS (2x), 71 = 2-3 sn art arda huss-huss-huss serisi, 70 = normal.
- Kamera: cam.center [x,y] sabit nokta; [[x,y],[x,y]] kaydırma. Sahne dışı gösterilmez (otomatik sınır).

## 29 Kasım 22:10 ek kurallar
- Videolar 60 fps (4K). (YouTube en fazla 60 fps oynatıyor; 90 fps yüklense de 60'a düşer.)
- HUSS sesi = SADECE Namiq'in seçtiği myinstants "huss huss huss!" sesi (depoda): 75 tek huss (para/eşya alma, paket kapatma — otomatik), 76 üçlü, 77 tam seri. Benim sentetik seslerimi (70-72) kullanma.
- AŞK / romantik anlarda (biri birine aşık olunca, kalp, utangaç bakış) sfx 74 "romanceeeee" kullan: satıra "sfx": ["74"].
- Arka fon sesi: sfx 78 (Namiq'in Instagram'dan seçtiği ses, konuşması silinmiş). 12:00 para parodilerinde story'ye "bed": {"id": "78", "vol": 0.16} koy — videonun altında kısık, döngüyle çalar (huss1'de var). Diğer videolarda gerekirse kullan; anlatımı bastırmasın.

## 29 Kasım 22:47 — ZORUNLU SESLER (Namiq: "bütün videolarda mütləq")
HER videoda üçü de olacak:
1. HUSS (75 tek / 76 üçlü / 77 seri) — en az bir anlamlı an (para/eşya alma, paket, hızlı hareket). Senaryoda yoksa sfx_mix.py 2. satıra otomatik ekler.
2. ROMANCE (74) — en az bir an: aşk/hayranlık/"vay be ne güzel" anı (yapı videosunda bitmiş köprüye hayranlık, yemekte yemeğe aşık olma gibi). Yoksa sondan bir önceki satıra otomatik eklenir.
3. ARKA FON (78) — tüm videonun altında kısık döngü (varsayılan vol 0.14; story "bed" ile değiştirilebilir). Otomatik.
Otomatik ekleme sadece güvenlik ağı: senaryo yazarken bu anları BİLEREK yerleştir.
- (22:49) Tek HUSS = Namiq'in sesinin ilk ~0,9 sn'si (sfx 75, baştaki sessizlik kırpıldı). Sesler rastgele değil, ekrandaki olayla TAM aynı anda: tık/çık anı, bir şey alınınca, biri bir şey söyleyince.

## 29 Kasım 23:36 — YENİ ANLATICI SESLERİ (Namiq seçti: "ince" versiyonlar)
- Türkçe VoiceStudio videoları (11:00): "vs_voice": "tr_huss"  (eski ses1 yerine)
- İngilizce videolar (12:00, 13:00): "vs_voice": "en_huss", "vs_lang": "en"  (eski en_erkek1 yerine)
- "ince" efekti (perde ×1,33, biraz hızlı) voices/narrator.json "post" alanıyla otomatik uygulanır.
- 10:00 ElevenLabs Emin olarak kalır (krediler bitene kadar); kredi biterse tr_huss.
