"""Generate or check the searchable inventory for the bundled left DK surface."""

import argparse
from collections import Counter
import json
from pathlib import Path
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
ANATOMY = ROOT / "public" / "anatomy"
INVENTORY = ROOT / "data" / "left-hemisphere-inventory.json"
UNKNOWN = "lh.pial.DK.unknown.obj"

LABELS = {
    "bankssts": "Banks of the superior temporal sulcus",
    "caudalanteriorcingulate": "Caudal anterior cingulate",
    "caudalmiddlefrontal": "Caudal middle frontal",
    "cuneus": "Cuneus",
    "entorhinal": "Entorhinal cortex",
    "frontalpole": "Frontal pole",
    "fusiform": "Fusiform gyrus",
    "inferiorparietal": "Inferior parietal",
    "inferiortemporal": "Inferior temporal gyrus",
    "insula": "Insula",
    "isthmuscingulate": "Isthmus of the cingulate gyrus",
    "lateraloccipital": "Lateral occipital cortex",
    "lateralorbitofrontal": "Lateral orbitofrontal cortex",
    "lingual": "Lingual gyrus",
    "medialorbitofrontal": "Medial orbitofrontal cortex",
    "middletemporal": "Middle temporal gyrus",
    "paracentral": "Paracentral lobule",
    "parahippocampal": "Parahippocampal gyrus",
    "parsopercularis": "Pars opercularis",
    "parsorbitalis": "Pars orbitalis",
    "parstriangularis": "Pars triangularis",
    "pericalcarine": "Pericalcarine cortex",
    "postcentral": "Postcentral gyrus",
    "posteriorcingulate": "Posterior cingulate",
    "precentral": "Precentral gyrus",
    "precuneus": "Precuneus",
    "rostralanteriorcingulate": "Rostral anterior cingulate",
    "rostralmiddlefrontal": "Rostral middle frontal",
    "superiorfrontal": "Superior frontal gyrus",
    "superiorparietal": "Superior parietal",
    "superiortemporal": "Superior temporal gyrus",
    "supramarginal": "Supramarginal gyrus",
    "temporalpole": "Temporal pole",
    "transversetemporal": "Transverse temporal gyrus",
}
LABELS_BY_FILE = {f"lh.pial.DK.{parcel}.obj": label for parcel, label in LABELS.items()}


def build_inventory(manifest, buffer_size):
    counts = Counter(parcel["file"] for parcel in manifest)
    expected = LABELS_BY_FILE.keys() | {UNKNOWN}
    duplicates = sorted(file for file, count in counts.items() if count > 1)
    missing = sorted(expected - counts.keys())
    unexpected = sorted(counts.keys() - expected)
    problems = []
    if duplicates:
        problems.append(f"Duplicate mesh IDs: {', '.join(duplicates)}")
    if missing:
        problems.append(f"Missing mesh IDs: {', '.join(missing)}")
    if unexpected:
        problems.append(f"Unrecognized mesh IDs: {', '.join(unexpected)}")
    if problems:
        raise ValueError("\n".join(problems))

    end = 0
    for parcel in sorted(manifest, key=lambda parcel: parcel["offset"]):
        offset = parcel["offset"]
        vertices = parcel["vertices"]
        triangles = parcel["triangles"]
        if (any(type(value) is not int for value in (offset, vertices, triangles))
                or offset != end or vertices <= 0 or triangles <= 0):
            raise ValueError(f"Invalid mesh range for {parcel['file']}")
        # Each vertex and each triangle occupies three 4-byte values.
        end = offset + 12 * (vertices + triangles)
        if end > buffer_size:
            raise ValueError(f"Mesh data missing or truncated for {parcel['file']}")
    if end != buffer_size:
        raise ValueError("Surface buffer contains data outside the manifest ranges")

    return {
        "regions": [
            {"file": file, "label": LABELS_BY_FILE[file], "hemisphere": "left"}
            for file in sorted(counts.keys() - {UNKNOWN})
        ],
        "excluded": [
            {
                "file": UNKNOWN,
                "label": "Unknown",
                "hemisphere": "left",
                "reason": "The mesh has no named Desikan–Killiany region.",
            }
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify without writing files")
    args = parser.parse_args()
    try:
        manifest = json.loads((ANATOMY / "parcels.json").read_text(encoding="utf-8"))
        inventory = build_inventory(manifest, (ANATOMY / "left.bin").stat().st_size)
        generated = json.dumps(inventory, ensure_ascii=False, indent=2) + "\n"
        if args.check:
            if INVENTORY.read_text(encoding="utf-8") != generated:
                raise ValueError("Inventory is out of date. Rerun without --check.")
        else:
            INVENTORY.parent.mkdir(parents=True, exist_ok=True)
            with TemporaryDirectory(dir=INVENTORY.parent) as directory:
                snapshot = Path(directory) / INVENTORY.name
                snapshot.write_text(generated, encoding="utf-8")
                snapshot.replace(INVENTORY)
    except (OSError, KeyError, TypeError, ValueError) as error:
        parser.exit(1, f"Inventory error: {error}\n")

    print(f"{len(inventory['regions'])} regions, {len(inventory['excluded'])} excluded")


if __name__ == "__main__":
    main()
