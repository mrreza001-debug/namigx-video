> DURDURULDU (Namiq 29 Kasım): Kaan dizisi devam etmeyecek, 2. bölüm yok.

# 20 bölümlük aile dizisi — ana karakter OĞLAN "Kaan" (her gün 11:00, Türkçe, her bölüm 2:00-2:30)
Namiq'in çerçevesi (28 Kas 19:36, düzeltme 29 Kas 02:52): Ece (kız) versiyonu İPTAL; ana karakter avara oğlan. 29 Kas = bölüm 1 (kaan01); bölüm N = 28 Kas + N gün. İzleyici isterse 35-40 bölüme uzar.
STİL: stickman (siyah çubuk kollar/bacaklar, beyaz yuvarlak kafa). Karakter görünümleri: series/aile20_looks.json (HER bölümde AYNEN kullan). Story id: kaan01 ... kaan20.

## Aile (5 kişi)
- Kaan (16, OĞLAN, ana karakter ve anlatıcı): çok avara, mahallenin kötü çocuğu. Sabah kahvaltıda annesine söylenir ("tuzu yok"), yemez, çıkar gider. Okulda derse katılmaz, kızların saçını çeker, öğretmenler her gün azarlar, hep telefonda. Evde dedesinin sigarasını gizlice alıp içer.
- Baba (Murat): her gün işe gider, gelir, yer, yatar; çok yorgun ama yorgunluğunu kimseye belli etmez.
- Anne (Elif): 05:00'te kalkar, Kaan'ın yemeğini pişirir, giyinir, eşiyle kahvaltı eder, işe gider; 21:00-22:00'de dönerler, yer, yatarlar, konuşmazlar (NPC gibi), ama yorgunluğu belli etmezler.
- Dede (Hasan): evde TV izler, koyunları otlatır, koyun keser, arkadaşlarıyla tavla oynar.
- Nine (Fatma): başka evlere gider, 4-5 nineyle sohbet eder.
- Tetikleyici: TV bir akşam kendiliğinden açılır ve bir film gösterir (Kaan'ın göremediği gerçekler / geleceği). Değişim böyle başlar.

## Bölüm planı (iyileşme 3. bölümde başlar ve her bölüm biraz artar)
1. Ailenin bir günü + Kaan'ın avaralığı; gece dedesinin sigarası; TV kendiliğinden açılır. (kanca: "Televizyon kendiliğinden açıldı ve ekranda ben vardım")
2. TV'deki film: annesinin 05:00'i, babasının işte yorgunluğu. Kaan alay eder ama uyuyamaz.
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
13. Dedesi hastalanır; Kaan ona bakar, koyunları o otlatır.
14. Hafta sonu iş bulur; ilk parasıyla annesine hediye alır.
15. Üniversite sınavına hazırlık; zor günler.
16. ÜNİVERSİTEYE KABUL edilir.
17. Üniversite hayatı; gelecekteki eşiyle tanışır.
18. EVLENİR.
19. Baba olur; kendi babası gibi yorgun döner ama belli etmez; ailesini anlar.
20. DEDE olur; torunu (oğlan) tıpkı kendi çocukluğu gibi avaradır; bir akşam TV kendiliğinden açılır (döngü).

## Kurallar
- Her bölüm: kanca (ilk 2-3 sn), "önceki bölümde" en fazla 3 sn (kancadan sonra), her satırda sahne/kamera değişimi, sonda bir sonraki bölüme merak ("Yarın 11:00'de yeni bölüm").
- Metin 2.200-2.600 karakter (VoxCPM2 ≈ 18 karakter/sn → 2:00-2:30). Setler: home, school, street.

## Karakter sesleri (Namiq 29 Kas 02:52 — sesleri Claude seçer)
- Story: "voice_engine":"voicestudio","vs_voice":"kaan" (anlatıcı = Kaan, birinci ağızdan).
- Diyalog satırlarında satıra "vs_voice": baba "aile_baba" ve anne "aile_anne" (yorgun), dede "aile_dede" ve nine "aile_nine" (yaşlı), öğretmen "ogretmen" (güzel kadın sesi), sınıf arkadaşları "sinif_kiz" ve "sinif_erkek" (çocuk sesleri), ileriki bölümlerde genç erkekler "genc_erkek".
- Diyalog satırı = SADECE o karakterin söylediği cümle (isim/duygu notu yazma). Her bölümde 4-8 kısa diyalog satırı; geri kalanı Kaan anlatır.
- Sesler ilk render'da VoxCPM2 ile tasarlanır ve voices/<anahtar>.wav olarak depoya kaydedilir; sonraki bölümler aynı sesi klonlar.
