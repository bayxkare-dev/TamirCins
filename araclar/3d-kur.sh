#!/usr/bin/env bash
# Ortak 3D video kütüphanelerini bir projeye kurar (TamirCins, Mystery Pulse, Trafik Hoca).
# Kullanım: bash araclar/3d-kur.sh <package.json olan klasör>
set -euo pipefail
cd "${1:-.}"
[ -f package.json ] || npm init -y >/dev/null
npm i -q jolt-physics meshoptimizer fastnoise-lite recast-navigation @recast-navigation/three \
  @dgreenheck/ez-tree three.quarks three-bvh-csg three-mesh-bvh
npm i -q --legacy-peer-deps postprocessing n8ao
echo "3D kütüphaneleri kuruldu: $(pwd)"
