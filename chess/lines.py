# (name, moves SAN, {ply_index: (TR, EN)})  comment shows before that ply is played; arrow = that ply
L=[
("Vezir Gambiti","d4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3",{
 4:("Siyah c4 piyonunu aldı. Acele yok: e3 ile fil c4'ü geri almaya hazırlanır.","Black grabbed c4. No rush: e3 gets the bishop ready to win it back."),
 6:("Siyah piyonu b5 ile korursa: a4! b5 piyonunu sorgula.","If Black guards it with b5: a4! Challenge the b5 pawn."),
 10:("Uzun çapraz açıldı. Vezir f3'e: a8 kalesi savunmasız.","The long diagonal is open. Queen to f3: the a8 rook is hanging.")}),
("Şah Gambiti","e4 e5 f4 exf4 Nf3 d6 Bc4 Bg4 Bxf7+ Kxf7 Ne5+ dxe5 Qxg4",{
 2:("f4 piyonunu feda et, e5'i merkezden sök.","Offer the f4 pawn and pull e5 away from the center."),
 8:("Siyah fili g4'e getirdiyse: fil f7'yi alır, şah!","If Black's bishop lands on g4: bishop takes f7, check!"),
 10:("Şah f7'de. At e5'e şah çeker, vezirin yolu açılır.","King on f7. Knight to e5 with check, the queen's path opens."),
 12:("Vezir g4'teki fili alır. Bir taş öndeyiz.","The queen takes the bishop on g4. We are a piece up.")}),
("Evans Gambiti","e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O Nge7 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+",{
 6:("Fil c5'teyse: b4! Piyonu ver, zaman kazan.","Bishop on c5? b4! Give the pawn, win time."),
 12:("Merkez açıldı. Önce rok, sonra saldırı.","The center is open. Castle first, then attack."),
 18:("At d5'e geldiyse: at f7'yi alır!","If the knight comes to d5: knight takes f7!"),
 20:("Vezir f3'e şah çeker, d5 atı da düşüyor.","Queen to f3 with check, and the d5 knight falls too.")}),
("Danimarka Gambiti","e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Nf6 e5 d5 exf6 dxc4 Qxd8+ Kxd8 fxg7",{
 4:("İki piyon ver: c3 ve b2. Karşılığında iki fil uçar.","Give two pawns: c3 and b2. In return both bishops fly."),
 10:("At f6'ya geldiyse: e5! At kaçamaz.","If the knight comes to f6: e5! It has nowhere to go."),
 14:("Vezirleri değiş, sonra g7'yi al: h8 kalesi düşüyor.","Trade queens, then take g7: the h8 rook falls.")}),
("Smith-Morra Gambiti","e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 g6 Bc4 Bg7 e5 Nxe5 Nxe5 Bxe5 Bxf7+ Kxf7 Qd5+ e6 Qxe5",{
 4:("Sicilyalı'ya karşı c3: piyonu ver, gelişmeyi al.","Against the Sicilian, c3: give the pawn, take development."),
 12:("Fil g7'deyse: e5! Siyah piyonu alırsa tuzak hazır.","If the bishop sits on g7: e5! If Black takes it, the trap is set."),
 16:("Fil f7'ye vurur, sonra vezir d5'e şah.","Bishop hits f7, then queen to d5 with check."),
 20:("Vezir e5'teki fili alır.","The queen takes the bishop on e5.")}),
("Budapeşte Gambiti","d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4 Nd3#",{
 3:("Siyah e5 piyonunu feda eder, at g4'e gelir.","Black gives the e5 pawn, the knight jumps to g4."),
 12:("Beyaz a3 ile fili kovarsa: at e5'i al!","If White chases the bishop with a3: take e5 with the knight!"),
 14:("Fili almak hata. At d3'e: boğmaca mat!","Taking the bishop is a mistake. Knight to d3: smothered mate!")}),
("Benko Gambiti","d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1",{
 5:("d5 kapalıysa: b5! Kanat piyonunu ver.","If d5 locks the center: b5! Give the wing pawn."),
 9:("Fil a6'ya: açık a ve b hatları siyahın.","Bishop to a6: the open a and b files belong to Black."),
 13:("e4 gelirse filleri değiş: beyaz artık rok yapamaz.","If e4 comes, trade bishops: White can no longer castle.")}),
("Englund Gambiti","d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#",{
 5:("Vezir e7'ye: e5 piyonuna baskı.","Queen to e7: pressure on the e5 pawn."),
 7:("Fil f4'e geldiyse: vezir b4'e şah!","If the bishop comes to f4: queen to b4, check!"),
 11:("Fil c3'e geldiyse: fil b4 ile bağla.","If the bishop goes to c3: pin it with bishop b4."),
 15:("Vezir c1: mat!","Queen to c1: checkmate!")}),
("Letonya Gambiti","e4 e5 Nf3 f5 Nxe5 Nc6 Qh5+ g6 Nxg6 Nf6 Qh4 hxg6 Qxh8",{
 4:("f5 ile karşı saldırı: beyaz e5'i alır.","f5 counterattacks: White takes e5."),
 6:("At c6 yaptıysa: vezir h5'e şah!","If the knight went to c6: queen to h5, check!"),
 8:("g6 ile kapattıysa: at g6'yı alır, h8 kalesini hedefler.","If g6 blocks: knight takes g6, eyeing the h8 rook."),
 12:("Siyah atı alırsa h hattı açılır: vezir h8'i alır.","If Black takes the knight, the h-file opens: queen takes h8.")}),
("Stafford Gambiti","e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#",{
 5:("Siyah e5'i bırakır, at c6'ya gelir.","Black leaves e5 and plays the knight to c6."),
 10:("Fil g5'e geldiyse: at e4'ü al, vezir gitsin!","If the bishop comes to g5: knight takes e4, let the queen go!"),
 13:("Fil f2'ye şah çeker...","The bishop checks on f2..."),
 15:("...ve fil g4: mat!","...and bishop to g4: checkmate!")}),
("Cadılar Bayramı Gambiti","e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5 Nxe5 d4 Ng6 e5 Ng8 Bc4 c6 Qf3 d6 Qxf7#",{
 6:("At e5'i alır! Bir taş feda, merkez bizim.","Knight takes e5! A piece sacrifice, the center is ours."),
 10:("At g6'ya kaçtıysa: e5, f6 atını geri yolla.","If the knight hides on g6: e5, push the f6 knight back."),
 14:("Fil c4 ve vezir f3: ikisi de f7'ye bakıyor.","Bishop c4 and queen f3: both aim at f7."),
 16:("Siyah d6 oynarsa: vezir f7'yi alır, mat!","If Black plays d6: queen takes f7, checkmate!")}),
("Blackmar-Diemer Gambiti","d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 Bf5 Ne5 e6 g4 Bg6 h4 Bd6 h5",{
 4:("e4 piyonunu ver, f3 ile hattı aç.","Give the e4 pawn, open lines with f3."),
 10:("Fil f5'e geldiyse: at e5, sonra g4!","If the bishop comes to f5: knight e5, then g4!"),
 14:("h4 ve h5: fil g6'da kapana kısıldı.","h4 and h5: the bishop on g6 is trapped.")}),
("Albin Karşı Gambiti","d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+",{
 3:("Siyah e5 ile karşı gambit: d4 piyonu çok güçlü.","Black strikes back with e5: the d4 pawn is a monster."),
 6:("Beyaz e3 oynarsa: fil b4'e şah!","If White plays e3: bishop to b4, check!"),
 10:("Fili alırsa: f2'ye şah!","If White takes the bishop: check on f2!"),
 13:("Piyon g1'de AT olur, şah! Vezir istemiyoruz.","The pawn promotes to a KNIGHT on g1, check! No queen needed.")}),
("Viyana Gambiti","e4 e5 Nc3 d6 f4 Nc6 Nf3 Bg4 Bc4 Nd4 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",{
 4:("f4! Viyana Gambiti: e5'i sök.","f4! The Vienna Gambit: break up e5."),
 10:("Fil g4 veziri bağladı mı? At e5'i alır, vezir feda!","Is the g4 bishop pinning the queen? Knight takes e5, queen sacrifice!"),
 12:("Fil f7'ye şah...","Bishop to f7, check..."),
 14:("...at d5: Legal matı!","...knight to d5: Legal's mate!")}),
("İskoç Gambiti","e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 dxc3 Bxf7+ Kxf7 Qd5+ Kf8 Qxc5+",{
 6:("d4 piyonunu geri alma: fil c4 ile geliş.","Don't take d4 back: develop the bishop to c4."),
 10:("Siyah c3'ü de aldıysa: fil f7'ye şah!","If Black grabs c3 as well: bishop to f7, check!"),
 12:("Vezir d5'e şah, c5 filine de bakıyor.","Queen to d5 with check, also eyeing the c5 bishop."),
 14:("Vezir c5'teki fili alır.","The queen takes the bishop on c5.")}),
]
