#!/usr/bin/env bash
# Ortak 3D video kütüphanelerini bir projeye kurar (TamirCins, Mystery Pulse, Trafik Hoca).
# Kullanım: bash araclar/3d-kur.sh <package.json olan klasör>
set -euo pipefail
cd "${1:-.}"
[ -f package.json ] || npm init -y >/dev/null
npm i -q jolt-physics meshoptimizer fastnoise-lite recast-navigation @recast-navigation/three \
  @dgreenheck/ez-tree three.quarks three-bvh-csg three-mesh-bvh
npm i -q --legacy-peer-deps postprocessing n8ao \
  @takram/three-clouds @takram/three-atmosphere @takram/three-geospatial three-subdivide
# CC0 PBR doku setleri (Poly Haven, 2k): renk, normal, pürüz, AO, displacement
mkdir -p assets/pbr assets/takram
for id in ${PBR_SETS:-asphalt_02 garage_floor metal_plate rock_face aerial_grass_rock}; do
  [ -d assets/pbr/$id ] && continue; mkdir -p assets/pbr/$id
  curl -s https://api.polyhaven.com/files/$id | python3 -c "
import json,sys; d=json.load(sys.stdin)
for m in ['Diffuse','nor_gl','Rough','Displacement','AO','arm']:
  if m in d: x=d[m]['2k']; print((x.get('jpg') or x.get('png'))['url'])" |
  while read -r u; do curl -sfL -o assets/pbr/$id/$(basename "$u") "$u"; done
done
# Hacimli bulut için mavi gürültü (STBN)
[ -f assets/takram/stbn.bin ] || curl -sfL -o assets/takram/stbn.bin \
  https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/main/packages/core/assets/stbn.bin
echo "3D kütüphaneleri kuruldu: $(pwd)"
