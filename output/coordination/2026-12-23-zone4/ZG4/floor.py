from overlay import *
import numpy as np
from scipy.ndimage import label,find_objects
f=np.array(walk)>0
a,n=label(f)
print(f.sum(),n)
for i,s in enumerate(find_objects(a)):
 print(i+1, ((a[s]==i+1).sum()),s)
