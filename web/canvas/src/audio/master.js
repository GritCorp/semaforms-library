
let ac,master;function sharedAudio(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.7;const lim=ac.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=12;master.connect(lim);lim.connect(ac.destination);ac.captureBus=lim}return ac}

// Access only after sharedAudio() has initialized the graph.
function getMaster(){return master}

export { sharedAudio, getMaster };
