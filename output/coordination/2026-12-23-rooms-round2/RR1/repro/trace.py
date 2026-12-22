"""Refine original mesh cutouts in native painting pixels. Run from repo root."""
from look import *
import cv2 as cv
cv.setNumThreads(1)
# Refine within an uncertain band. Nearest examples in local colour and xy
# separate floor from ornament without smoothing away islands or thin spikes.
def refine(img,guide,radius=2,weight=3):
 from scipy.spatial import cKDTree
 kernel=cv.getStructuringElement(cv.MORPH_ELLIPSE,(2*radius+1,)*2)
 border=cv.morphologyEx(guide,cv.MORPH_GRADIENT,kernel)
 inner=cv.erode(guide,kernel)
 fringe=(inner==0)&(guide==1)
 core=guide&(cv.distanceTransform(guide,cv.DIST_L2,5)>=1.9)
 thin=(cv.dilate(core,np.ones((5,5),'uint8'))==0)&(guide!=0)
 maxima=cv.distanceTransform(guide,cv.DIST_L2,5)
 anchors=(maxima==cv.dilate(maxima,np.ones((3,3),'uint8')))&(guide==1)
 certain=(border==0)|anchors
 def points(y,x):
  col=img[y,x].astype(float)
  return np.column_stack((col,(col[:,0]-col[:,2])*1.5,y*weight,x*weight))
 y,x=np.where(certain&(cv.dilate(border,np.ones((9,9),'uint8'))!=0))
 b,a=np.where(~certain)
 if not len(b):return guide
 dist,idx=cKDTree(points(y,x)).query(points(b,a),k=4)
 w=1/(dist+1)**2
 score=(guide[y,x][idx]*w).sum(1)/w.sum(1)
 out=guide.copy()
 out[b,a]=(score+guide[b,a]*.24>.62)
 return out

def trace(k,id='front',rad=4):
 cv.setRNGSeed(17)
 bg,front=load(k)
 path=rooms[k]['front'] if id=='front' else next(p for p in rooms[k]['depth'] if '-'+id+'-v' in p)
 rgb=np.array(bg); a=(np.asarray(Image.open(path))[:,:,3]>=128).astype('uint8')
 H,W=a.shape
 def guide(points,fill=1):
  cv.fillPoly(a,[np.array(points,np.int32)],fill)
 def edge(x,y,r,b,pad=2):
  a[y:b,x:r]=refine(rgb[y:b,x:r],a[y:b,x:r],pad)
 def fit(x,y,r,b,pad=rad,keep=(),clear=()):
  aa=a[y:b,x:r]; img=rgb[y:b,x:r].copy()
  size=(2*pad+1,)*2
  grain=cv.getStructuringElement(cv.MORPH_ELLIPSE,size)
  m=(aa+2).copy()
  m[cv.erode(aa,grain)>0]=1
  m[cv.dilate(aa,grain)==0]=0
  # Pin the centre of fine spires.
  dd=cv.distanceTransform(aa,cv.DIST_L2,5)
  m[(dd>0)&(dd==cv.dilate(dd,np.ones((5,5),'uint8')))]=1
  for val,lines in enumerate((clear,keep)):
   for line in lines:cv.polylines(m,[np.array(line,np.int32)-[x,y]],False,val,2)
  cv.grabCut(img,m,None,None,None,5,cv.GC_INIT_WITH_MASK)
  aa[:]=m%2
 def upper(x,y,r,b,pad=rad):
  # Only the exposed top, leave lower edges of the original cut intact.
  aa=a[y:b,x:r]; orig=aa.copy()
  fit(x,y,r,b,pad)
  rows=np.arange(b-y)[:,None]
  deep=rows>np.where(orig.any(0),orig.argmax(0)+24,b-y)
  aa[deep]=orig[deep]
 if k=='krajok':
  for flip in [False,True]:
   def shape(coords):
    return [(W-x if flip else x,y) for x,y in coords]
   guide(shape([(657,770),(662,716),(681,730),(675,713),(693,709),(696,702),(686,696),(695,673),(705,635),(715,675),(727,700),(711,709),(730,727),(745,751),(752,747),(751,737),(743,732),(755,691),(767,723),(760,735),(766,775)]))
   keep=[[(704,641),(705,727)],[(756,696),(756,746)],[(664,723),(673,764)],[(693,676),(689,697),(705,702),(724,693),(716,672)]]
   clear=[[(699,682),(698,692)],[(711,682),(712,692)],[(735,704),(735,726)]]
   clear+=list(map(lambda c:c,[[(668,708),(665,713)],[(734,714),(742,734),(742,747)],[(749,720),(749,726)],[(762,720),(762,726)],[(684,712),(682,720)]]))
   fit(935 if flip else 646,625,1078 if flip else 783,784,12,list(map(shape,keep)),list(map(shape,clear)))
  for l,r in [(648,778),(939,1069)]:
   R,G,B=cv.split(rgb[628:768,l:r].astype(int))
   # Catch the floor showing between the trident and each shoulder
   roi=a[628:768,l:r]
   roi[(R-B<47)&(R>70)&(B>49)]=0
   edge(l,628,r,768)
  upper(530,685,636,814,4);upper(1080,685,1185,814,4)
 elif k=='lokan' and id=='front':
  for x,r in [(525,779),(936,1191)]:
   # Red/gold ornament against blue ice. Follow the dark outline too.
   roi=a[595:791,x:r]; patch=rgb[595:791,x:r].astype(int)
   diff=patch[:,:,0]-patch[:,:,2]
   roi[:]=((diff>6)&(cv.dilate(roi,np.ones((29,29),'uint8'))!=0))
   fit(x,595,r,791,4)
   a[759:791,x:r]=np.maximum(a[759:791,x:r],(np.asarray(front)[759:791,x:r,3]>128))
   edge(x,595,r,791)
  upper(55,500,520,840,3);upper(1192,500,1650,840,3)
 elif k=='lokan':
  if id=='ice-large':
   for l,t,r,b in [(1311,438,1396,545),(1396,410,1496,546),(1496,366,1632,549)]:edge(l,t,r,b,3)
  else:edge(1210,459,1313,542,3)
 elif k=='sala' and id=='desk':
  guide([(1399,456),(1410,476),(1414,477),(1414,478),(1417,462),(1420,459),(1423,474),(1438,475),(1438,423),(1399,423)],0)
  fit(1094,422,1521,558,4,keep=[[(1131,486),(1162,485)],[(1166,487),(1171,483)],[(1410,465),(1406,458)]],clear=[[(1166,471),(1199,471)],[(1223,481),(1245,481)],[(1413,456),(1413,469)],[(1427,456),(1426,469)]])
 elif k=='sala':
  for flip in [False,True]:
   def shape(coords):return [(W-x if flip else x,y) for x,y in coords]
   guide(shape([(48,686),(112,701),(194,726),(207,722),(246,722),(239,749),(335,750),(335,780),(48,780)]))
   guide(shape([(18,647),(41,643),(80,675),(78,694),(56,710),(18,700)]))
   if flip:fit(1420,649,1716,773,6)
   else:fit(0,649,296,773,6)
  upper(280,639,740,790,5); upper(976,639,1430,790,5)
 elif k=='ngiw':
  guide([(1425,650),(1426,640),(1430,640),(1432,659),(1464,667),(1486,659),(1483,642),(1492,648),(1495,674),(1431,695)])
  guide([(303,636),(296,632),(296,657),(261,661),(247,654),(248,674),(294,685)])
  edge(145,550,420,750,3)
  edge(1300,550,1605,750,3)
  fit(1414,630,1492,677,4,keep=[[(1427,642),(1429,660)],[(1430,663),(1454,668),(1483,660)]])
  fit(239,625,313,665,4,keep=[[(300,635),(299,651)],[(252,652),(278,658),(297,654)]])
  upper(420,620,792,804,4);upper(925,620,1295,804,4)
 elif k=='krata' and id=='front':
  for l,r in [(545,752),(962,1164)]:fit(l,610,r,752,5);edge(l,610,r,752)
  for l,r in [(126,300),(301,397),(1300,1670)]:edge(l,504,r,739,2)
 elif k=='krata' and id=='forge':
  fit(1226,419,1457,636,4,keep=[[(1331,436),(1331,463)],[(1431,446),(1431,466)],[(1293,477),(1293,521)]])
  edge(1226,419,1457,636)
 elif k=='krata' and id=='shed':
  edge(1410,245,1716,525,3)
 elif k=='dab' and id=='front':
  for l,r in [(611,786),(931,1106)]:fit(l,640,r,766,4);edge(l,640,r,766)
  edge(100,667,579,800);edge(1137,667,1616,800)
 elif k=='dab':fit(1345,350,1470,567,4)
 elif k=='lan':
  for x,r in [(600,798),(919,1117)]:fit(x,610,r,783,6);edge(x,610,r,783)
  guide([(751,639),(746,685),(754,685)]);guide([(962,639),(957,685),(965,685)]);edge(732,618,979,697)
  upper(310,640,591,821,4);upper(1120,640,1517,821,4)
 elif k=='sawan':
  for x,r in [(556,630),(1032,1115),(610,725),(980,1070),(50,500),(1200,1650)]:
   edge(x,636,r,838,3)
 elif k=='tarang':
  for flip in [False,True]:
   guide([(W-x if flip else x,y) for x,y in [(162,763),(203,764),(230,771),(242,761),(251,767),(316,777),(355,778),(355,800),(227,789),(206,775),(169,774)]])
  edge(30,665,1683,810,3)
 elif k=='tea':
  for x,r in [(16,380),(380,690),(1010,1320),(1320,1672)]:edge(x,340,r,895,3)
 elif k=='canteen':
  for x,r in [(23,447),(447,923),(923,1369)]:edge(x,326,r,936,3)
  for x,y in [(58,383),(277,477),(562,649),(875,842),(1184,677),(1332,855)]:
   edge(x-25,y-8,x+26,y+59,2)
 # Use the projected solids to bound the fine pass. For long straight
 # edges or narrow spires give intelligent scissors short guide strokes.
 solids=json.loads((d/'mesh.json').read_text())[k]['solids']
 def bounds(name,pad):
  o=next(s for s in solids if s['id']==name)
  xx,yy=zip(*[(x*W/rooms[k]['width'],(y-z)*H/rooms[k]['height']) for face in o['faces'] for x,y,z in face])
  return max(0,int(min(xx))-pad),max(0,int(min(yy))-pad),min(W,int(max(xx))+pad),min(H,int(max(yy))+pad)
 def scissors(pts):
  coords=np.array(pts,np.int32)
  l,t=np.maximum(0,np.min(coords,axis=0)-6)
  r,b=np.max(coords,axis=0)+7
  sc=cv.segmentation_IntelligentScissorsMB()
  sc.applyImage(rgb[t:b,l:r].copy())
  lines=[]
  for p,q in zip(coords[:-1],coords[1:]):
   sc.buildMap(tuple(map(int,p-[l,t])))
   seq=sc.getContour(tuple(map(int,q-[l,t]))).reshape(-1,2)+[l,t]
   # Reject detours through floor tile grout.
   if len(seq)>np.linalg.norm(p-q)*1.5+2:seq=[p,q]
   lines.extend(seq)
  return lines
 def ridge(pts,margin=10):
  coords=np.array(pts,np.int32)
  seam=scissors(pts)
  strip=np.zeros_like(a);cv.polylines(strip,[coords],False,1,2*margin)
  fill=np.zeros_like(a)
  cv.fillPoly(fill,[np.array([*seam,(pts[-1][0],H),(pts[0][0],H)],np.int32)],1)
  strip[:,:pts[0][0]]=0;strip[:,pts[-1][0]+1:]=0
  if k=='canteen':
   strip[:,:]=0
   strip[:,pts[0][0]:pts[-1][0]+1]=1
   strip[fill>0]=0
   cv.polylines(strip,[coords],False,1,10)
   strip[:,:pts[0][0]]=0;strip[:,pts[-1][0]+1:]=0
  a[strip>0]=fill[strip>0]
 def stem(points,width=1):
  cv.polylines(a,[np.array(points,np.int32)],False,1,width)
 if k=='canteen':
  for name in ['post-139','post-281','post-438','post-592','post-666']:
   x,y,r,b=bounds(name,22)
   a[y:b,x:r]=(np.asarray(front)[y:b,x:r,3]>120)
  ridge([(80,410),(161,459),(255,516),(255,523),(263,518),(261,509),(265,499),(272,495),(271,487),(278,477),(284,486),(282,496),(294,508),(292,518),(301,523),(301,548),(418,622),(537,698),(545,695),(542,684),(554,671),(553,661),(561,651),(569,663),(567,671),(578,682),(576,695),(588,702),(588,733),(720,818),(845,899),(858,891),(855,880),(868,864),(866,854),(875,842),(884,853),(882,864),(895,879),(893,891),(901,896)],7)
  ridge([(901,896),(1030,825),(1158,757),(1158,728),(1170,722),(1166,711),(1177,698),(1176,690),(1185,678),(1194,690),(1192,697),(1202,709),(1199,722),(1211,728),(1211,750),(1306,899),(1316,894),(1314,880),(1325,870),(1323,862),(1332,850),(1341,861),(1339,870),(1350,882),(1347,893),(1357,901)],7)
 if k=='sala' and id=='desk':
  ridge([(1128,484),(1146,483),(1148,486),(1165,486),(1163,476),(1200,476),(1213,477),(1218,486),(1251,485),(1251,476),(1294,475),(1303,475),(1308,484),(1340,484),(1342,480),(1394,479),(1397,484),(1408,485)],4)
  for pts in [[(1403,460),(1414,485)],[(1418,462),(1419,488)],[(1427,468),(1424,486)],[(1431,470),(1427,484)]]:stem(pts)
  edge(1400,455,1432,489,1)
 if k=='sala' and id=='front':
  for i in range(2):
   pts=[(64,695),(75,697),(96,701),(108,700),(110,704),(193,727),(207,722),(246,722),(244,729),(237,741),(239,749),(316,749),(320,741),(326,734),(330,743),(337,749),(400,749),(486,752)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,7)
  for j in [0,W-75]:
   a[620:696,j:j+75]=1
  for j in [0,W-90]:
   edge(j,616,j+90,716)
 if k=='krajok':
  for i in range(2):
   def mirror(line):return [(W-x if i else x,y) for x,y in line]
   for line in [[(695,666),(694,677),(687,689),(689,698),(699,703)],[(717,667),(717,678),(725,690),(722,700),(708,705)],[(745,710),(743,724),(746,731),(756,735),(765,731),(770,726),(766,710)],[(756,694),(756,736)],[(689,710),(681,716),(679,725),(683,734)]]:
    stem(mirror(line),3)
   for line in [[(745,710),(743,724),(746,731),(756,735),(765,731),(770,726),(766,710)],[(756,694),(756,736)]]:
    stem(mirror(line),4)
   x,y,r,b=bounds('guardian-east' if i else 'guardian-west',40)
   edge(x,y,r,759,2)
 if k=='ngiw':
  ridge([(1425,652),(1425,643),(1429,640),(1427,648),(1434,661),(1446,666),(1466,665),(1487,658),(1482,645),(1494,648)],4)
  for x,y in [(1508,572),(1427,640),(226,559),(388,629),(300,632)]:
   stem([(x,y),(x,y+14)])
  for l,r in [(149,207),(250,292),(1438,1480),(1528,1593)]:
   # Restore open tracery below the top rail.
   a[677:714,l:r]&=(np.asarray(front)[677:714,l:r,3]>127)
 if k=='lokan' and id=='front':
  for x0,x1 in [(537,777),(935,1182)]:
   region=a[592:815,x0:x1]
   n,lab,stats,_=cv.connectedComponentsWithStats(region)
   region[stats[lab,4]<180]=0
 if k=='krata' and id=='front':
  ridge([(421,731),(504,734),(574,735)],5)
  ridge([(1144,734),(1220,734),(1292,731)],5)
 if k=='tarang':
  for i in range(2):
   pts=[(155,764),(165,768),(169,759),(181,749),(186,760),(197,765),(197,771),(228,775),(242,761),(253,766),(253,771),(349,774)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,5)
   x0=147 if not i else W-202
   a[722:793,x0:x0+55]=np.asarray(front)[722:793,x0:x0+55,3]>100
   edge(x0,722,x0+55,793,2)
 if k=='dab' and id=='front':
  for l,r in [(577,644),(1072,1139)]:
   a[706:775,l:r]=np.asarray(front)[706:775,l:r,3]>127
 if k=='ngiw':
  for x in [526,1191]:
   stem([(x,673),(x,704)],2)
   edge(x-8,666,x+9,712,2)
 if k=='sala' and id=='front':
  for i in [0,1]:
   pts=[(238,750),(316,750),(319,742),(325,734),(330,743),(337,748),(360,748),(364,745),(367,748),(446,751),(505,750),(509,733),(516,749),(576,747),(609,740)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,6)
   x=509 if not i else W-509
   stem([(x,734),(x,751)],4)
   edge(x-11,728,x+11,756,2)
 if k=='sawan':
  for i in [0,1]:
   for pts in [[(195,769),(249,773)],[(276,776),(300,779)],[(380,791),(453,795),(551,798)],[(571,798),(590,798)]]:
    if i:pts=[(W-x,y) for x,y in reversed(pts)]
    ridge(pts,20)
   x=168 if not i else W-168
   stem([(x,672),(x,702)],2)
   edge(x-9,665,x+9,708,2)
 if k=='krajok':
  for i in [0,1]:
   pts=[(304,793),(316,785),(316,773),(324,771),(326,747),(333,753),(335,737),(341,713),(349,740),(353,752),(362,749),(357,765),(365,778),(365,781),(380,781),(381,791),(505,791),(561,791),(568,768),(580,768),(584,729),(598,700),(606,731),(613,750),(618,765)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,26)
   for x in ([W-341,W-598] if i else [341,598]):
    edge(x-26,699,x+26,783,3)
 if k=='lokan' and id=='front':
  for i in [0,1]:
   pts=[(500,802),(534,802),(536,782),(546,750),(559,779),(571,783),(571,775),(586,748),(593,715),(610,744),(609,758),(625,765)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,18)
   x=1149 if i else 567
   edge(x-45,710,x+46,794,3)
 if k=='krata' and id=='front':
  for i in [0,1]:
   pts=[(427,735),(497,736),(575,736)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,9)
 # Image-guided local corrections after 4x review. Points are on zoomed
 # samples and limit the path where neighbouring colours are identical.
 def closeup(x,y,pts,width):
  ridge([(x+i//4,y+j//4) for i,j in pts],width)
 def gap(x,y,pts):
  coords=[(x+i//4,y+j//4) for i,j in pts]
  guide(scissors(coords+[coords[0]]),0)
 if k=='dab' and id=='front':
  closeup(654,642,[(36,340),(55,296),(67,250),(73,303),(102,301),(104,235),(124,184),(144,231),(148,177),(172,146),(196,108),(211,77),(220,98),(246,144),(256,153),(277,194),(289,193),(308,238),(315,287),(337,211),(365,281),(355,329),(372,356)],10)
  closeup(955,636,[(26,405),(39,340),(64,233),(76,305),(99,311),(95,266),(113,228),(129,247),(144,170),(166,207),(174,140),(189,104),(203,138),(223,166),(237,159),(262,197),(268,229),(289,217),(309,266),(314,324),(340,274),(353,332),(362,361)],12)
 if k=='sala' and id=='desk':
  closeup(1110,457,[(22,169),(31,154),(71,151),(71,114),(78,100),(143,101),(148,105),(212,105),(218,76),(299,76),(402,77),(420,105),(562,105),(569,73),(633,74),(765,70),(790,100),(790,105),(880,105)],7)
  for x1,x2 in [(1148,1163),(1216,1250),(1309,1341)]:
   for x in range(x1,x2):
    r=rgb[481:487,x,0].astype(int)
    y=481+np.diff(r).argmax()
    a[481:y,x]=0;a[y:489,x]=1
 if k=='ngiw':
  closeup(1410,620,[(55,112),(56,83),(66,74),(80,82),(69,94),(72,138),(106,170),(162,181),(222,178),(231,158),(250,172),(296,160),(291,119),(280,97),(280,54),(306,82),(338,63)],6)
  closeup(1470,558,[(90,234),(109,225),(139,182),(128,166),(139,124),(148,66),(163,116),(169,146),(176,166),(169,195),(185,225),(212,251),(195,283),(211,331),(236,342),(250,324),(264,345),(266,377),(294,388)],8)
  # Follow the outside of the concave spire and the lower lip.
  gap(1470,558,[(205,286),(255,290),(259,319),(235,335),(210,323)])
  stem([(1480,634),(1483,645),(1498,655)],2)
 if k=='krata' and id=='front':
  gap(632,614,[(116,215),(129,222),(147,244),(136,285),(139,312),(123,293),(112,271)])
  gap(977,607,[(304,249),(310,286),(289,313),(280,303)])
  gap(977,607,[(107,370),(135,379),(139,428),(123,413)])
  closeup(977,607,[(244,183),(267,162),(281,128),(283,79),(295,96),(306,144),(311,170)],6)
  closeup(632,614,[(112,137),(120,90),(139,53),(141,83),(146,115),(174,144)],5)
 if k=='krajok':
  gap(657,621,[(138,171),(168,161),(172,212),(166,298),(150,301),(145,280),(155,225)])
  gap(657,621,[(213,196),(240,164),(224,238),(231,278),(212,288),(203,263)])
  for x in [756,960]:
   stem([(x,688),(x,698)],2)
 if k=='lokan' and id=='front':
  gap(928,588,[(162,456),(187,431),(206,458),(208,491),(183,475),(171,477)])
  gap(667,593,[(283,426),(299,419),(301,449),(282,456)])
 if k=='krajok':
  gap(935,626,[(126,419),(162,388),(202,403),(204,475),(188,499),(151,509),(134,482)])
  gap(935,626,[(335,205),(347,197),(347,243),(354,274),(340,278)])
  gap(935,626,[(341,140),(353,149),(355,172),(346,187)])
  gap(935,626,[(250,270),(267,281),(282,285),(271,294),(251,292)])
  gap(935,626,[(395,445),(423,401),(460,392),(441,433),(427,450)])
  gap(657,621,[(301,416),(334,368),(342,390),(348,481),(328,484),(310,475)])
  for x in (756,961):stem([(x,694),(x,728)],5)
 if k=='lokan' and id=='front':
  closeup(1000,654,[(125,255),(140,212),(174,165),(176,113),(165,69),(185,79),(208,117),(218,179),(200,236),(218,283),(241,264),(254,318)],7)
  closeup(624,654,[(14,332),(47,278),(60,208),(78,177),(84,128),(111,73),(118,80),(106,121),(112,170),(145,218),(151,250)],5)
 if k=='sawan' and id=='front':
  closeup(1000,641,[(194,264),(198,204),(226,136),(251,110),(304,48),(311,58),(295,102),(274,176),(317,160),(303,210),(332,248),(337,209),(363,235),(405,236)],6)
  stem([(1071,661),(1077,653)],2)
  edge(1052,649,1082,685,2)
 if k=='ngiw':
  guide([(1486,644),(1495,644),(1495,650),(1491,648)])
 def railTop(xs,ys,kind):
  for x in range(xs[0],xs[-1]+1):
   y=round(np.interp(x,xs,ys))
   # Find the ink line (or white highlight) within two pixels of projection
   band=rgb[y-2:y+3,x].astype(float)
   score=band.mean(1) if kind=='white' else -band[:,0] if kind=='dark' else band[:,0]-band[:,2]
   if kind=='red':
    score=score+np.arange(2,-3,-1)*7
   else:score-=np.abs(np.arange(-2,3))*7
   top=y+int(score.argmax())-2
   a[y-10:top,x]=0
   a[top:y+6,x]=1
 if k=='dab' and id=='front':
  for xx,yy in [([238,282,327],[740,745,749]),([371,455,462],[754,762,763]),([501,581],[767,771])]:
   railTop(xx,yy,'dark')
   railTop([W-x for x in reversed(xx)],yy[::-1],'dark')
 if k=='sawan':
  for l,r in [(387,549),(1167,1329)]:
   railTop([l,r],[791,796] if l==387 else [796,791],'white')
 if k=='krata' and id=='front':
  # Along each lip, follow the local contrast change. Locate the
  # repeated openings from the actual uprights, not the pitch of v3.
  for l,r,t,v,gaps in [
    (202,240,724,724,[(201,212),(219,232),(233,239)]),
    (268,379,725,728,[(270,281),(289,298),(302,309),(318,328),(333,342),(351,362),(369,378)]),
    (434,574,729,732,[(434,448),(453,463),(473,484),(490,500),(511,520),(527,536),(546,557),(564,574)]),
    (1141,1280,732,729,[(1141,1152),(1159,1169),(1178,1188),(1194,1204),(1215,1226),(1232,1242),(1251,1262),(1268,1281)]),
    (1335,1446,729,725,[(1335,1344),(1351,1361),(1370,1380),(1386,1396),(1404,1412),(1418,1426),(1437,1446)]),
    (1490,1590,724,711,[(1490,1499),(1504,1512),(1523,1529),(1533,1542),(1553,1559),(1566,1574),(1584,1590)])]:
   for x in range(l,r+1):
    y=round(np.interp(x,[l,r],[t,v]))
    band=rgb[y-2:y+3,x].astype(float)
    # Dark ink between terrace and rail.
    top=y+np.argmin(band.mean(1)+np.abs(np.arange(-2,3))*10)-2
    a[y-10:top,x]=0
    a[top:y+25,x]=1
    if not any(i<=x<=j for i,j in gaps):continue
    # Warm highlights on the edges inside each baluster cut.
    v0=rgb[y+8:y+14,x].astype(float).mean(1)
    start=y+8+np.argmax(np.diff(v0)-np.abs(np.arange(5)-2)*7)+1
    v1=rgb[y+16:y+23,x].astype(float).mean(1)
    end=y+16+np.argmax(np.diff(v1)-np.abs(np.arange(6)-1)*8)+1
    a[start:end,x]=0
  # Solid ends and posts
  for l,r,top in [(240,259,725),(379,395,728),(417,434,730),(574,581,733),(1138,1141,732),(1280,1294,729),(1328,1335,729),(1446,1454,725)]:
   a[top:top+24,l:r]=1
  a[723:734,424:434]=1
  a[721:731,1280:1290]=1
  a[725:733,1328:1336]=1
  a[741:748,453:463]=0
 if k=='ngiw':
  # Trace the gold hook and complete the incised openings on each side.
  guide([(1427,664),(1433,665),(1436,680),(1427,680)])
  guide([(293,660),(300,661),(300,673),(292,673)])
  for l,r,top in [(167,202,644),(1530,1598,658)]:a[top:top+38,l:r]=1
  ridge([(166,639),(184,641),(186,635),(188,629),(191,638),(192,643),(201,644)],3)
  ridge([(1531,656),(1544,654),(1546,648),(1546,642),(1550,646),(1551,653),(1560,652),(1565,636),(1567,642),(1573,646),(1574,651),(1595,647)],4)
  for pts in [[(1439,682),(1454,681),(1450,688),(1452,691),(1447,697)],[(1459,680),(1469,679),(1471,694),(1465,698),(1459,695)],[(1476,678),(1481,678),(1482,694),(1476,695)],
              [(1530,668),(1536,667),(1530,674)],[(1533,679),(1536,671),(1538,672),(1539,684),(1535,686)],[(1539,667),(1544,667),(1542,670)],[(1552,667),(1557,676),(1553,675)],[(1554,666),(1563,665),(1558,671)],[(1557,678),(1560,677),(1563,681),(1558,684)],[(1574,662),(1582,661),(1577,668)],[(1576,676),(1579,676),(1579,681),(1576,680)],[(1580,670),(1585,662),(1596,669),(1582,681)],
              [(194,659),(197,658),(200,669),(197,672),(195,670)],[(173,653),(179,653),(181,655),(176,654),(172,658)],[(249,665),(254,668),(255,677),(248,677)],[(257,665),(264,667),(265,678),(260,682),(257,678)],[(272,670),(282,672),(279,681)]]:
   guide(pts,0)
 if k=='krata' and id=='front':
  a[726:733,418:426]=1
  # exposed upper rail behind the banyan, in front of the jars
  ridge([(117,573),(134,578),(137,564),(145,552),(149,562),(157,567),(157,576),(187,589),(239,602),(245,599),(244,591),(255,574),(260,585),(266,594),(261,601),(270,603)],6)
  guide([(241,604),(269,601),(271,634),(241,639)])
  guide([(121,577),(226,607),(232,614),(139,590)])
  for coords in [[(165,594),(182,600),(182,606),(165,600)],[(195,602),(211,607),(211,612),(195,607)],[(223,610),(239,615),(239,620),(223,615)]]:
   guide(scissors(coords+[coords[0]]),0)
  guide([(149,692),(164,710),(196,719),(199,728),(231,730),(240,722),(310,724),(344,724),(333,693),(210,677)])
  a[723:731,197:239]=1
  a[705:722,349:379]=0
  ridge([(259,725),(281,725),(343,726),(379,728)],4)
 if k=='ngiw':
  a[660:718,1181:1206]=0
  for xx in (526,1222):
   ridge([(xx-20,756),(xx-9,742),(xx-6,710),(xx-4,693),(xx-1,671),(xx+2,670),(xx+4,695),(xx+7,714),(xx+9,744),(xx+16,753)],5)
  guide([(1218,686),(1222,671),(1224,680),(1226,704),(1222,722),(1217,707)])
  guide([(1505,599),(1506,581),(1508,572),(1510,589),(1510,600)])
  guide([(1561,649),(1566,637),(1568,644),(1572,647),(1574,654),(1560,654)])
  guide([(1543,655),(1546,642),(1551,650),(1551,655)])
 if k=='lokan' and id=='front':
  n,lab,stats,_=cv.connectedComponentsWithStats(a)
  a[(stats[lab,0]==627)&(stats[lab,1]==672)]=0
  for i in [0,1]:
   pts=[(610,759),(613,770),(625,768),(633,763),(637,757),(641,760),(647,738)]
   if i:pts=[(W-x,y) for x,y in reversed(pts)]
   ridge(pts,9)
  stem([(1117,718),(1119,746)],3)
 if k=='krajok':
  for i in [0,1]:
   def mirror(line):return [(W-x if i else x,y) for x,y in line]
   for line in [[(706,646),(705,697)],[(695,669),(692,686),(686,692),(690,699),(700,703)],[(717,666),(720,680),(719,690)],[(724,681),(726,694),(719,702),(710,704)],[(746,708),(742,729),(748,734),(755,734),(765,733),(770,728),(766,710)]]:
    stem(mirror(line),3)
  guide([(963,730),(971,727),(973,712),(976,725),(975,732),(963,736)])
 if k=='sawan':
  a[664:722,1530:1560]=0
  for i in [0,1]:
   def side(p):return [(W-x if i else x,y) for x,y in p]
   pts=side([(142,755),(154,753),(151,722),(145,714),(154,714),(163,694),(165,685),(168,670),(172,682),(176,695),(187,710),(191,711),(184,723),(184,750),(193,756)])
   if i:pts=[(x+8,y) for x,y in reversed(pts)]
   if not i:
    guide([(145,753),(151,718),(156,720),(158,747)],0)
    ridge(pts,9)
    guide([(164,691),(168,670),(173,694),(183,712),(153,713)])
   pts=side([(244,771),(251,773),(249,749),(263,762),(264,758),(269,764),(280,777),(288,778),(302,777)])
   ridge(pts[::-1] if i else pts,7)
 if k=='tarang':
  for i in [0,1]:
   def side(p):return [(W-x if i else x,y) for x,y in p]
   for line in [[(129,739),(137,717),(144,733),(147,737),(154,740),(155,750),(165,755),(172,747),(177,746),(174,742),(180,724),(189,740),(183,746),(198,750),(195,758),(209,763),(215,765),(231,768),(241,761),(254,765),(256,773),(335,775)],
                [(341,769),(350,765),(347,757),(356,741),(364,756),(363,763),(379,765),(377,780),(452,781),(502,784),(510,773),(519,745),(529,761),(526,769),(536,770),(536,786),(552,786)]]:
    pts=side(line)
    ridge(pts[::-1] if i else pts,11)
   guide(side([(143,731),(152,741),(154,755),(169,757),(176,753),(187,742),(193,750),(194,762),(226,769),(252,770),(253,781),(233,788),(186,779),(177,773),(144,764)]))
   guide(side([(331,781),(349,773),(367,765),(377,765),(376,784),(519,788),(539,790),(558,790),(557,817),(510,820),(370,815),(365,808),(363,790),(332,787)]))
  for l,r,t,b in [(157,167,770,780),(200,204,780,792),(214,221,784,797),(230,232,788,796),
      (383,389,797,809),(402,411,798,810),(424,441,800,812),(454,470,801,814),(483,490,803,815),(501,506,803,816),(539,551,805,816)]:
   for i in [0,1]:
    x,u=(W-r,W-l) if i else (l,r)
    a[t:b+1,x:u+1]=0
  for x in (182,356,520,1192,1350,1531):
   edge(x-11,708,x+12,765,2)
 # Constrain the bright metal against similarly coloured floor inlay.
 def column(x0,x1,anchors):
  y,l,r=zip(*anchors)
  for j in range(y[0],y[-1]+1):
   row=rgb[j].astype(float)
   def contour(v):
    p=round(v)
    e=np.linalg.norm(np.diff(row[p-2:p+2],axis=0),axis=1)
    return p+np.argmax(e-[28,0,28])-1
   u=contour(np.interp(j,y,l));v=contour(np.interp(j,y,r)+1)
   a[j,x0:x1]=0
   a[j,u:max(v,u+1)]=1
 if k=='tarang':
  column(340,384,[(740,361,362),(742,360,363),(750,357,367),(754,352,371),(758,353,370),(761,355,367),(764,355,368),(765,355,378),(770,349,378),(775,345,378)])
  a[731:740,341:387]=0
  column(1329,1375,[(738,1351,1351),(741,1350,1352),(750,1345,1356),(754,1339,1360),(759,1343,1359),(762,1344,1356),(764,1334,1358),(772,1334,1366),(775,1334,1367)])
  a[731:740,1329:1375]=0
  for i in [0,1]:
   def side(p):return [(W-1-x if i else x,y) for x,y in p]
   pts=side([(170,745),(175,744),(171,741),(176,736),(180,724),(183,730),(186,735),(191,737),(186,744),(187,748),(196,749)])
   guide(scissors(pts)+side([(193,753),(170,753)]))
   for l,r in [(193,235),(213,221),(200,204)]:
    x,u=(W-1-r,W-1-l) if i else (l,r)
    a[777:799,x:u+1]=1
   for gappts in [[(200,780),(204,782),(204,794),(200,794)],[(214,783),(220,786),(220,798),(214,797)],[(230,786),(232,787),(232,792),(230,791)]]:
    guide(side(gappts),0)
 if k=='ngiw':
  stem([(526,672),(528,705)],2)
  guide([(530,747),(545,754),(542,765),(527,765)])
 if k=='krajok':
  for i in [0,1]:
   def side(p):return [(W-x if i else x,y) for x,y in p]
   for pts in [[(683,667),(699,662),(695,684),(692,669),(688,684)],[(715,658),(729,658),(734,705),(727,697),(724,684),(722,690),(719,666)],[(717,697),(720,695),(724,687),(724,694),(719,701),(712,700)]]:
    guide(side(pts),0)
   stem(side([(692,670),(694,680)]),1)
   stem(side([(717,667),(716,675)]),1)
 if k=='krata' and id=='front':
  guide([(158,590),(165,584),(203,595),(241,605),(245,607),(251,598),(256,598),(261,603),(261,616),(247,617),(222,608),(185,597)])
  guide([(162,594),(183,599),(183,604),(162,600)],0)
  guide([(209,663),(290,648),(341,673),(334,695),(313,722),(263,721),(211,722)])
  a[692:723,329:364]=0
  ridge([(121,575),(140,578),(141,562),(146,553),(153,563),(157,567),(157,576),(165,579),(165,584),(221,599),(240,604),(247,598),(244,594),(255,575),(259,586),(266,595),(262,600),(268,602)],3)
 if k=='sawan':
  a[734:756,283:296]=0
  a[733:755,1420:1431]=0

 if k=='krata' and id=='front':
  guide([(183,591),(221,600),(228,606),(204,601),(183,595)])
  ridge([(169,585),(198,593),(217,598),(236,603)],4)
  guide([(248,633),(271,630),(271,647),(251,648)])
  guide([(303,634),(334,636),(353,666),(334,678),(323,675),(332,658),(305,655)],0)
  guide([(318,655),(331,656),(332,680),(329,692),(312,691),(310,679)])
 if k=='tarang':
  a[775:782,371:378]=1
  a[773:781,1335:1344]=1
 if k=='krajok':
  for i in [0,1]:
   def side(p):return [(W-x if i else x,y) for x,y in p]
   guide(side([(722,692),(724,685),(727,694),(724,701),(722,702)]))
   guide(side([(703,718),(708,721),(706,734),(697,731)]))
 if k=='ngiw':
  for x,top in [(616,640),(1101,641)]:
   column(x-10,x+10,[(top,x-1,x+1),(top+11,x-2,x+1),(top+14,x-5,x+4),(top+18,x-3,x+3),(top+19,x-2,x+2),(top+28,x-2,x+2),(top+32,x-5,x+5)])
  stem([(454,721),(455,743)],2)
  stem([(1284,751),(1284,763)],3)
  stem([(1408,729),(1409,750)],2)
  stem([(693,649),(691,669),(694,685)],2)
  stem([(388,628),(389,647)],2)
  guide([(524,670),(529,670),(530,690),(524,690)])
  edge(519,665,537,701,1)
 if k=='krata' and id=='front':
  # Suppress isolated pixels picked up from the grout above straight rails.
  for l,r,t,v in [(270,377,725,728),(435,571,729,732),(1143,1279,732,729),(1337,1445,729,725),(1492,1587,724,711)]:
   top=np.argmax(a[t-8:t+8,l:r],axis=0)+t-8
   for x in range(l+2,r-2):
    edge_y=round(np.median(top[x-l-2:x-l+3]))
    a[t-8:edge_y,x]=0
    a[edge_y:edge_y+4,x]=1
 # Remove isolated edge noise, preserving the separate painted sparks.
 n,lab,stats,_=cv.connectedComponentsWithStats(a)
 if k in ('sala','canteen'):
  a[stats[lab,4]<55]=0
 elif k=='tea':pass
 elif k in ('dab','lan'):
  orig=np.asarray(Image.open(path))[:,:,3]
  a[(stats[lab,4]<=12)&(orig==0)]=0
 else:a[stats[lab,4]<16]=0
 out=path.split('-v'+path.split('-v')[-1])[0]+'-v4.webp'
 obj=bg.copy();obj.putalpha(Image.fromarray(a*255))
 check=d/'generated'/Path(out).name
 check.parent.mkdir(exist_ok=True)
 obj.save(check,lossless=True,method=4)
 assert check.read_bytes()==Path(out).read_bytes(),out
 print(out,flush=True)
if __name__=='__main__':
 for k in sys.argv[1:] or rooms:
  for layer in ['front']+dict(krata=['forge','shed'],sala=['desk'],lokan=['ice-small','ice-large'],dab=['dummy']).get(k,[]):trace(k,layer)
