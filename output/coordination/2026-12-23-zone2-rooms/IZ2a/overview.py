from pathlib import Path
from PIL import Image,ImageDraw
import json,os
D=Path(__file__).parent
keys=['sala','krata','tarang','ngiw','lokan']
allimg=Image.new('RGB',(1000,5*562),'#182233')
layers=Image.new('RGB',(925,5*495))
lights=Image.new('RGB',(1500,5*402))
for i,k in enumerate(keys):
 im=Image.open(D/k/'walk-after.jpg')
 allimg.paste(im.resize((1000,535)),(0,i*562+27))
 ImageDraw.Draw(allimg).text((16,i*562+7),k.upper()+'     /     walkable + retained (green), added (cyan), removed (red), solid (amber), contacts (yellow), anchors (white)',fill='#f0f5ef')
 layers.paste(Image.open(D/(k+'-alpha.png')).resize((925,495)),(0,i*495))
 for j,name in enumerate(['after','light']):
  lights.paste(Image.open(D/k/(name+'.png')).resize((750,402)),(750*j,i*402))
 assert len(json.loads((D/(k+'.points')).read_text()))*348==Image.open(D/k/'edges-4x.jpg').height
allimg.save(D/'walk-after.jpg',quality=96,subsampling=0)
layers.save(D/'masks.jpg',quality=95,subsampling=0)
lights.save(D/'lights.jpg',quality=95,subsampling=0)
