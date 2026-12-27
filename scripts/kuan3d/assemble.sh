#!/bin/bash
# frames dir -> graded 1080x1920 test clip with sound. usage: assemble.sh FRAMES OUT.mp4
set -e
F=$1; O=$2; X=public/sfx
d() { echo "adelay=$1:all=1"; }
ffmpeg -v error -y -framerate 30 -i "$F/%04d.png" -stream_loop -1 -i public/kuan/music.mp3 \
 -i $X/ku-owl.wav -i $X/ku-plop.wav -i $X/ku-step.wav -i $X/ku-step.wav -i $X/ku-rope.wav -i $X/ku-heart.wav \
 -i $X/ku-splash.wav -i $X/ku-creak.wav -i $X/ku-puff.wav -i $X/ku-rev.wav -i $X/ku-gasp.wav -i $X/ku-sting.wav -i $X/ku-boom.wav \
 -filter_complex "
[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:.5,eq=contrast=1.06:saturation=1.08,vignette=PI/4.6,noise=alls=5:allf=t,tpad=stop_mode=add:stop_duration=1.1:color=black,format=yuv420p[v];
[1:a]volume=1.1,afade=t=out:st=3.4:d=.35[m];
[2:a]volume=.35,$(d 250)[a];[3:a]volume=.6,$(d 750)[b];[4:a]volume=1.0,$(d 1330)[c];[5:a]volume=1.1,$(d 2060)[e];
[6:a]volume=.45,$(d 1450)[g];[7:a]volume=.55,atrim=0:3.0,$(d 700)[h];[8:a]volume=.6,$(d 2550)[i];[9:a]volume=.35,atrim=0:1.2,$(d 2500)[j];
[10:a]volume=.6,$(d 3350)[k];[11:a]volume=.5,atrim=0:.45,$(d 2850)[l];[12:a]volume=.55,$(d 3850)[n];[13:a]volume=1.5,$(d 4290)[p];[14:a]volume=.9,$(d 4290)[q];
[m][a][b][c][e][g][h][i][j][k][l][n][p][q]amix=inputs=14:normalize=0:duration=longest,atrim=0:5.98,afade=t=out:st=5.3:d=.65,alimiter=limit=.80:level=0,aresample=48000[s]" \
 -map "[v]" -map "[s]" -t 5.98 -c:v libx264 -crf 17 -preset slow -c:a aac -b:a 192k -movflags +faststart "$O"
