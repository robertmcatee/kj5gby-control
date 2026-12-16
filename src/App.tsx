import {useEffect,useMemo,useRef,useState} from 'react'
import {EvaShell} from './components/evangelion/shell'
import {EvaPostLayer} from './components/evangelion/post/post-layer'
import {EvaHexField} from './components/evangelion/hex-field'
import {EvaWaveform} from './components/evangelion/waveform'
import {EvaMeter} from './components/evangelion/meter'
import {EvaProgress} from './components/evangelion/progress'
import {EvaLevelBars} from './components/evangelion/level-bars'
import {EvaCountdownDigits} from './components/evangelion/seven-seg'
import {EvaAlertFlash} from './components/evangelion/alert-flash'
import {EvaStatTile} from './components/evangelion/sync/stat-tile'
import {EvaStatusPlate} from './components/evangelion/sync/status-plate'
import fixture from './fixture.json'

type Data=typeof fixture
const ENDPOINT=import.meta.env.DEV?'/kj5gby/telemetry.json':'https://www.cenzontle.us/kj5gby/telemetry.json'
const q=new URLSearchParams(location.search)
function useTelemetry(){
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[fetched,setFetched]=useState<Date|null>(null)
 useEffect(()=>{ let dead=false,timer=0,fails=0
  const load=async()=>{
   if(document.hidden){timer=window.setTimeout(load,15000);return}
   try{
    if(q.has('fixture')){ const d=structuredClone(fixture) as Data; if(q.get('fixture')==='normal')d.status='ALL STATION SYSTEMS NORMAL'; if(q.get('fixture')==='stale')d.generated_iso=new Date(Date.now()-3600e3).toISOString(); if(q.get('fixture')==='down')throw Error('fixture link down'); if(!dead){setData(d);setFetched(new Date());setError('')} return }
    const r=await fetch(ENDPOINT,{cache:'no-cache',headers:{Accept:'application/json'}}); if(!r.ok)throw Error('HTTP '+r.status)
    const d=await r.json(); if(!dead){setData(d);setFetched(new Date());setError('');fails=0}
   }catch(e){fails++; if(!dead)setError(e instanceof Error?e.message:String(e))}
   if(!dead&&!q.has('fixture'))timer=window.setTimeout(load,Math.min(300000,60000*2**Math.min(fails,3)))
  }
  load(); const vis=()=>{if(!document.hidden){clearTimeout(timer);load()}}; document.addEventListener('visibilitychange',vis)
  return()=>{dead=true;clearTimeout(timer);document.removeEventListener('visibilitychange',vis)}
 },[])
 return{data,error,fetched}
}
const pad=(n:number)=>String(Math.max(0,Math.floor(n))).padStart(2,'0')
export default function App(){
 const {data:d,error,fetched}=useTelemetry(); const [now,setNow]=useState(Date.now()); const [boot,setBoot]=useState(q.has('noboot')?100:0)
 useEffect(()=>{const i=setInterval(()=>setNow(Date.now()),50);return()=>clearInterval(i)},[])
 useEffect(()=>{if(boot>=100)return;const i=setInterval(()=>setBoot(b=>Math.min(100,b+4)),55);return()=>clearInterval(i)},[boot>=100])
 const age=d?(now-Date.parse(d.generated_iso))/1000:0, stale=age>900, normal=!!d&&/NORMAL/.test(d.status)&&!stale&&!error
 const next=d?Math.max(0,Date.parse(d.generated_iso)+300000-now):0
 const beaconAge=d?Math.max(0,(now-Date.parse(d.telemetry.last_beacon_iso))/60000):0
 const utc=new Date(now)
 if(boot<100)return <EvaShell theme="modern"><EvaPostLayer theme="modern"/><main className="boot"><p>SHELLBEACON // COLD START</p><h1>KJ5GBY</h1><EvaProgress label="ACQUIRING STATION TELEMETRY" value={boot} showValue tone="amber" box size="lg"/><pre>{['POWER ............ OK','APRS LINK ........ 144.390','VOICE NET ........ 146.430','TELEMETRY ........ '+(d?'LOCKED':'SEARCHING')].slice(0,1+Math.floor(boot/25)).join('\n')}</pre></main></EvaShell>
 return <EvaShell theme="modern"><EvaPostLayer theme="modern"/><main className="wrap">
  <header><div><p className="eye">SHELLBEACON STATION CONTROL // EL09sp</p><h1>KJ5GBY</h1><p>San Antonio, Texas · APRS telemetry · patio weather</p></div>
  <div className="clock"><span>{pad(utc.getUTCHours())}:{pad(utc.getUTCMinutes())}:{pad(utc.getUTCSeconds())} UTC</span><small>{utc.toLocaleTimeString([], {hour12:false})} LOCAL</small><EvaStatusPlate tone={normal?'ok':d?'warn':'alert'} label={error&&!d?'LINK DOWN':stale?'STALE DATA':d?.status||'ACQUIRING'}/></div></header>
  {!d?<section className="panel alarm"><h2>TELEMETRY LINK UNAVAILABLE</h2><p>{error||'Waiting for cenzontle.us…'}</p><p>The lean station page remains the source of record.</p></section>:<>
  {(!normal)&&<div className="flash"><EvaAlertFlash contained variant="alert" word={stale?'STALE':'ALERT'} jp="警報" tag={d.status} speed={.18} rate={1}/></div>}
  <section className="hero">
   <div className="hex"><EvaHexField mode={normal?'operation':'breach'} intensity={d.station.rf?82:35} eyebrow="144.390 MHz // APRS" title={d.station.rf?'RF FIELD ACTIVE':'RF INHIBITED'} subtitle={`Last beacon ${d.telemetry.last_beacon} · ${beaconAge.toFixed(0)} min ago`} nameplate="KJ5GBY" tags={[{code:'SEQ',label:String(d.telemetry.seq)},{code:'GRID',label:d.station.grid}]} alarm={normal?null:{line:'STATION',word:'CAUTION'}} ariaLabel="Animated station field"/></div>
   <aside className="panel countdown"><p className="eye">NEXT TELEMETRY WINDOW</p><EvaCountdownDigits mins={String(Math.min(9,Math.floor(next/60000)))} secs={pad(next/1000%60)} centis={pad(next/10%100)}/><p>Page regenerates every five minutes.<br/>Generated {d.generated} · fetched {fetched?.toLocaleTimeString([], {hour12:false})}</p>
   <EvaStatusPlate tone={d.station.rf?'ok':'alert'} label={`APRS 144.390 ${d.station.rf?'ENABLED':'OFF'}`}/>
   <EvaStatusPlate tone={d.station.voice?'ok':'warn'} label={`VOICE 146.430 ${d.station.voice?'ENABLED':d.station.voice_held_until?'HELD':'OFF'}`}/>
   {d.station.voice_held_until&&<small>Held until {String(d.station.voice_held_until)}</small>}</aside>
  </section>
  <section className="tiles">
   <EvaStatTile label="PATIO" labelJp="外気" value={d.wx.temperature_f} unit="°F" caption={`${d.wx.temperature_c} °C · reading ${d.wx.age_min} min old`} tone={d.wx.age_min>30?'warn':'ok'}/>
   <EvaStatTile label="CPU" value={d.telemetry.cpu_temp_f} unit="°F" caption="transmitted telemetry"/>
   <EvaStatTile label="UPTIME" value={d.telemetry.uptime_days} unit="DAYS" caption={d.telemetry.web_up?'web service up':'web service down'} tone={d.telemetry.web_up?'ok':'alert'}/>
   <EvaStatTile label="BEACON" value={d.telemetry.last_beacon} caption={`sequence ${d.telemetry.seq}`}/>
  </section>
  <section className="grid">
   <div className="panel"><h2>HOST SYSTEMS</h2>
    <EvaMeter label="CPU TEMPERATURE" value={d.telemetry.cpu_temp_f} min={60} max={180} low={130} high={155} optimum={60} showValue formatValue={v=>v+'°F'} ticks segments={24} box/>
    <EvaMeter label="LOAD AVERAGE" value={d.telemetry.load} min={0} max={4} low={1.5} high={3} optimum={0} showValue formatValue={v=>v.toFixed(1)} ticks segments={24} box/>
    <EvaMeter label="FREE MEMORY" value={d.telemetry.free_mem_pct} low={15} high={40} optimum={100} showValue ticks segments={24} box/>
    <EvaMeter label="DISK USED" value={d.telemetry.disk_used_pct} low={70} high={88} optimum={0} showValue ticks segments={24} box/>
   </div>
   <div className="panel"><EvaWaveform title="SYSTEM LOAD TRACE" subtitle="Visualization of reported load — not an RF sample" phase={Math.min(48,d.telemetry.load*24)} tolerance={36} amplitude={.34} height={210} readout={{label:'LOAD',value:d.telemetry.load.toFixed(1)}} legend={[{label:'reported load'},{label:'reference',tone:'carrier'}]}/>
   <EvaLevelBars label="RESOURCE HEADROOM" box segments={10} columns={[{key:'m',label:'MEM',value:d.telemetry.free_mem_pct},{key:'d',label:'DISK',value:100-d.telemetry.disk_used_pct},{key:'c',label:'THERMAL',value:Math.max(0,180-d.telemetry.cpu_temp_f),max:120},{key:'w',label:'WEB',value:d.telemetry.web_up?100:0}]}/></div>
   <div className="panel data"><h2>STATION RECORD</h2><dl>
    <dt>STATUS</dt><dd>{d.status}</dd><dt>POSITION</dt><dd>{d.station.lat}, {d.station.lon} · {d.station.grid}</dd>
    <dt>COMMENT</dt><dd>{d.station.comment}</dd><dt>SENSOR</dt><dd>{d.wx.sensor} · battery {d.wx.battery_ok?'OK':'LOW'}</dd>
    <dt>WX TIME</dt><dd>{d.wx.time}</dd><dt>DATA AGE</dt><dd>{Math.floor(age/60)}m {pad(age%60)}s</dd></dl>
    <p className="note">Temperature history is drawn on the lean page but is not published in telemetry.json, so it is not invented here.</p></div>
  </section></>}
  <footer><a href="https://www.cenzontle.us/kj5gby/">Lean station page</a><a href="https://aprs.fi/#!call=a%2FKJ5GBY">aprs.fi</a><a href="https://www.qrz.com/db/KJ5GBY">QRZ</a><span>Press P for post-processing · EVA-UI MIT components</span></footer>
 </main></EvaShell>
}
