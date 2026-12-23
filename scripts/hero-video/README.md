# Hero film

Source of `public/brand/hero-products-4k.mp4`, `hero-products-hd.mp4` and `hero-products.jpg`. The products are 3D models, traced in the browser's GPU at 3840 x 2160.

- `scenes.js`: the products, camera moves and lights of the seven scenes. Edit this to change the film.
- `tracer.js`: the renderer. `render.mjs`: runs it and saves one file per scene. `assemble.sh`: joins the scenes into a loop.

Run from the `csc-site` folder in Git Bash, with `FFMPEG` set to an ffmpeg program:

    export FFMPEG=/path/to/ffmpeg.exe
    mkdir -p tmp-film/clips tmp-film/out
    node scripts/hero-video/render.mjs still all 0.5 1280 720 16 tmp-film/out          # quick look
    node scripts/hero-video/render.mjs clip all 90 30 3840 2160 14 tmp-film/clips      # about 50 minutes on Intel HD 4600
    bash scripts/hero-video/assemble.sh tmp-film/clips tmp-film/out

Finished scenes are skipped, so delete a scene's `.mkv` to render it again. Restart the site after replacing files in `public/`.
