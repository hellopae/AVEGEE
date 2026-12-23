from PIL import Image
import numpy as np
for name in ['flame-a','flame-b','flame-c','embers']:
 im=np.array(Image.open('img/fx/fx-fire-'+name+'.webp').convert('RGBA')).astype(float)
 m=im[:,:,:3].max(axis=2)
 im[:,:,3]*=np.maximum(0,(m-25)/230)
 im[:,:,:3]*=255/np.maximum(m[:,:,None],25)
 Image.fromarray(np.rint(im).astype('uint8')).save('img/rooms-wide/west-krata-'+name+'-v1.webp',quality=94,method=6)
