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

## 12 gerçekçilik tekniği (kanal sahibi 2026-12-30 ekran görüntüleri) → karşılıkları
Hepsi `reel/teknik12/` test sahnesinde birlikte denendi (540x960 tek kare ~2 dk, SwiftShader). Çalıştırma: `cd reel && NODE_PATH=$(npm root -g) node teknik12/shot.mjs cikti.png` (tek tek kapatmak için sayfa adresine `?off=clouds,rain` gibi).
| # | Teknik | Kullanılan |
|---|---|---|
| 01 | Displacement | MeshStandardMaterial `displacementMap` + Poly Haven disp dokuları |
| 02 | High Poly | `three-subdivide` (LoopSubdivision) + yüksek segmentli arazi |
| 03 | Normal Map | Poly Haven `nor_gl` dokuları |
| 04 | PBR | Poly Haven 2k setleri: renk/pürüz/AO/normal (`reel/assets/pbr/`, git dışı; 3d-kur.sh indirir) |
| 05 | Shadow Map | three DirectionalLight gölgesi; geniş alan için `three/addons/csm/CSM.js` |
| 06 | Ambient Occlusion | `n8ao` (N8AOPostPass, postprocessing ile) |
| 07 | Volumetric Clouds | `@takram/three-clouds` (temporalUpscale kapalı: kare kare render için) |
| 08 | Aerial Perspective | `@takram/three-atmosphere` AerialPerspectiveEffect (+ fiziksel gökyüzü) |
| 09 | Volumetric Smoke | yumuşak gürültülü billboard yığını; gelişmişi three.quarks |
| 10 | Particle System | THREE.LineSegments (yağmur) / three.quarks |
| 11 | Bloom | postprocessing BloomEffect (mipmapBlur) |
| 12 | Color Grading | postprocessing LUT3DEffect + LookupTexture (kodla teal-orange LUT) |
Not: takram paketleri sahneyi gerçek bir dünya konumuna yerleştirir (`Ellipsoid.WGS84.getNorthUpEastFrame`); örnek kurulum teknik12/test.js'te.

## Effekseer'i kaynaktan derleme
```
git clone --depth 1 --recurse-submodules --shallow-submodules https://github.com/effekseer/effekseerforwebgl
cd effekseerforwebgl && git clone --depth 1 https://github.com/emscripten-core/emsdk.git
./emsdk/emsdk install sdk-2.0.19-64bit && ./emsdk/emsdk activate sdk-2.0.19-64bit
python3 -m venv .venv && .venv/bin/pip install dukpy jsmin
source emsdk/emsdk_env.sh && .venv/bin/python build.py
```
Çıktı Release/ klasörüne düşer (effekseer.min.js + effekseer.wasm); TamirCins'te reel/vendor/effekseer/ altına kopyalanır.

## Godot ve C/C++ araçları (`bash araclar/oyun-motoru-kur.sh`, ~30 dk)
Kurulum yeri /home/user/araclar-ext (kapsayıcı geçici; yeni oturumda betik yeniden çalıştırılır). 2026-12-30 kontrolü:
| Araç | Durum |
|---|---|
| Godot 4.8 (headless) | çalışıyor: `araclar-ext/godot --headless` |
| Terrain3D | derlendi, Godot'ta `Terrain3D` sınıfı yükleniyor (araclar-ext/Terrain3D/project/addons/terrain_3d) |
| Voxel Tools | GDExtension olarak derlendi, `VoxelTerrain`/`VoxelLodTerrain` yükleniyor (araclar-ext/godot_voxel/project/addons/zylann.voxel) |
| Material Maker | kaynak Godot 4.8 ile içe aktarıldı (headless; arayüzü ekran ister) |
| ozz-animation | derlendi: kütüphaneler + gltf2ozz / dump2ozz araçları |
| raylib | derlendi: libraylib.a |
Not: Godot sahneleri headless modda görüntü render edemez (ekran kartı/ekran yok); videolarda bunlar
sahne/arazi/model üretmek ve dışa aktarmak (glTF) için kullanılır, son render three.js'te yapılır.
