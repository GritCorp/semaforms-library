
function record(u){let {id,x,y,w,h,muted,gain,speed,ratio,driftSpeed,driftAmplitude}=u;return {strip:u.host?.strip&&Object.values(u.host.strip).some(Boolean)?{...u.host.strip}:undefined,transportState:u.transportState,delay:u.delay?{...u.delay}:undefined,fxTab:u.fxTab,ensemble:u.ensemble?structuredClone(u.ensemble):undefined,fxOpen:u.ensemble?!!u.fxOpen:undefined,inputRing:['SEQ-02','SEQ-03'].includes(u.input?.id)?u.inputRing??0:undefined,visual:u.visual?{...u.visual}:undefined,id,x,y,w,h,muted,gain,speed,ratio,driftSpeed,driftAmplitude,expanded:u.expanded,state:u.api.state(),material:u.material,freezeWindow:u.freezeWindow,chaoticPreset:u.chaoticPreset,chaoticSeed:u.chaoticSeed}}
function serializeComposition({paper,x,y,z,units,master}){return JSON.stringify({version:1,paper,x,y,z,master,units:units.map(u=>({...record(u),source:u.input?units.indexOf(u.input):undefined}))})}
function parseComposition(data,catalog){
 const a=JSON.parse(data)
 if(a.version!==1||!Array.isArray(a.units)||![a.x,a.y,a.z].every(Number.isFinite)||a.z<=0||a.units.some(u=>!catalog.has(u.id)||!u.state?.params||![u.x,u.y,u.w,u.h,u.gain,u.speed,u.state.zoom,u.state.yaw,u.state.pitch].every(Number.isFinite)||u.gain<0||u.gain>100||u.w<290||u.w>1300||u.h<245||u.h>1100||u.speed<.1||u.speed>3))throw Error('Invalid canvas')
 return a
}

export { record, serializeComposition, parseComposition };

