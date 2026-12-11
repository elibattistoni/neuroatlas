# NeuroAtlas

A static atlas for exploring the left cerebral cortex. Explore the precentral and postcentral gyri in the Desikan–Killiany anatomical parcellation.

## Run locally

Use Node.js 22.12 or later and npm. Run `npm ci --ignore-scripts`, then `npm run dev` and open the local address printed by Vite. Run `npm run build` for the type-checked static site or `npm run preview` to serve the production output.

Drag to rotate, scroll or pinch to zoom, and use **Reset view** to return to the left lateral view. Click the precentral or postcentral gyrus, or activate its region index button with Enter or Space. The surface highlight and anatomy card follow the same selection. Choose **All** to show both highlights and both cards together. The precentral highlight is teal and the postcentral highlight is terracotta. The buttons and anatomical references work when WebGL is unavailable.

## Anatomy and provenance

The bundled surface uses 35 left hemisphere files from Anderson M. Winkler’s [Brain for Blender](https://brainder.org/research/brain-for-blender/) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The atlas is described by [Desikan et al. (2006)](https://doi.org/10.1016/j.neuroimage.2006.01.021). The cards use [StatPearls, Neuroanatomy, Precentral Gyrus](https://www.ncbi.nlm.nih.gov/books/NBK544218/) and [StatPearls, Neuroanatomy, Postcentral Gyrus](https://www.ncbi.nlm.nih.gov/books/NBK549825/).

See [asset credits](public/anatomy/CREDITS.txt), [licence](public/anatomy/LICENSE.txt) and the [per-file manifest](public/anatomy/parcels.json). To reproduce the buffers with Python 3, run `python3 scripts/import_surface.py /path/to/pial_DK_obj.tar.bz2` with the original archive. The importer validates its SHA-256.

The camera sits on the negative X (left) side, with positive Z up and positive Y (anterior) projecting left. The frontal pole averages Y +60.2 and the lateral occipital parcel Y −82.8. The precentral parcel lies anterior to the postcentral parcel by 14.5 units between their mean vertex positions. The viewer orbits the common bounding-box centre.
