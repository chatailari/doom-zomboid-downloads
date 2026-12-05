/* Local synthetic ambience; no downloaded samples or authentic animal calls. */
function createAmbience(){
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio no disponible');
 const context=new Audio(),master=context.createGain();master.gain.value=.45;master.connect(context.destination);
 const b=context.createBuffer(1,context.sampleRate*3,context.sampleRate),samples=b.getChannelData(0);
 let seed=42;for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[i]=(seed/4294967296)*2-1}
 const tracks={};
 for(const [name,frequency,type] of [['wind',360,'lowpass'],['rain',3200,'highpass'],['water',950,'bandpass']]){
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=b;source.loop=true;filter.type=type;filter.frequency.value=frequency;gain.gain.value=0;
  source.connect(filter);filter.connect(gain);gain.connect(master);source.start();tracks[name]=gain;
 }
 return {context,async start(){await context.resume()},async stop(){await context.suspend()},update(mix){for(const name of Object.keys(tracks))tracks[name].gain.setTargetAtTime(mix[name],context.currentTime,.25)}};
}
