#!/bin/sh
# Generates all favicons from src/assets/favicon.svg (and the maskable one from favicon-maskable.svg).
set -eu
A=/work/src/assets
S=$A/favicon.svg
M=$A/favicon-maskable.svg
rsvg-convert -w 180 -h 180 "$A/favicon-maskable.svg" -o "$A/apple-touch-icon.png"
rsvg-convert -w 192 -h 192 "$S" -o "$A/icon-192.png"
rsvg-convert -w 512 -h 512 "$S" -o "$A/icon-512.png"
rsvg-convert -w 512 -h 512 "$M" -o "$A/icon-512-maskable.png"
for n in 16 32 48; do rsvg-convert -w $n -h $n "$S" -o "/tmp/f$n.png"; done
magick /tmp/f16.png /tmp/f32.png /tmp/f48.png "$A/favicon.ico"
echo "icons generated in $A"
