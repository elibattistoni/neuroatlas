"""Convert Brainder's original pial DK OBJ archive to indexed browser buffers."""
import argparse
import hashlib
import json
import struct
import tarfile
from pathlib import Path

ARCHIVE_SHA256 = "fb2d99d1d18fd8f1c03c9b67fa9311363a784f7ba61055630dc7927e4704b00b"
TARGET = "lh.pial.DK.precentral.obj"


def convert(archive, destination):
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    if digest != ARCHIVE_SHA256:
        raise ValueError("Expected the original Brainder pial_DK_obj.tar.bz2 archive")
    buffer = bytearray()
    parcels = []
    with tarfile.open(archive, "r:bz2") as source:
        for member in sorted(source.getmembers(), key=lambda item: item.name):
            path = Path(member.name)
            if not (member.isfile() and path.match("pial_DK_obj/lh.pial.DK.*.obj")):
                continue
            vertices, faces = [], []
            for line in source.extractfile(member):
                fields = line.split()
                if fields[:1] == [b"v"]:
                    x, y, z = map(float, fields[1:])
                    vertices.append((x, y, z))
                elif fields[:1] == [b"f"]:
                    a, b, c = (int(value) - 1 for value in fields[1:])
                    faces.append((a, b, c))
            offset = len(buffer)
            for vertex in vertices:
                buffer.extend(struct.pack("<3f", *vertex))
            for face in faces:
                if min(face) < 0 or max(face) >= len(vertices):
                    raise ValueError(f"Invalid triangle in {path}")
                buffer.extend(struct.pack("<3I", *face))
            parcels.append(dict(file=path.name, offset=offset, vertices=len(vertices),
                                triangles=len(faces)))
    if len(parcels) != 35 or not any(p["file"] == TARGET for p in parcels):
        raise ValueError("Incomplete left hemisphere")
    destination.mkdir(parents=True, exist_ok=True)
    (destination / "left.bin").write_bytes(buffer)
    (destination / "parcels.json").write_text(json.dumps(parcels, indent=2) + "\n")
    print(f"{len(parcels)} parcels, {sum(p['triangles'] for p in parcels)} triangles")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    convert(args.archive, Path(__file__).resolve().parents[1] / "public" / "anatomy")
