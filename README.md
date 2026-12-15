# mkfn-deny_everything

[![bounty](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![rank](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/aditisstillalive/mkfn-deny_everything/rank.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![reward](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/aditisstillalive/mkfn-deny_everything/reward.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)

Entry for the make.fun bounty **Deny Everything: The Golden Retriever Sofa Cushion Contest**: a silent cartoon. A golden retriever sits proud and serene, eyes closed, in a storm of fluff on a gutted sofa cushion. Fluff pours from the burst seam and clings to the dog's nose. The only thing left intact is the cushion's DO NOT REMOVE UNDER PENALTY OF LAW tag. On the wall, the dog's GOOD BOY #1 rosette hangs opposite a portrait of the cushion as it was this morning.

![The golden retriever denying everything](assets/entry.png)

The picture is drawn entirely by code in this repository, with no image model, downloaded art or network:

- `art/scene.ts` builds the cartoon as SVG: the room, the sofa, the burst cushion and its law tag, the dog, the wall frames and seeded fluff banks.
- `art/render.ts` rasterises it to `assets/entry.png` (1024×1024) with sharp during development: `SHARP=<path to sharp> node art/render.ts`.
- `main.ts` (the entrypoint) checks the PNG against the gate (whole PNG, ≤ 1 MiB, ≤ 1024×1024) and writes it to `/output/entry.png`. Run it locally with `OUTPUT_DIR=out node main.ts`.

License: MIT.
