(() => {
  'use strict';

  /* ================= CONFIG ================= */
  const W = 1280, H = 720;
  const ASSET = 'assets/ecosort_kit/';

  const CONFIG = {
    goal: 1000000,
    categories: [
      { id:'plastic', name:'Plastic', key:'1', color:'#3d8bff', value:10, unlockShift:1, weight:3 },
      { id:'paper', name:'Paper', key:'2', color:'#e3b56a', value:12, unlockShift:1, weight:3 },
      { id:'metal', name:'Metal', key:'3', color:'#c3ccd4', value:15, unlockShift:1, weight:2 },
      { id:'glass', name:'Glass', key:'4', color:'#4fd6c8', value:15, unlockShift:1, weight:2 },
      { id:'ewaste', name:'E-Waste', key:'5', color:'#a06cf0', value:25, unlockShift:null, weight:1 },
      { id:'toxic', name:'Toxic', key:'6', color:'#7ed957', value:40, unlockShift:null, weight:1 }
    ],
    combo:[[1,1],[3,2],[5,3],[8,5],[12,8],[20,15]],
    overflow:{escape:12,wrong:8,correct:-2,milestone:-5,golden:20,max:100},
    shiftLen:[30,40,45,50,55,60],
    spawn:{start:1.8,min:0.5,drop:0.15},
    speed:{start:70,perShift:12},
    river:{top:255,bottom:500},
    docks:{x0:44,gap:208,y:468,w:152,h:184},
    holding:{x:930,y:115,w:320,h:74,slotW:54,gap:8},
    holdingMax:5,
    holdingMaxCapacity:5,
    holdingBase:2,
    holdingUpgradeCost:500,
    goldenValue:40,
    goldenChance:0.12,
    perkRarity:{common:60,rare:30,epic:10},
    duck:{cost:900,interval:12,growth:1.5},
    otter:{cost:1500,eps:15,growth:1.5},
    toxicDockCost:10000,
    magnetInterval:8,birdInterval:20,
    pulseEvery:15,pulseTime:5,
    goldenRecycleEvery:10,circularEvery:5,
    milestones:[
      {at:2000,name:'Clean Water',text:'+10% all rewards'},
      {at:5000,name:'Wildflowers',text:'Golden trash 2x as likely'},
      {at:8000,name:'Forest',text:'Overflow penalties -25%'},
      {at:15000,name:'Wildlife Return',text:'+10% all rewards'},
      {at:40000,name:'Otter Nursery',text:'Otters earn 2x'},
      {at:100000,name:'Fish Return',text:'+15% all rewards'},
      {at:250000,name:'Riverbank',text:'Overflow penalties -25% more'},
      {at:500000,name:'Clear Current',text:'River flows 10% slower'},
      {at:750000,name:'Wetlands',text:'Trash spawns 15% less often'}
    ],
    // chance per shift (shift 2 onward). Exclusive: at most one weather per shift.
    weather:{
      rain:{chance:0.15,name:'Rain',color:'#9ccbff'},
      haze:{chance:0.12,name:'Hazy Morning',color:'#e8d98a'},
      fog:{chance:0.08,name:'Thick Fog',color:'#dfe9ef'},
      storm:{chance:0.05,name:'Thunderstorm',color:'#c9b8ff'}
    },
    stages:[
      {at:0,name:'Polluted'},
      {at:250000,name:'Recovering'},
      {at:500000,name:'Thriving'},
      {at:750000,name:'Flourishing'}
    ]
  };

  const PERKS = [
    {id:'golden',name:'Golden Recycling',rarity:'rare',color:'#e8b84a',text:'Every 10th correct plastic item pays 5x its value.'},
    {id:'magnet',name:"Nature's Magnet",rarity:'rare',color:'#7aa7d8',text:'Every 8 seconds, auto-sorts the metal item closest to escaping.'},
    {id:'pulse',name:'Eco Pulse',rarity:'common',color:'#8fd3a0',text:'Every 15 correct sorts, slows the river by 50% for 5 seconds.'},
    {id:'goldentrash',name:'Golden Trash',rarity:'epic',color:'#ffd23f',text:'Bonus golden trash appears. Sort it on any open dock for 40 EC base.'},
    {id:'paper',name:'Paper Empire',rarity:'common',color:'#e3b56a',text:'All paper rewards get a 1.5x multiplier.'},
    {id:'wildlife',name:'Wildlife Helpers',rarity:'rare',color:'#9ee06a',text:'A bird removes the trash closest to escaping every 20 seconds.'},
    {id:'circular',name:'Circular Economy',rarity:'common',color:'#6fd6b0',text:'Every fifth consecutive correct sort pays a 50% bonus.'},
    {id:'ewaste',name:'E-Waste Expert',rarity:'rare',color:'#a06cf0',text:'Unlocks the E-Waste dock now and adds e-waste to the river.'},
    {id:'overtime',name:'Overtime',rarity:'common',color:'#8fd3ff',text:'Every shift lasts 5 seconds longer.'},
    {id:'glass',name:'Glassblower',rarity:'common',color:'#4fd6c8',text:'All glass rewards get a 1.5x multiplier.'},
    {id:'scrap',name:'Scrap Dealer',rarity:'common',color:'#c3ccd4',text:'All metal rewards get a 1.5x multiplier.'},
    {id:'calm',name:'Calm Waters',rarity:'common',color:'#7ac7e8',text:'The river flows 10% slower.'},
    {id:'keeper',name:'Streak Keeper',rarity:'rare',color:'#9ccbff',text:'The first mistake each shift does not break your streak.'},
    {id:'lucky',name:'Lucky Sorter',rarity:'rare',color:'#7ed957',text:'15% of correct sorts pay double.'},
    {id:'valve',name:'Overflow Valve',rarity:'rare',color:'#ff9a6a',text:'Escaped trash adds 35% less overflow.'},
    // ---- milestone perks: only offered after the planet reaches stage 2, 3 and 4 ----
    {id:'midas',name:'Midas Touch',rarity:'epic',tier:1,color:'#ffd23f',text:'All sorts pay +60% Eco Credits.'},
    {id:'echo',name:'Echo Sort',rarity:'epic',tier:1,color:'#6fe0d0',text:'30% of correct sorts also sort the nearest item of the same type.'},
    {id:'overdrive',name:'Overdrive',rarity:'epic',tier:2,color:'#ff9a3a',text:'Streak multipliers arrive twice as fast.'},
    {id:'floodgate',name:'Floodgate',rarity:'epic',tier:2,color:'#6fb8ff',text:'Wrong docks never add overflow. Streaks still break.'},
    {id:'planetary',name:'Planetary Boom',rarity:'epic',tier:3,color:'#7cf560',text:'All Eco Credit rewards are doubled.'},
    {id:'zen',name:'River Zen',rarity:'epic',tier:3,color:'#f2a6d8',text:'Escapes add half the overflow, and overflow drains 1% every 5 seconds.'},
    {id:'pride',name:'Sorting Pride',rarity:'repeat',repeatable:true,color:'#b8f04a',text:'+10% Eco Credits from all sorts. Stacks.'},
    {id:'tidy',name:'Tidy Banks',rarity:'repeat',repeatable:true,color:'#b8f04a',text:'Overflow -4% at the start of each shift. Stacks.'},
    {id:'fund',name:'Eco Fund',rarity:'repeat',repeatable:true,color:'#b8f04a',text:'+60 EC at the start of each shift. Stacks.'}
  ];

  const WATER = [['#6f7b66','#5d6b58'],['#3f8f98','#2f7f8a'],['#2c8fb8','#1f7aa3'],['#2ba9d6','#1b8fc0']];
  const GRASS = [
    ['#7a6a48','#6b5a3c','#55462e'],
    ['#5c9a4a','#4f8a3e','#3d6e2f'],
    ['#4a9a3a','#3f8a30','#2e6d24'],
    ['#5cc24a','#4fb03e','#357a28']
  ];

  const SPRITES = {
    plastic:[[-1,-5,3,2,'#2a4f8a'],[-2,-3,5,8,'#8fd3ff'],[-2,1,5,3,'#3d8bff'],[-1,-2,1,4,'#fff']],
    paper:[[-5,-3,10,6,'#f2e6c8'],[-4,-2,8,1,'#6b5a3a'],[-4,0,8,1,'#6b5a3a'],[-4,2,6,1,'#6b5a3a']],
    metal:[[-3,-5,6,2,'#9aa4ad'],[-3,-3,6,8,'#c8d0d8'],[-1,-1,2,2,'#e0443a']],
    glass:[[-1,-6,2,3,'#7fe0d6'],[-3,-3,6,8,'#4fc4b8'],[-2,-1,1,4,'#e9fffb']],
    ewaste:[[-1,-6,2,1,'#c9b8ff'],[-2,-5,4,10,'#5a3a8a'],[-1,0,2,3,'#a06cf0']],
    toxic:[[-4,-5,8,10,'#2e7d32'],[-4,-2,8,1,'#c8f04a'],[-4,2,8,1,'#c8f04a'],[-1,-1,2,2,'#c8f04a']],
    golden:[[-3,-4,6,8,'#e0a526'],[-2,-3,4,6,'#ffd23f'],[-1,-1,2,2,'#fff3a0']]
  };

  const TRASH_VARIANTS = {
    plastic:['bottle','bag','cup'],
    paper:['news','sheet','box'],
    metal:['can','tin','gear'],
    glass:['glass','gwine','gjar','gshard'],
    ewaste:['phone','battery'],
    toxic:['toxic']
  };

  /* ================= SKILL TREE (bought with EC, lasts the whole run) ================= */
  const SKILLS=[
    {id:'s_hands',br:'sort',name:'Steady Hands',cost:500,g:'check',text:'+8% Eco Credits from all sorts.'},
    {id:'s_reflex',br:'sort',req:'s_hands',name:'Sharp Reflexes',cost:1500,g:'bolt',text:'Streak multipliers arrive 1 sort sooner.'},
    {id:'s_precision',br:'sort',req:'s_reflex',name:'Precision Sorting',cost:3500,g:'target',text:'Wrong docks add 40% less overflow.'},
    {id:'s_master',br:'sort',req:'s_precision',name:'Master Sorter',cost:8000,g:'star',text:'+12% Eco Credits from all sorts.'},
    {id:'s_harmony',br:'sort',req:'s_master',stage:1,name:'Perfect Harmony',cost:25000,g:'crown',text:'+25% Eco Credits from all sorts.'},
    {id:'e_pocket',br:'eco',name:'Pocket Change',cost:400,g:'coin',text:'+50 EC at the start of every shift.'},
    {id:'e_compound',br:'eco',req:'e_pocket',name:'Compound Interest',cost:2000,g:'chart',text:'Each shift starts with 1% of your invested EC.'},
    {id:'e_dividend',br:'eco',req:'e_compound',name:'Recycling Dividend',cost:4500,g:'paw',text:'Otters earn 50% more.'},
    {id:'e_phil',br:'eco',req:'e_dividend',name:'Philanthropist',cost:9000,g:'heart',text:'The first 10 sorts of each shift pay double.'},
    {id:'e_patron',br:'eco',req:'e_phil',stage:2,name:'Planet Patron',cost:40000,g:'globe',text:'Ducks and otters work twice as fast.'},
    {id:'r_current',br:'river',name:'Gentle Current',cost:500,g:'wave',text:'The river flows 6% slower.'},
    {id:'r_banks',br:'river',req:'r_current',name:'Wider Banks',cost:1800,g:'bricks',text:'Escaped trash adds 20% less overflow.'},
    {id:'r_hour',br:'river',req:'r_banks',name:'Extra Hour',cost:3500,g:'clock',text:'Shifts last 5 seconds longer.'},
    {id:'r_drain',br:'river',req:'r_hour',name:'Tidal Flush',cost:8000,g:'drop',text:'Overflow drains 1% every 10 seconds.'},
    {id:'r_guardian',br:'river',req:'r_drain',stage:3,name:'River Guardian',cost:60000,g:'shield',text:'Once per run, 100% overflow resets to 50% instead of ending the run.'}
  ];
  const BRANCHES=[{id:'sort',name:'Sorting'},{id:'eco',name:'Economy'},{id:'river',name:'River'}];
  const GLYPH={
    check:'<path d="M5 12.5l4.5 4.5L19 7"/>',bolt:'<path d="M13 3L6 13h5l-1 8 8-11h-5z"/>',
    target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
    star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>',
    crown:'<path d="M4 18h16M5 17l-1-9 5 4 3-6 3 6 5-4-1 9z"/>',
    coin:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 010 3.6h-3a1.8 1.8 0 000 3.6h4"/>',
    chart:'<path d="M4 19V5M4 19h16M7 15l4-4 3 3 5-6"/>',
    paw:'<circle cx="8" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="16" cy="9" r="1.8"/><path d="M12 11.5c-3 0-5 3-4.5 5.2.4 1.6 2 1.8 4.5 1.8s4.1-.2 4.5-1.8c.5-2.200-1.500-5.200-4.500-5.200z"/>',
    heart:'<path d="M12 19.500S4 14.500 4 9.200C4 6.500 6 5 8.200 5 10 5 11.300 6 12 7.300 12.700 6 14 5 15.800 5 18 5 20 6.500 20 9.200c0 5.300-8 10.300-8 10.300z"/>',
    globe:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c-3 3-3 14 0 17M12 3.500c3 3 3 14 0 17"/>',
    wave:'<path d="M3 9c2.500-3 4.500-3 6 0s3.500 3 6 0 4.500-3 6 0M3 15c2.500-3 4.500-3 6 0s3.500 3 6 0 4.500-3 6 0"/>',
    bricks:'<path d="M4 6h16v12H4zM4 12h16M10 6v6M15 12v6"/>',
    clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
    drop:'<path d="M12 3.500c4 5 6 7.500 6 10.500a6 6 0 01-12 0c0-3 2-5.500 6-10.500z"/>',
    shield:'<path d="M12 3.500l7 2.500v6c0 4.200-3 7.200-7 8.500-4-1.300-7-4.300-7-8.500V6z"/><path d="M9 12l2.200 2.200L15.500 10"/>'
  };

  /* ---- UI-only lookup tables (presentation; no gameplay data) ---- */
  // Perk card art: an existing kit sprite (or sheet frame) shown on a stage crop.
  // These are PLACEHOLDERS until dedicated perk icons are made.
  // Perk card art: dedicated pixel-art icons (assets/ecosort_kit/icons/perk/perk_<id>.png, 96x96).
  // Corner-socket badges: the SVG paths shipped in cards/card_template.html.
  const BADGES = {
    coin:'<circle cx="20" cy="20" r="15" fill="#fff6c2" stroke="#5a3600" stroke-width="4"/><path d="M20 12v16M15 16h8M17 24h8" stroke="#5a3600" stroke-width="3"/>',
    magnet:'<path d="M8 6h8v15a4 4 0 008 0V6h8v15a12 12 0 01-24 0Z" fill="#ff6a4d" stroke="#06190e" stroke-width="3"/>',
    pulse:'<g fill="none" stroke="#fff" stroke-width="3"><circle cx="20" cy="20" r="5"/><circle cx="20" cy="20" r="12"/><circle cx="20" cy="20" r="18" opacity=".5"/></g>',
    leaf:'<path d="M8 32C8 14 18 8 34 8c0 16-6 26-24 26Z" fill="#b8f24a" stroke="#06190e" stroke-width="3"/><path d="M10 30L26 14" stroke="#06190e" stroke-width="3"/>',
    bolt:'<path d="M23 4L9 22h9l-3 14 15-20h-10Z" fill="#ffd240" stroke="#06190e" stroke-width="3"/>'
  };
  const PERK_BADGE = {golden:'coin',magnet:'magnet',pulse:'pulse',goldentrash:'coin',paper:'leaf',wildlife:'leaf',circular:'pulse',ewaste:'bolt',pride:'coin',tidy:'leaf',fund:'coin',overtime:'pulse',glass:'leaf',scrap:'magnet',calm:'pulse',keeper:'bolt',lucky:'coin',valve:'pulse',midas:'coin',echo:'pulse',overdrive:'bolt',floodgate:'pulse',planetary:'leaf',zen:'leaf'};
  const PIPS = {common:1,rare:2,epic:3,repeat:0};
  const RARITY_LABEL = {common:'COMMON',rare:'RARE',epic:'EPIC',repeat:'UPGRADE'};
  const CARD_TILT = ['-2deg','0deg','2deg'];

  /* ================= ASSETS ================= */
  const IMG = {
    stages:[null,{},{},{},{}],
    riverMask:null,murk:null,vignette:null,
    docks:{},flags:{},icons:{},
    trash:{},trashSel:{},trashDim:{},golden:null,
    wildlife:{},fx:{}
  };

  let assetsReady = false;

  function loadImg(src) {
    return new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => {
        console.warn('[ECO-SORT] Missing asset:',src);
        resolve(null);
      };
      im.src = ASSET + src;
    });
  }

  function tint(img,color,alpha) {
    if (!img) return null;
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const cx = c.getContext('2d');
    cx.drawImage(img,0,0);
    cx.globalCompositeOperation = 'source-atop';
    cx.globalAlpha = alpha;
    cx.fillStyle = color;
    cx.fillRect(0,0,c.width,c.height);
    return c;
  }

  async function loadAll() {
    // Make sure the self-hosted fonts are ready before the first frame (canvas text needs them).
    try {
      await Promise.all(['800 20px Rubik','700 20px Rubik','500 16px Rubik','700 20px Fredoka','600 20px Fredoka'].map(f=>document.fonts.load(f)));
    } catch(e) { /* fall back to system fonts */ }

    for (let i=1;i<=4;i++) {
      const s=IMG.stages[i];
      s.bg=await loadImg(`stages/stage${i}/bg_still.png`);
      s.waterA=await loadImg(`stages/stage${i}/water_a_tile.png`);
      s.waterB=await loadImg(`stages/stage${i}/water_b_tile.png`);
      s.waves=await loadImg(`stages/stage${i}/waves_sheet.png`);
      s.foam=await loadImg(`stages/stage${i}/foam_sheet.png`);
      s.pulse=await loadImg(`stages/stage${i}/escape_pulse_sheet.png`);
    }

    IMG.riverMask=await loadImg('shared/river_mask.png');
    IMG.murk=await loadImg('shared/overflow_murk.png');
    IMG.vignette=await loadImg('shared/danger_vignette.png');

    for (const id of ['plastic','paper','metal','gold','locked','glass','ewaste','toxic']) {
      IMG.docks[id]=await loadImg(`docks/dock_${id}.png`);
    }

    IMG.docks.glass ||= IMG.docks.gold ? tint(IMG.docks.gold,'#4fd6c8',0.35) : null;
    IMG.docks.ewaste ||= IMG.docks.gold ? tint(IMG.docks.gold,'#a06cf0',0.42) : null;
    IMG.docks.toxic ||= IMG.docks.gold ? tint(IMG.docks.gold,'#7ed957',0.45) : null;

    // E-Waste and Toxic flags already ship in the kit; they were simply never loaded.
    for (const id of ['plastic','paper','metal','glass','ewaste','toxic','gold']) {
      IMG.flags[id]=await loadImg(`flags/flag_${id}_sheet.png`);
    }
    for (const id of ['plastic','paper','metal','glass','ewaste','toxic','gold']) {
      IMG.icons[id]=await loadImg(`icons/icon_${id}.png`);
    }

    for (const n of ['bottle','glass','gwine','gjar','gshard','cup','bag','news','sheet','box','can','tin','gear','phone','battery','toxic']) {
      IMG.trash[n]=await loadImg(`trash/${n}.png`);
      IMG.trashSel[n]=await loadImg(`trash/${n}_sel.png`);
      IMG.trashDim[n]=await loadImg(`trash/${n}_dim.png`);
    }

    IMG.golden=await loadImg('trash/gcan_glow_sheet.png');

    IMG.wildlife.butterflyOrange=await loadImg('wildlife/butterfly_orange_sheet.png');
    IMG.wildlife.butterflyPink=await loadImg('wildlife/butterfly_pink_sheet.png');
    IMG.wildlife.bird=await loadImg('wildlife/bird_sheet.png');
    IMG.wildlife.duck=await loadImg('wildlife/duck_swim_sheet.png');
    IMG.wildlife.fish=await loadImg('wildlife/fish_jump_sheet.png');

    IMG.fx.splash=await loadImg('fx/splash_sheet.png');
    IMG.fx.burstGreen=await loadImg('fx/burst_green_sheet.png');
    IMG.fx.burstGold=await loadImg('fx/burst_gold_sheet.png');
    IMG.fx.poofBad=await loadImg('fx/poof_bad_sheet.png');
    IMG.fx.clickRing=await loadImg('fx/click_ring_sheet.png');

    assetsReady=true;
    $('loader').classList.add('hidden');
  }

  /* ================= SETUP ================= */
  const canvas=document.getElementById('game');
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const stageEl=document.getElementById('stage');
  const $=id=>document.getElementById(id);
  const CATS=CONFIG.categories;

  let R=1;   // canvas render scale: a whole multiple of 1280x720 so world, popups and labels stay sharp
  function fit() {
    const s=Math.min(window.innerWidth/W,window.innerHeight/H);
    stageEl.style.transform=`translate(-50%,-50%) scale(${s})`;
    R=Math.min(3,Math.max(1,Math.ceil(s*(window.devicePixelRatio||1))));
    if(canvas.width!==W*R) {
      canvas.width=W*R;
      canvas.height=H*R;
    }
    ctx.setTransform(R,0,0,R,0,0);
    ctx.imageSmoothingEnabled=false;
  }
  window.addEventListener('resize',fit);
  fit();

  /* ================= UTILS ================= */
  const rand=(a,b)=>a+Math.random()*(b-a);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const fmt=n=>Math.round(n).toLocaleString('en-US');
  const fmtTime=s=>{
    s=Math.max(0,Math.ceil(s));
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  };
  const multFor=c=>{
    let m=1;
    for (const [min,mx] of comboTable()) if(c>=min)m=mx;
    return m;
  };
  const unlocked=c=>{
    if(c.id==='ewaste')return hasPerk('ewaste');
    if(c.id==='toxic')return !!S.unlocks.toxic;
    return c.unlockShift<=S.shift||!!S.unlocks[c.id];
  };
  const shiftLen=()=>CONFIG.shiftLen[Math.min(S.shift-1,CONFIG.shiftLen.length-1)]+5*pc('overtime')+5*sk('r_hour');
  const shiftSpawnInterval=()=>Math.max(CONFIG.spawn.min,CONFIG.spawn.start-(S.shift-1)*CONFIG.spawn.drop);
  const shiftSpeed=()=>CONFIG.speed.start+(S.shift-1)*CONFIG.speed.perShift;
  const pc=id=>S.perks[id]||0;
  const hasPerk=id=>pc(id)>0;
  const perkDef=id=>PERKS.find(p=>p.id===id);
  const stageIndex=()=>{
    let idx=0;
    CONFIG.stages.forEach((s,i)=>{if(S.invested>=s.at)idx=i;});
    return idx;
  };
  const dockRect=i=>({
    x:CONFIG.docks.x0+i*CONFIG.docks.gap,
    y:CONFIG.docks.y,w:CONFIG.docks.w,h:CONFIG.docks.h,i
  });

  function dockAt(p) {
    for(let i=0;i<CATS.length;i++) {
      const r=dockRect(i);
      if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h+30)return r;
    }
    return null;
  }

  function holdingSlotAt(p) {
    const h=CONFIG.holding;
    if(p.x<h.x||p.x>h.x+h.w||p.y<h.y||p.y>h.y+h.h)return -1;
    for(let i=0;i<S.holdingMax;i++) {
      const sx=h.x+i*(h.slotW+h.gap);
      if(p.x>=sx&&p.x<=sx+h.slotW)return i;
    }
    return -2;
  }

  function holdCost() {
    return Math.round(CONFIG.holdingUpgradeCost*Math.pow(1.8,Math.max(0,S.holdingMax-CONFIG.holdingBase)));
  }

  const sk=id=>S.skills[id]?1:0;
  function mods() {
    const inv=S.invested;
    const has=k=>inv>=k;
    const penalty=(has(8000)?0.75:1)*(has(250000)?0.75:1);
    return {
      reward:1+(has(2000)?0.10:0)+(has(15000)?0.10:0)+(has(100000)?0.15:0)+0.10*pc('pride')
        +0.08*sk('s_hands')+0.12*sk('s_master')+0.25*sk('s_harmony')+0.05*S.depots,
      goldenMult:has(5000)?2:1,
      penalty,
      wrongPen:penalty*(sk('s_precision')?0.6:1)*(hasPerk('floodgate')?0:1),
      escapePen:penalty*(sk('r_banks')?0.8:1)*(hasPerk('valve')?0.65:1)*(hasPerk('zen')?0.5:1),
      otter:(has(40000)?2:1)*(sk('e_dividend')?1.5:1)*(sk('e_patron')?2:1),
      speed:(has(500000)?0.9:1)*Math.pow(0.9,pc('calm'))*(sk('r_current')?0.94:1)*(1-0.04*S.booms),
      spawnGap:has(750000)?1.15:1
    };
  }
  // streak thresholds after Overdrive / Sharp Reflexes
  function comboTable() {
    return CONFIG.combo.map(([m,x])=>{
      let mm=m;
      if(mm>1&&hasPerk('overdrive'))mm=Math.ceil(mm/2);
      if(mm>1&&sk('s_reflex'))mm=Math.max(1,mm-1);
      return [mm,x];
    });
  }

  /* ================= AUDIO SHIM ================= */
  // audio.js is optional: if it fails to load the game still runs silently.
  const snd=(n,a)=>{ try{ if(window.ECOSND)window.ECOSND.play(n,a); }catch(e){} };

  const WX={type:'clear',target:0,k:0,drops:[],rings:[],flash:0,bolt:null,nextBolt:3,tex:null};

  /* ================= STATE ================= */
  let S=null;
  let mode='menu';
  let time=0;
  let transitionT=0;
  let prevStageIdx=0;
  let wildlife=[];
  let fishFx=[];
  let fishTimer=0;
  let stageFade=null;       // {from,t}: crossfade between environment stages
  const STAGE_FADE=2.4;
  let envCur=0;             // smoothed environment stage (0..3) driving ambient colours

  function newRun() {
    S={
      ec:0,totalEarned:0,invested:0,
      overflow:0,shift:1,shiftTime:CONFIG.shiftLen[0],
      items:[],holding:Array(CONFIG.holdingMaxCapacity).fill(null),holdingMax:CONFIG.holdingBase,nextId:1,
      combo:0,bestCombo:0,bestMult:1,
      sorted:0,escaped:0,wrong:0,
      spawnTimer:0,lastStage:0,milestonesDone:[],
      popups:[],particles:[],fxQueue:[],
      dockFlash:CATS.map(()=>0),
      drag:null,dragPos:null,hover:null,
      perks:{},unlocks:{},perkOffers:[],
      plasticSorts:0,correctTotal:0,
      pulseTimer:0,magnetTimer:0,birdTimer:0,
      ducks:0,duckAcc:0,otters:0,
      slots:{spins:0,net:0,best:0,lossStreak:0,bet:250},
      skills:{},drones:0,droneAcc:0,barges:0,booms:0,depots:0,
      keeperUsed:false,shiftSorts:0,guardianUsed:false,pendingTiers:[]
    };
    wildlife=[];fishFx=[];fishTimer=0;stageFade=null;
    WX.type='clear';WX.target=0;WX.k=0;WX.drops.length=0;WX.rings.length=0;WX.flash=0;WX.bolt=null;
    const pl=document.getElementById('hudPopups'); if(pl)pl.innerHTML='';
  }
  newRun();

  /* ================= ITEMS ================= */
  function pickType() {
    if(hasPerk('goldentrash')&&Math.random()<CONFIG.goldenChance*mods().goldenMult)return 'golden';
    const pool=CATS.filter(unlocked);
    const total=pool.reduce((a,c)=>a+c.weight,0);
    let r=Math.random()*total;
    for(const c of pool){r-=c.weight;if(r<=0)return c.id;}
    return pool[0].id;
  }

  function makeItem(type,x,y) {
    const variants=TRASH_VARIANTS[type]||[type];
    return {
      id:S.nextId++,type,
      variant:variants[Math.floor(Math.random()*variants.length)],
      x,y,rot:rand(-0.3,0.3),vr:rand(-0.5,0.5),
      phase:rand(0,6.28),spd:rand(0.9,1.1),
      flash:0,dragging:false
    };
  }

  function spawnGroup() {
    const top=CONFIG.river.top+30,bottom=CONFIG.river.bottom-30;
    const y=rand(top,bottom),x=W+40;
    S.items.push(makeItem(pickType(),x,y));
    if(Math.random()<0.3) {
      const n=1+Math.floor(Math.random()*2);
      for(let i=0;i<n;i++) {
        S.items.push(makeItem(pickType(),x+rand(30,70),clamp(y+rand(-30,30),top-10,bottom+10)));
      }
    }
  }

  function closestToEscape(type) {
    let best=null;
    for(const it of S.items) {
      if(it.dragging||(type&&it.type!==type))continue;
      if(!best||it.x<best.x)best=it;
    }
    return best;
  }

  function removeItem(it) {
    const i=S.items.indexOf(it);
    if(i>=0)S.items.splice(i,1);
  }

  function dropInRiver(it,p) {
    it.x=clamp(p.x,20,W-20);
    it.y=clamp(p.y,CONFIG.river.top+15,CONFIG.river.bottom-15);
  }

  /* ================= FX / POPUPS ================= */
  function popup(x,y,text,color,life=1.4,big=false) {
    // big banners never stack on top of each other (visual placement only)
    if(big) for(let k=0;k<4;k++) { if(S.popups.some(q=>q.big&&q.life>0&&Math.abs(q.y-y)<46))y+=48; else break; }
    S.popups.push({x,y,text,color,life,max:life,big});
  }

  function burst(x,y,color) {
    for(let i=0;i<12;i++) {
      S.particles.push({x,y,vx:rand(-120,120),vy:rand(-220,-60),life:0.6,color});
    }
  }

  function fxAt(name,x,y) {
    const meta={
      splash:[6,70,96,64],
      burstGreen:[6,60,128,128],
      burstGold:[6,60,128,128],
      poofBad:[5,80,96,96],
      clickRing:[4,60,80,80]
    }[name];
    if(!meta||!IMG.fx[name])return;
    S.fxQueue.push({name,x,y,t:0,frames:meta[0],ms:meta[1],fw:meta[2],fh:meta[3]});
  }

  /* ================= SCORING ================= */
  function valueOf(type) {
    return type==='golden'?CONFIG.goldenValue:CATS.find(c=>c.id===type).value;
  }
  function typeMult(type) {
    return (type==='paper'&&hasPerk('paper')?1.5:1)*(type==='glass'&&hasPerk('glass')?1.5:1)*(type==='metal'&&hasPerk('scrap')?1.5:1);
  }
  function rewardMod(type) {
    return typeMult(type)*mods().reward*(hasPerk('midas')?1.6:1)*(hasPerk('planetary')?2:1)*(sk('e_phil')&&S.shiftSorts<10?2:1);
  }

  function addEc(amount,x,y,text,color) {
    S.ec+=amount;S.totalEarned+=amount;
    popup(x,y,text,color,1.4);
  }

  function correctSort(it,dockIdx) {
    const type=it.type;
    const prevMult=multFor(S.combo);
    S.combo++;
    const mult=multFor(S.combo);
    let base=valueOf(type);

    if(type==='plastic') {
      S.plasticSorts++;
      if(hasPerk('golden')&&S.plasticSorts%CONFIG.goldenRecycleEvery===0) {
        base*=5;
        popup(it.x,it.y-60,'GOLDEN RECYCLING 5x!','#ffd23f',1.6,true);
        snd('goldenRecycle');
      }
    }

    let modFactor=rewardMod(type);
    if(hasPerk('lucky')&&Math.random()<0.15) {
      modFactor*=2;
      popup(it.x,it.y-84,'LUCKY x2!','#7ed957',1.3,true);
    }
    S.shiftSorts++;
    const reward=Math.round(base*mult*modFactor);
    removeItem(it);
    snd('sort',{combo:S.combo,type});
    S.sorted++;S.correctTotal++;
    S.bestCombo=Math.max(S.bestCombo,S.combo);
    S.bestMult=Math.max(S.bestMult,mult);
    S.overflow=Math.max(0,S.overflow+CONFIG.overflow.correct);
    S.dockFlash[dockIdx]=0.4;

    const dockR=dockRect(dockIdx);
    fxAt('splash',dockR.x+dockR.w/2,dockR.y+dockR.h+4);
    fxAt(type==='golden'?'burstGold':'burstGreen',it.x,it.y);

    const factorTxt=modFactor!==1?` × ${modFactor.toFixed(2)}`:'';
    addEc(reward,it.x,it.y-30,`${base} × ${mult}${factorTxt} = +${reward} EC`,'#ffd23f');
    burst(it.x,it.y,type==='golden'?'#ffd23f':CATS.find(c=>c.id===type).color);

    if(hasPerk('echo')&&Math.random()<0.3) {
      const e=closestToEscape(type==='golden'?null:type);
      if(e)autoSort(e,'ECHO');
    }
    if(hasPerk('circular')&&S.combo%CONFIG.circularEvery===0) {
      const bonus=Math.round(valueOf(type)*0.5*modFactor);
      addEc(bonus,it.x,it.y+20,`CIRCULAR +${bonus} EC`,'#6fd6b0');
      snd('bonus');
    }
    if(hasPerk('pulse')&&S.correctTotal%CONFIG.pulseEvery===0) {
      S.pulseTimer=CONFIG.pulseTime;
      popup(W/2,300,'ECO PULSE: river slowed','#8fd3a0',2,true);
      snd('slowmo');
    }
    if(mult>prevMult) {
      S.overflow=Math.max(0,S.overflow+CONFIG.overflow.milestone);
      popup(W/2,390,`COMBO x${mult}!`,'#b8f04a',1.6,true);
      snd('comboUp',mult);
    }
  }

  function autoSort(it,label) {
    const reward=Math.round(valueOf(it.type)*rewardMod(it.type));
    removeItem(it);
    S.sorted++;S.bestMult=Math.max(S.bestMult,1);
    snd(label==='DUCK'?'quack':label==='MAGNET'?'magnet':label==='ECHO'?'bonus':'sortAuto');
    addEc(reward,it.x,it.y-30,`${label} +${reward} EC`,'#9ee06a');
    burst(it.x,it.y,'#9ee06a');
    fxAt('burstGreen',it.x,it.y);
  }

  // Streak Keeper: the first mistake each shift keeps the streak alive.
  function breakStreak() {
    if(hasPerk('keeper')&&!S.keeperUsed&&S.combo>0) {
      S.keeperUsed=true;
      popup(W/2,430,'STREAK SAVED','#9ccbff',1.4,true);
      return;
    }
    if(S.combo>=3)snd('comboBreak');
    S.combo=0;
  }
  function wrongSort(it,p) {
    snd('wrong');
    breakStreak();
    S.wrong++;
    S.overflow=Math.min(CONFIG.overflow.max,S.overflow+CONFIG.overflow.wrong*mods().wrongPen);
    it.flash=0.6;
    dropInRiver(it,p);
    fxAt('poofBad',it.x,it.y);
    popup(it.x,it.y-30,`WRONG DOCK +${Math.round(CONFIG.overflow.wrong*mods().wrongPen)}%`,'#ff5a4a',1.4);
  }

  function escapeItem(it) {
    S.escaped++;
    const base=it.type==='golden'?CONFIG.overflow.golden:CONFIG.overflow.escape;
    const amount=Math.round(base*mods().escapePen);
    S.overflow=Math.min(CONFIG.overflow.max,S.overflow+amount);
    snd('escape');
    breakStreak();
    popup(60,it.y,`ESCAPED +${amount}%`,'#ff7a5a',1.4);
  }

  /* ================= WORLD ================= */
  function checkWorld() {
    const si=stageIndex();
    if(si>S.lastStage) {
      prevStageIdx=S.lastStage;
      S.lastStage=si;
      transitionT=0.9;
      stageFade={from:prevStageIdx,t:0};
      snd('stageUp');
      for(let t=prevStageIdx+1;t<=si;t++)S.pendingTiers.push(t);
      popup(W/2,330,`GREEN PLANET · Stage ${si+1}: ${CONFIG.stages[si].name}`,'#b8f04a',3,true);
      refreshWildlife();
    }
    CONFIG.milestones.forEach((m,i)=>{
      if(S.invested>=m.at&&!S.milestonesDone[i]) {
        S.milestonesDone[i]=true;
        snd('milestone');
        popup(W/2,370,`MILESTONE: ${m.name} · ${m.text}`,'#b8f04a',3,true);
      }
    });
  }

  /* ================= FLOW ================= */
  const OVERLAYS=['menu','pause','perk','shop','tree','slots','settings','over','victory'];
  function showOverlay(id) {
    OVERLAYS.forEach(o=>$(o).classList.toggle('hidden',o!==id));
  }
  function hideOverlays() {
    OVERLAYS.forEach(o=>$(o).classList.add('hidden'));
  }

  function startRun() {
    snd('start');
    newRun();
    mode='playing';
    hideOverlays();
    refreshWildlife();
  }

  function toMenu() {
    newRun();
    mode='menu';
    $('howPanel').classList.add('hidden');
    $('creditsPanel').classList.add('hidden');
    showOverlay('menu');
  }

  function pause() {
    if(mode!=='playing')return;
    mode='paused';
    snd('pause');
    if(S.drag){S.drag.item.dragging=false;S.drag=null;}
    showOverlay('pause');
  }

  function resume() {
    if(mode!=='paused')return;
    mode='playing';
    snd('resume');
    hideOverlays();
  }

  function endShift() {
    mode='perk';
    snd('shiftEnd');
    WX.target=0;
    S.items=[];
    S.holding=Array(CONFIG.holdingMaxCapacity).fill(null);
    S.drag=null;
    S.hover=null;
    S.combo=0;
    S.perkOffers=rollPerks();
    $('perkTitle').textContent=`SHIFT ${S.shift} COMPLETE`;
    renderPerks();
    snd('cardsIn');
    showOverlay('perk');
  }

  function rollPerks() {
    const stage=stageIndex();
    const bag=PERKS.filter(p=>!p.repeatable&&!hasPerk(p.id)&&(p.tier||0)<=stage);
    const picks=[];
    // Entering a new planet stage guarantees one of that stage's broken perks in the next offer.
    while(S.pendingTiers.length&&!picks.length) {
      const t=S.pendingTiers.shift();
      const pool=bag.filter(p=>p.tier===t);
      if(pool.length) {
        const pk=pool[Math.floor(Math.random()*pool.length)];
        picks.push(pk);
        bag.splice(bag.indexOf(pk),1);
      }
    }
    while(picks.length<3&&bag.length) {
      const total=bag.reduce((a,p)=>a+CONFIG.perkRarity[p.rarity],0);
      let r=Math.random()*total,idx=0;
      for(;idx<bag.length;idx++) {
        r-=CONFIG.perkRarity[bag[idx].rarity];
        if(r<=0)break;
      }
      idx=Math.min(idx,bag.length-1);
      picks.push(bag.splice(idx,1)[0]);
    }
    const reps=PERKS.filter(p=>p.repeatable);
    for(let i=0;picks.length<3;i++)picks.push(reps[i%reps.length]);
    for(let i=picks.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[picks[i],picks[j]]=[picks[j],picks[i]];}
    return picks;
  }

  /* ---- perk cards (DOM) ---- */
  let perkPicking=false;

  // Highlight the numbers in a description (display only; the perk text itself is untouched).
  const hiNums=t=>t.replace(/([+-]?\d[\d,.]*(?:x|%|th|st)?)/g,'<b>$1</b>');

  function perkArtHtml(p) {
    return `<img class="sp bob" style="--s:1" alt="" src="${ASSET}icons/perk/perk_${p.id}.png">`;
  }

  function renderPerks() {
    const box=$('perkCards');
    box.innerHTML='';
    box.classList.remove('chosen');
    perkPicking=false;
    const stageN=stageIndex()+1;

    S.perkOffers.forEach((p,i)=>{
      const key=p.repeatable?'repeat':p.rarity;
      const pips=PIPS[key];
      const b=document.createElement('button');
      b.className=`perk-card ${key}`;
      b.style.setProperty('--glow',p.color);
      b.style.setProperty('--tilt',CARD_TILT[i%3]);
      b.style.setProperty('--i',i);
      b.innerHTML=
        (p.tier?`<div class="p-new">MILESTONE · ${CONFIG.stages[p.tier].name.toUpperCase()}</div>`:'')+
        `<svg class="badge" viewBox="0 0 40 40" aria-hidden="true">${BADGES[PERK_BADGE[p.id]]||''}</svg>`+
        `<div class="p-rar">${RARITY_LABEL[key]}</div>`+
        `<div class="p-art" style="background:url('${ASSET}stages/stage${stageN}/bg_still.png') -430px -350px">${perkArtHtml(p)}</div>`+
        `<div class="p-name">${p.name}</div>`+
        `<div class="p-text">${hiNums(p.text)}</div>`+
        `<div class="p-foot">${p.repeatable
            ? `Owned: ${pc(p.id)}`
            : [1,2,3].map(n=>`<span class="pip${n<=pips?'':' off'}"></span>`).join('')}</div>`;
      b.onclick=()=>{
        if(perkPicking)return;
        perkPicking=true;
        box.classList.add('chosen');
        b.classList.add('picked');
        snd('perkPick',key);
        setTimeout(()=>{perkPicking=false;pickPerk(p);},520);
      };
      box.appendChild(b);
    });
  }

  function pickPerk(p) {
    S.perks[p.id]=pc(p.id)+1;
    if(p.id==='ewaste')S.unlocks.ewaste=true;
    goShop();
  }

  function goShop() {
    mode='shop';
    refreshShop();
    showOverlay('shop');
  }

  /* ================= SHOP ================= */
  const duckCost=()=>Math.round(CONFIG.duck.cost*Math.pow(CONFIG.duck.growth,S.ducks));
  const otterCost=()=>Math.round(CONFIG.otter.cost*Math.pow(CONFIG.otter.growth,S.otters));
  const droneCost=()=>Math.round(6000*Math.pow(1.6,S.drones));
  const bargeCost=()=>Math.round(12000*Math.pow(1.6,S.barges));
  const boomCost=()=>Math.round(1200*Math.pow(1.7,S.booms));
  const depotCost=()=>Math.round(1500*Math.pow(1.8,S.depots));
  let shopTab='crew';

  function spend(cost,fn) {
    if(S.ec<cost){snd('denied');return;}
    S.ec-=cost;fn();snd('buy');refreshShop();
  }
  function buyDuck(){spend(duckCost(),()=>S.ducks++);}
  function buyOtter(){spend(otterCost(),()=>S.otters++);}
  function buyDrone(){spend(droneCost(),()=>S.drones++);}
  function buyBarge(){spend(bargeCost(),()=>S.barges++);}
  function buyBoom(){if(S.booms<5)spend(boomCost(),()=>S.booms++);}
  function buyDepot(){if(S.depots<5)spend(depotCost(),()=>S.depots++);}
  function buyToxic() {
    if(S.unlocks.toxic)return;
    spend(CONFIG.toxicDockCost,()=>{S.unlocks.toxic=true;snd('unlock');});
  }
  function buyHold() {
    if(S.holdingMax>=CONFIG.holdingMax)return;
    spend(holdCost(),()=>S.holdingMax++);
  }

  // Shop icons: duck + toxic reuse existing kit art; the rest are dedicated icons in icons/shop/.
  const SHOP_ICON = {
    duck:{sheet:'wildlife/duck_swim_sheet.png',fw:56,fh:56},
    otter:{img:'icons/shop/shop_otter.png',s:.8},
    toxic:{img:'icons/icon_toxic.png'},
    tray:{img:'icons/shop/shop_tray.png',s:.8},
    drone:{img:'icons/shop/shop_drone.png',s:.8},
    barge:{img:'icons/shop/shop_barge.png',s:.8},
    boom:{img:'icons/shop/shop_boom.png',s:.8},
    depot:{img:'icons/shop/shop_depot.png',s:.8}
  };
  function shopIconHtml(k) {
    const a=SHOP_ICON[k];
    const s=a.s||1;
    if(a.sheet)return `<div class="sp" style="width:${a.fw}px;height:${a.fh}px;--s:${s};background-image:url('${ASSET}${a.sheet}');background-position:-${a.x||0}px 0"></div>`;
    return `<img class="sp" style="--s:${s}" alt="" src="${ASSET}${a.img}">`;
  }

  // Items behind a planet milestone appear locked until that stage is reached.
  function shopRows() {
    const st=stageIndex(),stAt=i=>fmt(CONFIG.stages[i].at);
    if(shopTab==='crew') return [
      {key:'duck',name:'Duck Patrol',badge:S.ducks?`×${S.ducks}`:'',desc:'Each duck sorts 1 item every 12s, no combo bonus',cost:duckCost(),buy:buyDuck},
      {key:'otter',name:'Otter Crew',badge:S.otters?`×${S.otters}`:'',desc:'Each otter earns 15 EC per second during shifts',cost:otterCost(),buy:buyOtter},
      {key:'drone',name:'Eco Drone',badge:S.drones?`×${S.drones}`:'',desc:'Each drone sorts a random item every 9s',cost:droneCost(),buy:buyDrone,stage:1,tag:'MILESTONE'},
      {key:'barge',name:'Solar Barge',badge:S.barges?`×${S.barges}`:'',desc:'Each barge earns 30 EC per second during shifts',cost:bargeCost(),buy:buyBarge,stage:2,tag:'MILESTONE'}
    ].map(r=>({...r,lock:r.stage&&st<r.stage?`Reach ${stAt(r.stage)} invested`:null}));
    const toxicOwned=!!S.unlocks.toxic,trayMax=S.holdingMax>=CONFIG.holdingMax;
    return [
      {key:'toxic',name:toxicOwned?'Toxic Dock · built':'Build a Toxic Dock',desc:'Unlocks sort key 6 · Toxic',cost:CONFIG.toxicDockCost,owned:toxicOwned,buy:buyToxic},
      {key:'tray',name:trayMax?'Holding Tray · max':'Holding Tray',badge:`${S.holdingMax}/${CONFIG.holdingMax}`,desc:'Adds a slot to the top-right holding tray',cost:holdCost(),owned:trayMax,buy:buyHold},
      {key:'boom',name:'Net Boom',badge:S.booms?`${S.booms}/5`:'',desc:'River flows 4% slower per level',cost:boomCost(),owned:S.booms>=5,buy:buyBoom},
      {key:'depot',name:'Recycling Depot',badge:S.depots?`${S.depots}/5`:'',desc:'+5% Eco Credits from all sorts per level',cost:depotCost(),owned:S.depots>=5,buy:buyDepot}
    ];
  }

  function refreshShop() {
    $('shopEc').textContent=fmt(S.ec)+' EC';
    document.querySelectorAll('#shopTabs .tab').forEach(t=>t.classList.toggle('on',t.dataset.tab===shopTab));
    const list=$('shopList');
    list.innerHTML='';

    shopRows().forEach(r=>{
      const afford=S.ec>=r.cost;
      const state=r.lock?'locked':r.owned?'owned':(afford?'avail':'poor');
      const row=document.createElement('div');
      row.className=`shop-row ${state}`;
      row.innerHTML=
        `<div class="s-icon">${shopIconHtml(r.key)}${r.badge?`<span class="s-badge">${r.badge}</span>`:''}</div>`+
        `<div class="s-text"><div class="s-name">${r.name}${r.tag&&!r.lock?'<span class="s-new">MILESTONE</span>':''}</div><div class="s-desc">${r.desc}</div></div>`;
      const wrap=document.createElement('div');
      wrap.className='s-buy';
      if(r.lock) {
        const l=document.createElement('div');
        l.className='s-lock';l.textContent='LOCKED · '+r.lock;
        wrap.appendChild(l);
      } else {
        const btn=document.createElement('button');
        btn.className='buy';
        const need=document.createElement('span');
        need.className='s-need';
        if(r.owned) {
          btn.textContent='OWNED';
          btn.disabled=true;
        } else {
          btn.textContent=fmt(r.cost)+' EC';
          btn.disabled=!afford;
          btn.onclick=r.buy;
          if(!afford)need.textContent=`need ${fmt(Math.ceil(r.cost-S.ec))} more`;
        }
        wrap.appendChild(btn);
        wrap.appendChild(need);
      }
      row.appendChild(wrap);
      list.appendChild(row);
    });

    const ready=SKILLS.some(k=>skillState(k)==='avail');
    const tb=$('btnTree');
    tb.classList.toggle('ready',ready);
    const owned=SKILLS.filter(k=>S.skills[k.id]).length;
    $('treeHint').textContent=`${owned}/${SKILLS.length} learned`;

    $('investAvail').textContent=fmt(S.ec)+' EC';
    $('investDone').textContent=fmt(S.invested);

    const nextIdx=CONFIG.milestones.findIndex(m=>S.invested<m.at);
    $('investNext').textContent=nextIdx>=0
      ?`Next milestone: ${CONFIG.milestones[nextIdx].name} at ${fmt(CONFIG.milestones[nextIdx].at)} EC`
      :'All milestones reached';

    $('milestones').innerHTML=CONFIG.milestones.map((m,i)=>{
      const cls=S.invested>=m.at?'done':(i===nextIdx?'next':'');
      return `<div class="milestone ${cls}"><i class="m-dot"></i><span class="m-at">${fmt(m.at)}</span><span class="m-name">${m.name}</span><span class="m-text">${m.text}</span></div>`;
    }).join('');

    const enough=S.ec>=10;
    $('btnInv25').disabled=!enough;
    $('btnInv50').disabled=!enough;
    $('btnInvAll').disabled=!enough;
  }

  /* ================= LUCKY LAGOON (slot machine) =================
     The result is rolled first (so the odds are exact), then the reels are animated to land on it.
     RTP is about 95%: you usually lose a little, sometimes win a lot.                                */
  const SL={
    cell:104,
    syms:[
      {id:'bottle',img:'icons/perk/perk_glass.png',name:'Bottle',x:2},
      {id:'can',img:'icons/perk/perk_scrap.png',name:'Can',x:3},
      {id:'paper',img:'icons/perk/perk_paper.png',name:'Paper',x:5},
      {id:'clover',img:'icons/perk/perk_lucky.png',name:'Clover',x:10},
      {id:'otter',img:'icons/perk/perk_wildlife.png',name:'Wildlife',x:25},
      {id:'coin',img:'icons/perk/perk_midas.png',name:'Golden Coin',x:100}
    ],
    // the visible cycle of each reel: rare symbols appear less often while spinning
    strip:['bottle','can','paper','clover','can','bottle','otter','paper','bottle','clover','can','coin'],
    // outcome table: [weight, kind, symbol]
    table:[[.644,'lose'],[.15,'pair'],[.12,'tri','bottle'],[.03,'tri','can'],[.035,'tri','paper'],[.015,'tri','clover'],[.005,'tri','otter'],[.001,'tri','coin']],
    bets:[{l:'50',v:50},{l:'250',v:250},{l:'1K',v:1000},{l:'5K',v:5000},{l:'25K',v:25000},{l:'ALL IN',v:'all'}],
    minBet:50,
    reels:[],state:'idle',fx:[],fxOn:false,fxLast:0,countAnim:false
  };
  const slSym=id=>SL.syms.find(x=>x.id===id);
  const slMod=(i,n)=>((i%n)+n)%n;

  function slotRoll() {
    let table=SL.table;
    if(S.slots.lossStreak>=4)table=table.filter(r=>r[1]!=='lose');   // pity: the 5th spin always pays something
    const total=table.reduce((a,r)=>a+r[0],0);
    let r=Math.random()*total,row=table[0];
    for(const t of table){r-=t[0];if(r<=0){row=t;break;}}
    const ids=SL.syms.map(x=>x.id);
    const pick=()=>ids[Math.floor(Math.random()*ids.length)];
    if(row[1]==='tri')return {kind:'tri',sym:row[2],mult:slSym(row[2]).x,res:[row[2],row[2],row[2]]};
    if(row[1]==='pair') {
      const a=pick();let b=pick();while(b===a)b=pick();
      const res=[a,a,a],odd=Math.floor(Math.random()*3);res[odd]=b;
      return {kind:'pair',sym:a,mult:0.5,res,odd};
    }
    const bag=ids.slice().sort(()=>Math.random()-.5).slice(0,3);
    return {kind:'lose',mult:0,res:bag};
  }

  function slotBet() {
    const b=S.slots.bet;
    return b==='all'?Math.floor(S.ec):Math.min(b,Math.floor(S.ec));
  }
  function slotAffordable(v){return v==='all'?S.ec>=SL.minBet:S.ec>=v;}

  function slotBuildPaytable() {
    $('slotPay').innerHTML='<h3>PAYOUTS</h3>'+
      SL.syms.slice().reverse().map(y=>`<div class="pay-row"><img alt="" src="${ASSET}${y.img}"><span>${y.name}<br><small>three in a row</small></span><span class="x">×${y.x}</span></div>`).join('')+
      `<div class="pay-row"><span></span><span>Any pair<br><small>two matching</small></span><span class="x">×0.5</span></div>`+
      '<p class="slot-note">Bet EC, pull the lever. After 4 losses in a row, the next spin always pays.</p>';
  }
  function slotRenderStats() {
    const st=S.slots;
    $('slotStats').innerHTML='<h3>YOUR LUCK</h3>'+
      `<div class="stat-row"><span>Spins</span><b>${fmt(st.spins)}</b></div>`+
      `<div class="stat-row"><span>Net winnings</span><b class="${st.net>0?'up':st.net<0?'down':''}">${st.net>0?'+':''}${fmt(st.net)}</b></div>`+
      `<div class="stat-row"><span>Biggest win</span><b>${fmt(st.best)}</b></div>`+
      `<div class="stat-row"><span>Losing streak</span><b>${st.lossStreak}</b></div>`+
      '<p class="slot-note">Winnings go straight into your EC. EC you invest can never be gambled.</p>';
  }
  function slotRenderBets() {
    const box=$('slotBets');
    if(!box.children.length) {
      box.innerHTML=SL.bets.map((b,i)=>`<button class="chip" data-i="${i}" data-nosnd="1">${b.l}</button>`).join('');
      box.querySelectorAll('.chip').forEach(c=>{c.onclick=()=>{
        if(SL.state!=='idle'||SL.countAnim)return;
        S.slots.bet=SL.bets[+c.dataset.i].v;snd('betChip');slotUpdateUi();
      };});
    }
    box.querySelectorAll('.chip').forEach((c,i)=>{
      const b=SL.bets[i];
      c.disabled=SL.state!=='idle'||!slotAffordable(b.v);
      c.classList.toggle('on',S.slots.bet===b.v);
    });
  }
  function slotUpdateUi() {
    if(!slotAffordable(S.slots.bet)){
      const ok=SL.bets.filter(b=>b.v!=='all'&&slotAffordable(b.v)).pop();
      S.slots.bet=ok?ok.v:'all';
    }
    slotRenderBets();
    const bet=slotBet(),idle=SL.state==='idle';
    const sp=$('btnSpin');
    const counting=SL.state==='count';
    sp.disabled=idle?S.ec<SL.minBet:counting;
    sp.classList.toggle('stop',!idle);
    sp.textContent=counting?'COLLECTING...':!idle?'STOP':S.ec<SL.minBet?`NEED ${SL.minBet} EC`:`SPIN · ${fmt(bet)}`;
    $('slotLever').disabled=!idle||S.ec<SL.minBet;
    $('btnSlotsBack').disabled=!idle;
    slotRenderStats();
    if(!SL.countAnim)$('slotEc').textContent=fmt(S.ec)+' EC';
  }

  /* ----- reels ----- */
  function slotSetup() {
    document.querySelectorAll('#slotReels .reel').forEach((el,i)=>{
      el.innerHTML='';
      const cells=[];
      for(let j=0;j<5;j++){const c=document.createElement('div');c.className='cell';c.innerHTML='<img alt="" src="">';el.appendChild(c);cells.push(c);}
      const r=SL.reels[i]={el,cells,pos:i*2.5+.0,speed:0,phase:'done',lastTick:0,tick:0};
      slotDraw(r);
    });
    const bulbs=$('slotBulbs');
    if(!bulbs.children.length)for(let i=0;i<14;i++)bulbs.insertAdjacentHTML('beforeend',`<i class="bulb" style="--i:${i}"></i>`);
  }
  function slotDraw(r) {
    const L=SL.strip.length,base=Math.floor(r.pos);
    r.cells.forEach((c,j)=>{
      const k=base-2+j+1;                       // symbol index shown by this cell
      const y=(k-r.pos+1)*SL.cell;
      c.style.transform=`translateY(${y.toFixed(1)}px)`;
      const id=SL.strip[slMod(k,L)];
      const img=c.firstChild;
      if(img.dataset.s!==id){img.dataset.s=id;img.src=ASSET+slSym(id).img;}
      c.dataset.k=k;
    });
  }
  const easeOutBack=t=>{const c1=1.35,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};

  function slotSpin() {
    if(SL.state==='spinning'){slotSlam();return;}
    if(SL.state!=='idle'||SL.countAnim)return;
    const bet=slotBet();
    if(bet<SL.minBet||bet>S.ec)return;
    const out=slotRoll();
    SL.out=out;SL.bet=bet;
    S.ec-=bet;S.slots.spins++;
    SL.state='spinning';
    SL.t0=performance.now()/1000;
    const quick=REDUCED_MOTION?.5:1;
    // the third reel hangs in the air when the first two match: that's the suspense
    SL.anticip=out.res[0]===out.res[1];
    SL.stops=[1.1,1.65,2.2].map(x=>x*quick);
    if(SL.anticip)SL.stops[2]=SL.stops[1]+(REDUCED_MOTION?.6:2.1);
    SL.reels.forEach(r=>{r.phase='spin';r.speed=0;r.el.classList.remove('hot','winr');r.cells.forEach(c=>c.classList.remove('lit'));});
    $('slotMachine').classList.remove('win','jackpot');
    $('slotWin').className='slot-win';
    $('slotMsg').textContent='GOOD LUCK...';$('slotAmt').textContent='-'+fmt(bet);
    const lv=$('slotLever');lv.classList.remove('pull');void lv.offsetWidth;lv.classList.add('pull');
    snd('slotLever');
    slotUpdateUi();
    $('slotEc').textContent=fmt(S.ec)+' EC';
    SL.anticipPlayed=false;
    SL.last=performance.now();
    slotFxStart();
    requestAnimationFrame(slotFrame);
  }
  function slotSlam() {
    // pressing again while spinning stops the reels quickly
    const now=performance.now()/1000-SL.t0;
    SL.reels.forEach((r,i)=>{if(r.phase==='spin'||r.phase==='slow')SL.stops[i]=Math.min(SL.stops[i],now+.12+i*.2);});
    SL.anticip=false;
  }

  function slotFrame(ts) {
    if(SL.state!=='spinning')return;
    const dt=Math.min(0.05,(ts-SL.last)/1000);SL.last=ts;
    const now=performance.now()/1000-SL.t0;
    SL.reels.forEach((r,i)=>{
      if(r.phase==='spin'||r.phase==='slow') {
        let target=16;
        // reel 3 slows right down while the machine builds suspense
        if(i===2&&SL.anticip&&now>SL.stops[1]+.1){
          if(r.phase!=='slow'){r.phase='slow';r.el.classList.add('hot');if(!SL.anticipPlayed){SL.anticipPlayed=true;snd('slotAnticip');}}
          target=4.5;
        }
        r.speed+=(target-r.speed)*(1-Math.exp(-dt*(target<10?3:9)));
        r.pos-=r.speed*dt;
        r.el.classList.toggle('fast',r.speed>9);
        if(now>=SL.stops[i])slotLand(r,i);
      } else if(r.phase==='land') {
        const p=Math.min(1,(performance.now()/1000-r.landT)/r.landDur);
        r.pos=r.from+(r.to-r.from)*easeOutBack(p);
        if(p>=1){
          r.pos=r.to;r.phase='done';r.el.classList.remove('fast','hot');
          snd('reelStop');
          const m=$('slotMachine');m.classList.remove('shake-s');void m.offsetWidth;m.classList.add('shake-s');
        }
      }
      const idx=Math.floor(r.pos+.5);
      if(idx!==r.tick){
        r.tick=idx;
        if(r.phase!=='done'&&ts-r.lastTick>38){r.lastTick=ts;snd('reelTick',i);}
      }
      slotDraw(r);
    });
    if(SL.reels.every(r=>r.phase==='done')){slotResolve();return;}
    requestAnimationFrame(slotFrame);
  }
  function slotLand(r,i) {
    // pick the strip position (below the current one) that shows the wanted symbol on the payline
    const L=SL.strip.length,want=SL.out.res[i];
    let idx=Math.floor(r.pos-3.7);
    while(SL.strip[slMod(idx,L)]!==want)idx--;
    r.from=r.pos;r.to=idx;
    r.landDur=Math.max(.55,Math.min(1.5,.5+(r.from-r.to)*.075));
    r.landT=performance.now()/1000;
    r.phase='land';
  }

  /* ----- result ----- */
  function slotResolve() {
    const out=SL.out,bet=SL.bet;
    const win=Math.round(bet*out.mult);
    const net=win-bet;
    S.ec+=win;S.totalEarned+=Math.max(0,net);
    S.slots.net+=net;
    S.slots.best=Math.max(S.slots.best,win);
    S.slots.lossStreak=out.mult>=1?0:out.mult===0?S.slots.lossStreak+1:S.slots.lossStreak;
    const w=$('slotWin'),m=$('slotMachine');
    if(out.mult===0) {
      w.className='slot-win lose pop';
      $('slotMsg').textContent=['NO LUCK','SO CLOSE','NOT THIS TIME','TRY AGAIN'][Math.floor(Math.random()*4)];
      $('slotAmt').textContent='-'+fmt(bet);
      snd('slotLose');
      SL.state='idle';slotUpdateUi();
      return;
    }
    // a pair returns half the bet: still a loss, but it should feel like a near win
    const tier=out.mult>=100?4:out.mult>=25?3:out.mult>=5?2:out.mult>=2?1:0;
    const names=['PAIR!','WIN!','BIG WIN!','MEGA WIN!','JACKPOT!!!'];
    w.className=`slot-win pop t${tier}`;
    $('slotMsg').textContent=names[tier];
    SL.reels.forEach((r,i)=>{
      const ok=out.kind==='tri'||(out.kind==='pair'&&i!==out.odd);
      if(ok){r.el.classList.add('winr');const c=r.cells.find(c=>+c.dataset.k===Math.round(r.pos));if(c)c.classList.add('lit');}
    });
    if(tier>=1)m.classList.add('win');
    if(tier>=4)m.classList.add('jackpot');
    snd('slotWin',tier);
    const shake=['','shake-s','shake-m','shake-l','shake-l'][tier];
    if(shake&&!REDUCED_MOTION){m.classList.remove('shake-s','shake-m','shake-l');void m.offsetWidth;m.classList.add(shake);}
    if(tier>=3){const f=$('slotFlash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}
    slotBurst([16,48,110,240,520][tier],tier);
    if(tier>=2)slotRain(tier===2?50:tier===3?110:220,tier>=4?4.5:2.2);
    if(tier>=3)slotConfetti(tier===3?90:200);
    slotCount(win,[.7,1.3,2.2,3.2,4.8][tier],tier);
  }

  // count the win up on the LCD while the EC total ticks up with it
  function slotCount(win,dur,tier) {
    SL.countAnim=true;SL.state='count';slotUpdateUi();
    const ecStart=S.ec-win,t0=performance.now();
    let lastTick=0;
    const finish=()=>{
      SL.countAnim=false;SL.state='idle';
      $('slotAmt').textContent='+'+fmt(win);$('slotEc').textContent=fmt(S.ec)+' EC';
      slotUpdateUi();
    };
    const step=ts=>{
      if($('slots').classList.contains('hidden')){finish();return;}
      const p=Math.min(1,(ts-t0)/(dur*1000));
      const v=Math.round(win*(1-Math.pow(1-p,3)));
      $('slotAmt').textContent='+'+fmt(v);
      $('slotEc').textContent=fmt(ecStart+v)+' EC';
      if(ts-lastTick>(tier>=3?55:85)&&p<1){lastTick=ts;snd('coinTick',p);}
      if(p<1)requestAnimationFrame(step);else finish();
    };
    requestAnimationFrame(step);
  }

  /* ----- particles on the FX canvas ----- */
  function slotFxStart() {
    const cv=$('slotFx');
    if(cv.width!==1280*R){cv.width=1280*R;cv.height=720*R;}
    if(!SL.fxOn){SL.fxOn=true;SL.fxLast=performance.now();requestAnimationFrame(slotFxFrame);}
  }
  function slotBurst(n,tier) {
    slotFxStart();
    for(let i=0;i<n;i++) {
      const a=-Math.PI/2+rand(-1.25,1.25),sp=rand(380,tier>=3?1250:900);
      SL.fx.push({k:'coin',x:640+rand(-90,90),y:470,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,rot:rand(0,6),vr:rand(8,18),sz:rand(9,15),life:3.2});
    }
    for(let i=0;i<n/2;i++) {
      const a=rand(0,Math.PI*2),sp=rand(120,520);
      SL.fx.push({k:'spark',x:640,y:430,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,sz:rand(2,5),life:rand(.4,.9),max:.9});
    }
  }
  function slotRain(n,secs) {
    slotFxStart();
    for(let i=0;i<n;i++)SL.fx.push({k:'coin',x:rand(0,1280),y:rand(-700,-20),vx:rand(-40,40),vy:rand(60,300),rot:rand(0,6),vr:rand(8,18),sz:rand(9,15),life:secs+rand(0,1.5),g:900});
  }
  function slotConfetti(n) {
    slotFxStart();
    const cols=['#ff5a4a','#ffd23f','#7fe08a','#6fb8ff','#f2a6d8','#ffffff'];
    for(let i=0;i<n;i++)SL.fx.push({k:'conf',x:rand(0,1280),y:rand(-500,-10),vx:rand(-60,60),vy:rand(80,260),rot:rand(0,6),vr:rand(-9,9),w:rand(6,11),h:rand(3,6),c:cols[i%cols.length],life:rand(3,5),g:260});
  }
  function slotFxFrame(ts) {
    const cv=$('slotFx'),c=cv.getContext('2d');
    const dt=Math.min(0.05,(ts-SL.fxLast)/1000);SL.fxLast=ts;
    c.setTransform(R,0,0,R,0,0);c.clearRect(0,0,1280,720);
    SL.fx.forEach(p=>{
      p.life-=dt;
      p.vy+=(p.g||1500)*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.rot!==undefined)p.rot+=(p.vr||0)*dt;
    });
    SL.fx=SL.fx.filter(p=>p.life>0&&p.y<780);
    for(const p of SL.fx) {
      if(p.k==='coin') {
        c.save();c.translate(p.x,p.y);c.scale(Math.max(.12,Math.abs(Math.cos(p.rot))),1);
        c.fillStyle='#d68a10';c.beginPath();c.arc(0,0,p.sz,0,7);c.fill();
        c.fillStyle='#ffd23f';c.beginPath();c.arc(0,-1,p.sz*.84,0,7);c.fill();
        c.strokeStyle='#d68a10';c.lineWidth=1.5;c.beginPath();c.arc(0,-1,p.sz*.55,0,7);c.stroke();
        c.fillStyle='rgba(255,255,255,.75)';c.fillRect(-p.sz*.5,-p.sz*.6,p.sz*.28,p.sz*.5);
        c.restore();
      } else if(p.k==='conf') {
        c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.scale(1,Math.abs(Math.cos(p.rot*1.7))+.2);
        c.fillStyle=p.c;c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.restore();
      } else {
        c.globalAlpha=Math.max(0,p.life/p.max);c.fillStyle='#fff6c2';
        c.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.sz);c.globalAlpha=1;
      }
    }
    const open=!$('slots').classList.contains('hidden');
    if((SL.fx.length||SL.state!=='idle')&&open)requestAnimationFrame(slotFxFrame);
    else {SL.fxOn=false;SL.fx.length=0;c.clearRect(0,0,1280,720);}
  }

  function openSlots() {
    if(!SL.reels.length){slotBuildPaytable();slotSetup();}
    SL.state='idle';SL.countAnim=false;
    $('slotMsg').textContent='PLACE YOUR BET';$('slotAmt').textContent='';
    $('slotWin').className='slot-win';
    $('slotMachine').classList.remove('win','jackpot');
    SL.reels.forEach(r=>r.el.classList.remove('hot','winr','fast'));
    slotUpdateUi();
    showOverlay('slots');
  }
  function closeSlots(){if(SL.state!=='idle'||SL.countAnim)return;SL.fx.length=0;refreshShop();showOverlay('shop');}

  /* ================= SKILL TREE ================= */
  // state: owned | avail (can buy now) | poor (unlocked, not enough EC) | locked (needs the previous skill or a planet milestone)
  function skillState(k) {
    if(S.skills[k.id])return 'owned';
    if(k.req&&!S.skills[k.req])return 'locked';
    if(k.stage&&stageIndex()<k.stage)return 'locked';
    return S.ec>=k.cost?'avail':'poor';
  }
  function skillLockText(k) {
    if(k.req&&!S.skills[k.req])return 'Needs '+SKILLS.find(x=>x.id===k.req).name;
    return `Reach ${fmt(CONFIG.stages[k.stage].at)} invested`;
  }
  function goTree(){renderTree();showOverlay('tree');}
  function leaveTree(){refreshShop();showOverlay('shop');}
  function renderTree() {
    $('treeEc').textContent=fmt(S.ec)+' EC';
    const box=$('treeBranches');
    box.innerHTML='';
    BRANCHES.forEach(br=>{
      const col=document.createElement('div');
      col.className='branch '+br.id;
      col.innerHTML=`<h3>${br.name}</h3>`;
      SKILLS.filter(k=>k.br===br.id).forEach(k=>{
        const st=skillState(k);
        const n=document.createElement('button');
        n.className='node '+st;
        const cost=st==='owned'?'LEARNED':st==='locked'?skillLockText(k):fmt(k.cost)+' EC';
        n.innerHTML=`<div class="n-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[k.g]}</svg></div>`+
          `<div><div class="n-name">${k.name}</div><div class="n-text">${k.text}</div></div>`+
          `<div class="n-cost">${cost}</div>`;
        n.onclick=()=>buySkill(k);
        n.dataset.nosnd='1';
        col.appendChild(n);
      });
      box.appendChild(col);
    });
  }
  function buySkill(k) {
    const st=skillState(k);
    if(st==='owned')return;
    if(st!=='avail'){snd('denied');return;}
    S.ec-=k.cost;
    S.skills[k.id]=1;
    snd('buy');snd('milestone');
    renderTree();
  }

  /* ================= SETTINGS ================= */
  let settingsReturn='menu';
  function openSettings(from){
    settingsReturn=from;
    const v=window.ECOSND?ECOSND.getVolumes():{music:.8,sfx:.8,amb:.8};
    [['volMusic','music'],['volSfx','sfx'],['volAmb','amb']].forEach(([id,k])=>paintSlider($(id),Math.round(v[k]*100)));
    showOverlay('settings');
  }
  function paintSlider(el,val){
    el.value=val;el.style.setProperty('--p',val+'%');
    $(el.id+'V').textContent=val+'%';
  }
  [['volMusic','music'],['volSfx','sfx'],['volAmb','amb']].forEach(([id,k])=>{
    $(id).addEventListener('input',e=>{
      paintSlider(e.target,+e.target.value);
      if(window.ECOSND)ECOSND.setVolume(k,e.target.value/100);
    });
    // let the player hear the level they just set
    $(id).addEventListener('change',()=>snd(k==='music'?'milestone':k==='sfx'?'sort':'bird',{combo:3}));
  });

  /* ================= TRANSITIONS / BUTTONS (extra) ================= */
  function addDots(el) {
    if(el.querySelector(':scope > .dots'))return;
    const d=document.createElement('div');
    d.className='dots';
    d.innerHTML='<i></i>';
    el.prepend(d);
  }
  document.querySelectorAll('.overlay, .hp.pnl:not(button), .col.invest').forEach(addDots);

  function invest(pct) {
    let amt=Math.floor(S.ec*pct/10)*10;
    amt=Math.min(amt,CONFIG.goal-S.invested);
    if(amt<=0)return;

    S.ec-=amt;
    S.invested+=amt;
    snd('invest',pct);
    checkWorld();
    refreshWildlife();

    if(S.invested>=CONFIG.goal) {
      victory();
      return;
    }
    refreshShop();
  }

  function nextShift() {
    S.shift++;
    S.shiftTime=shiftLen();
    S.spawnTimer=0;
    S.duckAcc=0;
    S.magnetTimer=0;
    S.birdTimer=0;

    snd('shiftStart');
    S.keeperUsed=false;S.shiftSorts=0;
    if(S.shift>=2)rollWeather();
    if(pc('tidy'))S.overflow=Math.max(0,S.overflow-4*pc('tidy'));
    if(sk('e_pocket')){S.ec+=50;S.totalEarned+=50;}
    if(sk('e_compound')){const g=Math.round(S.invested*0.01);S.ec+=g;S.totalEarned+=g;}
    if(pc('fund')) {
      const f=60*pc('fund');
      S.ec+=f;
      S.totalEarned+=f;
    }

    CATS.forEach(c=>{
      if(c.unlockShift!==null&&c.unlockShift===S.shift) {
        popup(W/2,300,`${c.name} dock unlocked! Press ${c.key}`,'#ffd23f',2.5,true);
        snd('unlock');
      }
    });

    mode='playing';
    hideOverlays();
  }

  /* ================= END STATES ================= */
  // Faceted number sprites (assets/ecosort_kit/numbers). Same cell widths as numbers/metrics.json.
  const NUM_KEYS=['0','1','2','3','4','5','6','7','8','9',',','.','x','+','-','%',':','/'];
  const NUM_W={',':40,'.':40,':':40,'/':70,'%':124};
  const NUM_SHEET=NUM_KEYS.reduce((a,k)=>a+(NUM_W[k]||84),0);
  function numHtml(str,col='white',h=34) {
    const sc=h/132;
    let html='';
    for(const ch of String(str)) {
      const i=NUM_KEYS.indexOf(ch);
      if(i<0) { html+=`<span class="nm-gap" style="width:${h*0.25}px"></span>`; continue; }
      let sx=0;
      for(let k=0;k<i;k++) sx+=NUM_W[NUM_KEYS[k]]||84;
      const w=(NUM_W[ch]||84)*sc;
      html+=`<i class="nm" style="width:${w.toFixed(1)}px;height:${h}px;margin-right:${(-w*0.14).toFixed(1)}px;background-image:url('${ASSET}numbers/sheet_${col}.png');background-size:${(NUM_SHEET*sc).toFixed(1)}px ${h}px;background-position:-${(sx*sc).toFixed(1)}px 0"></i>`;
    }
    return `<span class="nm-wrap" aria-label="${str}">${html}</span>`;
  }
  function setNum(id,v,col,h) {
    const key=id+'#n';
    if(hudCache[key]===v)return;
    hudCache[key]=v;
    hudEl(id).innerHTML=numHtml(v,col,h);
  }

  function renderStats(el,rows) {
    el.innerHTML=rows.map(([l,v])=>
      `<div class="stat"><span>${l}</span><b>${numHtml(v,'white',38)}</b></div>`
    ).join('');
  }

  function gameOver() {
    mode='over';
    S.items=[];
    S.holding=Array(CONFIG.holdingMaxCapacity).fill(null);
    S.drag=null;
    WX.target=0;
    snd('gameover');

    renderStats($('overStats'),[
      ['Eco Credits earned',fmt(S.totalEarned)],
      ['Total invested',fmt(S.invested)],
      ['Trash sorted',fmt(S.sorted)],
      ['Highest combo',S.bestCombo],
      ['Highest multiplier','x'+S.bestMult],
      ['Shift reached',S.shift],
      ['Escaped',fmt(S.escaped)],
      ['Wrong sorts',fmt(S.wrong)],
      ['Perks taken',Object.values(S.perks).reduce((a,b)=>a+b,0)],
      ['Planet progress',((S.invested/CONFIG.goal)*100).toFixed(2)+'%']
    ]);
    showOverlay('over');
  }

  function victory() {
    mode='victory';
    S.items=[];
    S.holding=Array(CONFIG.holdingMaxCapacity).fill(null);
    S.drag=null;
    WX.target=0;
    snd('victory');

    renderStats($('victoryStats'),[
      ['Total invested',fmt(S.invested)],
      ['Eco Credits earned',fmt(S.totalEarned)],
      ['Trash sorted',fmt(S.sorted)],
      ['Highest multiplier','x'+S.bestMult],
      ['Shifts completed',S.shift],
      ['Highest combo',S.bestCombo]
    ]);
    showOverlay('victory');
  }

  /* ================= WILDLIFE ================= */
  function refreshWildlife() {
    const si=stageIndex();
    wildlife=[];

    if(si>=1) {
      wildlife.push({type:'butterflyOrange',x:rand(320,500),y:rand(90,150),phase:rand(0,6.28)});
    }
    if(si>=2) {
      wildlife.push({type:'butterflyPink',x:rand(780,1000),y:rand(560,620),phase:rand(0,6.28)});
      wildlife.push({type:'butterflyOrange',x:rand(200,400),y:rand(560,620),phase:rand(0,6.28)});
    }
    if(si>=3) {
      wildlife.push({type:'bird',x:rand(200,900),y:rand(40,120),vx:rand(20,40)*(Math.random()<0.5?-1:1),phase:0});
      wildlife.push({type:'duck',x:rand(200,900),y:rand(380,460),vx:rand(-30,30),phase:0});
    }
  }

  /* ================= UPDATE ================= */
  function riverSpeed() {
    return shiftSpeed()*mods().speed*(S.pulseTimer>0?0.5:1);
  }

  function update(dt) {
    time+=dt;

    for(const p of S.popups)p.y-=40*dt;
    for(const q of S.particles) {
      q.x+=q.vx*dt;
      q.y+=q.vy*dt;
      q.vy+=400*dt;
      q.life-=dt;
    }
    S.particles=S.particles.filter(q=>q.life>0);
    S.popups.forEach(p=>p.life-=dt);
    S.popups=S.popups.filter(p=>{ if(p.life>0)return true; if(p.el)p.el.remove(); return false; });
    S.dockFlash=S.dockFlash.map(v=>Math.max(0,v-dt));

    for(const f of S.fxQueue)f.t+=dt;
    S.fxQueue=S.fxQueue.filter(f=>f.t<(f.frames*f.ms)/1000);
    if(transitionT>0)transitionT=Math.max(0,transitionT-dt);
    if(stageFade){stageFade.t+=dt;if(stageFade.t>=STAGE_FADE)stageFade=null;}
    envCur+=(stageIndex()-envCur)*(1-Math.exp(-dt/2.2));
    updateWeather(dt);
    if(window.ECOSND&&S)ECOSND.setScene({mode,stage:stageIndex(),overflow:S.overflow,slowed:S.pulseTimer>0,paused:mode==='paused'});

    for(const w of wildlife) {
      w.phase+=dt;
      if(w.type==='butterflyOrange'||w.type==='butterflyPink') {
        w.x+=Math.sin(w.phase*0.8)*20*dt;
        w.y+=Math.cos(w.phase*1.2)*15*dt;
      } else if(w.type==='bird') {
        w.x+=w.vx*dt;
        if(w.x<-60)w.x=W+60;
        else if(w.x>W+60)w.x=-60;
        w.y+=Math.sin(w.phase*0.5)*8*dt;
      } else if(w.type==='duck') {
        w.x+=w.vx*dt;
        if(w.x<120){w.x=120;w.vx=Math.abs(w.vx);}
        if(w.x>W-120){w.x=W-120;w.vx=-Math.abs(w.vx);}
      }
    }

    if(stageIndex()>=2) {
      fishTimer-=dt;
      if(fishTimer<=0) {
        fishTimer=rand(4,7);
        fishFx.push({x:rand(200,900),y:rand(300,450),t:0});
        if(mode==='playing')snd('fish');
      }
    }
    for(const f of fishFx)f.t+=dt;
    fishFx=fishFx.filter(f=>f.t<0.66);

    if(mode!=='playing')return;

    const before=Math.ceil(S.shiftTime);
    S.shiftTime-=dt;
    if(S.shiftTime<=0){endShift();return;}
    const after=Math.ceil(S.shiftTime);
    if(after<before&&after<=5)snd('tick',after===1?1:0);

    const m=mods();
    if(S.pulseTimer>0&&S.pulseTimer-dt<=0)snd('slowmoEnd');
    S.pulseTimer=Math.max(0,S.pulseTimer-dt);

    const crewSpeed=sk('e_patron')?2:1;
    S.overflow=Math.max(0,S.overflow-(sk('r_drain')?0.1:0)*dt-(hasPerk('zen')?0.2:0)*dt);
    if(S.otters>0||S.barges>0) {
      const gain=(S.otters*CONFIG.otter.eps+S.barges*30)*m.otter*m.reward*dt;
      S.ec+=gain;
      S.totalEarned+=gain;
    }

    if(S.ducks>0) {
      S.duckAcc+=dt*S.ducks*crewSpeed/CONFIG.duck.interval;
      while(S.duckAcc>=1) {
        const it=closestToEscape();
        if(!it){S.duckAcc=1;break;}
        autoSort(it,'DUCK');
        S.duckAcc-=1;
      }
    }

    if(S.drones>0) {
      S.droneAcc+=dt*S.drones/9;
      while(S.droneAcc>=1) {
        const pool=S.items.filter(i=>!i.dragging);
        if(!pool.length){S.droneAcc=1;break;}
        autoSort(pool[Math.floor(Math.random()*pool.length)],'DRONE');
        S.droneAcc-=1;
      }
    }

    if(hasPerk('magnet')) {
      S.magnetTimer+=dt;
      if(S.magnetTimer>=CONFIG.magnetInterval) {
        S.magnetTimer-=CONFIG.magnetInterval;
        const it=closestToEscape('metal');
        if(it)autoSort(it,'MAGNET');
      }
    }

    if(hasPerk('wildlife')) {
      S.birdTimer+=dt;
      if(S.birdTimer>=CONFIG.birdInterval) {
        S.birdTimer-=CONFIG.birdInterval;
        const it=closestToEscape();
        if(it) {
          removeItem(it);
          popup(it.x,it.y-30,'BIRD CLEARED','#9ee06a',1.4);
          snd('bird');
          burst(it.x,it.y,'#9ee06a');
        }
      }
    }

    S.spawnTimer+=dt;
    if(S.spawnTimer>=shiftSpawnInterval()*m.spawnGap) {
      S.spawnTimer=0;
      spawnGroup();
    }

    const sp=riverSpeed();
    for(const it of S.items) {
      if(it.dragging)continue;
      it.x-=sp*it.spd*dt;
      it.rot+=it.vr*dt*0.4;
      if(it.flash>0)it.flash=Math.max(0,it.flash-dt);
    }

    for(let i=S.items.length-1;i>=0;i--) {
      const it=S.items[i];
      if(!it.dragging&&it.x<-40) {
        S.items.splice(i,1);
        escapeItem(it);
      }
    }

    checkWorld();
    if(S.overflow>=CONFIG.overflow.max) {
      if(sk('r_guardian')&&!S.guardianUsed) {
        S.guardianUsed=true;S.overflow=50;
        popup(W/2,330,'RIVER GUARDIAN: overflow reset to 50%','#6fe0d0',2.6,true);
        snd('stageUp');
      } else gameOver();
    }
  }

  /* ================= INPUT ================= */
  function toVirt(e) {
    const r=canvas.getBoundingClientRect();
    return {
      x:(e.clientX-r.left)*W/r.width,
      y:(e.clientY-r.top)*H/r.height
    };
  }

  const inPauseButton=p=>p.x>=1204&&p.x<=1264&&p.y>=16&&p.y<=98;

  function topmostAt(p) {
    for(let i=S.items.length-1;i>=0;i--) {
      const it=S.items[i];
      if(Math.hypot(p.x-it.x,p.y-it.y)<32)return it;
    }
    return null;
  }

  canvas.addEventListener('pointerdown',e=>{
    if(mode!=='playing')return;
    const p=toVirt(e);

    if(inPauseButton(p)){pause();return;}

    // Middle-click a hovered river item to send it directly to the holding tray.
    if(e.button===1) {
      const hovered=topmostAt(p);
      if(hovered) {
        const empty=S.holding.findIndex((slot,i)=>i<S.holdingMax&&!slot);
        if(empty>=0) {
          removeItem(hovered);
          hovered.dragging=false;
          hovered.x=CONFIG.holding.x+empty*(CONFIG.holding.slotW+CONFIG.holding.gap)+CONFIG.holding.slotW/2;
          hovered.y=CONFIG.holding.y+CONFIG.holding.h/2;
          S.holding[empty]=hovered;
          snd('trayIn');
        }
      }
      e.preventDefault();
      return;
    }

    // Pick up an item from the holding tray.
    for(let i=0;i<S.holding.length;i++) {
      const h=CONFIG.holding;
      const sx=h.x+i*(h.slotW+h.gap);
      if(p.x>=sx&&p.x<=sx+h.slotW&&p.y>=h.y&&p.y<=h.y+h.h&&S.holding[i]) {
        const it=S.holding[i];
        S.holding[i]=null;
        S.items.push(it);
        it.dragging=true;
        S.drag={item:it,dx:it.x-p.x,dy:it.y-p.y};
        S.dragPos=p;
        fxAt('clickRing',p.x,p.y);
        snd('trayOut');
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }

    const it=topmostAt(p);
    if(!it)return;

    S.items.splice(S.items.indexOf(it),1);
    S.items.push(it);
    it.dragging=true;
    S.drag={item:it,dx:it.x-p.x,dy:it.y-p.y};
    S.dragPos=p;
    fxAt('clickRing',p.x,p.y);
    snd('pickup');
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove',e=>{
    const p=toVirt(e);

    if(S.drag) {
      S.dragPos=p;
      S.drag.item.x=p.x+S.drag.dx;
      S.drag.item.y=p.y+S.drag.dy;
      canvas.style.cursor='grabbing';
      return;
    }

    S.hover=mode==='playing'?topmostAt(p):null;
    canvas.style.cursor=S.hover?'grab':'default';
  });

  function endDrag(e) {
    if(!S.drag)return;

    const p=toVirt(e);
    const item=S.drag.item;
    S.drag=null;
    item.dragging=false;
    canvas.style.cursor='default';

    if(S.items.indexOf(item)<0)return;

    const hs=holdingSlotAt(p);

    if(hs>=0) {
      const empty=S.holding.findIndex(x=>!x);
      if(empty>=0) {
        removeItem(item);
        item.x=CONFIG.holding.x+empty*(CONFIG.holding.slotW+CONFIG.holding.gap)+CONFIG.holding.slotW/2;
        item.y=CONFIG.holding.y+CONFIG.holding.h/2;
        S.holding[empty]=item;
        snd('trayIn');
        return;
      }
    }

    const dock=dockAt(p);

    if(dock) {
      const c=CATS[dock.i];
      if(!unlocked(c)){dropInRiver(item,p);snd('denied');}
      else if(item.type==='golden'||c.id===item.type)correctSort(item,dock.i);
      else wrongSort(item,p);
    } else {
      dropInRiver(item,p);
      snd('plop');
    }
  }

  canvas.addEventListener('pointerup',endDrag);
  canvas.addEventListener('pointercancel',endDrag);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());

  window.addEventListener('keydown',e=>{
    if(e.key==='Escape') {
      if(mode==='playing')pause();
      else if(mode==='paused')resume();
      return;
    }

    if(mode!=='playing')return;

    const cat=CATS.find(c=>c.key===e.key);
    if(!cat||!unlocked(cat))return;

    const dockIdx=CATS.indexOf(cat);
    let it=null;

    if(S.hover&&S.hover.type===cat.id&&S.items.indexOf(S.hover)>=0) {
      it=S.hover;
    } else {
      it=closestToEscape(cat.id);
    }

    if(!it)return;
    correctSort(it,dockIdx);
    S.hover=null;
  });

  /* ================= DRAW HELPERS ================= */
  function rr(x,y,w,h,r) {
    ctx.beginPath();
    ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);
    ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);
    ctx.arcTo(x,y,x+w,y,r);
    ctx.closePath();
  }

  // Canvas text is now only used for in-world labels and popups (the HUD is DOM).
  // Round joins stop the spiky miter artefacts; the outline is much lighter than before.
  function txt(s,x,y,size,color,align='left',stroke=true,family='Rubik',base='alphabetic') {
    const fam=family==='Fredoka'?'"Fredoka","Trebuchet MS",sans-serif':'"Rubik","Trebuchet MS",Verdana,sans-serif';
    ctx.font=`${family==='Fredoka'?600:800} ${size}px ${fam}`;
    ctx.textAlign=align;
    ctx.textBaseline=base;
    x=Math.round(x);y=Math.round(y);

    if(stroke) {
      ctx.lineJoin='round';
      ctx.miterLimit=2;
      ctx.lineWidth=Math.max(3,size*0.14);
      ctx.strokeStyle='#04170d';
      ctx.strokeText(s,x,y);
    }

    ctx.fillStyle=color;
    ctx.fillText(s,x,y);
  }

  function drawFallbackSprite(type,x,y,rot,scale) {
    const u=4*scale;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rot);

    for(const [sx,sy,w,h,c] of SPRITES[type]) {
      ctx.fillStyle=c;
      ctx.fillRect(sx*u,sy*u,w*u,h*u);
    }

    ctx.restore();
  }

  /* ================= BACKGROUND / WATER ================= */
  let waterCanvas=null;

  function ensureWaterCanvas() {
    if(!waterCanvas) {
      waterCanvas=document.createElement('canvas');
      waterCanvas.width=W;
      waterCanvas.height=H;
      // The off-screen context has its own smoothing flag; leaving it on blurred the water and showed tile seams.
      waterCanvas.getContext('2d').imageSmoothingEnabled=false;
    }
  }

  function drawStageBackground(si) {
    const stage=IMG.stages[si+1];

    if(stage&&stage.bg) {
      ctx.drawImage(stage.bg,0,0,W,H);
    } else {
      drawFallbackBackground(si);
      return;
    }

    drawWaterLayers(stage);
  }

  function drawWaterLayers(stage) {
    ensureWaterCanvas();
    const wc=waterCanvas.getContext('2d');
    wc.imageSmoothingEnabled=false;

    wc.setTransform(1,0,0,1,0,0);
    wc.clearRect(0,0,W,H);

    const {top,bottom}=CONFIG.river;

    const tile=(img,speed)=>{
      if(!img)return;
      const tw=img.width,th=img.height;
      const scale=H/th;
      const dw=Math.round(tw*scale);
      const off=Math.round((time*speed)%dw);   // whole pixels only: no sub-pixel blur or seams

      for(let x=-off;x<W;x+=dw) {
        wc.drawImage(img,0,0,tw,th,x,0,dw,H);
      }
    };

    tile(stage.waterA,40);
    tile(stage.waterB,90);

    if(IMG.riverMask) {
      wc.globalCompositeOperation='destination-in';
      wc.drawImage(IMG.riverMask,0,0,W,H);
      wc.globalCompositeOperation='source-over';
    } else {
      wc.clearRect(0,0,W,top);
      wc.clearRect(0,bottom,W,H-bottom);
    }

    ctx.drawImage(waterCanvas,0,0);

    if(stage.waves) {
      const fw=stage.waves.width/4;
      const frame=Math.floor(time*1000/200)%4;
      ctx.drawImage(stage.waves,frame*fw,0,fw,stage.waves.height,0,0,W,H);
    }

    if(stage.foam) {
      const fw=stage.foam.width/4;
      const frame=Math.floor(time*1000/200)%4;
      ctx.drawImage(stage.foam,frame*fw,0,fw,stage.foam.height,0,0,W,H);
    }
  }

  function drawFallbackBackground(si) {
    const [waterA,waterB]=WATER[si];
    const [grassA,grassB,grassC]=GRASS[si];
    const {top,bottom}=CONFIG.river;

    ctx.fillStyle=grassA;
    ctx.fillRect(0,0,W,H);

    for(let i=0;i<9;i++) {
      const tx=60+i*150+((i*37)%50);
      ctx.fillStyle='#5a3d22';
      ctx.fillRect(tx-4,150,8,40);
      ctx.fillStyle=grassC;
      ctx.beginPath();
      ctx.arc(tx,140,26,0,Math.PI*2);
      ctx.fill();
    }

    ctx.fillStyle='#c9a86a';
    ctx.fillRect(0,top-18,W,18);
    ctx.fillRect(0,bottom,W,16);

    ctx.fillStyle=waterA;
    ctx.fillRect(0,top,W,bottom-top);

    ctx.fillStyle=waterB;
    ctx.beginPath();
    const edge=top+(bottom-top)*0.45;
    ctx.moveTo(0,edge);

    for(let x=0;x<=W;x+=40) {
      ctx.lineTo(x,edge+Math.sin(x*0.01+time)*8);
    }

    ctx.lineTo(W,bottom);
    ctx.lineTo(0,bottom);
    ctx.closePath();
    ctx.fill();

    for(let r=0;r<6;r++) {
      for(let k=0;k<9;k++) {
        const x=Math.round(((k*180+r*60+time*(30+r*6))%(W+200))-100);
        const y=Math.round(top+20+r*(bottom-top-40)/6+Math.sin(time+k)*3);
        ctx.fillStyle='rgba(220,255,255,0.35)';
        ctx.fillRect(x,y,30,3);
      }
    }

    ctx.fillStyle=grassB;
    ctx.fillRect(0,bottom+16,W,H-bottom-16);
  }

  /* ================= WORLD RECOVERY VISUALS ================= */
  function drawRecoveryDetails(si) {
    if(si<=0)return;

    const patches = [
      [38,188],[172,218],[322,174],[506,218],[690,180],[864,214],[1048,178],[1192,220],
      [82,548],[238,592],[410,536],[584,610],[760,548],[930,598],[1102,542],[1220,620]
    ];
    const tuftColor = si===1 ? '#4d8c3d' : si===2 ? '#3d9b3d' : '#45b83e';
    ctx.save();

    patches.forEach(([x,y],i)=>{
      const scale=si>=3?1.35:si===2?1.15:1;
      ctx.fillStyle=tuftColor;
      ctx.fillRect(x,y,4*scale,8*scale);
      ctx.fillRect(x-4*scale,y+3*scale,4*scale,5*scale);
      ctx.fillRect(x+4*scale,y+2*scale,4*scale,6*scale);

      if(si>=2 && i%2===0) {
        ctx.fillStyle=i%4===0?'#ffe77a':'#f4f4cf';
        ctx.fillRect(x+2*scale,y-3*scale,4*scale,4*scale);
      }
    });

    if(si>=2) {
      ctx.globalAlpha=si>=3?0.65:0.38;
      ctx.fillStyle='#c8fff0';
      for(let i=0;i<(si>=3?22:10);i++) {
        const x=(i*137+Math.floor(time*18))%(W-20)+10;
        const y=CONFIG.river.top+24+((i*47)%((CONFIG.river.bottom-CONFIG.river.top)-48));
        ctx.fillRect(x,y,si>=3?14:9,2);
      }
      ctx.globalAlpha=1;
    }

    if(si>=3) {
      for(let i=0;i<8;i++) {
        const x=70+i*160;
        const y=i%2===0?235:520;
        ctx.fillStyle='#286b32';
        ctx.fillRect(x,y,18,12);
        ctx.fillStyle='#65c94a';
        ctx.fillRect(x-5,y-6,12,10);
        ctx.fillRect(x+7,y-9,13,12);
      }
    }
    ctx.restore();
  }

  /* ================= DOCKS ================= */
  const FLAG_FRAMES=4;

  function dockImage(c,lk) {
    if(lk)return IMG.docks.locked;
    return IMG.docks[c.id]||IMG.docks.gold;
  }

  function drawDocks() {
    const dragItem=S.drag?S.drag.item:null;
    const hoverDock=dragItem&&S.dragPos?dockAt(S.dragPos):null;

    CATS.forEach((c,i)=>{
      const r=dockRect(i);
      const lk=!unlocked(c);
      const img=dockImage(c,lk);

      if(img) {
        ctx.drawImage(img,r.x,r.y,r.w,r.h);
      } else {
        const col=lk?'#56635b':c.color;
        const cx=r.x+r.w/2;

        ctx.fillStyle='#5a3d22';
        ctx.fillRect(r.x+10,r.y+60,r.w-20,r.h-60);
        ctx.fillStyle=col;
        ctx.beginPath();
        ctx.moveTo(r.x-8,r.y+46);
        ctx.lineTo(cx,r.y);
        ctx.lineTo(r.x+r.w+8,r.y+46);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(cx-44,r.y+58,88,84);
        ctx.fillStyle='#12241a';
        ctx.fillRect(cx-36,r.y+66,72,76);
      }

      if(!lk) {
        const flagImg=IMG.flags[c.id]||null;

        if(flagImg) {
          const fw=48,fh=40;
          const frame=Math.floor(time*1000/160)%FLAG_FRAMES;
          ctx.drawImage(flagImg,frame*fw,0,fw,fh,r.x+r.w-60,r.y-8,fw,fh);
        }

        const iconImg=IMG.icons[c.id]||null;

        if(iconImg) {
          const bob=Math.round(Math.sin(time*2.4+i*1.1)*3);
          ctx.drawImage(iconImg,Math.round(r.x+r.w/2-iconImg.width/2),r.y+r.h-60+bob);
        } else if(SPRITES[c.id]) {
          drawFallbackSprite(c.id,r.x+r.w/2,r.y+r.h-54,0,1.4);
        }
      }

      if(dragItem&&hoverDock&&hoverDock.i===i) {
        const ok=!lk&&(dragItem.type==='golden'||c.id===dragItem.type);
        ctx.strokeStyle=ok?'#b8f04a':'#ff5a4a';
        ctx.lineWidth=5;
        rr(r.x-6,r.y-6,r.w+12,r.h+12,12);
        ctx.stroke();
      }

      if(S.dockFlash[i]>0) {
        ctx.strokeStyle=`rgba(184,240,74,${S.dockFlash[i]*2})`;
        ctx.lineWidth=6;
        rr(r.x-10,r.y-10,r.w+20,r.h+20,14);
        ctx.stroke();
      }

    });
  }

  /* ================= TRASH ================= */
  function drawTrash(it) {
    const bob=Math.sin(time*2+it.phase)*2;
    const x=Math.round(it.x),y=Math.round(it.y+bob);   // whole pixels: no shimmer

    ctx.strokeStyle='rgba(200,255,255,0.35)';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.ellipse(x,y+14,24,6,0,0,Math.PI*2);
    ctx.stroke();

    ctx.fillStyle='rgba(0,20,30,0.25)';
    ctx.beginPath();
    ctx.ellipse(x+3,y+10,16,5,0,0,Math.PI*2);
    ctx.fill();

    if(it.type==='golden') {
      if(IMG.golden) {
        const fw=72;
        const frame=Math.floor(time*1000/140)%4;
        ctx.drawImage(IMG.golden,frame*fw,0,fw,72,x-fw/2,y-fw/2,fw,fw);
      } else {
        drawFallbackSprite('golden',x,y,it.rot,1.3);
      }
    } else {
      const key=it.variant;
      const sel=it.dragging?IMG.trashSel[key]:null;
      const img=sel||IMG.trash[key]||null;

      if(img) {
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(it.rot*0.25);
        ctx.drawImage(img,-img.width/2,-img.height/2);
        ctx.restore();
      } else {
        drawFallbackSprite(it.type,x,y,it.rot,1.3);
      }
    }

    if(it.flash>0) {
      ctx.fillStyle=`rgba(255,60,40,${it.flash*0.6})`;
      ctx.beginPath();
      ctx.arc(x,y,26,0,Math.PI*2);
      ctx.fill();
    }

    if(it.dragging||it===S.hover) {
      ctx.strokeStyle='#fff';
      ctx.lineWidth=3;
      rr(x-26,y-26,52,52,8);
      ctx.stroke();
    }
  }

  function drawItems() {
    for(const it of S.items)drawTrash(it);
  }

  /* ================= HOLDING TRAY (canvas part) =================
     The tray FRAME and its label are DOM (crisp). The dark body and the slots are drawn
     here, underneath the frame, so held items remain visible through the frame's hole. */
  function drawHoldingTray() {
    const h=CONFIG.holding;

    rr(h.x-8,h.y-8,h.w+16,h.h+16,10);
    ctx.fillStyle='rgba(18,53,31,0.96)';
    ctx.fill();

    for(let i=0;i<CONFIG.holdingMaxCapacity;i++) {
      const sx=h.x+i*(h.slotW+h.gap);
      const open=i<S.holdingMax;
      rr(sx,h.y,h.slotW,h.h,6);
      ctx.fillStyle=open?'rgba(4,23,13,0.62)':'rgba(4,23,13,0.35)';
      ctx.fill();
      ctx.lineWidth=2;
      ctx.strokeStyle=open?'#6b8a5a':'rgba(107,138,90,0.35)';
      ctx.setLineDash(open?[]:[5,5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    for(let i=0;i<S.holdingMax;i++) {
      const sx=h.x+i*(h.slotW+h.gap);
      const it=S.holding[i];
      if(!it)continue;

      const cx=sx+h.slotW/2;
      const cy=h.y+h.h/2;

      if(it.type==='golden'&&IMG.golden) {
        const fw=72;
        const frame=Math.floor(time*1000/140)%4;
        ctx.drawImage(IMG.golden,frame*fw,0,fw,72,cx-24,cy-24,48,48);
      } else {
        const img=IMG.trash[it.variant];
        if(img) {
          const scale=Math.min(1,48/Math.max(img.width,img.height));
          const w=Math.round(img.width*scale);
          const hh=Math.round(img.height*scale);
          ctx.drawImage(img,Math.round(cx-w/2),Math.round(cy-hh/2),w,hh);
        } else if(SPRITES[it.type]) {
          drawFallbackSprite(it.type,cx,cy,0,0.85);
        }
      }
    }
  }

  /* ================= WILDLIFE ================= */
  function drawWildlife() {
    for(const w of wildlife) {
      let img=null,fw=44,fh=32;

      switch(w.type) {
        case 'butterflyOrange':
          img=IMG.wildlife.butterflyOrange;fw=44;fh=28;break;
        case 'butterflyPink':
          img=IMG.wildlife.butterflyPink;fw=44;fh=28;break;
        case 'bird':
          img=IMG.wildlife.bird;fw=44;fh=32;break;
        case 'duck':
          img=IMG.wildlife.duck;fw=56;fh=56;break;
      }

      if(!img)continue;

      const frame=Math.floor(w.phase*1000/130)%4;
      const flip=w.type==='bird'&&w.vx<0;
      const wx=Math.round(w.x),wy=Math.round(w.y);

      ctx.save();
      if(flip) {
        ctx.translate(wx*2,0);
        ctx.scale(-1,1);
      }

      ctx.drawImage(img,frame*fw,0,fw,img.height,wx-fw/2,wy-fh/2,fw,fh);
      ctx.restore();
    }

    for(const f of fishFx) {
      const img=IMG.wildlife.fish;
      if(!img)continue;

      const fw=80,fh=72;
      const frame=Math.min(5,Math.floor(f.t/0.11));
      ctx.drawImage(img,frame*fw,0,fw,fh,Math.round(f.x-fw/2),Math.round(f.y-fh/2),fw,fh);
    }
  }

  /* ================= EFFECTS ================= */
  function drawEscapePulse() {
    const stage=IMG.stages[stageIndex()+1];
    if(!stage||!stage.pulse)return;

    const anyNear=S.items.some(it=>!it.dragging&&it.x<100);
    if(!anyNear)return;

    const fw=120,fh=392;
    const frame=Math.floor(time*1000/150)%4;
    ctx.drawImage(stage.pulse,frame*fw,0,fw,fh,0,176,fw,fh);
  }

  function drawMurk() {
    if(!IMG.murk)return;
    const a=clamp((S.overflow-20)/80,0,1)*0.85;
    if(a<=0)return;
    ctx.globalAlpha=a;
    ctx.drawImage(IMG.murk,0,0,W,H);
    ctx.globalAlpha=1;
  }

  function drawVignette() {
    if(!IMG.vignette||S.overflow<70)return;
    const a=clamp((S.overflow-70)/30,0,1);
    const pulse=0.4+0.6*(0.5+0.5*Math.sin(time*8));
    ctx.globalAlpha=a*pulse;
    ctx.drawImage(IMG.vignette,0,0,W,H);
    ctx.globalAlpha=1;
  }

  function drawFxQueue() {
    for(const f of S.fxQueue) {
      const img=IMG.fx[f.name];
      if(!img)continue;
      const frame=Math.min(f.frames-1,Math.floor(f.t*1000/f.ms));
      ctx.drawImage(img,frame*f.fw,0,f.fw,f.fh,Math.round(f.x-f.fw/2),Math.round(f.y-f.fh/2),f.fw,f.fh);
    }
  }

  function drawParticles() {
    for(const q of S.particles) {
      ctx.globalAlpha=clamp(q.life/0.6,0,1);
      ctx.fillStyle=q.color;
      ctx.fillRect(Math.round(q.x),Math.round(q.y),4,4);
    }
    ctx.globalAlpha=1;
  }

  /* ================= ENVIRONMENT: ambient circles + shifting glow =================
     Drawn into small 320x180 buffers and scaled up, so the gradients are naturally soft and cheap.
     Colours are interpolated from envCur, which eases toward the current stage (no abrupt changes). */
  const hex3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const ENV={
    circ:[['#6b6a2e','#5a4326'],['#7fc06a','#e0d26a'],['#4fd08a','#35cfc0'],['#7aef5a','#3fe0f0']].map(r=>r.map(hex3)),
    glow:[['#8a7a3a','#6b4a28'],['#9ccf6a','#e6d870'],['#58e09a','#3adccc'],['#7cf560','#46e8f8']].map(r=>r.map(hex3)),
    circAlpha:[0.30,0.30,0.31,0.33],
    glowAlpha:[0.20,0.21,0.23,0.26]
  };
  const REDUCED_MOTION=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CIRCLES=[
    {bx:40,by:40,r:78,ax:26,ay:10,sx:.060,sy:.047,per:19,ph:0.3},
    {bx:140,by:24,r:66,ax:22,ay:8,sx:.052,sy:.066,per:27,ph:1.7},
    {bx:250,by:48,r:84,ax:28,ay:12,sx:.045,sy:.058,per:23,ph:2.9},
    {bx:60,by:122,r:72,ax:20,ay:12,sx:.070,sy:.050,per:31,ph:4.1},
    {bx:172,by:104,r:90,ax:30,ay:10,sx:.040,sy:.062,per:17,ph:5.2},
    {bx:282,by:132,r:70,ax:18,ay:12,sx:.058,sy:.044,per:25,ph:0.9},
    {bx:112,by:162,r:62,ax:24,ay:8,sx:.049,sy:.071,per:21,ph:3.6}
  ];
  let envBuf=null,envCtx=null;
  function envBuffer() {
    if(!envBuf){envBuf=document.createElement('canvas');envBuf.width=320;envBuf.height=180;envCtx=envBuf.getContext('2d');}
    envCtx.clearRect(0,0,320,180);
    return envCtx;
  }
  function envMix(table,k) {
    const f=Math.min(3,Math.floor(envCur)),c=Math.min(3,f+1),t=envCur-f;
    const a=table[f][k],b=table[c][k];
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  }
  const envNum=arr=>{const f=Math.min(3,Math.floor(envCur)),c=Math.min(3,f+1);return arr[f]+(arr[c]-arr[f])*(envCur-f);};
  const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
  const envTime=()=>REDUCED_MOTION?0:time;

  // Large soft circles, slowly drifting and fading. Sit above the scenery, below every gameplay object.
  function drawAmbient(amt) {
    if(amt<=0.01)return;
    const b=envBuffer(),amp=envNum(ENV.circAlpha)*amt,t=envTime();
    CIRCLES.forEach((c,i)=>{
      const x=c.bx+Math.sin(t*c.sx+c.ph)*c.ax,y=c.by+Math.cos(t*c.sy+c.ph*1.7)*c.ay;
      const fade=0.5+0.5*Math.sin(t*6.2832/c.per+c.ph);
      const col=envMix(ENV.circ,i%2),a=amp*(0.3+0.7*fade);
      const g=b.createRadialGradient(x,y,0,x,y,c.r);
      g.addColorStop(0,rgba(col,a));g.addColorStop(0.55,rgba(col,a*0.5));g.addColorStop(1,rgba(col,0));
      b.fillStyle=g;b.fillRect(x-c.r,y-c.r,c.r*2,c.r*2);
    });
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(envBuf,0,0,W,H);ctx.restore();
  }

  // Full-screen colour wash whose hue slowly breathes between two stage colours.
  function drawGlow(amt) {
    if(amt<=0.01)return;
    const b=envBuffer(),amp=envNum(ENV.glowAlpha)*amt,t=envTime();
    const k=0.5+0.5*Math.sin(t*0.09);
    const A=envMix(ENV.glow,0),B=envMix(ENV.glow,1);
    const mix=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k];
    const alt=[B[0]+(A[0]-B[0])*k,B[1]+(A[1]-B[1])*k,B[2]+(A[2]-B[2])*k];
    b.fillStyle=rgba(mix,amp*0.45);b.fillRect(0,0,320,180);
    [[0.30+0.18*Math.sin(t*0.05),0.35+0.2*Math.cos(t*0.043),mix],[0.72+0.16*Math.cos(t*0.047),0.62+0.2*Math.sin(t*0.056),alt]].forEach(([fx,fy,col])=>{
      const x=fx*320,y=fy*180,g=b.createRadialGradient(x,y,0,x,y,150);
      g.addColorStop(0,rgba(col,amp*1.6));g.addColorStop(1,rgba(col,0));
      b.fillStyle=g;b.fillRect(0,0,320,180);
    });
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation='screen';
    ctx.drawImage(envBuf,0,0,W,H);ctx.restore();
  }


  /* ================= WEATHER =================
     Rolled once per shift (from shift 2). Fades in/out smoothly and never changes gameplay numbers.
     haze  : the old drifting colour glow, now an occasional event, plus slow moving haze bands
     rain  : slanted rain, river ripples, a little darkening, rain on the soundtrack
     fog   : thick, slowly drifting fog banks in two parallax layers
     storm : heavy rain, strong wind, lightning flashes and delayed thunder                         */

  function cloudTexture(rgb,seed) {
    const w=256,h=128,c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d'),img=g.createImageData(w,h);
    let sd=seed;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
    const oct=[[8,4,.5],[16,8,.3],[32,16,.14],[64,32,.06]];
    const lat=oct.map(([gx,gy])=>Array.from({length:gx*gy},rnd));
    const sm=t=>t*t*(3-2*t);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let v=0;
      oct.forEach(([gx,gy,amp],o)=>{
        const fx=x/w*gx,fy=y/h*gy,x0=Math.floor(fx),y0=Math.floor(fy),tx=sm(fx-x0),ty=sm(fy-y0);
        const L=lat[o],a=L[(y0%gy)*gx+(x0%gx)],b=L[(y0%gy)*gx+((x0+1)%gx)],c2=L[((y0+1)%gy)*gx+(x0%gx)],d=L[((y0+1)%gy)*gx+((x0+1)%gx)];
        v+=amp*((a+(b-a)*tx)+((c2+(d-c2)*tx)-(a+(b-a)*tx))*ty);
      });
      const a=Math.max(0,Math.min(1,(v-0.34)*2.6));
      const i=(y*w+x)*4;img.data[i]=rgb[0];img.data[i+1]=rgb[1];img.data[i+2]=rgb[2];img.data[i+3]=a*255;
    }
    g.putImageData(img,0,0);return c;
  }
  function wxTex(){
    if(!WX.tex)WX.tex={fog:cloudTexture([226,234,238],7),haze:cloudTexture([236,214,140],21)};
    return WX.tex;
  }
  // one wrapping cloud layer; dir -1 = drifts left
  function cloudLayer(tex,speed,alpha,scale,y,dir,sway=0,swaySpd=0.2) {
    const tw=tex.width*scale,th=tex.height*scale;
    const off=(((envTime()*speed*dir)%tw)+tw)%tw;
    y+=Math.sin(envTime()*swaySpd+scale)*sway;
    ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    for(let x=-off;x<W;x+=tw)ctx.drawImage(tex,x,y,tw,th);
    ctx.restore();
  }

  function rollWeather() {
    let r=Math.random(),pick='clear';
    for(const k of ['storm','fog','haze','rain']) {   // rarest first so the cumulative bands stay stable
      const c=CONFIG.weather[k].chance;
      if(r<c){pick=k;break;}
      r-=c;
    }
    setWeather(pick);
  }
  function setWeather(type) {
    WX.type=type==='clear'?WX.type:type;
    WX.target=type==='clear'?0:1;
    WX.nextBolt=rand(2.5,6);
    if(type!=='clear') {
      const d=CONFIG.weather[type];
      popup(W/2,262,`WEATHER: ${d.name}`,d.color,2.8,true);
    }
  }

  function updateWeather(dt) {
    WX.k+=(WX.target-WX.k)*(1-Math.exp(-dt/1.6));
    if(WX.target===0&&WX.k<0.01){WX.k=0;WX.type='clear';WX.drops.length=0;WX.rings.length=0;}
    if(WX.flash>0)WX.flash=Math.max(0,WX.flash-dt*2.2);
    if(WX.bolt){WX.bolt.t-=dt;if(WX.bolt.t<=0)WX.bolt=null;}
    const wet=WX.type==='rain'||WX.type==='storm';
    if(wet&&WX.k>0.02) {
      const storm=WX.type==='storm',want=Math.round((storm?420:230)*WX.k);
      while(WX.drops.length<want)WX.drops.push({x:rand(-100,W+100),y:rand(-40,H),l:rand(10,22),v:rand(.85,1.15)});
      const vy=(storm?1250:900),vx=storm?-420:-170;
      for(const d of WX.drops){
        d.x+=vx*d.v*dt;d.y+=vy*d.v*dt;
        if(d.y>H){d.y=rand(-60,-5);d.x=rand(-100,W+200);}
      }
      if(WX.drops.length>want)WX.drops.length=want;
      // ripples on the river
      if(Math.random()<(storm?38:22)*WX.k*dt*3)WX.rings.push({x:rand(40,W-40),y:rand(CONFIG.river.top+10,CONFIG.river.bottom-8),t:0});
    }
    for(const r of WX.rings)r.t+=dt;
    WX.rings=WX.rings.filter(r=>r.t<0.7);
    // lightning
    if(WX.type==='storm'&&WX.k>0.6&&mode==='playing'&&!REDUCED_MOTION) {
      WX.nextBolt-=dt;
      if(WX.nextBolt<=0) {
        WX.nextBolt=rand(5,12);
        WX.flash=1;WX.bolt={x:rand(200,W-200),t:0.14,seed:Math.random()*1000};
        snd('crack');
        snd('thunder',{delay:rand(.25,1.6)});
      }
    }
    if(window.ECOSND)ECOSND.setScene({wx:WX.type,wxk:WX.k});
  }

  // behind docks and items: darkening + fog banks
  function drawWeatherBack() {
    const k=WX.k;if(k<=0.01)return;
    const t=WX.type;
    if(t==='rain'||t==='storm') {
      ctx.fillStyle=`rgba(8,22,40,${(t==='storm'?0.36:0.2)*k})`;ctx.fillRect(0,0,W,H);
    }
    if(t==='fog') {
      ctx.fillStyle=`rgba(205,216,222,${0.16*k})`;ctx.fillRect(0,0,W,H);
    }
    if(t==='haze') {
      const tx=wxTex().haze;
      cloudLayer(tx,11,0.5*k,5,-100,-1);
      cloudLayer(tx,24,0.38*k,4,60,1);
    }
  }

  // Fog is the top-most world layer (just behind the DOM HUD), so it covers trash, docks and wildlife.
  // Three banks drift at different speeds / directions and sway slowly up and down.
  function drawFog() {
    if(WX.type!=='fog'||WX.k<=0.01)return;
    const k=WX.k,tx=wxTex().fog;
    cloudLayer(tx,22,0.62*k,5,-130,-1,40,0.16);
    cloudLayer(tx,36,0.5*k,4.2,60,-1,34,0.23);
    cloudLayer(tx,15,0.42*k,6,190,1,46,0.12);
  }

  // above everything in the world: rain, ripples, mist, lightning
  function drawWeatherFront() {
    const k=WX.k;if(k<=0.01)return;
    const t=WX.type;
    if(t==='haze') {
      ctx.fillStyle=`rgba(255,230,150,${0.05*k})`;ctx.fillRect(0,0,W,H);
    }
    if(t==='rain'||t==='storm') {
      ctx.save();
      ctx.strokeStyle='rgba(182,214,255,0.28)';ctx.lineWidth=1.5;
      ctx.beginPath();
      const slant=t==='storm'?-0.34:-0.19;
      for(const d of WX.drops){
        const x=Math.round(d.x),y=Math.round(d.y);
        ctx.moveTo(x,y);ctx.lineTo(x+slant*d.l,y-d.l);
      }
      ctx.stroke();
      ctx.strokeStyle='rgba(220,240,255,0.5)';ctx.lineWidth=1.5;
      for(const r of WX.rings){
        const p=r.t/0.7;
        ctx.globalAlpha=(1-p)*0.6*k;
        ctx.beginPath();ctx.ellipse(Math.round(r.x),Math.round(r.y),3+p*14,1.5+p*5,0,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
    if(t==='storm') {
      if(WX.bolt) {
        const b=WX.bolt;let x=b.x,y=0,sd=b.seed;
        const rr=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
        ctx.save();ctx.lineJoin='round';
        ctx.strokeStyle='rgba(235,240,255,0.95)';ctx.lineWidth=3;ctx.shadowColor='#bcd0ff';ctx.shadowBlur=18;
        ctx.beginPath();ctx.moveTo(x,y);
        while(y<CONFIG.river.top-10){x+=(rr()-0.5)*60;y+=rand(22,40);ctx.lineTo(x,y);}
        ctx.stroke();ctx.restore();
      }
      if(WX.flash>0) {
        ctx.fillStyle=`rgba(225,235,255,${WX.flash*0.5*(0.6+0.4*Math.sin(WX.flash*30))})`;ctx.fillRect(0,0,W,H);
      }
    }
  }

  /* ================= HUD (DOM) ================= */
  const HUD={};
  const hudCache={};
  function hudEl(id){return HUD[id]||(HUD[id]=$(id));}
  function setText(id,v) {
    if(hudCache[id]===v)return;
    hudCache[id]=v;
    hudEl(id).textContent=v;
  }
  function setBar(id,frac) {
    const w=(clamp(frac,0,1)*100).toFixed(1)+'%';
    if(hudCache[id]===w)return;
    hudCache[id]=w;
    hudEl(id).style.width=w;
  }

  // Floating score popups are DOM now (crisp text). S.popups still owns position and lifetime.
  function syncPopups() {
    const layer=hudEl('hudPopups');
    for(const p of S.popups) {
      if(!p.el) {
        const el=document.createElement('div');
        el.className='popup'+(p.big?' big':'');
        el.textContent=p.text;
        el.style.color=p.color;
        layer.appendChild(el);
        p.el=el;
      }
      if(!p.w)p.w=p.el.offsetWidth;
      const half=p.w/2+10;
      const x=clamp(p.x,half,W-half);
      p.el.style.transform=`translate(${Math.round(x-p.w/2)}px,${Math.round(p.y-(p.big?34:17))}px)`;
      p.el.style.opacity=clamp(p.life/0.4,0,1);
    }
  }

  // Dock name plates (DOM): built once, text refreshed only when lock state changes.
  let dockLabelEls=null;
  function syncDockLabels() {
    const box=hudEl('hudDocks');
    if(!dockLabelEls) {
      dockLabelEls=CATS.map((c,i)=>{
        const r=dockRect(i),el=document.createElement('div');
        el.className='dlabel';
        el.style.cssText=`left:${r.x+10}px;top:${r.y+r.h+6}px;width:${r.w-20}px`;
        box.appendChild(el);
        return el;
      });
    }
    CATS.forEach((c,i)=>{
      const lk=!unlocked(c);
      const sig=lk?'L':'U';
      const el=dockLabelEls[i];
      if(el._sig===sig)return;
      el._sig=sig;
      const hint=c.id==='ewaste'?'E-Waste Expert perk':c.id==='toxic'?'Shop · 10,000 EC':`Shift ${c.unlockShift}`;
      el.className='dlabel'+(lk?' locked':'');
      el.innerHTML=lk?`<span class="dl">LOCKED</span><span class="dh">${hint}</span>`:`<span class="dkey">${c.key}</span><span class="dname">${c.name}</span>`;
    });
  }

  function updateHud() {
    const show=mode==='playing'||mode==='paused';
    if(hudCache.show!==show) {
      hudCache.show=show;
      hudEl('hud').classList.toggle('hidden',!show);
    }
    if(!show)return;

    const goal=CONFIG.goal;
    setText('hShift','SHIFT '+S.shift);
    setText('hTime',fmtTime(S.shiftTime));
    setText('hEc',fmt(S.ec));
    setText('hStage',CONFIG.stages[stageIndex()].name);
    setText('hInv',`${fmt(S.invested)} / ${fmt(goal)}`);
    setBar('hPlanetBar',S.invested/goal);

    const o=S.overflow;
    setText('hOv',Math.floor(o)+'%');
    setBar('hOvBar',o/100);
    const oc=o<40?'ok':o<70?'warn':o<90?'high':'crit';
    if(hudCache.ovClass!==oc) {
      hudCache.ovClass=oc;
      hudEl('hudOv').className='hp pnl '+(oc==='ok'?'green':oc==='warn'?'gold':'red')+' '+oc;
    }

    const ct=comboTable();
    const curMin=ct.filter(([m])=>m<=S.combo).pop()?.[0]??0;
    const next=ct.find(([m])=>m>S.combo);
    setNum('hMult','x'+multFor(S.combo),'white',30);
    setText('hStreak',String(S.combo));
    setBar('hComboBar',next?(S.combo-curMin)/(next[0]-curMin):1);
    setText('hComboHint',next?`${next[0]-S.combo} more for x${next[1]}`:'MAX MULTIPLIER');

    const chips=[];
    for(const id in S.perks) {
      if(S.perks[id]>0) {
        const p=perkDef(id);
        chips.push({name:p.repeatable?`${p.name} x${S.perks[id]}`:p.name,color:p.color});
      }
    }
    if(S.ducks)chips.push({name:`Duck x${S.ducks}`,color:'#9ee06a'});
    if(S.otters)chips.push({name:`Otter x${S.otters}`,color:'#9ee06a'});
    const sig=chips.slice(0,6).map(c=>c.name+c.color).join('|');
    if(hudCache.chips!==sig) {
      hudCache.chips=sig;
      hudEl('hudChips').innerHTML=chips.slice(0,6).map(c=>
        `<div class="pchip" style="--c:${c.color}"><i></i><span>${c.name}</span></div>`).join('');
    }

    setText('hTrayLab',`HOLD ${S.holding.filter(Boolean).length}/${S.holdingMax}`);
    syncDockLabels();
    syncPopups();
  }

  $('btnPause').onclick=function(){pause();this.blur();};

  /* ================= MAIN DRAW ================= */
  function draw() {
    ctx.clearRect(0,0,W,H);

    if(!assetsReady)return;

    const worldStage=stageIndex();
    if(stageFade) {
      // smooth crossfade between environment stages (replaces the old white flash)
      drawStageBackground(stageFade.from);
      const k=clamp(stageFade.t/STAGE_FADE,0,1);
      ctx.globalAlpha=k*k*(3-2*k);
      drawStageBackground(worldStage);
      ctx.globalAlpha=1;
    } else {
      drawStageBackground(worldStage);
    }
    const hz=WX.type==='haze'?WX.k:0;
    drawAmbient(hz);
    drawRecoveryDetails(worldStage);
    drawWeatherBack();
    drawEscapePulse();
    drawDocks();
    drawItems();
    drawWildlife();
    drawGlow(hz);
    drawWeatherFront();
    drawMurk();
    drawFxQueue();
    drawParticles();

    if(mode==='playing'||mode==='paused')drawHoldingTray();

    drawFog();

    if(mode!=='menu')drawVignette();

    if(transitionT>0) {
      ctx.fillStyle=`rgba(255,255,255,${transitionT*0.18})`;
      ctx.fillRect(0,0,W,H);
    }
  }

  /* ================= UI SOUNDS ================= */
  let lastHover=0;
  document.addEventListener('mouseover',e=>{
    const b=e.target.closest&&e.target.closest('button');
    if(!b||b.disabled||b.dataset.nosnd)return;
    const now=performance.now();if(now-lastHover<60)return;lastHover=now;
    snd(b.classList.contains('perk-card')?'cardHover':'hover');
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('button');
    if(!b||b.dataset.nosnd||b.classList.contains('perk-card'))return;
    if(b.disabled){snd('denied');return;}
    snd('click');
  });

  /* ================= BUTTONS ================= */
  $('btnPlay').onclick=startRun;

  $('btnHow').onclick=()=>{
    $('creditsPanel').classList.add('hidden');
    $('howPanel').classList.toggle('hidden');
  };

  $('btnCredits').onclick=()=>{
    $('howPanel').classList.add('hidden');
    $('creditsPanel').classList.toggle('hidden');
  };

  $('btnSettings').onclick=()=>openSettings('menu');
  $('btnSettingsPause').onclick=()=>openSettings('pause');
  $('btnSettingsBack').onclick=()=>showOverlay(settingsReturn);
  $('btnTree').onclick=goTree;
  $('btnSlots').onclick=openSlots;
  $('btnSlotsBack').onclick=closeSlots;
  $('btnSpin').onclick=slotSpin;
  $('slotLever').onclick=slotSpin;
  window.addEventListener('keydown',e=>{
    if(e.code==='Space'&&!$('slots').classList.contains('hidden')){e.preventDefault();slotSpin();}
  });
  $('btnTreeBack').onclick=leaveTree;
  document.querySelectorAll('#shopTabs .tab').forEach(t=>{t.onclick=()=>{shopTab=t.dataset.tab;refreshShop();};});
  $('btnResume').onclick=resume;
  $('btnRestart').onclick=startRun;
  $('btnMenuPause').onclick=toMenu;
  $('btnMenuOver').onclick=toMenu;
  $('btnMenuWin').onclick=toMenu;
  $('btnAgain').onclick=startRun;
  $('btnVictoryAgain').onclick=startRun;
  $('btnNext').onclick=nextShift;

  $('btnInv25').onclick=()=>invest(0.25);
  $('btnInv50').onclick=()=>invest(0.5);
  $('btnInvAll').onclick=()=>invest(1);

  /* ================= MAIN LOOP ================= */
  let last=performance.now();

  function frame(now) {
    const dt=Math.min(0.05,(now-last)/1000);
    last=now;
    update(dt);
    updateHud();
    draw();
    requestAnimationFrame(frame);
  }

  showOverlay('menu');

  loadAll().then(()=>{
    refreshWildlife();
    requestAnimationFrame(frame);
  }).catch(err=>{
    console.error('[ECO-SORT] Asset loading failed:',err);
    $('loader').classList.add('hidden');
    requestAnimationFrame(frame);
  });

})();
