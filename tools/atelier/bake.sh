#!/bin/sh
set -eu
here=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
out=${1:?Choose an atlas output directory}
shift
mkdir -p "$out"
c++ -std=c++17 -fPIC -shared -O3 "$here/ink.cpp" -lpng -o "$out/ink.so"
blender --background --factory-startup --threads 8 --python-exit-code 2 --python "$here/celia.py" -- "$out" "$@"
