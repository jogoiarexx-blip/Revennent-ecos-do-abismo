// Histograma fixo em décimos de milissegundo, sem ordenar amostras durante o jogo.
export class Timing {
 bins=new Uint32Array(10001)
 constructor(){this.reset()}
 reset(){
  this.bins.fill(0)
  this.warmup=5000
  this.count=this.elapsed=this.spikes=this.peak=0
 }
 add(ms){
  if(!(ms>0&&Number.isFinite(ms)))return
  if(this.warmup>0){this.warmup-=ms;return}
  this.count++
  this.elapsed+=ms
  if(ms>100)this.spikes++
  this.peak=Math.max(this.peak,ms)
  this.bins[Math.min(10000,Math.round(ms*10))]++
 }
 percentile(q){
  if(!this.count)return null
  let target=Math.ceil(q*this.count)
  for(let i=0;i<this.bins.length;i++){
   target-=this.bins[i]
   if(target<=0)return i/10
  }
 }
}
