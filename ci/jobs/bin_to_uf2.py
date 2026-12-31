#!/usr/bin/env python3
import argparse
import pathlib
import struct

UF2_MAGIC_START0 = 0x0A324655
UF2_MAGIC_START1 = 0x9E5D5157
UF2_MAGIC_END = 0x0AB16F30
UF2_FLAG_FAMILY_ID = 0x00002000


def convert_bin_to_uf2(bin_bytes: bytes, base_addr: int, family_id: int) -> bytes:
    chunk_size = 256
    num_blocks = max(1, (len(bin_bytes) + chunk_size - 1) // chunk_size)
    out = bytearray()
    for block_no in range(num_blocks):
        chunk = bin_bytes[block_no * chunk_size : (block_no + 1) * chunk_size]
        padded = chunk + b"\x00" * (476 - len(chunk))
        header = struct.pack(
            "<IIIIIIII",
            UF2_MAGIC_START0,
            UF2_MAGIC_START1,
            UF2_FLAG_FAMILY_ID,
            base_addr + (block_no * chunk_size),
            len(chunk),
            block_no,
            num_blocks,
            family_id,
        )
        out.extend(header)
        out.extend(padded)
        out.extend(struct.pack("<I", UF2_MAGIC_END))
    return bytes(out)


def main() -> int:
    parser = argparse.ArgumentParser(description="Convert a raw binary image into UF2 format")
    parser.add_argument("input_bin")
    parser.add_argument("output_uf2")
    parser.add_argument("--base", default="0x10000000")
    parser.add_argument("--family", default="0xE48BFF56")
    args = parser.parse_args()

    raw = pathlib.Path(args.input_bin).read_bytes()
    uf2 = convert_bin_to_uf2(raw, int(args.base, 16), int(args.family, 16))
    pathlib.Path(args.output_uf2).write_bytes(uf2)
    print(f"UF2_OK in={args.input_bin} out={args.output_uf2} bytes={len(uf2)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
