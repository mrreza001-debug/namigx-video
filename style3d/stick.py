import io, cairosvg
from PIL import Image
def stick(blink=False):
    I="#1c1416"; L=f'stroke="{I}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"'
    def p(d,f,w=''): return f'<path d="{d}" fill="{f}" {L} {w}/>'
    def line(d,w=17): return f'<path d="{d}" fill="none" stroke="{I}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    s=['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="2100" viewBox="0 0 400 700">',
       line("M178 470 L158 655 L125 658"), line("M222 470 L242 655 L275 658"),
       line("M162 330 L72 455"), line("M238 330 L328 455"),
       f'<circle cx="70" cy="460" r="19" fill="{I}"/><circle cx="330" cy="460" r="19" fill="{I}"/>',
       p("M152 292 Q200 270 248 292 L262 478 Q200 496 138 478Z","#2f9e6e"),
       p("M166 418 L234 418 L244 456 L156 456Z","#27855d"), line("M186 305 L183 355",6), line("M214 305 L217 355",6),
       f'<ellipse cx="200" cy="175" rx="128" ry="121" fill="#fdfbf7" stroke="{I}" stroke-width="12"/>',
       '<path d="M300 105 Q345 215 262 278 Q330 195 300 105Z" fill="#8d86a8" opacity=".22"/>',
       p("M80 128 Q92 38 200 34 Q308 38 320 128 Q200 92 80 128Z","#d9482f"),
       p("M76 132 Q200 90 324 132 L320 108 Q200 68 80 108Z","#b93a26"), f'<circle cx="200" cy="30" r="22" fill="#f4c542" {L}/>',
       p("M238 108 Q272 108 292 138 Q262 132 246 142 Q250 126 238 108Z","#4a2c1c")]
    for x in (155,245):
        if blink: s.append(line(f"M{x-18} 177 Q{x} 190 {x+18} 177",8))
        else: s.append(f'<ellipse cx="{x}" cy="175" rx="16" ry="22" fill="{I}"/><circle cx="{x-5}" cy="166" r="6" fill="#fff"/>')
    s += [line("M132 142 Q154 132 176 144",8), line("M224 144 Q246 132 268 142",8),
          p("M158 227 Q200 236 242 225 Q232 266 200 266 Q168 266 158 227Z","#4b171b"),
          '<path d="M169 233 Q200 239 232 232 L229 241 Q200 247 172 241Z" fill="#fff"/>','</svg>']
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=''.join(s).encode()))).convert('RGBA')
