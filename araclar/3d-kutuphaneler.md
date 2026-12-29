# 3D video kütüphaneleri (tüm kanallar için ortak)

Kanal sahibi 2026-12-29: "Sana yükle dediklerim sadece bu kanal için değil diğer kanallarda da işe yarar."
Bu liste TamirCins, Mystery Pulse ve Trafik Hoca pencerelerinde aynen kullanılabilir. Her kanal kendi
penceresinde, kendi projesine kurar: `bash araclar/3d-kur.sh <proje klasörü>` (package.json olan klasör, ör. reel/).
Hepsi tarayıcıda çalışan three.js render sistemi (motion-reel / cizgi-short) içindir; Godot gerektirenler yok.

## Kütüphaneler (npm)
| Paket | Ne işe yarar |
|---|---|
| jolt-physics | Gerçekçi fizik ve çarpışma (devrilen nesne, zıplayan parça) |
| recast-navigation, @recast-navigation/three | Birbirine çarpmadan yürüyen kalabalıklar |
| meshoptimizer | 3D modelleri küçültüp render'ı hızlandırma |
| fastnoise-lite | Prosedürel doku ve arazi (taş, pas, yosun, toprak, duman) |
| @dgreenheck/ez-tree | Fractal ağaçlar: dal dal büyüyen yol kenarı ağaçları (tarayıcıda çalışır) |
| three.quarks | Parçacık sistemi: şelale damlaları, kıvılcım, duman, toz |
| three-bvh-csg, three-mesh-bvh | Prosedürel modelleme: kutuya pencere/balkon oyma (boolean) |
| postprocessing, n8ao | Ambient occlusion (köşe/çatlak gölgesi) ve bloom. Not: postprocessing resmî olarak three 0.188'i henüz desteklemiyor (--legacy-peer-deps ile kuruldu); sorun çıkarsa three'nin kendi UnrealBloomPass'i kullanılır |
| Effekseer (WebGL) | Patlama, büyü, vuruş efektleri; kaynaktan derlenir (aşağıda) |

## three.js içinde zaten olanlar (kurulum gerekmez)
| Terim | three.js karşılığı |
|---|---|
| Displacement mapping | MeshStandardMaterial `displacementMap` (yeterli segmentli geometriyle) |
| Procedural texture | fastnoise-lite ile CanvasTexture / DataTexture üret |
| Fresnel + planar reflection | `three/examples/jsm/objects/Water.js`, `Reflector.js` |
| Atmospheric scattering | `three/examples/jsm/objects/Sky.js` (gün batımı, ufuk) |
| Bloom | `three/examples/jsm/postprocessing/UnrealBloomPass.js` |
| Particle system (basit) | `THREE.Points`; gelişmişi three.quarks |

## Effekseer'i kaynaktan derleme
```
git clone --depth 1 --recurse-submodules --shallow-submodules https://github.com/effekseer/effekseerforwebgl
cd effekseerforwebgl && git clone --depth 1 https://github.com/emscripten-core/emsdk.git
./emsdk/emsdk install sdk-2.0.19-64bit && ./emsdk/emsdk activate sdk-2.0.19-64bit
python3 -m venv .venv && .venv/bin/pip install dukpy jsmin
source emsdk/emsdk_env.sh && .venv/bin/python build.py
```
Çıktı Release/ klasörüne düşer (effekseer.min.js + effekseer.wasm); TamirCins'te reel/vendor/effekseer/ altına kopyalanır.
