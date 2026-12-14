#!/bin/sh
# Run in the repository root after rendering the JPEG frames and score.
set -eu
ffmpeg -y -loglevel error -i renders/score.wav -c:a aac -b:a 192k assets/score.m4a
ffmpeg -y -loglevel error -stats -framerate 24 -i renders/%04d.jpg -i assets/score.m4a \
  -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -color_primaries bt709 \
  -color_trc bt709 -colorspace bt709 -c:v libx264 -crf 20 -maxrate 6300k -bufsize 9M \
  -preset medium -c:a copy -movflags +faststart assets/complexity-universe.mp4
