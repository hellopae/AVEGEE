() => {
  let now = performance.now(), epoch = Date.now()-now, id = 0
  const timers=new Map(), frames=new Map()
  Date.now=()=>Math.floor(epoch+now)
  performance.now=()=>now
  window.requestAnimationFrame=f=>{frames.set(++id,f);return id}
  window.cancelAnimationFrame=i=>frames.delete(i)
  const set=(f,d,args,repeat)=>{d=Math.max(1,+d||0);timers.set(++id,{f,args,at:now+d,period:repeat?d:0});return id}
  window.setTimeout=(f,d,...args)=>set(f,d,args,false)
  window.setInterval=(f,d,...args)=>set(f,d,args,true)
  window.clearTimeout=window.clearInterval=i=>timers.delete(i)
  window.tick8=async dt=>{
    const end=now+dt
    while(now<end){
      const target=Math.min(now+1000/30,end)
      while(true){
        let next
        for(const pair of timers)if(pair[1].at<=target&&(!next||pair[1].at<next[1].at))next=pair
        if(!next)break
        const [key,t]=next
        now=t.at
        if(t.period)t.at+=t.period
        else timers.delete(key)
        t.f(...t.args)
        await Promise.resolve()
      }
      now=target
      for(const key of [...frames.keys()]){
        const f=frames.get(key)
        if(f){frames.delete(key);f(now)}
      }
      await Promise.resolve()
    }
  }
}
