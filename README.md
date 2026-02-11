# pixelsetimage

Pixel Avatar Maker (64x64 -> 512x512) as a static, local-first website.

## What it does

- Upload an image (local file)
- Auto center-crop to a square
- Downscale to 64x64
- Scale up to 512x512 with crisp pixels
- Download as PNG

No backend, no database, no API.

## Local development

Any static server works. For example:

```bash
python3 -m http.server 5173
```

Then open:

- http://localhost:5173/

## Tests

```bash
node --test
```
