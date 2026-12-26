let ctx,main,on=true,wind=null,lastNote=0
export function volume(enabled){
 on=enabled
 if(ctx)main.gain.setTargetAtTime(on?.43:0,ctx.currentTime,.035)
}
export function begin(){
 if(!on)return
 try{
 if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
 ctx=new AudioContext();main=ctx.createGain();main.gain.value=.43;main.connect(ctx.destination)
 let buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),arr=buf.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*.35
 wind=ctx.createBufferSource();wind.buffer=buf;wind.loop=true
 let filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=415
 wind.connect(filter);filter.connect(main);wind.start()
 }catch{ctx=null}
}
function tone(f,end,len,v=.2,w='sine',delay=0){
 if(!ctx||!on)return
 let n=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 n.type=w;n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 n.connect(g);g.connect(main);n.start(t);n.stop(t+len+.03)
}
export function music(combat,playing){
 if(!ctx||!on||!playing||ctx.currentTime<lastNote)return
 let a=[110,130.81,164.81,146.83,82.41,87.31,110,98][Math.floor(ctx.currentTime/5)%8]
 tone(a/2,a/2,5,.135,'triangle');tone(a*1.5,a*1.496,4,.064,'sine',.22);tone(a*3,a*2.997,3,.04,'sine',.88)
 if(combat){tone(115,41,.7,.34,'sine');tone(94,37,.48,.19,'sine',.47)}
 lastNote=ctx.currentTime+(combat?1.3:3.4)
}
// Um só buffer de ruído para vento, passos, deslocamento da arma e faíscas.
function air(start,end,duration,gain,attack=.011){
 if(!wind)return
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain(),t=ctx.currentTime
 src.buffer=wind.buffer;filter.type='bandpass';filter.Q.value=.88
 filter.frequency.setValueAtTime(start,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
 env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(gain,t+attack);env.gain.exponentialRampToValueAtTime(.001,t+duration)
 src.connect(filter);filter.connect(env);env.connect(main);src.start(t,Math.random()*2);src.stop(t+duration)
}
export function sound(id){
 if(!ctx||!on)return
 switch(id){
 case 'crack':air(2200,260,.1,.57);tone(210,67,.085,.21);break
 case 'wood':air(1470,74,.28,.86);tone(140,36,.2,.33);tone(230,55,.11,.15,'triangle',.063);break
 case 'pot':air(6610,940,.18,.53);tone(1520,760,.11,.12);tone(2430,1430,.09,.06,'sine',.057);break
 case 'ash':air(3220,54,.73,1.17,.064);tone(246,48,.58,.36);break
 case 'rage':air(510,1695,.72,.89);[73,110,220,330].forEach((f,i)=>tone(f,f*1.06,1.7,.18,'triangle',i*.087));break
 case 'spit':tone(771,162,.39,.17,'triangle');air(1700,320,.4,.68);break
 case 'sever':air(6900,930,.29,.98);tone(1510,439,.34,.12,'triangle');tone(188,53,.35,.42);break
 case 'crush':air(3650,82,.59,1.21);tone(99,28,.8,.64);tone(812,542,.45,.145,'triangle');break
 case 'plank':tone(147,68,.16,.106,'triangle');air(1300,356,.134,.33);break
 case 'step':air(2400,651,.1,.36);tone(102,44,.1,.091);break
 case 'eslash':air(1670,240,.33,.71,.044);tone(830,320,.4,.09);break
 case 'warn':tone(107,205,.4,.15,'triangle');break
 case 'boss':tone(76,44,1.25,.53,'sawtooth');break
 case 'heavy':air(180,2010,.384,1.28,.255);tone(128,38,.45,.21,'triangle');break
 case 'badslash':air(1240,85,.3,.84);tone(230,36,.38,.18,'triangle');break
 case 'smash':case 'impact':case 'fall':air(1172,74,.57,1.19);tone(121,31,.63,.47);tone(451,93,.12,.12,'triangle');break
 case 'hit':case 'hurt':air(4710,218,.23,.98);tone(id==='hurt'?86:153,36,.34,.42);tone(1832,1372,.209,.082);break
 case 'light':case 'dash':case 'jump':air(1350,135,.268,.86,.076);tone(300,68,.21,.11,'triangle');break
 case 'guard':case 'parry':tone(855,483,.4,.23,'triangle');tone(1333,1317,.47,.104);break
 case 'memory':tone(659,659,.36,.08,'sine');tone(988,988,.52,.06,'sine',.14);break
 case 'vigor':tone(196,392,.48,.14,'triangle');tone(587,784,.62,.07,'sine',.18);break
 case 'duet':tone(440,660,.24,.12,'sine');tone(660,880,.38,.1,'sine',.07);break
 case 'ready':case 'echo':case 'link':tone(369,739,.81,.16);tone(554,1109,.9,.086,'sine',.11);break
 case 'stage':case 'gold':case 'won':[220,330,440,493.88,659].forEach((n,i)=>tone(n,n,2,.13,'sine',i*.15));break
 case 'select':tone(470,430,.114,.1);break
 case 'open':tone(293,284,.37,.19);tone(147,144,.7,.28);break
 }
}
