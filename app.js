const $=id=>document.getElementById(id);
const initial=()=>({day:1,year:1,population:120,queenHealth:92,queenAlive:true,honey:18,pollen:12,wax:8,water:10,propolis:4,health:92,capacity:200,varroa:18,brood:55,lastTreat:-99,roles:{foragers:45,nurses:30,builders:20,guards:15},journal:[{day:1,text:'Your new colony is settling in. The queen has started laying.'}],gameOver:false});
let state=load(),toastTimer;
function load(){try{const s=JSON.parse(localStorage.getItem('tlc-save'));if(s&&s.roles)return{...initial(),...s}}catch(e){}return initial()}
function save(){try{localStorage.setItem('tlc-save',JSON.stringify(state))}catch(e){}}
const seasons=['Spring','Summer','Autumn','Winter'];
const seasonIndex=()=>Math.floor(((state.day-1)%120)/30);
const season=()=>seasons[seasonIndex()];
function weather(){const c=[[['☀️','Mild',16],['🌦️','Showers',12],['🌤️','Bright',18]],[['☀️','Warm',23],['🌤️','Bright',19],['🌦️','Showers',17]],[['🌧️','Showers',9],['🌤️','Mild',13],['💨','Windy',10]],[['❄️','Cold',2],['🌨️','Snow showers',1],['🌤️','Bright',5]]][seasonIndex()];return c[(state.day*7+state.year)%c.length]}
function addLog(text){state.journal.unshift({day:state.day,text});state.journal=state.journal.slice(0,5)}
function notify(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
const allocated=()=>Object.values(state.roles).reduce((a,b)=>a+b,0);
const robbed=()=>state.honey>state.population*.3&&state.roles.guards<state.population*.08;
function trimRoles(){let over=allocated()-state.population;for(const r of ['builders','guards','foragers','nurses']){if(over<=0)break;const cut=Math.min(state.roles[r],over);state.roles[r]-=cut;over-=cut}}
const treatBtn=document.createElement('button');treatBtn.className='secondary-btn';$('inspectBtn').before(treatBtn);
function treatWait(){return Math.max(0,30-(state.day-state.lastTreat))}
function treat(){if(treatWait())return notify(`Next treatment in ${treatWait()} days.`);if(state.propolis<3)return notify('You need 3 propolis. Foragers collect it.');state.propolis-=3;state.varroa=Math.max(0,state.varroa-35);state.lastTreat=state.day;addLog('You treated the hive for Varroa.');render()}
function set(id,v){$(id).textContent=v}
function render(){trimRoles();const s=season(),w=weather(),total=allocated(),h=state.health,v=state.varroa,food=state.honey+state.pollen;
set('seasonBadge',`${s.toUpperCase()} · DAY ${state.day}`);set('queenStatus',!state.queenAlive?'Lost':state.queenHealth>60?'Healthy':state.queenHealth>25?'Stressed':'Weak');set('queenAge',`Year ${state.year} · ${state.queenAlive?'laying':'colony queenless'}`);set('population',state.population.toLocaleString());set('populationTrend',`${Math.round(state.brood)} brood · ${state.capacity} capacity`);set('health',`${Math.round(h)}%`);set('healthNote',h>75?'Good condition':h>45?'Needs attention':'Critical condition');
for(const [id,k] of [['honey','honey'],['pollen','pollen'],['resHoney','honey'],['resPollen','pollen'],['resWax','wax'],['resWater','water'],['resPropolis','propolis']])set(id,Math.floor(state[k]));
set('dayNumber',String(state.day).padStart(2,'0'));set('seasonName',s);const left=30-((state.day-1)%30);set('nextEvent',`${seasons[(seasonIndex()+1)%4]} in ${left} day${left>1?'s':''}`);set('weather',`${w[0]} ${w[1]} · ${w[2]}°C`);set('sceneTitle',['A new season begins','The forage is flowing','Prepare for the cold','A test of survival'][seasonIndex()]);set('activityText',state.roles.foragers>state.population*.4?'Busy foraging':state.roles.nurses<15?'Brood care stretched':'Steady');set('availableWorkers',state.population-total);set('allocationMessage',total===state.population?'All workers allocated':`${state.population-total} workers unassigned`);
for(const r in state.roles)set(r+'Count',state.roles[r]);
set('foodGoal',`${Math.floor(food)} / 60`);$('foodProgress').style.width=Math.min(100,food/60*100)+'%';set('healthGoal',`${Math.round(h)} / 100`);$('healthProgress').style.width=h+'%';set('capacityGoal',`${state.population} / ${state.capacity}`);$('capacityProgress').style.width=Math.min(100,state.population/state.capacity*100)+'%';
const level=v>60?'high':v>35?'medium':'';set('varroa',Math.round(v)+'%');$('threatMeter').style.width=v+'%';$('threatMeter').className=level;set('threatBadge',v>60?'HIGH':v>35?'MODERATE':'LOW');$('threatBadge').className='threat-badge '+(level||'low');set('robbing',robbed()?'Elevated':'Low');
treatBtn.textContent=treatWait()?`Varroa treatment in ${treatWait()} days`:'Treat Varroa (3 propolis)';treatBtn.disabled=state.gameOver;
set('priorityHint',state.water<3?'💧 Water is low. Send more foragers.':food<30?'⚠️ Food is running low. Increase foraging.':v>35?'🕷️ Mites are building up. Treat the hive.':robbed()?'🐝 Robbers are taking honey. Add guards.':s==='Autumn'?'🍂 Build honey reserves before winter.':s==='Winter'?'❄️ Make sure your stores last.':'💡 Build your food stores while forage is available.');
$('journal').innerHTML=state.journal.map(x=>`<p><time>Day ${x.day}</time> ${x.text}</p>`).join('');$('nextDayBtn').disabled=state.gameOver;set('nextDayBtn',state.gameOver?'Colony lost':'Next day →');save()}
function changeRole(role,delta){const next=Math.max(0,state.roles[role]+delta),free=state.population-allocated();state.roles[role]=delta>0?state.roles[role]+Math.min(delta,free):next;if(delta>0&&free<=0)notify('No unassigned workers. Remove some from another job.');render()}
function nextDay(){if(state.gameOver)return;const si=seasonIndex(),w=weather(),{foragers:f,nurses:n,builders:b,guards:g}=state.roles;const k=[1,1.35,.65,.12][si]*(w[2]<5?.25:w[2]<10?.55:w[2]>22?.85:1);
state.honey+=f*.055*k-Math.max(.5,state.population*.008);state.pollen+=f*.032*k-Math.max(.4,state.brood*.012);state.water+=f*.008-state.population*.002;state.wax=Math.min(100,state.wax+Math.min(1.4,b*.025));state.propolis=Math.min(100,state.propolis+Math.min(.35,f*.003));
if(si!==3&&state.honey>2&&state.pollen>2){const care=Math.min(1,n/Math.max(1,state.brood*.35));state.brood=Math.min(90,state.brood+Math.max(0,(care-.35)*3));if(state.day%4===0&&state.brood>5){state.population=Math.min(state.capacity,state.population+Math.floor(state.brood*.035));state.brood=Math.max(0,state.brood-2)}}else if(si===3)state.brood=Math.max(0,state.brood-.5);
if(state.wax>=20&&state.population>=state.capacity*.8){state.wax-=20;state.capacity+=25;addLog(`Builders drew new comb. Capacity is now ${state.capacity}.`)}
if(robbed()){state.honey-=1.5;if(state.day%5===0)addLog('Robber bees are stealing honey.')}
state.varroa=Math.min(100,Math.max(0,state.varroa+(si===1?.7:.35)-b*.006));if(state.varroa>35)state.health-=(state.varroa-30)/100*.7;if(state.honey<2||state.pollen<2||state.water<=0)state.health-=2.2;else if(state.honey>10&&state.pollen>6&&state.water>2)state.health+=.25;if(w[2]<4)state.health-=.8;if(n<10&&state.brood>20)state.health-=.7;
const losses=Math.max(0,Math.round(state.population*.002+(state.varroa>55?state.population*.002:0)+(Math.random()>.82?2:0)-Math.min(.65,g/Math.max(1,state.population)*2)*2));state.population=Math.max(0,state.population-losses);
state.health=Math.max(0,Math.min(100,state.health));state.queenHealth=Math.max(0,Math.min(100,state.queenHealth+(state.health>65?.08:-.3)));state.queenAlive=state.queenHealth>0;state.honey=Math.max(0,Math.min(200,state.honey));state.pollen=Math.max(0,Math.min(100,state.pollen));state.water=Math.max(0,Math.min(100,state.water));
state.day++;if((state.day-1)%120===0){state.year++;notify(`Year ${state.year-1} complete. The colony survived!`);addLog(`Year ${state.year} begins with ${state.population} workers.`)}else if((state.day-1)%30===0)addLog(`${season()} has arrived.`);
if(state.population<=0||state.health<=0||!state.queenAlive){state.gameOver=true;addLog('The colony has been lost.');showModal('The colony has fallen',`<p>You reached day ${state.day} of year ${state.year}. Watch food, water and Varroa, then try again.</p>`)}render()}
function showModal(title,html){set('modalTitle',title);$('modalContent').innerHTML=html;$('modal').classList.remove('hidden')}
const closeModal=()=>$('modal').classList.add('hidden');
$('roles').addEventListener('click',e=>{const btn=e.target.closest('button[data-change]');if(btn&&!state.gameOver)changeRole(btn.closest('.role').dataset.role,Number(btn.dataset.change))});
$('nextDayBtn').addEventListener('click',nextDay);treatBtn.addEventListener('click',treat);
$('autoAssignBtn').addEventListener('click',()=>{const p=state.population,nurses=Math.floor(p*.3),builders=Math.floor(p*.15),guards=Math.floor(p*.15);state.roles={foragers:p-nurses-builders-guards,nurses,builders,guards};render();notify('Workers balanced across the colony.')});
$('resetBtn').addEventListener('click',()=>showModal('Start a new colony','<p>This will erase your current colony.</p><button id="confirmReset" class="secondary-btn">Yes, start a new colony</button>'));
$('modalContent').addEventListener('click',e=>{if(e.target.id==='confirmReset'){state=initial();closeModal();render();notify('A new colony has begun.')}});
$('closeModal').addEventListener('click',closeModal);$('modalOk').addEventListener('click',closeModal);
$('inspectBtn').addEventListener('click',()=>showModal('Colony inspection',`<p><b>Queen:</b> ${state.queenAlive?'Alive':'Lost'} · condition ${Math.round(state.queenHealth)}%</p><p><b>Workers:</b> ${state.population} · <b>Brood:</b> ${Math.round(state.brood)} · <b>Capacity:</b> ${state.capacity}</p><p><b>Stores:</b> ${Math.floor(state.honey)} honey, ${Math.floor(state.pollen)} pollen, ${Math.floor(state.water)} water.</p><p><b>Varroa:</b> ${Math.round(state.varroa)}%. Treat it once every 30 days using propolis.</p>`));
$('soundBtn').addEventListener('click',()=>notify('Sound effects are not included in this prototype.'));
render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
