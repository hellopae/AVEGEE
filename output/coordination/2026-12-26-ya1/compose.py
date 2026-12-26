"""YA1 • Assemble the two ImageGen drawings and TH book-idle at native resolution."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageChops, ImageFilter

HERE = Path(__file__).resolve().parent
ART = HERE.parents[2] / 'img/yama-animation-v1/th'
MASK = HERE / 'masks'
MASK.mkdir(exist_ok=True)
SIZE = (320, 480)
G, B = [Image.open(HERE / 'originals' / (n+'.png')).convert('RGBA')
        for n in ('gestures','inbetweens')]
atlas = Image.open(ART / 'book-idle.webp').convert('RGBA')
idle = atlas.crop((0,0,*SIZE))
shut = atlas.crop((640,0,960,480))
POSES = ('think','scratch','point','thumbsUp','doze')


def mask(name, pts, size=SIZE, soft=0):
    m = Image.new('L', size)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    if soft:
        m = m.filter(ImageFilter.GaussianBlur(soft))
    m.save(MASK / (name+'.png'))
    return m


def cut(im,m):
    im = im.copy()
    im.putalpha(ImageChops.multiply(im.getchannel('A'),m))
    return im


def place(im, anchor, dest, scale):
    """Sample a premultiplied cutout with the local joint fixed on the idle rig."""
    x, y, u, v = *anchor, *dest
    sx,sy = scale
    l,t,r,b = im.getbbox()
    w,h = round((r-l)*sx),round((b-t)*sy)
    patch = im.crop((l,t,r,b)).resize((w,h),Image.Resampling.LANCZOS)
    out = Image.new('RGBA', SIZE)
    out.alpha_composite(patch,(round(u+(l-x)*sx),round(v+(t-y)*sy)))
    return out


def layer(name,src,pts,anchor,dest,scale):
    im = cut(src,mask(name,pts,src.size))
    a = np.array(im)
    # Remove stray faint alpha from generated gutters. Match the warm red skin to idle.
    a[a[:,:,3]<38] = 0
    red,green,blue = a[:,:,:3].astype(float).transpose(2,0,1)
    skin = ((red>green*1.9)&(blue>green*.76)&(red>90))
    a[skin,:3] = a[skin,:3]*[.94,.87,.91]
    return place(Image.fromarray(a),anchor,dest,scale)


# Reveal the book's lower right corner, robe, and belt behind the idle forearm.
body = cut(idle,ImageChops.invert(mask('remove-sleeve',[
    (149,358),(161,354),(166,344),(172,340),(174,316),(185,305),
    (191,301),(215,304),(218,368),(201,369),(194,368),(183,382),
    (160,381),(149,372)])))
panel = layer('book-and-belt',G,[
    (882,518),(907,513),(923,501),(934,486),(935,468),(941,444),
    (945,420),(953,413),(975,408),(984,426),(990,445),
    (992,448),(1004,547),(1013,578),(877,578)],
    (950,420),(174,318),(.475,.455))
# Feather into the original gold trim inside the robe.
panel = cut(panel,mask('panel-seam',[(142,309),(210,309),(210,378),(182,384),
                                    (151,384),(145,370)],soft=2))
# The shadowed cover extends under the fingers of the hand that never moves.
body.paste(idle.crop((142,358,155,363)).resize((22,11)),(143,352))
body.alpha_composite(panel)
body.paste(idle,mask=mask('collar',[(171,312),(184,301),(191,304),(190,311),(177,318),(171,316)]))
front = mask('book-grip',[(112,315),(140,310),(169,317),(174,320),
    (173,341),(166,344),(165,350),(158,356),(151,358),(143,358),
    (140,365),(134,370),(114,360)])
body.paste(idle, mask=front)

arms = {}
# Separate the folded fingers overlapping in the source drawing.
scratch_hand = G.copy()
tip = cut(G,mask('scratch-fingertip',[(999,252),(1009,244),(1028,241),
    (1039,249),(1030,253),(1020,257),(1010,263),(998,263)],G.size))
scratch_hand.alpha_composite(tip,(2,-13))
scratch_hand.alpha_composite(cut(G,mask('scratch-index',[(996,245),(1020,239),
    (1038,248),(1040,275),(995,272)],G.size)))
arms['scratch'] = layer('scratch',scratch_hand,[
    (941,426),(955,405),(969,383),(987,368),(1016,366),(1046,356),(1042,324),
    (1034,311),(1043,298),(1036,289),(1025,277),(1021,261),(1014,258),
    (1003,263),(996,261),(997,250),(1006,242),(996,240),(995,229),
    (1004,222),(1001,217),(1010,211),(1023,207),(1042,207),
    (1145,221),(1145,452),(997,454),(980,450),(953,457)],
    (951,421),(174,319),(.5,.49))
# A second fold behind the curled middle finger, with the same outline ink.
point_hand = G.copy()
crease = cut(G,mask('point-fold',[(501,1032),(508,1028),(516,1036),
    (526,1038),(528,1046),(514,1045),(502,1037)],G.size,soft=1))
point_hand.alpha_composite(crease,(-12,7))
arms['point'] = layer('point',point_hand,[
    (298,1049),(311,1024),(326,1005),(347,995),(600,965),(600,1090),
    (330,1085),(310,1090),(302,1103)],(302,1045),(174,319),(.46,.465))
arms['thumbsUp'] = layer('thumbsUp',G,[
    (966,1049),(986,1024),(997,1009),(1011,1000),(1017,993),(1022,975),
    (1037,973),(1043,968),(1043,956),(1055,943),(1070,930),
    (1120,928),(1120,1160),(1018,1160),(990,1110),(970,1114)],
    (968,1049),(174,319),(.56,.48))
arms['think'] = layer('think',G,[
    (285,384),(293,375),(304,371),(322,370),(327,358),(336,349),(346,348),
    (353,353),(350,362),(343,374),(348,379),(385,379),(425,400),(434,513),
    (386,535),(343,522),(323,472),(312,461),(315,439),(302,430),(291,425)],
    (323,421),(165,319),(.5,.458))
arms['lift'] = layer('lift',B,[
    (293,408),(296,395),(310,386),(341,385),(362,376),(404,382),(443,432),
    (445,547),(387,541),(360,515),(343,481),(331,469),(326,445),
    (311,437),(304,422),(292,419)],(338,422),(171,319),(.475,.475))
# Stagger the far fingertip behind the ring finger in the open-hand silhouette.
reach_hand = B.copy()
# Spread the digits at the knuckles, keeping the existing wrist and cuff.
outer = cut(B,mask('reach-pinky',[(1052,330),(1068,321),(1096,327),
    (1105,422),(1066,422),(1066,356)],B.size))
outer = outer.rotate(-11,center=(1081,412),resample=Image.Resampling.BICUBIC)
reach_hand.alpha_composite(outer)
finger = cut(B,mask('reach-middle',[(1041,348),(1048,343),(1057,346),
    (1076,364),(1074,374),(1065,383),(1044,366)],B.size))
reach_hand.alpha_composite(finger,(11,-12))
reach_hand.alpha_composite(cut(B,mask('reach-index',[(1026,356),(1044,343),
    (1053,345),(1074,368),(1071,398),(1025,397)],B.size)))
arms['reach'] = layer('reach',reach_hand,[
    (973,425),(987,402),(1001,389),(1021,388),(1027,361),(1046,343),
    (1067,325),(1119,312),(1130,376),(1123,536),(1018,540),(994,497),(975,491)],
    (974,428),(174,319),(.55,.49))
arms['lower'] = layer('lower',B,[
    (334,1054),(347,1030),(358,1010),(375,1001),(470,1012),
    (548,1061),(542,1174),(371,1170),(350,1128),(336,1127)],
    (335,1050),(174,319),(.49,.48))


def joint(part, pivot, degrees=0, dx=0, dy=0):
    return part.rotate(degrees, center=pivot, translate=(dx,dy),
                       resample=Image.Resampling.BICUBIC)


def gesture(name,second=False):
    # Shoulder anchored at (185,316). Small follow-throughs at the joints.
    arm = arms[name]
    if name=='scratch' and second:
        fore = mask('scratch-elbow',[(192,191),(272,193),(272,317),
                                     (245,321),(230,311),(213,283),(192,258)])
        a = cut(arm,ImageChops.invert(fore))
        a.alpha_composite(joint(cut(arm,fore),(239,294),-6,0,3))
        return a
    if name=='thumbsUp':
        return joint(arm,(187,316),-3 if second else -6)
    if name=='reach':
        return joint(arm,(187,316),-6)
    if name=='think' and second:
        return joint(arm,(189,326),-4,-1,0)
    if name=='point' and second:
        return joint(arm,(186,316),2)
    return arm


# The iris, catchlight and lids are taken from the same atlas pixels as idle.
def gaze(im, left, right, up=0):
    out = im.copy()
    for side,dx,outline,iris in [
        ('left',left,
         [(109,265),(111,261),(116,259),(123,259),(127,262),(130,268),
          (131,274),(128,278),(125,280),(119,280),(113,277),(109,272)],
         [(115,266),(118,261),(120,258),(128,258),(129,265),(130,273),
          (129,276),(126,279),(121,279),(117,276),(115,272)]),
        ('right',right,
         [(157,268),(161,262),(165,259),(173,259),(179,263),(182,267),
          (182,272),(178,277),(173,280),(167,281),(161,279),(157,275)],
         [(159,267),(162,260),(166,256),(169,261),(173,265),(174,274),
          (172,277),(169,279),(164,279),(161,277),(159,273)])]:
        aperture = mask(side+'-eye',outline,soft=.55)
        pupil = cut(idle,mask(side+'-iris',iris,soft=.48))
        # Reuse sclera highlights and shadow from the outer corner of the idle eye.
        white = Image.new('RGBA',SIZE)
        white.paste(idle.crop((176,260,178,278)).resize((85,23)),(104,258))
        white.alpha_composite(pupil,(dx,-up))
        out.paste(white,mask=aperture)
    return out


chin = [(0,0),(319,0),(319,291),(201,291),(194,289),(185,295),
        (172,302),(158,306),(143,307),(131,305),(118,302),(107,296),
        (98,285),(0,285)]
head = mask('head',chin)
eyes = Image.new('L',SIZE)
for x in (119,170):
    ImageDraw.Draw(eyes).ellipse((x-17,253,x+17,284),fill=255)
eyes = eyes.filter(ImageFilter.GaussianBlur(1.3))
eyes.save(MASK/'eyelids.png')
closed = idle.copy()
closed.paste(shut,mask=eyes)
sleepy = closed.copy()
for x,src in [(119,859),(170,958)]:
    lids = layer('drowsy-'+str(x),B,[(src-29,943),(src+29,943),(src+29,966),
                                      (src-29,966)],(src,956),(x,272),(.49,.54))
    # Isolate the lashes and irises without the skin at the rectangular crop edge.
    ink = lids.getchannel('R').point(lambda r: max(0,min(255,(181-r)*7)))
    lids.putalpha(ImageChops.multiply(lids.getchannel('A'),ink))
    sleepy.alpha_composite(lids)


def doze(frame):
    face,angle,drop = [(sleepy,-.7,2),(closed,-3,9),
                       (closed,-4.5,14),(idle,.65,1)][frame]
    a = cut(idle,ImageChops.invert(head))
    a.alpha_composite(joint(cut(face,head),(146,306),angle,0,drop))
    return a


def settle(name):
    # Follow-through of the forearm while the upper arm and book stay put.
    shoulder = cut(idle,mask('settle-shoulder',[(171,317),(188,302),(199,303),
        (208,322),(208,346),(193,355),(174,355)]))
    forearm = cut(idle,mask('settle-sleeve',[(138,358),(154,356),(166,350),
        (166,344),(182,337),(192,338),(204,335),(213,348),
        (202,364),(174,380),(159,382),(154,375),(140,371)]))
    a = body.copy()
    a.alpha_composite(shoulder)
    angle = dict(think=4,scratch=7,point=8,thumbsUp=5)[name]
    a.alpha_composite(joint(forearm,(192,346),angle,1,0))
    a.paste(idle,mask=front)
    return a


def pose(name,frame):
    if name=='doze':
        return doze(frame)
    # Anticipation / two key poses / arms settled with the glance trailing behind.
    directions = {
        'point': [(1,5,0),(2,7,0),(2,7,0),(1,4,0)],
        'think': [(-2,0,2),(-6,-1,4),(-5,-1,4),(-2,0,1)],
        'scratch': [(0,2,1),(1,5,2),(0,4,3),(0,2,0)],
        'thumbsUp': [(1,3,0),(2,7,0),(2,6,1),(1,3,0)]
    }
    if frame==3:
        return gaze(settle(name),*directions[name][frame])
    enter = dict(think='lift',scratch='reach',point='lower',thumbsUp='reach')
    a = gaze(body,*directions[name][frame])
    a.alpha_composite(gesture(enter[name] if frame==0 else name,frame==2))
    return a


if __name__=='__main__':
    for name in POSES:
        row = Image.new('RGBA',(1280,480))
        for f in range(4):
            row.paste(pose(name,f),(f*320,0))
        row.save(ART / f'trial-{name}.webp', lossless=True, method=6, exact=True)
