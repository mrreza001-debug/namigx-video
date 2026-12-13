# id, style, text
A='calm warm storytelling, natural'
LONG = [
 # birth
 ('b1','calm, intimate, slightly amazed','Ben Deniz. Şu an doğuyorum.'),
 ('b2','playful, warm','Ağlıyorum, bağırıyorum. Neyse ki ağlamak bedava.'),
 ('b3','puzzled, suspenseful','Hemşire beni kucağına alıyor, sonra bileğime bakıp donup kalıyor.'),
 ('b4','mysterious, slow','Bileğimde parlayan bir sayı var. Yüz.'),
 ('b5','serious, grave','Doktor gözlüğünü çıkarıyor. Bu çocuk ömrü boyunca sadece yüz kelime söyleyebilecek, diyor.'),
 ('b6','worried, soft','Annem susuyor. Babam susuyor. Sanki onlar da tasarrufa başlıyor.'),
 # first word
 ('c1','cheerful, light','Bir yaşındayım. Salonun ortasında oturuyorum, herkes başıma toplanmış.'),
 ('c2','excited, coaxing, sweet','Annem eğiliyor. Anne de oğlum, anne!'),
 ('c3','excited, competitive','Babam onu itiyor. Baba de aslanım, baba!'),
 ('c4','playful, suspenseful','İkisine de uzun uzun bakıyorum. Ağzımı açıyorum.'),
 ('c5','cute, clear','Dede.'),
 ('c6','amused, warm','Dedem sevinçten ağlıyor. Annemle babam iki gün benimle konuşmuyor. Sayı artık doksan dokuz.'),
 # toy
 ('d1','curious, childlike','Beş yaşındayım. Oyuncakçının camında kırmızı bir araba görüyorum.'),
 ('d2','eager','Parmağımla gösteriyorum. Annem başını sallıyor, anladım diyor.'),
 ('d3','flat, disappointed, funny','Ve bana kırmızı çorap alıyor.'),
 # school
 ('e1','nervous','Yedi yaşındayım, okulun ilk günü. Öğretmen soruyor: Adın ne, yavrum?'),
 ('e2','clever, confident','Kalemi alıp kâğıda adımı yazıyorum. Kurnazım ya, konuşmuyorum.'),
 ('e3','shocked','Bileğime bir bakıyorum, doksan sekiz. Yazmak da sayılıyormuş!'),
 # bully
 ('f1','tense','On yaşındayım. Sınıfın en iri çocuğu çantamı kapıyor.'),
 ('f2','angry, restrained','İçimden ona söyleyecek en az elli kelime geçiyor. Hepsini yutuyorum.'),
 ('f3','low, firm, very calm','Gözlerinin içine bakıp tek bir şey söylüyorum. Benim.'),
 ('f4','amazed, relieved','Çocuk öyle şaşırıyor ki çantayı geri veriyor. Doksan yedi.'),
 # elif
 ('g1','bright, nostalgic','On üç yaşındayım. Parkta, yanıma Elif oturuyor. Hiç susmayan bir kız.'),
 ('g2','lively, fast, girlish chatter','Ben çayı şekersiz içerim, diyor. Korkunca da şarkı söylerim, sen hiç korkar mısın?'),
 ('g3','gentle','Omuz silkiyorum. O gülüyor, gülerken burnu kırışıyor.'),
 ('g5','warm, amused, flowing','O anlatıyor, ben dinliyorum. Kedisini, okulunu, annesinin böreğini. Akşam oluyor, hâlâ anlatıyor.'),
 ('g4','soft, touched','Sonra birden duruyor. Beni sonuna kadar dinleyen tek insan sensin, diyor.'),
 # dolmus
 ('h1','conversational, amused','On sekiz yaşındayım. Dolmuştayım, evimin sokağı geliyor.'),
 ('h2','thinking, counting, hesitant','Müsait bir yerde inecek var. Tam beş kelime. Beş kelime!'),
 ('h3','stubborn, comic','Dudaklarımı kilitliyorum. Biri nasıl olsa inecek.'),
 ('h4','deadpan, tired','Kimse inmiyor. Son durakta, kırk kilometre ötede iniyorum.'),
 ('h5','exhausted, funny','Eve sabaha karşı yürüyerek varıyorum. Ama sayım duruyor: doksan yedi.'),
 ('h6','conversational, casual','Yirmi yaşındayım. Kasadaki adam soruyor: Poşet ister misin?'),
 ('h7','comic, deadpan','Başımı sallıyorum. Yanlış sallamışım ki eve on iki poşetle dönüyorum.'),
 # sleep talk
 ('i1','cozy, sleepy, quiet','Yirmi beş yaşındayım. O gece yorgun argın uyuyorum.'),
 ('i2','morning, lazy then alarmed','Sabah gözümü açıp bileğime bakıyorum. Elli bir.'),
 ('i3','panicked','Nasıl yani? Kırk altı kelimem nereye gitti?'),
 ('i4','embarrassed, comic','Ev arkadaşım kayıttan dinletiyor. Uykumda patronla kavga etmişim. Hem de çok güzel kavga etmişim.'),
 # terminal
 ('j1','serious, heavy','Otuz yaşındayım. Elif bir mesaj gönderiyor: Bu akşam başka şehre taşınıyorum. Gel, vedalaşalım.'),
 ('j2','determined, hopeful','Otogara koşuyorum. Kafamda kırk kelimelik bir konuşma var. Bir haftadır ezberliyorum.'),
 ('j3','concerned','Kapıda küçük bir çocuk hıçkıra hıçkıra ağlıyor. Kalabalık yanından geçip gidiyor.'),
 ('j4','hesitant, inner struggle','Bileğime bakıyorum. Elli bir. Sonra çocuğa bakıyorum.'),
 ('j5','very gentle, soothing','Diz çöküyorum. Korkma. Annen nerede?'),
 ('j6','loud, calling out','Bilmiyor. Ayağa kalkıp bütün gücümle bağırıyorum: Bu çocuğun annesi nerede?'),
 ('j7','warm, kind','Bir kadın koşup geliyor, çocuğuna sarılıyor, bana teşekkür ediyor. Rica ederim, diyorum.'),
 ('j8','alarmed, urgent','Saate bakıyorum. Elif’in otobüsü perondan çıkıyor!'),
 ('j9','shouting, breathless, running','Peşinden koşuyorum. Durun!'),
 ('j10','grumpy old man, annoyed','Şoför camı indiriyor. Ne var be kardeşim, yol kapalı mı?'),
 ('j11','pleading, breathless','Lütfen durun, çok önemli.'),
 ('j12','grumpy but curious','Şoför çekirdek çitliyor. Önemliymiş. Anlat bakalım, niye önemli?'),
 ('j13','desperate, emotional','İçeride sevdiğim kadın var. Bir kere dinlesin yeter. Ne olur kapıyı açın.'),
 ('j14','soft, moved','Şoför çekirdeği bırakıyor. Kapı tıslayarak açılıyor.'),
 # confession
 ('k1','astonished, soft','Elif iniyor. Gözleri kocaman. Sen konuşuyorsun, diyor.'),
 ('k2','nervous, quiet','Bileğimde yirmi beş yazıyor. Kırk kelimelik konuşma artık sığmıyor.'),
 ('k3','tender, slow, heartfelt','Elif. Yıllardır seni dinliyorum.'),
 ('k4','tender, smiling, slow','Çayını şekersiz içersin. Korkunca şarkı söylersin. Gülerken burnun kırışır.'),
 ('k5','vulnerable, hopeful','Gitme demeyeceğim. Ama nereye gidersen, ben de seninle geleyim mi?'),
 ('k6','hushed, suspenseful','Elif susuyor. Hayatında ilk kez bu kadar uzun susuyor.'),
 ('k7','teary, playful, soft','Sonra diyor ki: Bir şartla. Bana seni seviyorum de.'),
 ('k8','very tense, whisper','Bileğime bakıyorum. İki.'),
 ('k9','deeply emotional, slow, warm','Seni seviyorum.'),
 ('k10','quiet, peaceful','Sayı sıfır oluyor. Elif bavulunu otobüsten indiriyor.'),
 ('k11','light, happy','Artık tek kelimem yok. Ama dert değil, Elif ikimize de yetecek kadar konuşuyor.'),
 ('k12','playful, warm','O anlatıyor, ben gözlerimle cevap veriyorum. Kavgalarımız bile çok kısa sürüyor.'),
 # epilogue
 ('m1','warm, calm','Üç yıl sonra bir hastane odasındayım. Kızımız doğuyor.'),
 ('m2','tense, quiet','Hemşire onun minicik bileğine bakıyor. Yüz, diyor.'),
 ('m3','calm, tender','Elif elimi sıkıyor. Ben bir şey söyleyemiyorum, sadece onu öpüyorum.'),
 ('m4','cheerful, playful','Kızım bir yaşında. Salonun ortasında oturuyor, herkes başında.'),
 ('m5','excited, coaxing','Elif eğiliyor. Anne de kızım, anne!'),
 ('m6','playful, suspenseful','Kızım annesine bakıyor. Dedeye bakıyor. Sonra uzun uzun bana bakıyor.'),
 ('m7','tiny sweet voice, slow','Baba.'),
 ('m8','moved, tearful smile','Sayı doksan dokuz oluyor. İlk kelimesini, hiç cevap veremeyecek birine harcıyor.'),
 ('m9','soft laugh through tears','Gözlerim doluyor. Ağlamak hâlâ bedava.'),
]
SHORTX = [
 ('s1','calm, intimate','Ben Deniz. Doğduğum gün bileğimde bir sayı parlıyor. Yüz. Ömrüm boyunca sadece yüz kelimem var.'),
 ('s2','shocked then comic','Yirmi beş yaşında bir sabah bileğime bakıyorum: elli bir! Meğer uykumda patronla kavga etmişim.'),
 ('s3','tense, urgent','Saate bakıyorum. Elif’in otobüsü perondan çıkıyor! Peşinden koşuyorum. Durun!'),
 ('s4','nervous, quiet','Elif iniyor. Sen konuşuyorsun, diyor. Bileğime bakıyorum, kelimelerim azalıyor.'),
 ('s5','warm, calm','Üç yıl sonra kızımız doğuyor. Onun bileğinde de yüz yazıyor.'),
]
SHORT = ['s1','c1','c2','c3','c5','c6','h1','h2','h4','s2','j1','j3','j5','j6','j7','s3','j11','j13','s4','k3','k4','k5','k7','k8','k9','k10','s5','m6','m7','m8','m9']
# extra short: iron
IRON = [
 ('n1','curious, suspenseful','Sabah uyanıyorsun. Dünyada bir gram bile demir kalmamış.'),
 ('n2','surprised, comic','Yataktan doğrulur doğrulmaz karyola çöküyor. Bütün çivileri gitmiş.'),
 ('n3','confused','Kapıya koşuyorsun. Menteşeler yok, kapı elinde kalıyor.'),
 ('n4','amazed','Sokakta arabalar ezilmiş kâğıt gibi yere yayılmış. Tramvayın rayları bile yok.'),
 ('n5','worried','Karşıdaki köprünün çelik halatları kaybolmuş. Vapur iskelesinde herkes kalakalmış.'),
 ('n6','playful, frustrated','Kahvaltı edeyim diyorsun. Bıçak yok, ocak yok, buzdolabı yok.'),
 ('n7','thoughtful, slow','Terzi iğnesini, berber makasını, marangoz çekicini arıyor.'),
 ('n8','mysterious','Kuyumcunun önünde upuzun bir kuyruk var. Ama kimse altın almıyor.'),
 ('n9','curious','En öndeki teyze, bileğindeki altın bileziği çıkarıyor.'),
 ('n10','earnest, pleading','Ustaya uzatıp fısıldıyor: Evladım, bunu al. Bana bir tek çivi ver.'),
]
