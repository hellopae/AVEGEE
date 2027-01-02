"""FPS56: measure only while nobody is using the machine. start(profile) exits when input was seen in the last NEED seconds, and
kills the browser this script opened (the processes carrying its temporary profile, by pid) the moment somebody touches the machine."""
import os,re,signal,subprocess,sys,threading,time
NEED=int(os.environ.get('NEED_IDLE','600'))
def idle():
    s=subprocess.run(['ioreg','-c','IOHIDSystem','-r','-d1'],capture_output=True,text=True).stdout
    m=re.search(r'"HIDIdleTime"\s*=\s*(\d+)',s); return int(m.group(1))/1e9 if m else 0
def check():
    if idle()<NEED: sys.exit('IN USE: idle only %d s'%idle())
def start(profile):
    def watch():
        while True:
            time.sleep(2)
            if idle()<NEED:
                for p in subprocess.run(['pgrep','-f',profile],capture_output=True,text=True).stdout.split():
                    try: os.kill(int(p),signal.SIGTERM)
                    except OSError: pass
                print('STOPPED: somebody is using the machine',flush=True); os._exit(3)
    check(); threading.Thread(target=watch,daemon=True).start()
