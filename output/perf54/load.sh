#!/bin/sh
# FPS57: is it fair to open a test browser now? prints CPU speed limit and the busiest renderer of the owner's own Brave (parent pid $1)
limit=$(pmset -g therm | awk '/CPU_Speed_Limit/ {print $3}')
owner=$(ps -Ao ppid,pcpu,command | awk -v p="${1:-11229}" '$1==p && /Renderer/ {print $2}' | sort -nr | head -1)
echo "cpu_limit=${limit:-?} owner_renderer=${owner:-0}"
