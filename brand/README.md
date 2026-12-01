# FreeTyper brand

The FreeTyper mark: an F and a T sharing one top bar; the T stem is the typing cursor.
Same drawing as the site's `public/favicon.svg` (the master). If the mark changes, change it there and regenerate these.

| File | Use |
|---|---|
| `freetyper-logo.svg` | Master, any size |
| `freetyper-logo-240.png` | Product Hunt logo (their recommended 240x240, max 2 MB) and other directory listings |
| `freetyper-logo-512.png` | Listings that want a larger square |
| `freetyper-logo-1024.png` | Large uses, social profile pictures |

Colours: gold `#e2b714` (site accent), dark `#1a1812`, cursor cream `#f7f1d6`.

Regenerate the PNGs (uses `sharp`, already in node_modules):

```
node -e "const s=require('sharp'),f=require('fs'),v=f.readFileSync('brand/freetyper-logo.svg');(async()=>{for(const n of [240,512,1024])await s(v,{density:Math.ceil(72*n/64)}).resize(n,n).png().toFile('brand/freetyper-logo-'+n+'.png')})()"
```
