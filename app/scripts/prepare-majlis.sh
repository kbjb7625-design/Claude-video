#!/usr/bin/env bash
# Downloads the raw footage for "Highlights Majlis Sumbangan MB Selangor"
# from the KBJB Google Drive folder (files are link-shared) and prepares
# render-friendly copies in public/majlis/.
#
# Usage: bash scripts/prepare-majlis.sh [raw_dir]
set -euo pipefail
cd "$(dirname "$0")/.."
RAW="${1:-.majlis-raw}"
OUT=public/majlis
mkdir -p "$RAW" "$OUT"

dl() { # id filename
	[ -s "$RAW/$2" ] && return 0
	curl -sSfL -o "$RAW/$2" "https://drive.usercontent.google.com/download?id=$1&export=download&confirm=t"
}

# Videos
dl 1Phw6v_C4aaAy_ADMfKFRS2_8xfob3TiJ majlis1.mp4          # Majlis-1.mp4
dl 14c58XJgQ7dPpU8mPvOdcqY6CvHYpWsU4 mb_angle2.mp4        # Ucapan MB Selangor - another angle
dl 1wizis8fmxJyU-9E8QRB_b8D0-f-hDM3Y mb_ucapan.mp4        # MB Selangor - Ucapan (4K)
dl 1X1u-1POza3IDB7LKmdBrHLvwLtPpt0BU highlights_v1.mp4    # v1 edit: audio bed is reused
# Photos
dl 1d7uzkThy-6axa5Oer6Jiq3Q_-N5VTAwv backdrop.jpg
dl 1qMHJLwgO8WcOugQfVJISc7YCUnWZaDu2 ucapan_ksus.jpg
dl 10JIBh1qeYV9l6Rn2f6L3CZecwnMGj-3R rasmi_mb.jpg
dl 1VwOJ-97aS-dzLU0IwmftWx2TzX9JAY4O wakil_kbjb.jpg        # 10.jpg
dl 1lNm_SxYvySBHoP_pylZLMnmy66cwG-pB penyerahan.jpg
dl 1V-JTTzzaEZeHa5ZXNr2A6WficzDkc0nQ bendera.jpg
dl 1r00uzPlYvRYEvDKFAig0nhhlfyd2xeGc selfie.jpg            # IMG20261130101645.jpg
dl 1tEwRVBjMvZ6xRLhVSgIFvunrzbMTuPLv kehadiran_mb.jpg
dl 1aZiA1MwBbcqrfgwNLd7O0Vb2xHZDvRPB mb_belia.jpg          # 1.jpg
dl 1lZDYzaMqp8mQThH8p_r9G9FNbacuWrWS dua_wakil.jpg         # 2.jpg

V="-c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -r 30 -an -movflags +faststart"
SCALE="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
ffmpeg -v error -y -i "$RAW/majlis1.mp4" -vf "$SCALE" $V "$OUT/majlis1.mp4"
ffmpeg -v error -y -i "$RAW/mb_angle2.mp4" -vf "$SCALE" $V "$OUT/mb_angle2.mp4"
ffmpeg -v error -y -ss 8 -i "$RAW/mb_ucapan.mp4" -t 3.1 -vf "$SCALE" $V "$OUT/mb_ucapan.mp4"

for f in backdrop ucapan_ksus rasmi_mb wakil_kbjb penyerahan bendera selfie kehadiran_mb mb_belia dua_wakil; do
	ffmpeg -v error -y -i "$RAW/$f.jpg" -vf "scale='if(gt(iw,ih),-2,1440)':'if(gt(iw,ih),1440,-2)'" -q:v 3 "$OUT/$f.jpg"
done

# Audio bed (music + SFX) from the approved v1 edit, so timing stays identical.
ffmpeg -v error -y -i "$RAW/highlights_v1.mp4" -vn -c:a pcm_s16le "$OUT/audio.wav"
echo "Prepared assets in $OUT"
