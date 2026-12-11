# NeuroAtlas

A static atlas for exploring the left cerebral cortex. Explore the precentral gyrus, postcentral gyrus, and lateral occipital cortex in the Desikan–Killiany anatomical parcellation.

## Run locally

Use Node.js 22.12 or later and npm. Run `npm ci --ignore-scripts`, then `npm run dev` and open the local address printed by Vite. Run `npm run build` for the type-checked static site or `npm run preview` to serve the production output.

Drag to rotate, scroll or pinch to zoom, and use **Reset view** to return to the left lateral view. Click a selectable region on the surface, or activate its region index button with Enter or Space. The surface highlight and anatomy card follow the same selection. Choose **All** to show all three highlights and cards together. The precentral highlight is teal, the postcentral highlight is terracotta, and the lateral occipital highlight is violet. The buttons and anatomical references work when WebGL is unavailable.

## Browser compatibility

Manual results for the single-region release at `f171f6e` (11 Dec 2026).

| Environment | Result |
| --- | --- |
| Safari on macOS | Passed initial rendering, drag rotation, scroll zoom, reset, click and keyboard selection, and the WebGL fallback. |
| Firefox 162.0 on macOS 27.2.1 | Passed initial rendering, drag rotation, scroll zoom, reset, click and keyboard selection, and the WebGL fallback. |
| Physical touchscreen | Passed initial rendering, one-finger rotation, two-finger pinch zoom, reset, and tap selection on a phone. Phone model and browser were not recorded. |

Keyboard and fallback were verified in Safari 27.2 and Firefox 162.0 on macOS 27.2.1. In both browsers, Enter and Space each opened the card and highlighted the parcel on separate loads. For the fallback, a local test page blocked WebGL context creation before the viewer started. The unavailable message appeared, **Reset view** was hidden, and the region button opened the card with its anatomical reference.

To repeat these checks on the tested baseline, build and preview commit `f171f6e` with `npm run build` and `npm run preview`. Reload before each selection check so the card starts closed.

- **Pointer:** Drag to rotate and scroll to zoom, then use **Reset view** to return to the initial view. Click neutral cortex and confirm the card stays closed. Click the precentral gyrus and confirm that the parcel turns teal and the card opens.
- **Keyboard:** Tab to **Left precentral gyrus**. Test Enter and Space on separate reloads. Each should open the same card and highlight the same parcel.
- **WebGL unavailable:** Reload with WebGL disabled in a test browser profile. Confirm **3D surface unavailable** appears and **Reset view** is hidden. Use **Left precentral gyrus** to open the card and verify the anatomical reference is available.
- **Physical touch:** Drag with one finger and pinch with two fingers. The view should rotate and zoom without opening the card. Tap the precentral gyrus to open the card and highlight the parcel. After rotating or zooming, use **Reset view** and confirm the starting angle and zoom return and the selection stays active.

## Anatomy and provenance

The bundled surface uses 35 left hemisphere files from Anderson M. Winkler’s [Brain for Blender](https://brainder.org/research/brain-for-blender/) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The atlas is described by [Desikan et al. (2006)](https://doi.org/10.1016/j.neuroimage.2006.01.021). The precentral and postcentral cards use [StatPearls, Neuroanatomy, Precentral Gyrus](https://www.ncbi.nlm.nih.gov/books/NBK544218/) and [StatPearls, Neuroanatomy, Postcentral Gyrus](https://www.ncbi.nlm.nih.gov/books/NBK549825/). The lateral occipital card uses the occipital lobe description in the Desikan et al. atlas paper.

See [asset credits](public/anatomy/CREDITS.txt), [licence](public/anatomy/LICENSE.txt) and the [per-file manifest](public/anatomy/parcels.json). To reproduce the buffers with Python 3, run `python3 scripts/import_surface.py /path/to/pial_DK_obj.tar.bz2` with the original archive. The importer validates its SHA-256.

The camera sits on the negative X (left) side, with positive Z up and positive Y (anterior) projecting left. The frontal pole averages Y +60.2 and the lateral occipital parcel Y −82.8. The precentral parcel lies anterior to the postcentral parcel by 14.5 units between their mean vertex positions. The viewer orbits the common bounding-box centre.
