import json, sys
fps = 24; inc = []
for v, w, h, nocap, step in [('long', 1920, 1080, 1, 420), ('short', 1080, 1920, 0, 420), ('demir', 1080, 1920, 0, 360)]:
    N = round(json.load(open(f'stories/film/data_{v}.json'))['DUR'] * fps)
    for k, a in enumerate(range(0, N, step)):
        inc.append(dict(v=v, w=w, h=h, nocap=nocap, a=a, b=min(N, a + step), k=f'{k:03d}'))
print(json.dumps({'include': inc}))
