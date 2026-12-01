# Badge-data til "Månedens Spisekammer" på Økologisk-Supermarked (Johnny 01-12-2026): alle varer i kategori 3853 -> spisekammer/os.json.
# Tilknytningen til 3853 udløser badget, så det følger med, når udvalget skifter. Læser kun fra DanDomain. Køres af sog/opdater.sh.
import json, os, sys, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(D), 'sog'))
from dd import call
KAT = '3853'
nrs, off = [], 0
while True:
    r = call('GET', f'/categories/{KAT}/products?limit=100&offset={off}')
    nrs += [x['number'].strip() for x in r.get('items', [])]
    if not r.get('hasMore'): break
    off += 100
n = sorted(set(nrs))
json.dump({'t': time.strftime('%Y-%m-%dT%H:%M:%S'), 'n': n, 'aktiv': True},
          open(os.path.join(D, 'os.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('spisekammer-badge', len(n), 'varer')
