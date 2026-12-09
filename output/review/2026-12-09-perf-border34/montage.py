from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out=Path(__file__).resolve().parent
frames=out/'.scratch'/'frames'
font='/System/Library/Fonts/Supplemental/Arial.ttf'
regular=ImageFont.truetype(font,22)
title=ImageFont.truetype(font,31)
navy=(16,22,34)
light=(233,238,248)
muted=(169,185,210)

def sheet(filename, heading, rows, cols, width=720):
    h=round(width*9/16)
    margin=14
    panel=Image.new('RGB',(margin+(width+margin)*len(cols),74+(h+64)*len(rows)),navy)
    draw=ImageDraw.Draw(panel)
    draw.text((margin,18),heading,font=title,fill=light)
    for row,(label,images) in enumerate(rows):
        y=72+(h+64)*row
        draw.text((margin,y),label,font=regular,fill=light)
        for col,(subtitle,image) in enumerate(zip(cols,images)):
            left=margin+(width+margin)*col
            draw.text((left,y+26),subtitle,font=regular,fill=muted)
            with Image.open(frames/image) as im:
                panel.paste(im.resize((width,h),Image.Resampling.LANCZOS),(left,y+53))
    panel.save(out/filename,'WEBP',quality=88,method=6)

route_labels=['Route 1-2  |  1.70 -> 1.90 -> 2.24','Route 2-3  |  1.12 -> 1.90 -> 2.24','Route 3-4  |  1.12 -> 1.90 -> 2.24']
cols=['Before / default','After / near','After / closest']
sheet('zoom-routes.webp','Route camera | same saved position per row',[(label,[f'before-zoom-route-{i}-a.jpg',f'after-zoom-route-{i}-a.jpg',f'after-zoom-route-{i}-b.jpg']) for i,label in enumerate(route_labels,1)],cols)
sheet('zoom-courtyards.webp','Four gate courtyards | cover scale 1.00 -> 1.25 -> 1.55',[(f'Zone {i}',[f'before-zoom-gate-{z}-a.jpg',f'after-zoom-gate-{z}-a.jpg',f'after-zoom-gate-{z}-b.jpg']) for i,z in enumerate(['th','asia','west','cyberhell'],1)],cols)
sheet('fx34.webp','Border 3-4 | weather along the trail',[(label,[f'{phase}-fx-34-{i}.jpg' for i in range(1,4)]) for phase,label in [('before','Main'),('after','Progress-based mix')]],['Start / 12%','Middle / 49%','End / 86%'],800)
