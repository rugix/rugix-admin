#!/usr/bin/env bash
# Generate once with a host binary, including for cross-compiled releases.
set -euo pipefail

mkdir -p build/completions
for shell in bash fish zsh; do
    "$1" completions "$shell" > "build/completions/rugix-admin.$shell"
done

# Exercise Bash dispatch for the hyphenated executable name.
source build/completions/rugix-admin.bash
COMP_WORDS=(rugix-admin --add)
COMP_CWORD=1
_rugix-admin rugix-admin --add rugix-admin
[[ "${COMPREPLY[*]}" == --address ]]
