#!/usr/bin/env python3
"""Print the tracked link code for an email address.
Usage: python3 -I link_code.py someone@company.com [--onepager|--home]
The code is the first 6 characters of base32(sha256(lowercased email)), so any
session can recompute it. It matches the "Link code" column in the outreach tracker."""
import base64, hashlib, sys

def link_code(email: str) -> str:
    h = hashlib.sha256(email.strip().lower().encode()).digest()
    return base64.b32encode(h).decode().lower()[:6]

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    c = link_code(sys.argv[1])
    if "--home" in sys.argv:
        print(f"https://komodorecruiting.com/?r={c}")
    elif "--onepager" in sys.argv:
        print(f"https://komodorecruiting.com/one-pager?r={c}")
    else:
        print(c)
