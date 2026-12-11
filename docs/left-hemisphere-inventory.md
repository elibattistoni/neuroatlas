# Left-hemisphere mesh inventory

The [inventory](../data/left-hemisphere-inventory.json) accounts for all 35 entries in the bundled [Desikan–Killiany manifest](../public/anatomy/parcels.json). The `regions` list contains 34 named regions for future search. Each entry has the original OBJ filename as its mesh ID, a readable label and the hemisphere. Use `file` to join an entry to the manifest.

The `excluded` list records one mesh, `lh.pial.DK.unknown.obj`. It has geometry in the [bundled surface](../public/anatomy/left.bin) but no named Desikan–Killiany region, so the viewer can render it as part of the cortex and the search index can omit it.

## Regenerate and validate

Run from the repository root with Python 3.

```sh
python3 scripts/inventory_left_hemisphere.py
python3 scripts/inventory_left_hemisphere.py --check
```

Both commands report `34 regions, 1 excluded`. The check exits with an error if the checked-in JSON differs from the generated inventory, the manifest has duplicate, missing or unrecognized IDs, or the mesh ranges cannot account for the entire surface buffer. The mesh checks use the offsets and vertex and triangle counts in the manifest.

The [asset credits](../public/anatomy/CREDITS.txt) and [licence](../public/anatomy/LICENSE.txt) document the source meshes. See [Anatomy and provenance](../README.md#anatomy-and-provenance) for the original archive and import command.
