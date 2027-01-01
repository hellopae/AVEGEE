#!/bin/zsh
# FPS54: every scene group, one Brave session each. sweep.sh <port> <outdir> <label> <performance|high> [group ...]
cd "${0:a:h}"; port=$1; out=$2; label=$3; mode=$4; shift 4
groups=($@); (( $#groups )) || groups=(town gates roads interiors battles courts rooms:th rooms:asia rooms:west rooms:cyberhell)
for g in $groups; do echo "== $g $(date +%H:%M:%S)"; python3 bench.py $port $out $label $mode $g; done
echo "== done $(date +%H:%M:%S)"
