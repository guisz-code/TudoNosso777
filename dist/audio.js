// Finite sample bank. Fetch early, then create the audio graph on a user gesture.
const audioBank = (() => {
  const names = [
    'button-click', 'bonus-confiabet', 'bonus-vulture', 'spin-start',
    'spinning', 'reel-stop', 'vulture-theme', 'background', 'win-small',
    'win-medium', 'win-big', 'loss', 'game-over', 'vulture-laugh', 'ending', 'imperial',
    'bird-dialogue','loss-launch','loss-landing','loss-fall',
    'fali-bed','fali-coin','fali-start','fali-close','fali-win','fali-loss','fali-news','fali-stamp','fali-print','fali-laugh','fali-end',
    'mines-bed','mines-case','mines-paper','mines-stamp','mines-radio','mines-siren','mines-cash','mines-end',
    'atm-open','atm-select','atm-confirm','atm-print','atm-engine','atm-horn',
    'gold-entry','gold-gong','gold-title','gold-gate','gold-start','gold-roll','gold-stop','gold-win','gold-end'
  ]
  const files = new Map()
  const buffers = new Map()
  const active = new Map()
  const settings = JSON.parse(localStorage.getItem('confia-mix') || '{}')
  const levels = {music:settings.music ?? 38, effects:settings.effects ?? 75}
  let context, master, music, effects, bed, duck
  let playing = false
  let session = 0
  let roundId = 0

  const isLoop=name=>name==='background'||name==='imperial'||name==='mines-bed'||name==='fali-bed'
  function fetchFile(name) {
    return fetch('assets/audio/'+name+'.mp3'+(name==='spinning'?'?v=13':''))
      .then(response => {
        if (!response.ok) throw Error(response.status)
        return response.arrayBuffer()
      })
      .catch(() => null)
  }
  for (const name of names) files.set(name, fetchFile(name))

  function smoothLoop(buffer) {
    // Remove any residual MP3 boundary offset over the first 3 milliseconds.
    const count = Math.round(buffer.sampleRate*.003)
    for (let channel=0;channel<buffer.numberOfChannels;channel++) {
      const data=buffer.getChannelData(channel)
      const offset=data[data.length-1]-data[0]
      for (let i=0;i<count;i++) data[i]+=offset*(1+Math.cos(i*Math.PI/count))/2
    }
    return buffer
  }
  function decode(name) {
    if (!buffers.has(name)) {
      const pending = files.get(name).then(bytes => {
        files.delete(name)
        if (!bytes) return null
        const decoded=context.decodeAudioData(bytes)
        return isLoop(name) ? decoded.then(smoothLoop) : decoded
      }).catch(() => null)
      buffers.set(name,pending)
    }
    return buffers.get(name)
  }

  function gain(parent, initial) {
    const node = context.createGain()
    node.gain.value = initial
    node.connect(parent)
    return node
  }

  function unlock() {
    if (!window.AudioContext || document.hidden) return
    if (!context) {
      context = new AudioContext({latencyHint:'interactive'})
      const limiter = context.createDynamicsCompressor()
      limiter.threshold.value = -9
      limiter.knee.value = 6
      limiter.ratio.value = 8
      limiter.attack.value = .003
      limiter.release.value = .16
      limiter.connect(context.destination)
      master = gain(limiter, state.audio ? .85 : 0)
      music = gain(master, levels.music/100)
      effects = gain(master, levels.effects/100)
      duck = gain(music, 1)
      for (const name of names) decode(name)
    }
    if (context.state !== 'running') context.resume().catch(()=>{})
  }

  function fade(node, value, duration=.022) {
    const now = context.currentTime
    node.gain.cancelScheduledValues(now)
    node.gain.setTargetAtTime(value, now, duration)
  }
  function sync() {
    if (!context) return
    fade(master, state.audio ? .85 : 0, .008)
    fade(music, levels.music/100)
    fade(effects, levels.effects/100)
  }
  function stop(track) {
    if (!track) return
    fade(track.volume, 0, .012)
    track.source.stop(context.currentTime+.065)
    active.delete(track.name)
  }
  function stopEffects() {
    roundId++
    for (const track of active.values()) stop(track)
    if (duck) fade(duck,1)
  }
  function exit() {
    session++
    playing = false
    stopEffects()
    stop(bed)
    bed = null
  }
  async function play(name, {delay=0, rate=1, level=1, group='round'}={}) {
    if (!context || document.hidden) return
    const musicTrack = isLoop(name) || name==='vulture-theme'
    if (!musicTrack && (!state.audio || !levels.effects)) return
    const expectedSession = session
    const expectedRound = roundId
    const start = context.currentTime + delay
    const buffer = await decode(name)
    if (!buffer || document.hidden || session!==expectedSession) return
    if (group==='round' && expectedRound!==roundId) return
    if (!musicTrack && context.currentTime-start>.3) return
    if (isLoop(name) && (!playing || bed)) return
    const when = Math.max(context.currentTime,start)
    const source = context.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = rate
    source.loop = isLoop(name)
    const bus = source.loop ? duck : musicTrack ? music : effects
    const volume = gain(bus, source.loop ? 0 : level)
    source.connect(volume)
    const track = {source,volume,name}
    if (source.loop) {
      bed = track
      volume.gain.setTargetAtTime(level,when,.32)
    } else {
      stop(active.get(name))
      active.set(name,track)
    }
    source.onended = () => {
      source.disconnect()
      volume.disconnect()
      if (active.get(name)===track) active.delete(name)
    }
    source.start(when)
  }
  function enter(afterBonus=false) {
    if (playing || !context) return
    playing = true
    const delay=afterBonus ? 1.12 : 0
    play('vulture-theme',{group:'music',level:.9,delay})
    play('background',{group:'music',delay:delay+1.62})
  }
  let rollerBuffer
  function startRoller(fast, gold) {
    if (!context || document.hidden) return
    if (!rollerBuffer) {
      const rate=context.sampleRate
      const period=Math.round(rate*.075)
      rollerBuffer=context.createBuffer(1,period*4,rate)
      const samples=rollerBuffer.getChannelData(0)
      for(let i=0;i<samples.length;i++){
        const t=(i%period)/rate
        const strike=Math.floor(i/period)
        const click=Math.sin(2*Math.PI*(820+strike*55)*t)*.55+(Math.random()-.5)*.58
        samples[i]=Math.min(1,t*2200)*click*Math.exp(-t*95)
      }
    }
    const source=context.createBufferSource()
    source.buffer=rollerBuffer
    source.loop=true
    source.playbackRate.value=(fast?1.4:1)*(gold?1.09:1)
    const volume=gain(effects,.74)
    source.connect(volume)
    active.set('roller',{source,volume,name:'roller'})
    source.onended=()=>{source.disconnect();volume.disconnect()}
    source.start()
  }
  function spin(turbo=false) {
    stopEffects()
    play('spin-start')
    startRoller(turbo,false)
  }
  function spinStop() {
    stop(active.get('roller'))
  }
  function result(prize, stake, over) {
    if (over) {
      exit()
      play('game-over',{level:.74})
      return
    }
    if (prize<=stake) {
      play('loss',{level:prize===stake ? .4 : .58})
      return
    }
    const ratio = prize/stake
    if (duck && state.audio && levels.effects) {
      fade(duck,.43)
      duck.gain.setTargetAtTime(1,context.currentTime+(ratio>=5?2:1),.3)
    }
    play(ratio>=5 ? 'win-big' : ratio>=2 ? 'win-medium' : 'win-small')
  }
  function goldIntro(){
    exit()
    play('gold-entry')
    play('gold-gong',{delay:.21})
    play('gold-title',{delay:.7})
    play('gold-gate',{delay:2.3})
  }
  function goldMusic(){
    exit()
    playing=true
    play('imperial',{group:'music'})
  }
  function minesMusic(){
    exit()
    playing=true
    play('mines-bed',{group:'music',level:.65})
  }
  function faliMusic(){
    exit()
    playing=true
    play('fali-bed',{group:'music',level:.58})
  }
  function goldSpin(fast){
    stopEffects()
    play('gold-start')
    startRoller(fast,true)
  }
  function goldStop(){
    spinStop()
  }
  function finale() {
    play('vulture-laugh')
    play('ending',{delay:2.12,level:.84})
  }
  document.addEventListener('visibilitychange',()=>{
    if (!context) return
    if (document.hidden) {
      stopEffects()
      context.suspend().catch(()=>{})
    } else unlock()
  })
  window.addEventListener('pagehide',()=>context?.suspend().catch(()=>{}))
  window.addEventListener('pageshow',()=>{if(context) unlock()})
  return {play,enter,exit,unlock,sync,spin,spinStop,result,goldIntro,goldMusic,minesMusic,faliMusic,goldSpin,goldStop,finale,levels}
})()
