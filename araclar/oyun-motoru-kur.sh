#!/usr/bin/env bash
# Godot ve C/C++ tabanlı araçları kurar: Godot 4.8 (headless), Terrain3D, Voxel Tools (GDExtension),
# Material Maker, ozz-animation, raylib. Tüm kanallar için ortak. Kurulum yeri: $HEDEF (varsayılan /home/user/araclar-ext).
# Kapsayıcı geçicidir: yeni oturumda yeniden çalıştırılır (~20-40 dk, çoğu derleme).
set -euo pipefail
HEDEF="${HEDEF:-/home/user/araclar-ext}"; mkdir -p "$HEDEF"; cd "$HEDEF"
apt-get install -y -q libgl1-mesa-dev libxrandr-dev libxinerama-dev libxcursor-dev libxi-dev scons >/dev/null || \
  { apt-get update -q >/dev/null; apt-get install -y -q libgl1-mesa-dev libxrandr-dev libxinerama-dev libxcursor-dev libxi-dev scons >/dev/null; }
pip install -q --break-system-packages "cmake>=3.30"
CM=$(python3 -c "import cmake,os;print(os.path.join(cmake.CMAKE_BIN_DIR,'cmake'))")
[ -x godot ] || { curl -sSL -o godot.zip "https://downloads.godotengine.org/?version=4.8&flavor=stable&slug=linux.x86_64.zip&platform=linux.64"; unzip -oq godot.zip; rm godot.zip; mv Godot_v4.8-stable_linux.x86_64 godot; }
for r in TokisanGames/Terrain3D Zylann/godot_voxel RodZill4/material-maker guillaumeblanc/ozz-animation raysan5/raylib; do
  n=${r##*/}; [ -d "$n" ] || GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 "https://github.com/$r" "$n"; done
[ -d godot-cpp-4.5 ] || git clone -q --depth 1 -b godot-4.5-stable https://github.com/godotengine/godot-cpp godot-cpp-4.5
(cd raylib && "$CM" -S . -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_EXAMPLES=OFF >/dev/null && "$CM" --build build -j8 >/dev/null)
(cd ozz-animation && "$CM" -S . -B build -DCMAKE_BUILD_TYPE=Release -Dozz_build_samples=OFF -Dozz_build_howtos=OFF -Dozz_build_tests=OFF -Dozz_build_fbx=OFF >/dev/null && "$CM" --build build -j8 >/dev/null)
(cd Terrain3D && git submodule update -q --init --depth 1 && scons -j8 target=template_release >/dev/null)
(cd godot_voxel && GODOT_CPP_PATH="$HEDEF/godot-cpp-4.5" scons -j8 target=template_release >/dev/null)
# Godot editör sürümü "debug" kitaplık adını arar: derlenen release .so'ları ona bağla
T=Terrain3D/project/addons/terrain_3d; ln -sf libterrain.linux.release.x86_64.so $T/bin/libterrain.linux.debug.x86_64.so
V=godot_voxel/project/addons/zylann.voxel/voxel.gdextension
grep -q '^linux.x86_64' $V || sed -i '/^\[libraries\]/a linux.x86_64 = "res://addons/zylann.voxel/bin/libvoxel.linux.template_release.x86_64.so"' $V
(cd material-maker && ../godot --headless --import --path . >/dev/null 2>&1 || true)
echo "kuruldu: $HEDEF"
