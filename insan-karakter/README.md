# İnsan Karakter Sistemi (aşama 1)

Gerçek insan anatomisine dayanan 3D erkek ve kadın karakter. Temel gövde ağı MakeHuman topluluğunun CC0 lisanslı anatomik ağıdır (13.886 köşe, 125 eklem merkezi); kafa küre, kol silindir değildir.

| Karakter | Boy | Kilo | VKİ | Beden | Saç |
|---|---|---|---|---|---|
| Erkek | 1,80 m | 75 kg | 23,1 | geniş omuz/göğüs, güçlü bacak, normal karın | kıvırcık mullet |
| Kadın | 1,50 m | 50 kg | 22,2 | jinoid yağ dağılımı: dolgun göğüs, kalça ve basen, düz karın | taranmış uzun saç |

## Klasörler
- `scripts/build_body.py`: MakeHuman taban ağına cinsiyet, yaş, kas, kilo, göğüs, kalça ve basen hedeflerini uygular, boya ölçekler ve `character/<ad>.json` yazar.
- `scripts/skeleton206.py`: Erişkin iskeletinin 206 kemiğini (Wikipedia listesi) eklem merkezlerine yerleştirir: 22 kafatası, 6 orta kulak, 1 dil kemiği, 26 omurga, 25 göğüs kafesi, 64 üst ekstremite, 62 alt ekstremite. Çıktı: `character/<ad>_skeleton.json`.
- `scripts/shoot.mjs`: Görüntüleyiciden test kareleri alır.
- `viewer/index.html`: three.js görüntüleyici. Beden / röntgen / 206 kemik modları var; kemiğin üstüne gelince adı görünür.
- `research/`: kaynaklar. `wardrobe/`, `timepieces/`, `emotions-100/`: ilk örnekler.

## Çalıştırma
```
git clone --depth 1 --filter=blob:none --sparse https://github.com/makehumancommunity/makehuman.git /tmp/mh
cd /tmp/mh && git sparse-checkout set makehuman/data/3dobjs makehuman/data/targets
python3 scripts/build_body.py && python3 scripts/skeleton206.py
cp character/*.json viewer/data/ && python3 -m http.server   # sonra /viewer/ açılır
```

## Dürüst durum
Hazır olanlar:
- Anatomik gövde, iki beden tipi
- 206 kemik
- Göz: sklera, iris lifleri, göz bebeği, kornea
- Kirpik ve tek tek kaş/saç telleri
- Gözenek normal haritası
- Cilt ton geçişleri: yanak ve dudak

Henüz yok:
- Göz kırpma, ağız senkronu, yürüyüş için iskelet bağlama (rig) ve animasyon
- Gerçek SSS cilt (yalnızca yaklaşık sheen ve kırmızımsı geçirgenlik ayarı var)
- Fiziksel kumaş simülasyonu (kıyafet şu an boyanmış yüzey)
- Saat modelleri
- 100 duygu sahnesi (3 tanesi hazır)

Bu ortamda GPU ve Blender yok; %99,9 fotogerçekçilik burada mümkün değil. Bir sonraki aşama: Blender + Rigify + Cycles ile aynı ağı rig'leyip render etmek.
