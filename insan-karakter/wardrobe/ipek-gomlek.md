# Örnek: ipek gömlek (erkek)

- **Kumaş:** %100 dut ipeği, 19 momme charmeuse.
- **Görünüm:** Anizotropik parlaklık. Çözgü yönünde uzun, atkı yönünde kısa bir parlama yayı olur. Işık açısı değiştikçe ton 1–2 kademe kayar. Gerçek ipekte yüzey hem parlak hem kısmen mat görünür; plastik gibi tek tip parlamaz.
  - Render ayarları (three.js / Blender Principled): `sheen 0.8`, `sheenRoughness 0.35`, `anisotropy 0.6`, iplik yönünde ince çizgili normal harita.
- **Dikiş:**
  - Omuz dikişi akromiyonun 1 cm gerisinde.
  - Yaka bandı iç astarlı (tela).
  - Manşet 6,5 cm, 2 düğmeli.
  - Pat 3,2 cm.
  - Dikiş yoğunluğu 7 ilmek/cm.
- **Düğme:**
  - 7 adet sedef, 11 mm.
  - Aralık 8,5 cm; ilk düğme yakadan 6 cm aşağıda.
  - İplik çapraz (X) dikişle tutturulmuş.
  - İlikler 13 mm.
  - İlik çevresinde gerilim kırışığı: göğüste 2–3 mm.
- **Hareket (simülasyon parametreleri):** İpek düşük eğilme sertliğine sahiptir; dökümlü ve gecikmeli dalgalanır.
  - Blender Cloth: `quality 12`, `mass 0.15 kg/m²`, `tension 5`, `bending 0.05`, `air damping 1.5`.
  - Dirsek bükülünce iç kolda 3–5 ince kırışık açılıp kapanır.
