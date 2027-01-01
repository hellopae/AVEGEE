#!/bin/zsh
# one line every 4 s: time, CPU limit, which card drives the screen, load of both cards
while true; do
 m=$(system_profiler SPDisplaysDataType 2>/dev/null | awk '/Chipset Model/{c=$0} /Main Display/{print c}' | sed 's/.*: //')
 i=$(ioreg -l -w0 -r -c IntelAccelerator | grep -o '"Device Utilization %"=[0-9]*' | head -1 | cut -d= -f2)
 a=$(ioreg -l -w0 -r -c AMDRadeonX6000_AMDNavi14GraphicsAccelerator | grep -oE '"(Device Utilization %|Core Clock\(MHz\)|Temperature\(C\)|Total Power\(W\))"=[0-9]*' | head -4 | cut -d= -f2 | tr '\n' ' ')
 echo "$(date +%T) cpu $(pmset -g therm | awk '/Speed_Limit/{print $3}') screen=$m intel%=$i amd(util clock temp W)=$a"; sleep 4
done
