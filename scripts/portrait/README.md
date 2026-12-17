# Hero portrait dots

`public/assets/portrait-dots.png` holds the hero portrait as a hex grid of dots, made from an iPhone portrait-mode photo:

| Channel | Meaning |
| --- | --- |
| Red | Day dot radius × 128 (dark dots on linen) |
| Green | Depth from the photo's depth map (1 far … 255 near; 0 means no dot) |
| Blue | Night dot radius × 128 (light dots on the dark ground) |

## Regenerate

1. Cut the person out of the photo as an RGBA PNG (3024 × 4032, same framing as the HEIC).
2. Run:

```bash
python -m venv .venv && .venv/bin/pip install -r scripts/portrait/requirements.txt
```

```bash
.venv/bin/python scripts/portrait/dots_grid.py cutout.png photo.HEIC public/assets/portrait-dots.png 3.4 620 0.45
```

Arguments: cut-out PNG, original HEIC (for the depth map), output, dot spacing, figure width, Night minimum dot size.
The crop box inside the script frames head to hip; change it if you use another photo.
