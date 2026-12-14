# Draws Leonardo's Workshop's 18x12 Wonder icon: a wooden cog before a workshop's arched window. Written from nothing
#  here (no source art), so it's this repository's own, under its licence. Run: python3 -I tools/leonardosworkshop.py
import struct, sys, zlib, os

ROWS = [
    "..................",
    "......wwwwww......",
    ".....wsssssswk....",
    "....wsscccsswk....",
    "...wsc.cCc.cswk...",
    "...wsccCoCccswk...",
    "...wsc.cCc.cswk...",
    "...wssscccsssk....",
    "..wwwwwwwwwwwwwk..",
    "..wbbbbbbbbbbbbk..",
    "..kkkkkkkkkkkkkk..",
    "..................",
]
PALETTE = {
    ".": (0, 0, 0, 0),
    "w": (198, 160, 104, 255),  # stone, lit
    "k": (92, 64, 40, 255),  # shadow
    "s": (120, 160, 208, 255),  # sky through the window
    "c": (176, 112, 48, 255),  # wood
    "C": (216, 152, 72, 255),  # wood, lit
    "o": (60, 40, 24, 255),  # axle
    "b": (150, 110, 70, 255),  # bench
}


def png(rows):
    height, width = len(rows), len(rows[0])
    raw = b"".join(
        b"\x00" + b"".join(bytes(PALETTE[pixel]) for pixel in row) for row in rows
    )

    def chunk(kind, data):
        return (
            struct.pack(">I", len(data))
            + kind
            + data
            + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
        )

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


assert all(len(row) == 18 for row in ROWS) and len(ROWS) == 12
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art", "wonders", "leonardosworkshop.png")
open(out, "wb").write(png(ROWS))
print(out)
