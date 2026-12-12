"""Download + prepare photos for the Final Training 2026 reel.

Usage:  python3 tools/prepare_final_training.py [--src DIR_WITH_ORIGINALS]

Reads src/finaltraining/photos.json ({key: {file, id}}). Originals are taken
from --src if present there, otherwise downloaded from Google Drive by id.
Writes to public/ft/ (git-ignored, contains children's photos):
  <key>.jpg     photo, EXIF-rotated, POCO watermark strip cropped, max 2400px
  <key>_bg.jpg  1080x1920 blurred + darkened cover version for backgrounds
"""
import json, os, sys, urllib.request
from PIL import Image, ImageOps, ImageFilter, ImageEnhance

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(APP, 'public', 'ft')
src = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else None
photos = json.load(open(os.path.join(APP, 'src', 'finaltraining', 'photos.json')))
os.makedirs(OUT, exist_ok=True)

def cover(im, w, h):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))

for key, p in photos.items():
    orig = os.path.join(src, p['file']) if src else None
    if not orig or not os.path.exists(orig):
        orig = os.path.join(OUT, '_' + p['file'])
        if not os.path.exists(orig):
            url = f"https://drive.usercontent.google.com/download?id={p['id']}&export=download&confirm=t"
            urllib.request.urlretrieve(url, orig)
    im = ImageOps.exif_transpose(Image.open(orig)).convert('RGB')
    if p['file'].startswith('IMG_'):
        # POCO X6 photos: brand + date stamp along the bottom edge.
        im = im.crop((0, 0, im.width, int(im.height * 0.93)))
        if im.width > im.height:  # back to ~16:9 by trimming the top (sky)
            h = round(im.width * 9 / 16)
            im = im.crop((0, im.height - h, im.width, im.height))
    big = im.copy()
    big.thumbnail((2400, 2400), Image.LANCZOS)
    big.save(os.path.join(OUT, f'{key}.jpg'), quality=88)
    bg = cover(im.resize((im.width // 4, im.height // 4)), 540, 960)
    bg = bg.filter(ImageFilter.GaussianBlur(22))
    bg = ImageEnhance.Brightness(bg).enhance(0.55)
    bg.resize((1080, 1920), Image.BICUBIC).save(os.path.join(OUT, f'{key}_bg.jpg'), quality=85)
    print('ok', key, big.size)
