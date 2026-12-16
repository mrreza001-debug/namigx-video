import json
fps = 24; inc = []
want = open('render.txt').read().split()
for v, w, h, nocap, step in [('guc', 1920, 1080, 1, 500), ('cb', 1080, 1920, 0, 260), ('gz', 1080, 1920, 0, 260)]:
    if v not in want: continue
    N = round(json.load(open(f'stories/n16/data_{v}.json'))['DUR'] * fps)
    for k, a in enumerate(range(0, N, step)):
        inc.append(dict(v=v, w=w, h=h, nocap=nocap, a=a, b=min(N, a + step), k=f'{k:03d}'))
print(json.dumps({'include': inc}))
