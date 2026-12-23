# bash assemble.sh <clips dir> <out dir>: joins the scenes with cross-dissolves into a seamless loop (4K and Full HD)
set -e; C="$1"; O="$2"; N=${N:-7}; L=3; F=0.5   # scene length and dissolve in seconds
in=""; fl=""; for i in $(seq 0 $((N-1))); do in="$in -i $C/$i.mkv"; done; in="$in -i $C/0.mkv"
prev="[0:v]"; for i in $(seq 1 $N); do off=$(awk "BEGIN{print $i*($L-$F)}"); fl="$fl$prev[$i:v]xfade=transition=fade:duration=$F:offset=$off[x$i];"; prev="[x$i]"; done
# the first scene plays again at the end: cut from the middle of its first showing to the same point of the second, so the loop has no seam
T=$(awk "BEGIN{print $N*($L-$F)}")
fl="$fl${prev}trim=start=$F:end=$(awk "BEGIN{print $T+$F}"),setpts=PTS-STARTPTS"
X="-c:v libx264 -preset ${PRESET:-slow} -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -an -x264-params aq-mode=3:aq-strength=0.9:deblock=0,0"
CS="scale=out_color_matrix=bt709:out_range=tv"
"$FFMPEG" -y -loglevel error -stats $in -filter_complex "$fl,split[a][b];[a]hqdn3d=1:1:3:3,$CS[u];[b]scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv,hqdn3d=1:1:3:3[h]" \
  -map "[u]" $X -crf ${CRF4K:-24} -maxrate 14M -bufsize 28M -level 5.1 "$O/hero-products-4k.mp4" -map "[h]" $X -crf ${CRFHD:-21} -maxrate 6M -bufsize 12M "$O/hero-products-hd.mp4"
