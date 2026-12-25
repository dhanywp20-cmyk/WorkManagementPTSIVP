#!/usr/bin/env bash
set -e
F="$1"; DIR="$2"; shift 2
geser=0
for pasangan in "$@"; do
  baris="${pasangan%%|*}"; nama="${pasangan##*|}"
  node scripts/refaktor/ekstrak-jsx.mjs "$F" "$((baris + geser))" "$nama" "$DIR/$nama.tsx"
  geser=$((geser + 1))
done
