#!/usr/bin/env python3
"""Build safe, permanently blurred thumbnails from the site's existing media."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont
import json, subprocess, tempfile

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"previews"
OUT.mkdir(exist_ok=True)
items=[]

def make_preview(source: Path, target: Path, video=False):
    if video:
        with tempfile.NamedTemporaryFile(suffix=".jpg") as tmp:
            subprocess.run([
                "ffmpeg","-hide_banner","-loglevel","error","-ss","0.5","-i",str(source),
                "-frames:v","1","-vf","scale=520:650:force_original_aspect_ratio=increase,crop=520:650",
                "-y",tmp.name
            ],check=True)
            image=Image.open(tmp.name).convert("RGB")
    else:
        image=Image.open(source).convert("RGB")
        w,h=image.size
        ratio=max(520/w,650/h)
        image=image.resize((round(w*ratio),round(h*ratio)),Image.Resampling.LANCZOS)
        left=(image.width-520)//2; top=(image.height-650)//2
        image=image.crop((left,top,left+520,top+650))
    image=ImageEnhance.Brightness(image).enhance(.68)
    image=image.filter(ImageFilter.GaussianBlur(radius=23))
    image.save(target,"WEBP",quality=62,method=6)
    
for index,source in enumerate(sorted((ROOT/"photos").glob("*")),1):
    if source.suffix.lower() not in {".jpg",".jpeg",".png",".webp"}: continue
    target=OUT/f"photo-{index:02d}.webp"
    make_preview(source,target)
    items.append({"title":f"Photo Preview {index}","media_type":"image","src":f"previews/{target.name}"})

for index,source in enumerate(sorted((ROOT/"videos").glob("*")),1):
    if source.suffix.lower() not in {".mp4",".mov",".m4v",".webm"}: continue
    target=OUT/f"video-{index:02d}.webp"
    try:
        make_preview(source,target,video=True)
    except subprocess.CalledProcessError:
        print(f"Skipping unreadable video: {source.name}")
        continue
    items.append({"title":f"Video Preview {index}","media_type":"video","src":f"previews/{target.name}"})

(ROOT/"preview-manifest.json").write_text(json.dumps(items,indent=2)+"\n",encoding="utf-8")
print(f"Generated {len(items)} permanently blurred previews.")
