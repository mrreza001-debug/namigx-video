# "Ece" — 20 bölümlük aile dizisi (GÜNDE 1 BÖLÜM, her gün 11:00; her bölüm 2:00-2:30; Voice Studio Ses 1)
Namiq'in çerçevesi (2026-11-28). 29 Kas: bölüm 1 (11:30) + bölüm 2 (18:30) yayınlandı. 30 Kas'tan itibaren günde 1 bölüm saat 11:00'de: bölüm N = 27 Kas + N gün (30 Kas = bölüm 3). İzleyici isterse 35-40 bölüme uzar.
STİL: stickman (siyah çubuk kollar/bacaklar, beyaz yuvarlak kafa). Ses: Ses 1 (vs_voice "ses1"). Karakter görünümleri: series/aile20_looks.json (HER bölümde AYNEN kullan). Story id: aile01 ... aile20.

## Aile (5 kişi)
- Ece (16, KIZ, ana karakter): çok avara. Sabah kahvaltıda annesine söylenir ("tuzu yok"), yemez, çıkar gider. Okulda derse katılmaz, sınıf arkadaşlarının saçını çeker, öğretmenler her gün azarlar, hep telefonda. Evde dedesinin sigarasını gizlice alıp içer.
- Baba (Murat): her gün işe gider, gelir, yer, yatar; çok yorgun ama yorgunluğunu kimseye belli etmez.
- Anne (Elif): 05:00'te kalkar, Ece'nin yemeğini pişirir, giyinir, eşiyle kahvaltı eder, işe gider; 21:00-22:00'de dönerler, yer, yatarlar, konuşmazlar (NPC gibi), ama yorgunluğu belli etmezler.
- Dede (Hasan): evde TV izler, koyunları otlatır, koyun keser, arkadaşlarıyla tavla oynar.
- Nine (Fatma): başka evlere gider, 4-5 nineyle sohbet eder.
- Tetikleyici: TV bir akşam kendiliğinden açılır ve bir film gösterir (Ece'nin göremediği gerçekler / geleceği). Değişim böyle başlar.

## Bölüm planı (iyileşme 3. bölümde başlar ve her bölüm biraz artar)
1. Ailenin bir günü + Ece'nin avaralığı; gece dedesinin sigarası; TV kendiliğinden açılır. (kanca: "Televizyon kendiliğinden açıldı ve ekranda ben vardım")
2. TV'deki film: annesinin 05:00'i, babasının işte yorgunluğu. Ece alay eder ama uyuyamaz.
3. İlk küçük iyilik (ve bunu üzüne vurmaya başlar): kahvaltıyı yer, "tuzu yok" demez; okulda bir arkadaşına yardım eder.
4. Sigarayı bırakmaya çalışır; dedesi eksik sigaraları fark eder; itiraf.
5. Okulda saçını çektiği arkadaşlarından özür diler; arkadaşları dalga geçer.
6. Dedesiyle koyunlara gider; sabrı öğrenir; tavla dersi.
7. Ninesinin anlattığı eski günler; ailenin fedakârlıkları.
8. ÖĞRETMENLER ONU ÖVER; sabah annesine nazik davranır ve ona SARILIR.
9. Gece ders çalışırken babası onu görür; baba-oğul ilk gerçek konuşma.
10. Eski arkadaşları geri çeker; neredeyse geri döner, TV yine açılır.
11. Sınav stresi; aile birlikte destek olur.
12. SUMMATİVLERDEN 100 PUAN alır.
13. Dedesi hastalanır; Ece ona bakar, koyunları o otlatır.
14. Hafta sonu iş bulur; ilk parasıyla annesine hediye alır.
15. Üniversite sınavına hazırlık; zor günler.
16. ÜNİVERSİTEYE KABUL edilir.
17. Üniversite hayatı; gelecekteki eşiyle tanışır.
18. EVLENİR.
19. Anne olur; kendi annesi gibi yorgun döner ama belli etmez; ailesini anlar.
20. NİNE olur; torunu (kız) tıpkı kendi çocukluğu gibi avaradır; bir akşam TV kendiliğinden açılır (döngü).

## Kurallar
- Her bölüm: kanca (ilk 2-3 sn), "önceki bölümde" en fazla 3 sn (kancadan sonra), her satırda sahne/kamera değişimi, sonda bir sonraki bölüme merak ("Yarın 11:00'de yeni bölüm").
- Metin 2.200-2.600 karakter (VoxCPM2 ≈ 18 karakter/sn → 2:00-2:30). Setler: home, school, street.

## Karakter sesleri (Namiq 29 Kas 02:47 — sesleri Claude seçer, Namiq'e sorulmaz)
- Ece (anlatıcı + kendi replikleri): "ses1" (story vs_voice).
- Diyalog satırlarında satıra "vs_voice" ekle: baba "ece_baba" (yorgun), anne "ece_anne" (yorgun), dede "ece_dede" (yaşlı, kalın, sıcak), nine "ece_nine" (yaşlı, biraz kalın), genç erkekler (sınıf arkadaşı, ileride eşi) "ece_genc_erkek" (doğal, güzel erkek sesi).
- Diyalog satırı = SADECE o karakterin söylediği cümle (isim/duygu notu yazma). Her bölümde 3-6 kısa diyalog satırı; geri kalanı Ece anlatır.
- Bu sesler render sırasında VoxCPM2 ile tasarlanır (voices/narrator.json "instruct"+"seed"), sonra bütün bölüm boyunca aynı ses klonlanır.
