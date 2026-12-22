from compare import *
xs={'krata':301,'sala':220,'canteen':200,'dab':168,'lokan':286,'ngiw':700,'lan':308,'sawan':265,'tarang':300,'krajok':266,'tea':203}
if __name__=='__main__':
 for k,x in xs.items():
  a=mask(now[k])
  print(k,x,np.where(a[:,x])[0][-1])
