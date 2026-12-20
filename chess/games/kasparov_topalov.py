TITLE = "Kasparov – Topalov"
SUB = "Wijk aan Zee, 1999"
WHITE = "Garry Kasparov"
BLACK = "Veselin Topalov"
MOVES = "e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7 Bh6 Bxh6 Qxh6 Bb7 a3 e5 O-O-O Qe7 Kb1 a6 Nc1 O-O-O Nb3 exd4 Rxd4 c5 Rd1 Nb6 g3 Kb8 Na5 Ba8 Bh3 d5 Qf4+ Ka7 Rhe1 d4 Nd5 Nbxd5 exd5 Qd6 Rxd4 cxd4 Re7+ Kb6 Qxd4+ Kxa5 b4+ Ka4 Qc3 Qxd5 Ra7 Bb7 Rxb7 Qc4 Qxf6 Kxa3 Qxa6+ Kxb4 c3+ Kxc3 Qa1+ Kd2 Qb2+ Kd1 Bf1 Rd2 Rd7 Rxd7 Bxc4 bxc4 Qxh8 Rd3 Qa8 c3 Qa4+ Ke1 f4 f5 Kc1 Rd2 Qa7"
# labels from Stockfish 19 (depth 20) centipawn loss; brilliant/great = engine-best sacrifices
LABELS = {42: 'great', 46: 'brilliant', 48: 'great', 56: 'great', 58: 'great', 61: 'blunder', 62: 'best'}
COM = {
 0: ("1999, Wijk aan Zee. Kasparov beyazlarla, Topalov'a karşı. Bu oyun 'ölümsüz oyun' diye anılacak.",
     "1999, Wijk aan Zee. Kasparov has White against Topalov. This game will be called the Immortal."),
 14: ("Fil h6: Kasparov siyahın şah kanadını bozmak istiyor. Fil değişimi geliyor.",
      "Bishop to h6: Kasparov wants to damage Black's kingside. A bishop trade follows."),
 20: ("Uzun rok. Şahlar zıt kanatlarda, ikisi de saldıracak.",
      "Long castling. Kings on opposite wings, both sides will attack."),
 28: ("Kale d4 piyonu alıyor. Beyazın kaleleri açık hatlara iniyor.",
      "The rook takes on d4. White's rooks head for the open files."),
 34: ("At a5! Siyahın şahının tam önünde bir tehdit. Siyahın kendini savunması zorlaşıyor.",
      "Knight to a5! A threat right in front of Black's king. Defending gets hard."),
 38: ("Vezir f4, şah! Siyah şah a7'ye kaçmak zorunda.",
      "Queen to f4, check! The black king has to run to a7."),
 42: ("At d5! Harika bir feda. Siyah alırsa beyaz açık hatları kullanacak.",
      "Knight to d5! A great sacrifice. If Black takes, White uses the open lines."),
 46: ("Kale d4! Oyunun en meşhur hamlesi. Kasparov kaleyi feda ediyor. Siyah alırsa şah açıkta kalıyor.",
      "Rook to d4! The most famous move of the game. Kasparov sacrifices the rook. If Black takes, the king is exposed."),
 48: ("Kale e7, şah! İkinci bir kale feda. Siyah şah artık kaçamıyor.",
      "Rook to e7, check! A second rook sacrifice. The black king can no longer escape."),
 56: ("Kale a7! Beyaz şahın etrafına mat ağı örüyor.",
      "Rook to a7! White weaves a mating net around the king."),
 58: ("Kale b7'yi alıyor. Vezir ve kale, ağın iki ucu.",
      "The rook takes b7. Queen and rook are the two ends of the net."),
 61: ("Şah a3'ü alıyor: büyük hata. Oysa yine de çok zor bir durumdaydı.",
      "The king takes a3: a blunder. Though he was already in great trouble."),
 62: ("Vezir a6, şah! Beyazın hamleleri artık durmuyor.",
      "Queen to a6, check! White's moves no longer stop coming."),
 74: ("Fil c4 alıyor. Kasparov gereksiz risk almadan oyunu bitiriyor.",
      "The bishop takes c4. Kasparov finishes without needless risk."),
 86: ("Vezir a7. Siyah pes ediyor. Kasparov'un ölümsüz oyunu bitti.",
      "Queen to a7. Black resigns. Kasparov's immortal game is over."),
}
