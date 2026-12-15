# mkfn-deny_everything

[![bounty](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![rank](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/aditisstillalive/mkfn-deny_everything/rank.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![reward](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/aditisstillalive/mkfn-deny_everything/reward.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)

Entry for the make.fun bounty **Deny Everything: The Golden Retriever Sofa Cushion Contest**: *"I didn't touch the tag."* A golden retriever sits serenely on a gutted sofa cushion in a storm of fluff. The only thing left intact is the cushion's DO NOT REMOVE UNDER PENALTY OF LAW tag, so the dog's denial is technically true.

![I didn't touch the tag.](assets/entry.png)

The picture is drawn entirely by code in this repository, with no image model, downloaded art or network:

- `art/scene.ts` builds the cartoon as SVG: the room, the sofa, the burst cushion and its law tag, the dog, seeded fluff clumps and the speech bubble.
- `art/render.ts` rasterises it to `assets/entry.png` (1024×1024) with sharp during development: `SHARP=<path to sharp> node art/render.ts`.
- `main.ts` (the entrypoint) checks the PNG against the gate (whole PNG, ≤ 1 MiB, ≤ 1024×1024) and writes it to `/output/entry.png`. Run it locally with `OUTPUT_DIR=out node main.ts`.

License: MIT.
