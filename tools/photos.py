"""Ressources locales des maquettes Arena. Utilise les identifiants livrés, sans recherche d'autres projets."""

from pathlib import Path
import re, sys, subprocess, shutil, concurrent.futures
from PIL import Image, ImageOps

cache = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/aime-photos")
cache.mkdir(exist_ok=True)
assets = Path("public/photos")
assets.mkdir(exist_ok=True, parents=True)
ids = list(
    dict.fromkeys(re.findall(r"(?:\d{10}|\d{13})-[a-f0-9]{12}", Path("lib/factories.js").read_text()))
)


def photo(k):
    src = cache / (k + ".jpg")
    w = 2000 if ids.index(k) < 4 else 1280
    if not src.exists():
        subprocess.run(
            [
                "curl",
                "-fsSL",
                "--max-time",
                "30",
                "https://images.unsplash.com/photo-" + k + "?fit=crop&w=" + str(w) + "&q=84&fm=jpg",
                "-o",
                str(src),
            ],
            check=True,
        )
    img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    img.thumbnail((w, 1300))
    img.save(assets / (k + ".webp"), "WEBP", quality=87 if ids.index(k) < 4 else 79, method=6)


with concurrent.futures.ThreadPoolExecutor(4) as e:
    list(e.map(photo, ids))
print(len(ids), "photographies de démonstration")
if not (assets / "motion.mp4").exists():
    binary = shutil.which("ffmpeg")
    if not binary:
        import imageio_ffmpeg

        binary = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            binary,
            "-loglevel",
            "error",
            "-i",
            str(cache / (ids[0] + ".jpg")),
            "-vf",
            "scale=3000:-1,zoompan=z='1.05-0.05*cos(on*2*PI/240)':x='(iw-iw/zoom)*0.72':y='(ih-ih/zoom)*0.50':d=240:s=1280x768:fps=24,format=yuv420p",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-t",
            "10",
            "-crf",
            "22",
            "-threads",
            "3",
            "-movflags",
            "+faststart",
            "-an",
            "-y",
            str(assets / "motion.mp4"),
        ],
        check=True,
    )
