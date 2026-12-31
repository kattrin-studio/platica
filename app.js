/* Aviso visible si algo falla al cargar (útil en celulares). */
(function(){
  function show(t){
    try{
      var d=document.getElementById('loadErr');
      if(!d){d=document.createElement('div');d.id='loadErr';d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#fff4f2;border:2px solid #b1413a;color:#3b0b0b;padding:12px;font:14px Georgia,serif;border-radius:8px';document.body.appendChild(d);}
      d.textContent='Error al cargar la app: '+t+' Prueba abrir el enlace directamente en Chrome o Safari (no desde WhatsApp ni otra app) y actualiza el navegador.';
    }catch(e){}
  }
  window.addEventListener('error',function(e){show(String(e.message||'desconocido'));});
  window.addEventListener('unhandledrejection',function(e){show(String(e.reason||'desconocido'));});
  try{ if(typeof BigInt==='undefined') show('Tu navegador es demasiado antiguo.'); }catch(e){}
})();

(function(){
'use strict';

/* ---------- utilidades ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const THEME_INFO = {
  oscuro:{title:'Oscuro',mood:'Carbón profundo, blanco cálido y reflejos plateados.',motifs:['✦','◇','☾','✧'],atmosphere:['✦','☾','✧','★','◇','✦','☽','✧','★','◇','☾','✦','✧','★'],caption:'Carbón · blanco cálido · plata'},
  sepia:{title:'Sepia',mood:'Páginas color crema con el carácter de un periódico antiguo.',motifs:['🦋','❧','✦','❦'],atmosphere:['🦋','📰','✉️','❧','🦋','❦','🪶','✦','✉️','🦋','❧','📰','✦','🪶'],caption:'Papel amarillento · tinta café · mariposas'},
  borgona:{title:'Borgoña',mood:'Un bar de jazz íntimo con madera oscura y tonos mulberry.',motifs:['🍷','🦋','♦','🥂'],atmosphere:['🍒','♦','🍷','💎','🎷','🍒','♠','🥂','♦','🍷','💎','🎶','🍒','♦'],caption:'Vino · cerezas · diamantes rubí · madera'},
  azul:{title:'Azul bebé',mood:'Un lago cristalino, fresco y tranquilo, con destellos plateados.',motifs:['🐚','🐬','🐰','✧'],atmosphere:['🐚','🐬','🐰','✧','🫧','🐚','✦','🐬','🐰','🫧','✧','🐚','🐬','✦'],caption:'Conchas · delfines · conejitos · plata'},
  rosa:{title:'Rosa bebé',mood:'Un prado de lirios rosados, delicado y primaveral.',motifs:['🌷','🧸','🍬','🌿'],atmosphere:['🌷','🧸','🍬','🌿','🌷','🦋','🍬','🌿','🧸','🌷','🌱','🍬','🌿','🧸'],caption:'Lirios · ositos · gomitas · verde tenue'}
};
const PARTICLE_POSITIONS = [[7,12],[23,28],[39,9],[56,20],[76,11],[92,31],[13,52],[31,72],[49,47],[68,67],[86,55],[5,88],[43,91],[94,82]];
function applyTheme(id){
  if(!THEME_INFO[id])return;
  document.documentElement.dataset.theme=id;
  document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===id)));
  const t=THEME_INFO[id];
  $('#themeCanvasTitle').textContent=t.title;
  $('#themeMood').textContent=t.mood;
  $('#themeCaption').textContent=t.caption;
  $('#themeScene').className='theme-scene scene-'+id;
  ['motifA','motifB','motifC','motifD'].forEach((motifId,i)=>{$('#'+motifId).textContent=t.motifs[i];});
  $('#themeAtmosphere').replaceChildren(...t.atmosphere.map((symbol,i)=>{
    const particle=document.createElement('span');
    const [x,y]=PARTICLE_POSITIONS[i];
    particle.className='theme-particle';
    particle.textContent=symbol;
    particle.style.left=x+'%';
    particle.style.top=y+'%';
    particle.style.setProperty('--particle-depth',String(.35+(i%4)*.2));
    return particle;
  }));
}
function moveThemeAtmosphere(event){
  const root=document.documentElement;
  const atmosphere=$('#themeAtmosphere');
  if(root.dataset.motion==='off'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const x=event.clientX/window.innerWidth-.5;
  const y=event.clientY/window.innerHeight-.5;
  atmosphere.style.setProperty('--background-drift-x',(-x*16)+'px');
  atmosphere.style.setProperty('--background-drift-y',(-y*16)+'px');
  atmosphere.querySelectorAll('.theme-particle').forEach(particle=>{
    const depth=Number(particle.style.getPropertyValue('--particle-depth'));
    particle.style.setProperty('--drift-x',(x*depth*38)+'px');
    particle.style.setProperty('--drift-y',(y*depth*38)+'px');
  });
}
function h(tag, props, ...kids){
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})){
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else e.setAttribute(k, v);
  }
  for (const kid of kids.flat()){
    if (kid == null || kid === false) continue;
    e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return e;
}
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function lev(a, b){
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({length:n+1}, (_, i) => i);
  for (let i = 1; i <= m; i++){
    const cur = [i];
    for (let j = 1; j <= n; j++){
      cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1, prev[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()); };
const nowStr = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const stamp = () => todayStr() + ' ' + nowStr();
const clone = o => JSON.parse(JSON.stringify(o));
function newId(){
  let id, d;
  do {
    d = new Date();
    id = 'MOV-' + d.getFullYear() + pad(d.getMonth()+1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '-' + Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, '0');
  } while (records.some(r => r.id === id));
  return id;
}
function toScaled(str, dec){ const p = String(str).split('.'); return BigInt((p[0] || '0') + (p[1] || '').padEnd(dec, '0')); }
function fromScaled(b, dec, trim){
  const s = b.toString().padStart(dec + 1, '0');
  const i = s.slice(0, -dec); let f = s.slice(-dec);
  if (trim) f = f.replace(/0+$/, '');
  return f ? i + '.' + f : i;
}
function fmtNum(s){
  if (s === '' || s == null) return '';
  const p = String(s).split('.');
  const i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return p[1] ? i + ',' + p[1] : i;
}
function franja(t){
  const hh = parseInt(t.slice(0, 2), 10);
  if (isNaN(hh)) return '';
  if (hh < 6) return 'Madrugada';
  if (hh < 12) return 'Mañana';
  if (hh < 18) return 'Tarde';
  if (hh < 21) return 'Noche';
  return 'Pasadas las 9 p. m.';
}

/* ---------- catálogos ---------- */
const TYPES = {ingreso:'Ingreso', gasto:'Gasto o compra', ahorro:'Ahorro', deuda:'Pago de deuda', transf:'Transferencia entre mis propias cuentas', prestamo:'Préstamo que hice', pedirPrestado:'Pedir prestado', inversion:'Inversión', ajuste:'Ajuste de saldo'};
const TYPE_ORDER = ['ingreso','gasto','ahorro','deuda','transf','prestamo','pedirPrestado','inversion','ajuste'];
const EXPENSE_BASE = [
  ['Hogar','Administración, servicios, reparaciones'],
  ['Alimentación','Mercado, comidas fuera de casa'],
  ['Transporte','Pasajes, gasolina, parqueadero, mantenimiento'],
  ['Universidad','Cuotas o matrícula, materiales, transporte, alimentación'],
  ['Salud',''],['Cuidado personal y ropa',''],['Ocio y entretenimiento',''],
  ['Celular, internet y suscripciones',''],['Impuestos, trámites y bancarios',''],
  ['Viajes',''],['Regalos y donaciones',''],['Mascotas','']
];
const INCOME = [
  ['Salario','Se asocia al nombre de la empresa'],['Beneficio empresarial',''],
  ['Regalos','Se asocia a quién lo dio'],['Devolución de préstamo','Se asocia a quién pagó']
];
const FOR_WHOM = ['YO','PAREJA','FAMILIA','AMIGOS'];
const LOAN_DEBT = 'Préstamo de una persona';
const MAX_SAVINGS_GOALS = 16;
const MAX_INVESTMENT_PROJECTS = 50;
const MAX_ANIMAL_TYPES = 80;
const INVESTMENT_TYPES = ['Cuenta remunerada','CDT','Acción','ETF','Cripto','Ganado','Cultivo','Terreno'];
const INVESTMENT_OPERATIONS = {
  'Cuenta remunerada':['Aporte','Interés o rendimiento','Retiro de capital','Comisión','Impuesto','Actualización de valor'],
  'CDT':['Aporte','Interés o rendimiento','Retiro de capital','Vencimiento','Comisión','Impuesto','Actualización de valor'],
  'Acción':['Compra','Venta','Dividendo','Comisión','Impuesto'],
  'ETF':['Compra','Venta','Dividendo','Comisión','Impuesto'],
  'Cripto':['Compra','Venta','Rendimiento','Comisión','Impuesto'],
  'Ganado':['Compra o adquisición','Costo asociado','Venta','Nacimiento','Mortalidad','Actualización de valor'],
  'Cultivo':['Costo de producción','Cosecha','Pérdida','Venta','Actualización de valor'],
  'Terreno':['Compra o adquisición','Servicios','Impuesto predial','Mantenimiento','Mejoras','Ingreso por arrendamiento','Venta','Actualización de valor']
};

const freshDB = () => ({
  accounts: [
    {id:'cash', name:'Efectivo', kind:'cash'},
    {id:'nequi', name:'Nequi', kind:'nequi'},
    {id:'daviplata', name:'Daviplata', kind:'daviplata'},
    {id:'a1', name:'Cuenta de ahorros 1', kind:'savings'},
    {id:'a2', name:'Tarjeta de crédito 1', kind:'card'}
  ],
  persons: ['Mamá','Papá'],
  companies: [],
  expenseExtra: [],
  savingsGoals: ['Carro','Casa','Fondo de emergencia','Viajes','Educación','Jubilación','Emprendimiento','Salud','Otra meta'],
  currencies: ['COP','USD'],
  otherDebts: ['Cuota del apartamento'],
  investmentProjects: [],
  animalTypes: []
});
const DB = freshDB();
let accSeq = 2;
const MAX_ACCOUNTS_PER_KIND = 20;
const records = [];
const accOf = id => DB.accounts.find(a => a.id === id);
const accName = id => id === 'loan' ? 'Préstamo' : (accOf(id) || {name:''}).name;
function accountClassification(id){
  const account = accOf(id);
  if (id === 'loan' || (account && account.kind === 'card')) return 'DEUDAS';
  if (account && ['cash','nequi','daviplata','savings'].includes(account.kind)) return 'DISPONIBLE';
  return '';
}
const lenders = () => [...new Set(records.map(r => r.row.quien).filter(Boolean))];

/* ---------- alta de opciones con prevención de duplicados ---------- */
function cleanText(kind, raw){
  const t = String(raw).replace(/\s+/g, ' ').trim();
  if (!t) return '';
  if (kind === 'currency') return t.toUpperCase();
  return t.replace(/(^|\s)(\S)/gu, (m, a, b) => a + b.toUpperCase());
}
const investmentProjectId = (type, name) => 'inv:' + type + ':' + norm(name);
const KINDS = {
  person: {max:60, existing:() => DB.persons.map(n => ({value:n, label:n})), create:l => { DB.persons.push(l); markCatalogsChanged(); return {value:l, label:l}; }},
  company:{max:80, existing:() => DB.companies.map(n => ({value:n, label:n})), create:l => { DB.companies.push(l); markCatalogsChanged(); return {value:l, label:l}; }},
  expcat: {max:60, reserved:['otro'], existing:() => [...EXPENSE_BASE.map(c => c[0]), ...DB.expenseExtra].map(n => ({value:n, label:n})), create:l => { DB.expenseExtra.push(l); markCatalogsChanged(); return {value:l, label:l}; }},
  savingGoal: {max:60, maxItems:MAX_SAVINGS_GOALS, existing:() => DB.savingsGoals.map(n => ({value:n, label:n})), create:l => { DB.savingsGoals.push(l); markCatalogsChanged(); return {value:l, label:l}; }},
  currency:{max:10, existing:() => DB.currencies.map(n => ({value:n, label:n})), create:l => { DB.currencies.push(l); markCatalogsChanged(); return {value:l, label:l}; }},
  investmentProject:{max:80, maxItems:MAX_INVESTMENT_PROJECTS, existing:c => DB.investmentProjects.filter(p => p.type === (c ? c.investmentType : S.investmentType)).map(p => ({value:p.id, label:p.name})), create:(l, c) => { const type = c ? c.investmentType : S.investmentType; const p={id:investmentProjectId(type, l), name:l, type}; DB.investmentProjects.push(p); markCatalogsChanged(); return {value:p.id, label:p.name}; }},
  animal:{max:80, maxItems:MAX_ANIMAL_TYPES, existing:() => DB.animalTypes.map(n => ({value:n, label:n})), create:l => { DB.animalTypes.push(l); markCatalogsChanged(); return {value:l, label:l}; }},
  debt:   {max:80, existing:() => [
            ...DB.accounts.filter(a => a.kind === 'card').map(a => ({value:'card:' + a.id, label:a.name})),
            {value:'loan', label:LOAN_DEBT},
            ...DB.otherDebts.map(n => ({value:'other:' + n, label:n}))],
          create:l => { DB.otherDebts.push(l); markCatalogsChanged(); return {value:'other:' + l, label:l}; }}
};
function allow(kind, len){ return kind === 'currency' || len > 3 ? 1 : 0; }
function numericSuffixPair(a, b){
  const x = a.match(/^(.*\D)(\d+)$/), y = b.match(/^(.*\D)(\d+)$/);
  return !!(x && y && norm(x[1]) === norm(y[1]) && x[2] !== y[2]);
}
function tryAdd(kind, raw, context){
  const K = KINDS[kind], clean = cleanText(kind, raw);
  if (!clean) return {status:'empty'};
  if (kind === 'investmentProject' && !INVESTMENT_TYPES.includes(context ? context.investmentType : S.investmentType)) return {status:'type'};
  const n = norm(clean);
  if (K.reserved && K.reserved.includes(n)) return {status:'reserved'};
  const ex = K.existing(context);
  const hit = ex.find(e => norm(e.label) === n);
  if (hit) return {status:'exists', item:hit};
  if (kind === 'investmentProject' && DB.investmentProjects.length >= MAX_INVESTMENT_PROJECTS) return {status:'limit', max:MAX_INVESTMENT_PROJECTS};
  if (K.maxItems && ex.length >= K.maxItems) return {status:'limit', max:K.maxItems};
  let best = null, bd = 99;
  for (const e of ex){
    const en = norm(e.label), d = lev(en, n);
    if (!numericSuffixPair(en, n) && d <= allow(kind, Math.max(en.length, n.length)) && d < bd){ best = e; bd = d; }
  }
  if (best) return {status:'similar', item:best, clean};
  return {status:'ok', clean};
}
let wSeq = 0;
function addWidget(onAdded){
  const id = 'w' + (++wSeq);
  let kind = null;
  let contextProvider = () => null;
  const lbl = h('label', {class:'type-field-label', for:id});
  const input = h('input', {id, type:'text', class:'input', autocomplete:'off'});
  const btn = h('button', {type:'button', class:'btn btn-secondary', text:'Agregar'});
  const msg = h('p', {class:'help', role:'status', 'aria-live':'polite'});
  const sug = h('div', {class:'suggest', hidden:true});
  const el = h('div', {class:'newbox'}, lbl, h('div', {class:'inline'}, input, btn), msg, sug);
  const say = t => { msg.textContent = t; };
  function done(item, note){ input.value = ''; sug.hidden = true; sug.replaceChildren(); msg.textContent = ''; onAdded(item, note); }
  function attempt(){
    sug.hidden = true; sug.replaceChildren();
    const context = contextProvider();
    const r = tryAdd(kind, input.value, context);
    if (r.status === 'empty') return say('Escribe un nombre.');
    if (r.status === 'reserved') return say('«Otro» no puede ser el nombre de una categoría. Escribe un nombre específico.');
    if (r.status === 'type') return say('Elige el tipo de inversión al que pertenece este proyecto.');
    if (r.status === 'limit') return say(kind === 'investmentProject'
      ? 'Máximo de 50 proyectos en total.'
      : 'Máximo de ' + r.max + ' elementos. Quita uno que no esté en uso para agregar otro.');
    if (r.status === 'exists') return done(r.item, 'Ya existía «' + r.item.label + '»; se seleccionó la existente.');
    if (r.status === 'similar'){
      msg.textContent = '';
      sug.hidden = false;
      sug.append(
        h('p', {class:'type-field-label', text:'¿Quisiste decir «' + r.item.label + '»?'}),
        h('div', {class:'actions'},
          h('button', {type:'button', class:'btn btn-primary btn-sm', text:'Sí, usar «' + r.item.label + '»', onclick:() => done(r.item, 'Se seleccionó «' + r.item.label + '».')}),
          h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'No, crear «' + r.clean + '»', onclick:() => done(KINDS[kind].create(r.clean, context), 'Se creó «' + r.clean + '».')})
        ));
      return;
    }
    done(KINDS[kind].create(r.clean, context), 'Se creó «' + r.clean + '».');
  }
  btn.addEventListener('click', attempt);
  input.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); attempt(); } });
  return {
    el, input,
    configure(k, label, getContext){ kind = k; contextProvider = getContext || (() => null); lbl.textContent = label; input.maxLength = KINDS[k].max; },
    reset(){ input.value = ''; msg.textContent = ''; sug.hidden = true; sug.replaceChildren(); }
  };
}

/* ---------- estado del formulario ---------- */
const blank = () => ({date:todayStr(), time:nowStr(), type:'', cat:'', goal:'', goalSource:'', empresa:'', account:'', loanSource:'', loanCard:'', lender:'', person:'', amount:'', currency:'COP', rate:'', interest:'', installments:'', firstInstallmentDate:'', need:'', fixvar:'', cashEffect:'', actualValue:'', excelValue:'', note:'', investmentType:'', project:'', operation:'', expectedAnnualReturn:'', quantity:'', animal:'', productionUnit:'', costDetail:'', area:'', areaUnit:'', estimatedValue:'', estimatedCurrency:'COP', estimatedRate:'', lossValue:'', lossCurrency:'COP', lossRate:''});
let S = blank(), editingId = null, attempted = false;

const accGroup = a => a.kind === 'savings' ? 'Cuentas de ahorro' : a.kind === 'card' ? 'Tarjetas de crédito' : 'Efectivo y billeteras';
function accOpts(kinds, withLoan){
  const o = DB.accounts.filter(a => kinds.includes(a.kind)).map(a => ({value:a.id, label:a.name, group:accGroup(a)}));
  if (withLoan) o.push({value:'loan', label:'Préstamo', group:'Préstamo (alguien me prestó el dinero)'});
  return o;
}
const NONCARD = ['cash','nequi','daviplata','savings'];
const ALLKINDS = ['cash','nequi','daviplata','savings','card'];
const ADJUSTMENT_DEBT_PREFIX = 'adjustment-debt:';
function adjustmentAccountOptions(){
  return [
    ...accOpts(ALLKINDS, false),
    {value:ADJUSTMENT_DEBT_PREFIX + 'loan', label:LOAN_DEBT, group:'Préstamos y otras deudas'},
    ...DB.otherDebts.map(name => ({value:ADJUSTMENT_DEBT_PREFIX + name, label:name, group:'Préstamos y otras deudas'}))
  ];
}
function adjustmentAccountName(id){
  if (id === ADJUSTMENT_DEBT_PREFIX + 'loan') return 'Préstamo';
  if (id.startsWith(ADJUSTMENT_DEBT_PREFIX)) return id.slice(ADJUSTMENT_DEBT_PREFIX.length);
  return accName(id);
}
function adjustmentIsLiability(id){
  return id.startsWith(ADJUSTMENT_DEBT_PREFIX) || (!!accOf(id) && accOf(id).kind === 'card');
}
function adjustmentIsPersonalLoan(id){
  return id === ADJUSTMENT_DEBT_PREFIX + 'loan';
}

/* definiciones de las preguntas con lista (4, 4-Salario, 5, 6, 7, 9) */
function investmentCashEffect(s){
  if (s.type !== 'inversion') return '';
  const entradas = ['Interés o rendimiento','Dividendo','Rendimiento','Venta','Retiro de capital','Vencimiento','Ingreso por arrendamiento'];
  const sinCaja = ['Nacimiento','Mortalidad','Cosecha','Pérdida','Actualización de valor'];
  if (entradas.includes(s.operation)) return 'Entrada';
  if (sinCaja.includes(s.operation)) return 'Sin movimiento de caja';
  return s.operation ? 'Salida' : '';
}
function investmentPurchaseOperation(s){
  if (s.type !== 'inversion') return false;
  return (['Cuenta remunerada','CDT'].includes(s.investmentType) && s.operation === 'Aporte') ||
    (['Acción','ETF','Cripto'].includes(s.investmentType) && s.operation === 'Compra') ||
    (['Ganado','Terreno'].includes(s.investmentType) && s.operation === 'Compra o adquisición');
}
function investmentMoneyOperation(s){
  return s.type === 'inversion' && investmentCashEffect(s) !== '' && investmentCashEffect(s) !== 'Sin movimiento de caja';
}

const P = {
  investmentType: {
    vis: s => s.type === 'inversion',
    label: () => 'Tipo de inversión',
    options: () => INVESTMENT_TYPES.map(t => ({value:t, label:t})),
    newKind: () => null, newLabel: () => '', newInput: () => '', hint: () => ''
  },
  project: {
    vis: s => s.type === 'inversion' && !!S.investmentType,
    label: () => 'Proyecto',
    options: s => DB.investmentProjects.filter(p => p.type === s.investmentType).map(p => ({value:p.id, label:p.name})),
    newKind: s => DB.investmentProjects.length < MAX_INVESTMENT_PROJECTS ? 'investmentProject' : null,
    newLabel: () => 'Crear proyecto nuevo…',
    newInput: () => 'Nombre del proyecto',
    hint: () => ''
  },
  operation: {
    vis: s => s.type === 'inversion' && !!S.investmentType,
    label: () => 'Operación',
    options: s => (INVESTMENT_OPERATIONS[s.investmentType] || []).map(o => ({value:o, label:o})),
    newKind: () => null, newLabel: () => '', newInput: () => '', hint: () => ''
  },
  animal: {
    vis: s => s.type === 'inversion' && s.investmentType === 'Ganado' && ['Compra o adquisición','Venta','Nacimiento','Mortalidad'].includes(s.operation),
    label: () => 'Tipo de animal',
    options: () => DB.animalTypes.map(n => ({value:n, label:n})),
    newKind: () => DB.animalTypes.length < MAX_ANIMAL_TYPES ? 'animal' : null,
    newLabel: () => 'Agregar tipo de animal nuevo…',
    newInput: () => 'Nombre del animal',
    hint: () => ''
  },
  cat: {
    vis: s => s.type !== 'prestamo' && s.type !== 'pedirPrestado' && s.type !== 'inversion' && s.type !== 'ajuste',
    label: s => !s.type ? 'Categoría o destino (elige primero el tipo)' : ({gasto:'Categoría del gasto', ingreso:'Categoría del ingreso', deuda:'¿A qué deuda le estás pagando?', transf:'¿Hacia qué cuenta o entidad va el dinero?', ahorro:'¿A qué entidad estás enviando el dinero para ahorrar?'})[s.type],
    options: s => {
      if (!s.type) return [];
      if (s.type === 'gasto') return [...EXPENSE_BASE.map(c => ({value:c[0], label:c[0]})), ...DB.expenseExtra.map(n => ({value:n, label:n}))];
      if (s.type === 'ingreso') return INCOME.map(c => ({value:c[0], label:c[0]}));
      if (s.type === 'deuda') return [
        ...DB.accounts.filter(a => a.kind === 'card').map(a => ({value:'card:' + a.id, label:a.name, group:'Tarjetas de crédito'})),
        {value:'loan', label:LOAN_DEBT, group:'Préstamos'},
        ...DB.otherDebts.map(n => ({value:'other:' + n, label:n, group:'Otras deudas'}))];
      return accOpts(NONCARD, false);
    },
    newKind: s => s.type === 'gasto' ? 'expcat' : s.type === 'deuda' ? 'debt' : null,
    newLabel: s => s.type === 'gasto' ? 'Otro (crear categoría nueva)…' : '+ Agregar otra deuda…',
    newInput: s => s.type === 'gasto' ? 'Nombre de la categoría nueva' : 'Nombre de la deuda',
    hint: s => { if (s.type === 'deuda') return 'Registra aquí el pago total, también cuando pagues una tarjeta de crédito; no registres ese pago como gasto. No se separan capital e intereses.'; const t = s.type === 'gasto' ? EXPENSE_BASE : s.type === 'ingreso' ? INCOME : []; const f = t.find(c => c[0] === s.cat); return f && f[1] ? (s.type === 'gasto' ? 'Ejemplos: ' : '') + f[1] + '.' : ''; }
  },
  goal: {
    vis: s => s.type === 'ahorro' || s.type === 'gasto' || (s.type === 'transf' && s.goalSource === 'si'),
    label: s => s.type === 'gasto' || s.type === 'transf' ? '¿De qué meta salió este dinero?' : '¿A qué meta de ahorro va destinado?',
    optional: s => s.type === 'gasto',
    options: () => DB.savingsGoals.map(n => ({value:n, label:n})),
    newKind: () => DB.savingsGoals.length < MAX_SAVINGS_GOALS ? 'savingGoal' : null,
    newLabel: () => 'Otra meta (crear nueva)…',
    newInput: () => 'Nombre de la meta nueva',
    hint: () => ''
  },
  empresa: {
    vis: s => s.type === 'ingreso' && s.cat === 'Salario',
    label: () => 'Nombre de la empresa',
    options: () => DB.companies.map(n => ({value:n, label:n})),
    newKind: () => 'company', newLabel: () => '+ Agregar empresa nueva…', newInput: () => 'Nombre de la empresa', hint: () => ''
  },
  account: {
    label: s => s.type === 'inversion' || s.type === 'ajuste' ? 'Cuenta o medio de pago' : !s.type ? '¿Con qué cuenta o medio se relaciona?' : s.type === 'pedirPrestado' ? '¿A qué cuenta entró el dinero?' : s.type === 'gasto' ? '¿Con qué pagaste?' : s.type === 'ingreso' ? '¿Dónde entró el dinero?' : '¿De qué cuenta sale el dinero?',
    vis: s => s.type === 'inversion' ? investmentMoneyOperation(s) : true,
    options: s => s.type === 'ajuste' ? adjustmentAccountOptions() : s.type === 'gasto' ? accOpts(ALLKINDS, true) : accOpts(NONCARD, false),
    newKind: () => null, hint: s => s.account === 'loan' ? 'Este gasto no sale de ninguna de tus cuentas.' : ''
  },
  loanSource: {
    vis: s => s.type === 'pedirPrestado',
    label: () => 'Tipo de préstamo',
    options: () => [{value:'creditCard', label:'Tarjeta de crédito'}, {value:'personal', label:'Préstamo de una persona'}],
    newKind: () => null, hint: () => ''
  },
  loanCard: {
    vis: s => s.type === 'pedirPrestado' && s.loanSource === 'creditCard',
    label: () => '¿Qué tarjeta de crédito?',
    options: () => DB.accounts.filter(a => a.kind === 'card').map(a => ({value:a.id, label:a.name})),
    newKind: () => null,
    hint: () => DB.accounts.some(a => a.kind === 'card') ? '' : 'Agrega una tarjeta de crédito en Configuración para poder seleccionarla.'
  },
  lender: {
    vis: s => (s.type === 'gasto' && s.account === 'loan') ||
      (s.type === 'pedirPrestado' && s.loanSource === 'personal') ||
      (s.type === 'ajuste' && adjustmentIsPersonalLoan(s.account)),
    label: () => '¿Quién te prestó?',
    options: () => DB.persons.map(n => ({value:n, label:n})),
    newKind: () => 'person', newLabel: () => '+ Agregar persona nueva…', newInput: () => 'Nombre de la persona', hint: () => ''
  },
  person: {
    vis: s => s.type === 'gasto' || s.type === 'prestamo' || (s.type === 'ingreso' && (s.cat === 'Regalos' || s.cat === 'Devolución de préstamo')) || (s.type === 'deuda' && s.cat === 'loan'),
    label: s => s.type === 'gasto' ? '¿Para quién fue el gasto?' : s.type === 'prestamo' ? '¿A quién le prestaste?' : s.type === 'deuda' ? '¿A quién le estás pagando?' : s.cat === 'Regalos' ? '¿Quién te lo dio?' : '¿Quién te devolvió el dinero?',
    options: s => {
      if (s.type === 'gasto') return FOR_WHOM.map(v => ({value:v, label:v}));
      if (s.type === 'deuda'){
        const L = lenders(), first = DB.persons.filter(p => L.includes(p)), rest = DB.persons.filter(p => !L.includes(p));
        return [...first.map(p => ({value:p, label:p, group:'Personas que te han prestado'})), ...rest.map(p => ({value:p, label:p, group:first.length ? 'Otras personas' : undefined}))];
      }
      return DB.persons.map(n => ({value:n, label:n}));
    },
    newKind: s => s.type === 'gasto' ? null : 'person', newLabel: () => '+ Agregar persona nueva…', newInput: () => 'Nombre de la persona', hint: () => ''
  },
  currency: {
    vis: s => s.type === 'inversion' ? investmentMoneyOperation(s) : true,
    label: () => 'Moneda',
    options: () => DB.currencies.map(n => ({value:n, label:n})),
    newKind: () => 'currency', newLabel: () => 'Otra…', newInput: () => 'Escribe la moneda (por ejemplo, EUR)', hint: () => '', noPlaceholder: true
  }
};
const PORDER = ['investmentType','project','operation','animal','cat','goal','empresa','account','loanSource','loanCard','lender','person','currency'];
const resetVal = k => k === 'currency' ? 'COP' : '';

function sanitize(){
  if (S.type === 'ajuste'){
    S.currency = 'COP'; S.rate = ''; S.time = '';
    const calculation = adjustmentCalculation(S);
    S.amount = calculation ? fromScaled(calculation.amount, 2, false) : '';
    S.cashEffect = calculation ? calculation.effect : '';
  }
  else if (!S.time) S.time = nowStr();
  if (S.type !== 'ajuste'){ S.cashEffect = ''; S.actualValue = ''; S.excelValue = ''; }
  if (S.type !== 'transf') S.goalSource = '';
  if (S.type !== 'inversion'){
    S.investmentType = '';
    S.project = '';
    S.operation = '';
  }
  if (S.investmentType && !INVESTMENT_TYPES.includes(S.investmentType)){
    S.investmentType = '';
    S.project = '';
    S.operation = '';
  }
  if (S.project && S.project !== '__new__'){
    const p = DB.investmentProjects.find(x => x.id === S.project);
    if (!p || p.type !== S.investmentType) S.project = '';
  }
  if (S.operation && !(INVESTMENT_OPERATIONS[S.investmentType] || []).includes(S.operation)) S.operation = '';
  const cash = investmentCashEffect(S);
  if (S.type === 'inversion' && (cash === 'Sin movimiento de caja' || cash === '')){
    S.amount = '';
    S.account = '';
  }
  if (S.operation !== 'Actualización de valor'){
    S.estimatedValue = '';
    S.estimatedCurrency = 'COP';
    S.estimatedRate = '';
  }
  if (!investmentPurchaseOperation(S)) S.expectedAnnualReturn = '';
  if (S.operation !== 'Pérdida'){
    S.lossValue = '';
    S.lossCurrency = 'COP';
    S.lossRate = '';
  }
  const cardPayment = S.type === 'gasto' && !!accOf(S.account) && accOf(S.account).kind === 'card';
  const loanExpense = S.type === 'gasto' && S.account === 'loan';
  const borrowedLoan = S.type === 'pedirPrestado';
  if (!cardPayment && !borrowedLoan) S.interest = '';
  if (!cardPayment && !loanExpense && !borrowedLoan) S.installments = '';
  const personalLoan = (S.type === 'gasto' && S.account === 'loan') || (S.type === 'deuda' && S.cat === 'loan') || (S.type === 'pedirPrestado' && S.loanSource === 'personal');
  if (!personalLoan) S.firstInstallmentDate = '';
  for (const k of PORDER){
    const d = P[k];
    if (!d.vis(S)){ S[k] = resetVal(k); continue; }
    if (S[k] === '__new__' && d.newKind(S)) continue;
    if (S[k] && !d.options(S).some(o => o.value === S[k])) S[k] = resetVal(k);
  }
  if (S.currency === 'COP') S.rate = '';
  if (S.type !== 'gasto'){ S.need = ''; S.fixvar = ''; }
}

/* ---------- cálculo y fila ---------- */
const MAX_AMOUNT = '999999999.99';
const MAX_RATE = '9999.9999';
const reAmount = /^(\d+(\.\d{1,2})?|\.\d{1,2})$/;
const reRate = /^(\d+(\.\d{1,4})?|\.\d{1,4})$/;
function adjustmentCalculation(s){
  if (s.type !== 'ajuste' || !s.account || !reAmount.test(s.actualValue) || !reAmount.test(s.excelValue)) return null;
  const actual = toScaled(s.actualValue, 2);
  const spreadsheet = toScaled(s.excelValue, 2);
  const difference = adjustmentIsLiability(s.account) ? spreadsheet - actual : actual - spreadsheet;
  return {
    amount: difference < 0n ? -difference : difference,
    effect: difference > 0n ? 'Entrada' : difference < 0n ? 'Salida' : ''
  };
}
function copOf(s){
  if (!reAmount.test(s.amount)) return null;
  const cents = toScaled(s.amount, 2);
  if (s.currency === 'COP') return cents;
  if (!reRate.test(s.rate)) return null;
  return (cents * toScaled(s.rate, 4) + 5000n) / 10000n;
}
function catLabel(s){
  if (!s.cat || s.type === 'prestamo') return '';
  if (s.type === 'transf' || s.type === 'ahorro') return accName(s.cat);
  if (s.type === 'deuda'){
    if (s.cat === 'loan') return LOAN_DEBT;
    if (s.cat.startsWith('card:')) return accName(s.cat.slice(5));
    return s.cat.slice(6);
  }
  return s.cat;
}
function buildRow(s, id, registrado){
  const invNoMoney = s.type === 'inversion' && !investmentMoneyOperation(s);
  const cop = invNoMoney ? null : copOf(s);
  const estimatedCop = reAmount.test(s.estimatedValue) ? (s.estimatedCurrency === 'COP'
    ? toScaled(s.estimatedValue, 2)
    : (reRate.test(s.estimatedRate) ? (toScaled(s.estimatedValue, 2) * toScaled(s.estimatedRate, 4) + 5000n) / 10000n : null)) : null;
  const lossCop = s.operation === 'Pérdida' && reAmount.test(s.lossValue)
    ? (s.lossCurrency === 'COP' ? toScaled(s.lossValue, 2) : (reRate.test(s.lossRate) ? (toScaled(s.lossValue, 2) * toScaled(s.lossRate, 4) + 5000n) / 10000n : null))
    : null;
  const project = s.type === 'inversion' ? DB.investmentProjects.find(p => p.id === s.project) : null;
  const quantityUnit = s.type !== 'inversion' ? '' : s.investmentType === 'Ganado' ? 'cabezas' : s.investmentType === 'Cultivo' ? s.productionUnit : s.investmentType === 'Cripto' ? 'unidades' : s.investmentType === 'Acción' ? 'acciones' : s.investmentType === 'ETF' ? 'participaciones' : '';
  return {
    id, fecha:s.date, hora:s.time, franja:franja(s.time), tipo:TYPES[s.type],
    categoria:catLabel(s), meta:s.type === 'ahorro' || s.type === 'gasto' || (s.type === 'transf' && s.goalSource === 'si') ? s.goal : '', empresa:s.empresa || '', cuenta:s.type === 'ajuste' ? adjustmentAccountName(s.account) : accName(s.account),
    quien:s.lender || '', persona:s.person || '', clasificacion:s.type === 'pedirPrestado' || (s.type === 'ajuste' && adjustmentIsLiability(s.account)) ? 'DEUDAS' : accountClassification(s.account),
    origenPrestamo:s.type === 'pedirPrestado' ? s.loanSource === 'creditCard' ? accName(s.loanCard) : 'Préstamo' : '',
    monto:invNoMoney || !s.amount ? '' : fromScaled(toScaled(s.amount, 2), 2, false), moneda:invNoMoney ? '' : s.currency,
    tasa:invNoMoney || !s.amount ? '' : (s.currency === 'COP' ? '1' : fromScaled(toScaled(s.rate, 4), 4, true)),
    montoCop:cop == null ? '' : fromScaled(cop, 2, false),
    deseo:s.type === 'gasto' ? (s.need === 'no' ? 'Necesidad' : 'Deseo') : '',
    fijo:s.type === 'gasto' ? (s.fixvar === 'fijo' ? 'Fijo' : 'Variable') : '',
    intereses:s.interest ? (s.interest === 'si' ? 'Sí' : 'No') : '',
    cuotas:s.installments || '',
    primeraCuota:s.firstInstallmentDate || '',
    tipoInversion:s.type === 'inversion' ? s.investmentType : '',
    proyecto:s.type === 'inversion' ? (project ? project.name : '') : '',
    operacion:s.type === 'inversion' ? s.operation : '',
    efectoCaja:s.type === 'inversion' ? investmentCashEffect(s) : s.type === 'ajuste' ? s.cashEffect : '',
    valorActual:s.type === 'ajuste' ? fromScaled(toScaled(s.actualValue, 2), 2, false) : '',
    valorEnExcel:s.type === 'ajuste' ? fromScaled(toScaled(s.excelValue, 2), 2, false) : '',
    cantidad:s.type === 'inversion' ? s.quantity : '',
    unidadCantidad:quantityUnit,
    tipoAnimal:s.type === 'inversion' ? s.animal : '',
    detalleCosto:s.type === 'inversion' ? s.costDetail : '',
    area:s.type === 'inversion' ? s.area : '',
    unidadArea:s.type === 'inversion' ? s.areaUnit : '',
    valorEstimado:s.type === 'inversion' && s.operation === 'Actualización de valor' ? s.estimatedValue : '',
    monedaValorEstimado:s.type === 'inversion' && s.operation === 'Actualización de valor' ? s.estimatedCurrency : '',
    tasaValorEstimado:s.type === 'inversion' && s.operation === 'Actualización de valor' && s.estimatedCurrency !== 'COP' ? s.estimatedRate : '',
    valorEstimadoCop:s.type === 'inversion' && s.operation === 'Actualización de valor' && estimatedCop != null ? fromScaled(estimatedCop, 2, false) : '',
    valorPerdida:s.type === 'inversion' && s.operation === 'Pérdida' ? s.lossValue : '',
    monedaValorPerdida:s.type === 'inversion' && s.operation === 'Pérdida' ? s.lossCurrency : '',
    tasaValorPerdida:s.type === 'inversion' && s.operation === 'Pérdida' && s.lossCurrency !== 'COP' ? s.lossRate : '',
    valorPerdidaCop:s.type === 'inversion' && s.operation === 'Pérdida' && lossCop != null ? fromScaled(lossCop, 2, false) : '',
    expectativaAnual:investmentPurchaseOperation(s) && reRate.test(s.expectedAnnualReturn) ? fromScaled(toScaled(s.expectedAnnualReturn, 4), 4, true) : '',
    nota:s.note.trim(), registrado
  };
}
const COLS = [
  ['id','ID'],['fecha','Fecha'],['hora','Hora'],['franja','Franja del día'],['tipo','Tipo de movimiento'],
  ['categoria','Categoría'],['empresa','Empresa'],['cuenta','Cuenta o medio de pago'],['quien','Quién me prestó'],
  ['persona','Persona relacionada / Para quién'],['monto','Monto'],['moneda','Moneda'],['tasa','Tasa de cambio'],
  ['montoCop','Monto en COP'],['deseo','Deseo o necesidad'],['fijo','Fijo o variable'],['nota','Nota'],['registrado','Fecha y hora de registro'],['meta','Meta de ahorro'],['clasificacion','Clasificación (Disponible/Deudas)'],['intereses','¿Aplica intereses?'],['cuotas','Número de cuotas'],['primeraCuota','Fecha de la primera cuota acordada'],
  ['tipoInversion','Tipo de inversión'],['proyecto','Proyecto'],['operacion','Operación'],['efectoCaja','Efecto en caja'],['cantidad','Cantidad'],['unidadCantidad','Unidad de cantidad'],['tipoAnimal','Tipo de animal'],['detalleCosto','Detalle del costo'],['area','Área'],['unidadArea','Unidad de área'],['valorEstimado','Valor estimado actualizado'],['monedaValorEstimado','Moneda del valor estimado'],['tasaValorEstimado','Tasa de cambio del valor estimado'],  ['valorEstimadoCop','Valor estimado en COP'],['valorPerdida','Valor monetario de la pérdida'],['monedaValorPerdida','Moneda del valor de la pérdida'],['tasaValorPerdida','Tasa de cambio del valor de la pérdida'],['valorPerdidaCop','Valor de la pérdida en COP'],['origenPrestamo','Origen del préstamo'],['valorActual','Valor actual'],['valorEnExcel','Valor en el Excel'],['expectativaAnual','Expectativa anual (%)']
];
function columnLetter(number){
  let n = number, out = '';
  while (n > 0){ n--; out = String.fromCharCode(65 + (n % 26)) + out; n = Math.floor(n / 26); }
  return out;
}
const SHEET_LAST_COL = columnLetter(COLS.length);
function summaryPairs(r){
  const out = [];
  for (const [k, label] of COLS){
    if (k === 'meta' || k === 'clasificacion') continue;
    if (k === 'id' && !r.id) continue;
    let v = r[k];
    if (v === '' || v == null) continue;
    if (k === 'monto') v = fmtNum(v) + ' ' + r.moneda;
    if (k === 'montoCop') v = fmtNum(v) + ' COP';
    if (k === 'valorActual' || k === 'valorEnExcel') v = fmtNum(v) + ' COP';
    if (k === 'tasa' || k === 'expectativaAnual') v = fmtNum(v) + (k === 'expectativaAnual' ? '%' : '');
    if (k === 'moneda' ) continue;
    out.push([label, v]);
    if (k === 'categoria' && r.meta) out.push(['Meta de ahorro', r.meta]);
  }
  return out;
}
function fillDl(dl, r){
  dl.replaceChildren();
  for (const [a, b] of summaryPairs(r)) dl.append(h('dt', {text:a}), h('dd', {text:b}));
}

/* ---------- construcción del formulario ---------- */
const form = $('#form');
const blocks = {};   // key -> {wrap, err, ctls}
function mkField(key, labelNode, ctlEls, extra){
  const err = h('p', {class:'field-error', id:'e-' + key});
  const wrap = h('div', {class:'field'}, labelNode, extra, err);
  blocks[key] = {wrap, err, ctls:ctlEls};
  return wrap;
}
function onField(fn){ return e => { fn(e); note_clear(); update(); }; }
function note_clear(){}

/* Q1 fecha / Q2 hora */
const inDate = h('input', {id:'f-date', type:'date', class:'input', 'aria-describedby':'e-date'});
inDate.addEventListener('focus', () => { inDate.max = todayStr(); });
inDate.addEventListener('input', () => { S.date = inDate.value; update(); });
const inTime = h('input', {id:'f-time', type:'time', step:'1', class:'input clock-source', 'aria-describedby':'e-time', 'aria-hidden':'true', tabindex:'-1'});
inTime.addEventListener('input', () => { S.time = inTime.value; update(); });
let clockStep = 'hour', clockHour = 10, clockMinute = 30, clockPeriod = 'AM';
const franjaOut = h('span', {class:'derived', 'aria-live':'polite'});
const btnNow = h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'Usar hora actual', onclick:() => { S.time = nowStr(); update(); }});
const clockTrigger = h('button', {id:'clockTrigger', type:'button', class:'clock-trigger', 'aria-haspopup':'dialog', 'aria-expanded':'false', 'aria-describedby':'e-time', onclick:() => openClock()});
const clockFace = h('div', {id:'clockFace', class:'clock-face', role:'group', 'aria-label':'Carátula circular del reloj'});
const clockHourTab = h('button', {id:'clockHourTab', type:'button', class:'clock-stage-tab', text:'1. Hora', onclick:() => setClockStep('hour')});
const clockMinuteTab = h('button', {id:'clockMinuteTab', type:'button', class:'clock-stage-tab', text:'2. Minutos', onclick:() => setClockStep('minute')});
const clockMinuteInput = h('input', {id:'clockMinuteInput', type:'number', min:'0', max:'59', step:'1', inputmode:'numeric', class:'input minute-input', 'aria-label':'Minutos, de 00 a 59'});
const clockAM = h('button', {id:'clockAM', type:'button', class:'clock-period', text:'AM', 'aria-pressed':'true', onclick:() => setClockPeriod('AM')});
const clockPM = h('button', {id:'clockPM', type:'button', class:'clock-period', text:'PM', 'aria-pressed':'false', onclick:() => setClockPeriod('PM')});
const clockUseNow = h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'Usar hora actual', onclick:() => { const d = new Date(); setClockValues(d.getHours(), d.getMinutes()); commitClock(); }});
const clockApply = h('button', {id:'clockApply', type:'button', class:'btn btn-primary btn-sm', text:'Listo', onclick:() => commitClock()});
const clockPopover = h('div', {id:'clockPopover', class:'clock-popover', role:'dialog', 'aria-labelledby':'clockTitle', hidden:true},
  h('div', {class:'clock-header'}, h('div', {}, h('span', {class:'theme-kicker', text:'Selector de hora'}), h('h3', {id:'clockTitle', text:'Elige la hora'})), h('div', {class:'clock-periods'}, clockAM, clockPM)),
  h('div', {class:'clock-stage-tabs'}, clockHourTab, clockMinuteTab), clockFace,
  h('div', {class:'minute-entry'}, h('label', {for:'clockMinuteInput', text:'Minutos exactos (00–59)'}), clockMinuteInput, h('p', {class:'help', text:'También puedes tocar los minutos en el reloj, en intervalos de 5.'})),
  h('div', {class:'clock-footer'}, clockUseNow, clockApply));
clockMinuteInput.addEventListener('input', () => { const n = Number(clockMinuteInput.value); if (clockMinuteInput.value !== '' && Number.isInteger(n) && n >= 0 && n <= 59) { clockMinute = n; drawClockFace(); } });
clockPopover.addEventListener('keydown', e => { if (e.key === 'Escape') { clockPopover.hidden = true; clockTrigger.setAttribute('aria-expanded','false'); clockTrigger.focus(); } });
document.addEventListener('click', e => { if (!clockPopover.hidden && !clockPopover.contains(e.target) && !clockTrigger.contains(e.target)) { clockPopover.hidden = true; clockTrigger.setAttribute('aria-expanded','false'); } });
const dateLabel = h('label', {for:'f-date', text:'Fecha del movimiento'});
const fDate = mkField('date', dateLabel, [inDate], h('div', {}, inDate, h('p', {class:'help', text:'No se permiten fechas futuras.'})));
const fTime = mkField('time', h('label', {for:'clockTrigger', text:'Hora'}), [clockTrigger, inTime], h('div', {class:'clock-container'}, inTime, h('div', {class:'clock-row'}, clockTrigger, franjaOut, btnNow), clockPopover));
form.append(h('div', {class:'row'}, fDate, fTime));
function displayClock(value){if(!value)return 'Elige una hora';const parts=value.split(':');const h24=Number(parts[0]),m=Number(parts[1]);return pad(h24%12||12)+':'+pad(m)+' '+(h24>=12?'PM':'AM');}
function setClockValues(hour24, minute){clockHour=hour24%12||12;clockMinute=minute;clockPeriod=hour24>=12?'PM':'AM';}
function setClockStep(step){clockStep=step;$('#clockTitle').textContent=step==='hour'?'Paso 1 · Elige la hora':'Paso 2 · Elige los minutos';clockHourTab.setAttribute('aria-pressed',String(step==='hour'));clockMinuteTab.setAttribute('aria-pressed',String(step==='minute'));clockMinuteInput.value=pad(clockMinute);drawClockFace();}
function setClockPeriod(period){clockPeriod=period;clockAM.setAttribute('aria-pressed',String(period==='AM'));clockPM.setAttribute('aria-pressed',String(period==='PM'));drawClockFace();}
function drawClockFace(){clockFace.replaceChildren();const center=h('div',{class:'clock-center','aria-live':'polite'},pad(clockHour)+':'+pad(clockMinute),h('small',{text:clockPeriod}));clockFace.append(center);const isHour=clockStep==='hour';const values=isHour?[12,1,2,3,4,5,6,7,8,9,10,11]:Array.from({length:12},(_,i)=>i*5);const diameter=clockFace.clientWidth||216,mid=diameter/2,radius=diameter*.385;values.forEach((value,index)=>{const angle=(index*30-90)*Math.PI/180;const button=h('button',{type:'button',class:'clock-point','aria-pressed':String(isHour?clockHour===value:clockMinute===value),text:isHour?String(value):pad(value),'aria-label':isHour?'Hora '+value:'Minuto '+pad(value),style:'left:'+(mid+Math.cos(angle)*radius)+'px;top:'+(mid+Math.sin(angle)*radius)+'px',onclick:(e)=>{e.stopPropagation();if(isHour){clockHour=value;setClockStep('minute');}else{clockMinute=value;clockMinuteInput.value=pad(value);drawClockFace();}}});clockFace.append(button);});}
function openClock(){const parts=(S.time||'10:30:00').split(':');setClockValues(Number(parts[0]||10),Number(parts[1]||30));clockMinuteInput.value=pad(clockMinute);clockAM.setAttribute('aria-pressed',String(clockPeriod==='AM'));clockPM.setAttribute('aria-pressed',String(clockPeriod==='PM'));clockPopover.hidden=false;clockTrigger.setAttribute('aria-expanded','true');setClockStep('hour');}
function commitClock(){if(clockMinuteInput.value!==''&&Number.isInteger(Number(clockMinuteInput.value))&&Number(clockMinuteInput.value)>=0&&Number(clockMinuteInput.value)<=59)clockMinute=Number(clockMinuteInput.value);const hour24=(clockHour%12)+(clockPeriod==='PM'?12:0);S.time=pad(hour24)+':'+pad(clockMinute)+':00';inTime.value=S.time;clockPopover.hidden=true;clockTrigger.setAttribute('aria-expanded','false');update();}

/* Q3 tipo */
const selType = h('select', {id:'f-type', class:'input', 'aria-describedby':'e-type'},
  h('option', {value:'', text:'Selecciona…', disabled:true, selected:true}),
  TYPE_ORDER.map(k => h('option', {value:k, text:TYPES[k]})));
selType.addEventListener('change', () => {
  if (S.type !== selType.value){ S.goal = ''; S.goalSource = ''; }
  if (S.type !== selType.value && (S.type === 'ajuste' || selType.value === 'ajuste')){
    S.amount = ''; S.actualValue = ''; S.excelValue = ''; S.cashEffect = '';
  }
  if (S.type !== selType.value) S.time = selType.value === 'ajuste' ? '' : (S.time || nowStr());
  if (S.type !== selType.value && selType.value !== 'inversion'){
    S.investmentType = ''; S.project = ''; S.operation = '';
  }
  S.type = selType.value;
  update();
});
form.append(mkField('type', h('label', {for:'f-type', text:'Tipo de movimiento'}), [selType], selType));

/* pickers */
const pk = {};
function fillSelect(sel, def, opts, withNew){
  sel.replaceChildren();
  if (!def.noPlaceholder) sel.append(h('option', {value:'', text:'Selecciona…'}));
  const groups = {};
  for (const o of opts){
    const opt = h('option', {value:o.value, text:o.label});
    if (o.group){ (groups[o.group] = groups[o.group] || h('optgroup', {label:o.group})).append(opt); if (!groups[o.group].parentNode) sel.append(groups[o.group]); }
    else sel.append(opt);
  }
  if (withNew) sel.append(h('option', {value:'__new__', text:def.newLabel(S)}));
}
function buildPicker(key){
  const def = P[key];
  const sel = h('select', {id:'f-' + key, class:'input', 'aria-describedby':'e-' + key});
  const lab = h('label', {for:'f-' + key});
  const hint = h('p', {class:'help'});
  const note = h('p', {class:'help', role:'status', 'aria-live':'polite'});
  const widget = addWidget((item, text) => { S[key] = item.value; note.textContent = text; update(); });
  widget.el.hidden = true;
  const extra = h('div', {}, sel, hint, note, widget.el);
  const wrap = mkField(key, lab, [sel], extra);
  let lastSig = '';
  sel.addEventListener('change', () => {
    S[key] = sel.value; note.textContent = '';
    if (key === 'investmentType'){
      S.project = '';
      S.operation = '';
    }
    if (key === 'investmentType' || key === 'operation'){
      S.quantity = '';
      S.expectedAnnualReturn = '';
    }
    if (key === 'operation'){
      S.animal = ''; S.productionUnit = ''; S.costDetail = ''; S.area = ''; S.areaUnit = '';
      S.estimatedValue = ''; S.estimatedCurrency = 'COP'; S.estimatedRate = '';
    }
    if (key === 'project' && S.project === '__new__'){
      widget.configure('investmentProject', 'Nombre del proyecto', () => ({investmentType:S.investmentType}));
      widget.reset();
      widget.el.hidden = false;
    }
    if (S[key] !== '__new__') widget.reset();
    update();
    if (S[key] === '__new__') widget.input.focus();
  });
  pk[key] = {
    wrap,
    refresh(){
      const v = def.vis(S);
      wrap.hidden = !v;
      if (!v){ widget.reset(); note.textContent = ''; lastSig = ''; return; }
      lab.textContent = def.label(S);
      const opts = def.options(S), nk = def.newKind(S);
      const sig = JSON.stringify([opts, nk, nk ? def.newLabel(S) : '']);
      if (sig !== lastSig){ fillSelect(sel, def, opts, !!nk); lastSig = sig; }
      sel.value = S[key] || '';
      const isNew = S[key] === '__new__' && !!nk;
      widget.el.hidden = !isNew;
      if (isNew) widget.configure(nk, def.newInput(S), nk === 'investmentProject' ? () => ({investmentType:S.investmentType}) : null);
      hint.textContent = def.hint(S);
      hint.hidden = !hint.textContent;
      if (def.optional && def.optional(S)) lab.append(h('span', {class:'opt', text:'(opcional)'}));
    }
  };
  return wrap;
}
const rGoalSource = buildRadios('goalSource', '¿Este dinero sale de una meta de ahorro? (opcional)', [['si','Sí'],['no','No']], 'goalSource');
form.append(buildPicker('investmentType'), buildPicker('project'), buildPicker('operation'), buildPicker('cat'), rGoalSource.fs, buildPicker('goal'), buildPicker('empresa'), buildPicker('account'), buildPicker('loanSource'), buildPicker('loanCard'), buildPicker('lender'), buildPicker('person'));

/* Q8 monto, Q9 moneda, Q10 tasa */
const inAmount = h('input', {id:'f-amount', type:'number', min:'0', max:MAX_AMOUNT, step:'0.01', class:'input', inputmode:'decimal', 'aria-describedby':'e-amount'});
inAmount.addEventListener('input', () => { S.amount = inAmount.value; update(); });
const amountLabel = h('label', {for:'f-amount', text:'Monto'});
const amountHelp = h('p', {class:'help', text:'Mayor que cero, hasta 2 decimales. Máximo 999.999.999,99.'});
const fAmount = mkField('amount', amountLabel, [inAmount], h('div', {}, inAmount, amountHelp));
const inActualValue = h('input', {id:'f-actualValue', type:'number', min:'0', max:MAX_AMOUNT, step:'0.01', class:'input', inputmode:'decimal', 'aria-describedby':'e-actualValue'});
inActualValue.addEventListener('input', () => { S.actualValue = inActualValue.value; update(); });
const fActualValue = mkField('actualValue', h('label', {for:'f-actualValue', text:'Valor actual (COP)'}), [inActualValue], h('div', {}, inActualValue));
const inExcelValue = h('input', {id:'f-excelValue', type:'number', min:'0', max:MAX_AMOUNT, step:'0.01', class:'input', inputmode:'decimal', 'aria-describedby':'e-excelValue'});
inExcelValue.addEventListener('input', () => { S.excelValue = inExcelValue.value; update(); });
const fExcelValue = mkField('excelValue', h('label', {for:'f-excelValue', text:'Valor en el Excel (COP)'}), [inExcelValue], h('div', {}, inExcelValue));
const adjustmentOut = h('p', {class:'help', role:'status', 'aria-live':'polite'});
const inRate = h('input', {id:'f-rate', type:'number', min:'0', max:MAX_RATE, step:'0.0001', class:'input', inputmode:'decimal', 'aria-describedby':'e-rate'});
inRate.addEventListener('input', () => { S.rate = inRate.value; update(); });
const copOut = h('p', {class:'help', role:'status', 'aria-live':'polite'});
const fRate = mkField('rate', h('label', {for:'f-rate', text:'¿Cuánto es la tasa de cambio?'}), [inRate], h('div', {}, inRate, h('p', {class:'help', text:'Pesos colombianos (COP) por 1 unidad de la moneda. Hasta 4 decimales; máximo 9.999,9999.'})));
form.append(h('div', {class:'row'}, fAmount, buildPicker('currency'), fRate));
form.append(copOut);
form.append(h('div', {class:'row'}, fActualValue, fExcelValue), adjustmentOut);

const inQuantity = h('input', {id:'f-quantity', type:'number', min:'0', step:'0.0001', class:'input', inputmode:'decimal', 'aria-describedby':'e-quantity'});
inQuantity.addEventListener('input', () => { S.quantity = inQuantity.value; update(); });
const fQuantity = mkField('quantity', h('label', {for:'f-quantity', text:'Cantidad'}), [inQuantity], h('div', {}, inQuantity));

const fAnimal = buildPicker('animal');

const inProductionUnit = h('input', {id:'f-productionUnit', type:'text', class:'input', maxlength:'40', 'aria-describedby':'e-productionUnit'});
inProductionUnit.addEventListener('input', () => { S.productionUnit = inProductionUnit.value; update(); });
const fProductionUnit = mkField('productionUnit', h('label', {for:'f-productionUnit', text:'Unidad de producción'}), [inProductionUnit], h('div', {}, inProductionUnit, h('p', {class:'help', text:'Ejemplos: kilogramos, toneladas, sacos o litros.'})));

const inCostDetail = h('input', {id:'f-costDetail', type:'text', class:'input', maxlength:'200', 'aria-describedby':'e-costDetail'});
inCostDetail.addEventListener('input', () => { S.costDetail = inCostDetail.value; update(); });
const fCostDetail = mkField('costDetail', h('label', {for:'f-costDetail', text:'Detalle del costo'}), [inCostDetail], h('div', {}, inCostDetail));

const inArea = h('input', {id:'f-area', type:'number', min:'0', step:'0.0001', class:'input', inputmode:'decimal', 'aria-describedby':'e-area'});
inArea.addEventListener('input', () => { S.area = inArea.value; update(); });
const fArea = mkField('area', h('label', {for:'f-area', text:'Área'}), [inArea], h('div', {}, inArea));

const selAreaUnit = h('select', {id:'f-areaUnit', class:'input', 'aria-describedby':'e-areaUnit'},
  h('option', {value:'', text:'Selecciona…'}),
  h('option', {value:'hectáreas', text:'Hectáreas'}),
  h('option', {value:'m²', text:'m²'}));
selAreaUnit.addEventListener('change', () => { S.areaUnit = selAreaUnit.value; update(); });
const fAreaUnit = mkField('areaUnit', h('label', {for:'f-areaUnit', text:'Unidad de área'}), [selAreaUnit], h('div', {}, selAreaUnit));

const inEstimatedValue = h('input', {id:'f-estimatedValue', type:'number', min:'0', step:'0.01', class:'input', inputmode:'decimal', 'aria-describedby':'e-estimatedValue'});
inEstimatedValue.addEventListener('input', () => { S.estimatedValue = inEstimatedValue.value; update(); });
const fEstimatedValue = mkField('estimatedValue', h('label', {for:'f-estimatedValue', text:'Valor estimado actualizado'}), [inEstimatedValue], h('div', {}, inEstimatedValue));

const selEstimatedCurrency = h('select', {id:'f-estimatedCurrency', class:'input', 'aria-describedby':'e-estimatedCurrency'},
  h('option', {value:'', text:'Selecciona…'}),
  DB.currencies.map(c => h('option', {value:c, text:c})));
selEstimatedCurrency.value = 'COP';
selEstimatedCurrency.addEventListener('change', () => { S.estimatedCurrency = selEstimatedCurrency.value; update(); });
const fEstimatedCurrency = mkField('estimatedCurrency', h('label', {for:'f-estimatedCurrency', text:'Moneda del valor estimado'}), [selEstimatedCurrency], h('div', {}, selEstimatedCurrency));

const inEstimatedRate = h('input', {id:'f-estimatedRate', type:'number', min:'0', step:'0.0001', class:'input', inputmode:'decimal', 'aria-describedby':'e-estimatedRate'});
inEstimatedRate.addEventListener('input', () => { S.estimatedRate = inEstimatedRate.value; update(); });
const fEstimatedRate = mkField('estimatedRate', h('label', {for:'f-estimatedRate', text:'Tasa de cambio del valor estimado'}), [inEstimatedRate], h('div', {}, inEstimatedRate));
const estimatedCopOut = h('p', {class:'help', role:'status', 'aria-live':'polite'});

const inLossValue = h('input', {id:'f-lossValue', type:'number', min:'0', step:'0.01', class:'input', inputmode:'decimal', 'aria-describedby':'e-lossValue'});
inLossValue.addEventListener('input', () => { S.lossValue = inLossValue.value; update(); });
const fLossValue = mkField('lossValue', h('label', {for:'f-lossValue'}, 'Valor monetario de la pérdida ', h('span', {class:'opt', text:'(opcional)'})), [inLossValue], h('div', {}, inLossValue));
const selLossCurrency = h('select', {id:'f-lossCurrency', class:'input', 'aria-describedby':'e-lossCurrency'},
  h('option', {value:'', text:'Selecciona…'}),
  DB.currencies.map(c => h('option', {value:c, text:c})));
selLossCurrency.value = 'COP';
selLossCurrency.addEventListener('change', () => { S.lossCurrency = selLossCurrency.value; update(); });
const fLossCurrency = mkField('lossCurrency', h('label', {for:'f-lossCurrency', text:'Moneda del valor de la pérdida'}), [selLossCurrency], h('div', {}, selLossCurrency));
const inLossRate = h('input', {id:'f-lossRate', type:'number', min:'0', step:'0.0001', class:'input', inputmode:'decimal', 'aria-describedby':'e-lossRate'});
inLossRate.addEventListener('input', () => { S.lossRate = inLossRate.value; update(); });
const fLossRate = mkField('lossRate', h('label', {for:'f-lossRate', text:'Tasa de cambio del valor de la pérdida'}), [inLossRate], h('div', {}, inLossRate));

const inExpectedAnnualReturn = h('input', {id:'f-expectedAnnualReturn', type:'number', min:'0', max:MAX_RATE, step:'0.0001', class:'input', inputmode:'decimal', 'aria-describedby':'e-expectedAnnualReturn'});
inExpectedAnnualReturn.addEventListener('input', () => { S.expectedAnnualReturn = inExpectedAnnualReturn.value; update(); });
const fExpectedAnnualReturn = mkField('expectedAnnualReturn', h('label', {for:'f-expectedAnnualReturn', text:'Expectativa de rendimiento anual (%)'}), [inExpectedAnnualReturn], h('div', {}, inExpectedAnnualReturn, h('p', {class:'help', text:'Registra la expectativa que tienes al momento de esta compra o aporte. Puede ser 0; hasta 4 decimales.'})));

form.append(h('div', {class:'row'}, fQuantity, fAnimal, fProductionUnit, fCostDetail), fExpectedAnnualReturn, h('div', {class:'row'}, fArea, fAreaUnit), h('div', {class:'row'}, fEstimatedValue, fEstimatedCurrency, fEstimatedRate), estimatedCopOut, h('div', {class:'row'}, fLossValue, fLossCurrency, fLossRate));

/* Q11 / Q12 radios */
function buildRadios(key, legend, opts, name){
  const err = h('p', {class:'field-error', id:'e-' + key});
  const inputs = opts.map(o => {
    const i = h('input', {type:'radio', name, value:o[0]});
    i.addEventListener('change', () => { S[key] = o[0]; update(); });
    return [i, h('label', {}, i, o[1])];
  });
  const fs = h('fieldset', {class:'field', 'aria-describedby':'e-' + key}, h('legend', {class:'type-field-label', text:legend}), h('div', {class:'radios'}, inputs.map(x => x[1])), err);
  blocks[key] = {wrap:fs, err, ctls:inputs.map(x => x[0])};
  return {fs, inputs};
}
const rNeed = buildRadios('need', '¿Podrías vivir sin esto 3 meses?', [['si','Sí'],['no','No']], 'need');
const needOut = h('span', {class:'derived'});
rNeed.fs.insertBefore(needOut, blocks.need.err);
const rFix = buildRadios('fixvar', 'Fijo o variable', [['fijo','Fijo'],['variable','Variable']], 'fixvar');
form.append(rNeed.fs, rFix.fs);

/* Preguntas de tarjeta de crédito */
const rInterest = buildRadios('interest', '¿Aplica intereses?', [['si','Sí'],['no','No']], 'interest');
const inInstallments = h('input', {id:'f-installments', type:'number', min:'1', max:'36', step:'1', inputmode:'numeric', class:'input', 'aria-describedby':'e-installments'});
inInstallments.addEventListener('input', () => { S.installments = inInstallments.value; update(); });
const installmentsLabel = h('label', {for:'f-installments', text:'Número de cuotas'});
const fInstallments = mkField('installments', installmentsLabel, [inInstallments], h('div', {}, inInstallments, h('p', {class:'help', text:'Entre 1 y 36 cuotas.'})));

const inFirstInstallmentDate = h('input', {id:'f-firstInstallmentDate', type:'date', class:'input', 'aria-describedby':'e-firstInstallmentDate'});
inFirstInstallmentDate.addEventListener('input', () => { S.firstInstallmentDate = inFirstInstallmentDate.value; update(); });
const fFirstInstallmentDate = mkField('firstInstallmentDate', h('label', {for:'f-firstInstallmentDate', text:'Fecha de la primera cuota acordada'}, h('span', {class:'opt', text:' (opcional)'})), [inFirstInstallmentDate], h('div', {}, inFirstInstallmentDate, h('p', {class:'help', text:'Completar para préstamos de una persona; dejar en blanco si es tarjeta de crédito.'})));
form.append(rInterest.fs, fInstallments, fFirstInstallmentDate);

/* Q13 nota */
const inNote = h('input', {id:'f-note', type:'text', class:'input', maxlength:'200', 'aria-describedby':'e-note'});
const noteCount = h('p', {class:'help'});
const noteOptional = h('span', {class:'opt', text:'(opcional)'});
const noteLabel = h('label', {for:'f-note'}, 'Nota ', noteOptional);
inNote.addEventListener('input', () => { S.note = inNote.value; update(); });
form.append(mkField('note', noteLabel, [inNote], h('div', {}, inNote, noteCount)));

const btnReview = h('button', {id:'btnReview', type:'button', class:'btn btn-primary', text:'Revisar y confirmar'});
const btnCancelEdit = h('button', {type:'button', class:'btn btn-secondary', text:'Cancelar edición', hidden:true, onclick:() => { cancelEdit(); }});
const btnClear = h('button', {type:'button', class:'btn btn-secondary', text:'Limpiar formulario', onclick:() => { resetForm(); }});
form.append(h('div', {class:'actions-bar'}, btnReview, btnCancelEdit, btnClear));
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input:not([type="radio"]):not([type="button"]):not([type="checkbox"])') && !e.target.closest('.newbox')) {
    e.preventDefault(); btnReview.click();
  }
});

/* ---------- validación ---------- */
const KEYORDER = ['date','time','type','investmentType','project','operation','cat','goal','empresa','account','loanSource','loanCard','lender','person','amount','currency','rate','actualValue','excelValue','expectedAnnualReturn','quantity','animal','productionUnit','costDetail','area','areaUnit','estimatedValue','estimatedCurrency','estimatedRate','lossValue','lossCurrency','lossRate','need','fixvar','interest','installments','firstInstallmentDate','note'];
function validate(){
  const e = {};
  const pending = 'Escribe el nombre nuevo y pulsa «Agregar», o elige otra opción.';
  const now = new Date();
  if (!S.date) e.date = 'Indica la fecha del movimiento.';
  else if (S.date > todayStr()) e.date = 'La fecha no puede ser futura: la app solo registra movimientos que ya ocurrieron.';
  if (S.type !== 'ajuste' && !S.time) e.time = 'Indica la hora.';
  else if (S.type !== 'ajuste' && S.time && S.date && !e.date){
    const [y, m, d] = S.date.split('-').map(Number), [hh, mm, ss=0] = S.time.split(':').map(Number);
    if (new Date(y, m-1, d, hh, mm, ss) > now) e.time = 'La hora no puede ser futura.';
  }
  if (!S.type) e.type = 'Selecciona el tipo de movimiento.';
  for (const k of PORDER){
    if (!S.type && k !== 'currency') continue;
    if (!P[k].vis(S)) continue;
    if (S[k] === '__new__') e[k] = pending;
    else if (!S[k] && !(P[k].optional && P[k].optional(S))) e[k] = 'Esta respuesta es obligatoria.';
  }
  if (S.type === 'inversion'){
    if (investmentPurchaseOperation(S)){
      if (inExpectedAnnualReturn.validity.badInput) e.expectedAnnualReturn = 'Formato inválido: escribe un porcentaje con hasta 4 decimales.';
      else if (!S.expectedAnnualReturn) e.expectedAnnualReturn = 'Indica la expectativa de rendimiento anual.';
      else if (!reRate.test(S.expectedAnnualReturn)) e.expectedAnnualReturn = 'Escribe un porcentaje válido con hasta 4 decimales.';
      else if (toScaled(S.expectedAnnualReturn, 4) > toScaled(MAX_RATE, 4)) e.expectedAnnualReturn = 'El porcentaje máximo permitido es 9.999,9999.';
    }
    const quantityNeeded = (
      (['Acción','ETF','Cripto'].includes(S.investmentType) && ['Compra','Venta'].includes(S.operation)) ||
      (S.investmentType === 'Ganado' && ['Compra o adquisición','Venta','Nacimiento','Mortalidad'].includes(S.operation)) ||
      (S.investmentType === 'Cultivo' && ['Cosecha','Pérdida','Venta'].includes(S.operation))
    );
    if (quantityNeeded){
      if (!S.quantity) e.quantity = 'Indica la cantidad.';
      else if (!reAmount.test(S.quantity) || toScaled(S.quantity, 2) <= 0n) e.quantity = 'La cantidad debe ser mayor que cero.';
    }
    if (S.investmentType === 'Ganado' && ['Compra o adquisición','Venta','Nacimiento','Mortalidad'].includes(S.operation)){
      if (!S.animal.trim()) e.animal = 'Indica el tipo de animal.';
    }
    if (S.investmentType === 'Cultivo' && ['Cosecha','Pérdida','Venta'].includes(S.operation)){
      if (!S.productionUnit.trim()) e.productionUnit = 'Indica la unidad de producción.';
    }
    if ((S.investmentType === 'Ganado' && S.operation === 'Costo asociado') || (S.investmentType === 'Cultivo' && S.operation === 'Costo de producción')){
      if (!S.costDetail.trim()) e.costDetail = 'Indica el detalle del costo.';
    }
    if (S.investmentType === 'Terreno' && ['Compra o adquisición','Actualización de valor'].includes(S.operation)){
      if (!S.area) e.area = 'Indica el área.';
      else if (!reAmount.test(S.area) || toScaled(S.area, 2) <= 0n) e.area = 'El área debe ser mayor que cero.';
      if (!S.areaUnit) e.areaUnit = 'Selecciona la unidad de área.';
    }
    if (S.operation === 'Actualización de valor'){
      if (!S.estimatedValue) e.estimatedValue = 'Indica el valor estimado actualizado.';
      else if (!reAmount.test(S.estimatedValue) || toScaled(S.estimatedValue, 2) <= 0n) e.estimatedValue = 'El valor estimado debe ser mayor que cero.';
      if (!S.estimatedCurrency) e.estimatedCurrency = 'Selecciona la moneda del valor estimado.';
      if (S.estimatedCurrency !== 'COP'){
        if (!S.estimatedRate) e.estimatedRate = 'Indica la tasa de cambio.';
        else if (!reRate.test(S.estimatedRate) || toScaled(S.estimatedRate, 4) <= 0n) e.estimatedRate = 'La tasa debe ser mayor que cero.';
      }
    }
    if (S.operation === 'Pérdida' && S.lossValue){
      if (!reAmount.test(S.lossValue) || toScaled(S.lossValue, 2) <= 0n) e.lossValue = 'El valor monetario debe ser mayor que cero.';
      if (!S.lossCurrency) e.lossCurrency = 'Selecciona la moneda del valor de la pérdida.';
      if (S.lossCurrency !== 'COP'){
        if (!S.lossRate) e.lossRate = 'Indica la tasa de cambio.';
        else if (!reRate.test(S.lossRate) || toScaled(S.lossRate, 4) <= 0n) e.lossRate = 'La tasa debe ser mayor que cero.';
      }
    }
  }
  if ((S.type === 'transf' || S.type === 'ahorro') && S.account && S.cat && S.account === S.cat){
    e.account = 'La cuenta de origen no puede ser la misma que la de destino.';
    e.cat = 'El destino no puede ser la misma cuenta de origen.';
  }
  const needsMoney = S.type === 'ajuste' ? false : S.type !== 'inversion' || investmentMoneyOperation(S);
  if (needsMoney){
    if (inAmount.validity.badInput) e.amount = 'Formato de monto inválido: escribe solo números, con hasta 2 decimales.';
    else if (!S.amount) e.amount = 'Indica el monto.';
    else if (!reAmount.test(S.amount)) e.amount = 'Formato de monto inválido: escribe solo números, con hasta 2 decimales.';
    else if (toScaled(S.amount, 2) <= 0n) e.amount = 'El monto debe ser mayor que cero.';
    else if (toScaled(S.amount, 2) > toScaled(MAX_AMOUNT, 2)) e.amount = 'El monto máximo permitido es 999.999.999,99.';
  }
  if (S.type === 'ajuste'){
    const values = [
      ['actualValue', S.actualValue, inActualValue, 'Valor actual'],
      ['excelValue', S.excelValue, inExcelValue, 'Valor en el Excel']
    ];
    for (const [key, value, input, label] of values){
      if (input.validity.badInput) e[key] = label + ': escribe un monto válido con hasta 2 decimales.';
      else if (value === '') e[key] = 'Indica el ' + label.toLowerCase() + '.';
      else if (!reAmount.test(value)) e[key] = label + ': escribe solo números, con hasta 2 decimales.';
      else if (toScaled(value, 2) > toScaled(MAX_AMOUNT, 2)) e[key] = 'El monto máximo permitido es 999.999.999,99.';
    }
    const calculation = adjustmentCalculation(S);
    if (calculation && calculation.amount === 0n) e.excelValue = 'Los saldos coinciden; no hay diferencia que ajustar.';
  }
  if (needsMoney && S.currency !== 'COP'){
    if (inRate.validity.badInput) e.rate = 'Formato de tasa inválido: escribe solo números, con hasta 4 decimales.';
    else if (!S.rate) e.rate = 'Indica la tasa de cambio.';
    else if (!reRate.test(S.rate)) e.rate = 'Formato de tasa inválido: escribe solo números, con hasta 4 decimales.';
    else if (toScaled(S.rate, 4) <= 0n) e.rate = 'La tasa debe ser mayor que cero.';
    else if (toScaled(S.rate, 4) > toScaled(MAX_RATE, 4)) e.rate = 'La tasa máxima permitida es 9.999,9999.';
  }
  if (S.type === 'gasto'){
    if (!S.need) e.need = 'Responde esta pregunta.';
    if (!S.fixvar) e.fixvar = 'Elige Fijo o Variable.';
  }
  const cardPayment = S.type === 'gasto' && !!accOf(S.account) && accOf(S.account).kind === 'card';
  const loanExpense = S.type === 'gasto' && S.account === 'loan';
  const borrowedLoan = S.type === 'pedirPrestado';
  if ((cardPayment || borrowedLoan) && !S.interest) e.interest = 'Responde si aplica intereses.';
  if (cardPayment || loanExpense || borrowedLoan){
    if (inInstallments.validity.badInput) e.installments = 'Indica un número entero entre 1 y 36.';
    else if ((cardPayment || borrowedLoan) && !S.installments) e.installments = 'Indica el número de cuotas.';
    else if (S.installments) {
      const installments = Number(S.installments);
      if (!Number.isInteger(installments) || installments < 1 || installments > 36) e.installments = 'El número de cuotas debe estar entre 1 y 36.';
    }
  }
  if (S.type === 'ajuste' && !S.note.trim()) e.note = 'Escribe una nota para identificar la conciliación.';
  else if (S.note.length > 200) e.note = 'Máximo 200 caracteres.';
  return e;
}
function showErrors(errs){
  for (const k of Object.keys(blocks)){
    const b = blocks[k], msg = errs[k] || '';
    b.err.textContent = msg ? 'Error: ' + msg : '';
    b.ctls.forEach(c => msg ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'));
  }
  const n = Object.keys(errs).length, box = $('#errSummary');
  box.hidden = !n || !attempted;
  if (n) box.textContent = n === 1 ? 'Hay 1 respuesta por corregir antes de continuar.' : 'Hay ' + n + ' respuestas por corregir antes de continuar.';
}

/* ---------- actualización ---------- */
function update(){
  sanitize();
  if (inDate.value !== S.date) inDate.value = S.date;
  inDate.max = todayStr();
  if (inTime.value !== S.time) inTime.value = S.time;
  const adjustment = S.type === 'ajuste';
  dateLabel.textContent = adjustment ? 'Fecha de corte del ajuste' : 'Fecha del movimiento';
  blocks.time.wrap.hidden = adjustment;
  fActualValue.hidden = !adjustment;
  fExcelValue.hidden = !adjustment;
  if (inActualValue.value !== S.actualValue) inActualValue.value = S.actualValue;
  if (inExcelValue.value !== S.excelValue) inExcelValue.value = S.excelValue;
  clockTrigger.textContent = '◷  ' + displayClock(S.time);
  franjaOut.textContent = S.time ? 'Franja del día: ' + franja(S.time) : '';
  if (selType.value !== S.type) selType.value = S.type;
  for (const k of Object.keys(pk)) pk[k].refresh();
  const t = !!S.type;
  const inv = S.type === 'inversion';
  const money = !inv || investmentMoneyOperation(S);
  amountLabel.textContent = adjustment ? 'Monto del ajuste (COP)' : 'Monto';
  amountHelp.textContent = adjustment ? 'Ingresa la diferencia como valor positivo, hasta 2 decimales.' : 'Mayor que cero, hasta 2 decimales. Máximo 999.999.999,99.';
  fAmount.hidden = !money || adjustment;
  blocks.currency.wrap.hidden = !money || adjustment;
  if (inv && S.operation === 'Pérdida') fAmount.hidden = true;
  if (inAmount.value !== S.amount) inAmount.value = S.amount;
  const showRate = money && S.currency !== 'COP';
  fRate.hidden = !showRate;
  if (inRate.value !== S.rate) inRate.value = S.rate;
  adjustmentOut.hidden = !adjustment;
  const adjustmentResult = adjustmentCalculation(S);
  if (!adjustment) adjustmentOut.textContent = '';
  else if (!S.account) adjustmentOut.textContent = 'Selecciona la cuenta, tarjeta o deuda que estás conciliando.';
  else if (!S.actualValue || !S.excelValue || !adjustmentResult) adjustmentOut.textContent = 'Ingresa ambos saldos para calcular el ajuste automáticamente.';
  else if (adjustmentResult.amount === 0n) adjustmentOut.textContent = 'Los saldos coinciden; no se necesita un ajuste.';
  else adjustmentOut.textContent = 'Ajuste: ' + fmtNum(fromScaled(adjustmentResult.amount, 2, false)) + ' COP · ' + adjustmentResult.effect + '. ' + (adjustmentIsLiability(S.account) ? 'En tarjetas y deudas, Entrada aumenta la deuda y Salida la reduce.' : 'En cuentas y billeteras, Entrada aumenta el saldo y Salida lo reduce.');
  const cop = copOf(S);
  copOut.hidden = !money || adjustment;
  copOut.textContent = !money ? '' : S.currency === 'COP' ? (cop != null ? 'Monto en COP: ' + fmtNum(fromScaled(cop, 2, false)) + ' (tasa 1)' : '') : (cop != null ? 'Monto en COP = monto × tasa = ' + fmtNum(fromScaled(cop, 2, false)) + ' COP' : 'Escribe el monto y la tasa para calcular el monto en COP.');
  const quantityNeeded = inv && (
    (['Acción','ETF','Cripto'].includes(S.investmentType) && ['Compra','Venta'].includes(S.operation)) ||
    (S.investmentType === 'Ganado' && ['Compra o adquisición','Venta','Nacimiento','Mortalidad'].includes(S.operation)) ||
    (S.investmentType === 'Cultivo' && ['Cosecha','Pérdida','Venta'].includes(S.operation))
  );
  fQuantity.hidden = !quantityNeeded;
  fProductionUnit.hidden = !(inv && S.investmentType === 'Cultivo' && ['Cosecha','Pérdida','Venta'].includes(S.operation));
  fCostDetail.hidden = !(inv && ((S.investmentType === 'Ganado' && S.operation === 'Costo asociado') || (S.investmentType === 'Cultivo' && S.operation === 'Costo de producción')));
  const areaNeeded = inv && S.investmentType === 'Terreno' && ['Compra o adquisición','Actualización de valor'].includes(S.operation);
  fArea.hidden = !areaNeeded;
  fAreaUnit.hidden = !areaNeeded;
  const valuation = inv && S.operation === 'Actualización de valor';
  fEstimatedValue.hidden = !valuation;
  fEstimatedCurrency.hidden = !valuation;
  fEstimatedRate.hidden = !(valuation && S.estimatedCurrency !== 'COP');
  if (inQuantity.value !== S.quantity) inQuantity.value = S.quantity;
  if (inProductionUnit.value !== S.productionUnit) inProductionUnit.value = S.productionUnit;
  if (inCostDetail.value !== S.costDetail) inCostDetail.value = S.costDetail;
  if (inArea.value !== S.area) inArea.value = S.area;
  if (selAreaUnit.value !== S.areaUnit) selAreaUnit.value = S.areaUnit;
  if (inEstimatedValue.value !== S.estimatedValue) inEstimatedValue.value = S.estimatedValue;
  const estimatedOptions = [...new Set(DB.currencies)];
  selEstimatedCurrency.replaceChildren(h('option', {value:'', text:'Selecciona…'}), ...estimatedOptions.map(c => h('option', {value:c, text:c})));
  if (selEstimatedCurrency.value !== S.estimatedCurrency) selEstimatedCurrency.value = S.estimatedCurrency;
  if (inEstimatedRate.value !== S.estimatedRate) inEstimatedRate.value = S.estimatedRate;
  fExpectedAnnualReturn.hidden = !investmentPurchaseOperation(S);
  if (inExpectedAnnualReturn.value !== S.expectedAnnualReturn) inExpectedAnnualReturn.value = S.expectedAnnualReturn;
  if (valuation){
    if (!reAmount.test(S.estimatedValue)) estimatedCopOut.textContent = 'Escribe el valor estimado y la tasa, si aplica.';
    else if (S.estimatedCurrency === 'COP') estimatedCopOut.textContent = 'Valor estimado en COP: ' + fmtNum(fromScaled(toScaled(S.estimatedValue, 2), 2, false)) + ' (tasa 1)';
    else if (reRate.test(S.estimatedRate)) {
      const copValue = (toScaled(S.estimatedValue, 2) * toScaled(S.estimatedRate, 4) + 5000n) / 10000n;
      estimatedCopOut.textContent = 'Valor estimado en COP = valor × tasa = ' + fmtNum(fromScaled(copValue, 2, false)) + ' COP';
    } else estimatedCopOut.textContent = 'Escribe la tasa de cambio para calcular el valor en COP.';
  } else estimatedCopOut.textContent = '';
  const loss = inv && S.operation === 'Pérdida';
  fLossValue.hidden = !loss;
  fLossCurrency.hidden = !loss;
  fLossRate.hidden = !(loss && S.lossCurrency !== 'COP');
  if (inLossValue.value !== S.lossValue) inLossValue.value = S.lossValue;
  const lossOptions = [...new Set(DB.currencies)];
  selLossCurrency.replaceChildren(h('option', {value:'', text:'Selecciona…'}), ...lossOptions.map(c => h('option', {value:c, text:c})));
  if (selLossCurrency.value !== S.lossCurrency) selLossCurrency.value = S.lossCurrency;
  if (inLossRate.value !== S.lossRate) inLossRate.value = S.lossRate;
  const g = S.type === 'gasto';
  rGoalSource.fs.hidden = S.type !== 'transf';
  rGoalSource.inputs.forEach(x => x[0].checked = S.goalSource === x[0].value);
  rNeed.fs.hidden = !g; rFix.fs.hidden = !g;
  rNeed.inputs.forEach(x => x[0].checked = S.need === x[0].value);
  rFix.inputs.forEach(x => x[0].checked = S.fixvar === x[0].value);
  const cardPayment = g && !!accOf(S.account) && accOf(S.account).kind === 'card';
  const loanExpense = g && S.account === 'loan';
  const borrowedLoan = S.type === 'pedirPrestado';
  rInterest.fs.hidden = !cardPayment && !borrowedLoan;
  fInstallments.hidden = !cardPayment && !loanExpense && !borrowedLoan;
  installmentsLabel.replaceChildren('Número de cuotas');
  if (loanExpense) installmentsLabel.append(h('span', {class:'opt', text:' (opcional)'}));
  rInterest.inputs.forEach(x => x[0].checked = S.interest === x[0].value);
  if (inInstallments.value !== S.installments) inInstallments.value = S.installments;
  const personalLoan = (S.type === 'gasto' && S.account === 'loan') || (S.type === 'deuda' && S.cat === 'loan') || (S.type === 'pedirPrestado' && S.loanSource === 'personal');
  fFirstInstallmentDate.hidden = !personalLoan;
  if (inFirstInstallmentDate.value !== S.firstInstallmentDate) inFirstInstallmentDate.value = S.firstInstallmentDate;
  needOut.hidden = !S.need;
  needOut.textContent = S.need ? 'Se guardará como: ' + (S.need === 'si' ? 'Deseo' : 'Necesidad') : '';
  blocks.note.wrap.hidden = false;
  if (inNote.value !== S.note) inNote.value = S.note;
  noteOptional.hidden = adjustment;
  inNote.placeholder = adjustment ? 'Ej.: Conciliación al 31/12/2026; diferencia no identificada' : '';
  noteCount.textContent = S.note.length + ' / 200 caracteres';
  btnReview.hidden = !t;
  btnClear.hidden = false;
  if (attempted) showErrors(validate()); else showErrors({});
  // origen = destino: aviso inmediato
  if (!attempted && (S.type === 'transf' || S.type === 'ahorro') && S.account && S.cat && S.account === S.cat){
    showErrors({account:'La cuenta de origen no puede ser la misma que la de destino.', cat:'El destino no puede ser la misma cuenta de origen.'});
  }
}

/* ---------- flujo: revisar, guardar, corregir ---------- */
function show(view){
  for (const v of ['registrar','movs','config','sheets','page-settings']) $('#view-' + v).hidden = v !== view;
  document.querySelectorAll('[role="tab"]').forEach(b => {
    const selected = b.dataset.view === view;
    b.setAttribute('aria-selected', String(selected)); b.tabIndex = selected ? 0 : -1;
  });
  if (view === 'movs') renderMovs();
  if (view === 'config'){ renderAccounts(); refreshChips(); }
}
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
$('nav.tabs').addEventListener('keydown', e => {
  const i = tabs.indexOf(e.target); if (i < 0) return;
  let j = i;
  if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
  else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
  else if (e.key === 'Home') j = 0;
  else if (e.key === 'End') j = tabs.length - 1;
  else return;
  e.preventDefault(); show(tabs[j].dataset.view); tabs[j].focus();
});

btnReview.addEventListener('click', () => {
  attempted = true;
  const errs = validate();
  update();
  const first = KEYORDER.find(k => errs[k]);
  if (first){
    const c = blocks[first].ctls[0]; if (c) c.focus();
    return;
  }
  const prior = editingId ? records.find(r => r.id === editingId) : null;
  const row = buildRow(S, editingId, prior ? prior.row.registrado : stamp());
  fillDl($('#confirmDl'), row);
  $('#formSection').hidden = true; $('#confirmSection').hidden = false;
  $('#savedMsg').hidden = true;
  $('#h-confirm').focus();
});
$('#btnBack').addEventListener('click', () => { $('#confirmSection').hidden = true; $('#formSection').hidden = false; });
$('#btnSave').addEventListener('click', () => {
  const errs = validate();
  if (Object.keys(errs).length){ $('#btnBack').click(); update(); return; }
  let msg;
  if (editingId){
    const i = records.findIndex(r => r.id === editingId);
    const reg = records[i].row.registrado;
    records[i] = {id:editingId, form:clone(S), row:buildRow(S, editingId, reg)};
    enqueueRecord(records[i]);
    msg = 'Cambios guardados en el movimiento ' + editingId + '.';
  } else {
    const id = newId();
    const rec = {id, form:clone(S), row:buildRow(S, id, stamp())};
    records.push(rec);
    enqueueRecord(rec);
    msg = 'Movimiento guardado (' + id + '). Total: ' + records.length + '.';
  }
  if (activeDest()) msg += ' Se envía a «' + activeDest().name + '».';
  resetForm();
  $('#confirmSection').hidden = true; $('#formSection').hidden = false;
  const sm = $('#savedMsg'); sm.hidden = false; sm.textContent = msg;
  window.scrollTo(0, 0);
});
function resetForm(){
  S = blank(); editingId = null; attempted = false;
  $('#editBanner').hidden = true; btnCancelEdit.hidden = true;
  $('#h-reg').textContent = 'Nuevo movimiento';
  $('#savedMsg').hidden = true;
  update();
}
function cancelEdit(){ resetForm(); }
function startEdit(rec){
  S = Object.assign(blank(), clone(rec.form)); editingId = rec.id; attempted = false;
  $('#savedMsg').hidden = true;
  const b = $('#editBanner'); b.hidden = false; b.textContent = 'Estás editando el movimiento ' + rec.id + '. Si alguna respuesta ya no es válida (por ejemplo, una cuenta eliminada), tendrás que elegirla de nuevo.';
  btnCancelEdit.hidden = false;
  $('#h-reg').textContent = 'Editar movimiento';
  $('#confirmSection').hidden = true; $('#formSection').hidden = false;
  show('registrar'); update();
}

/* ---------- movimientos guardados ---------- */
const sortedDesc = () => records.slice().sort((a, b) => (b.row.fecha + b.row.hora + b.row.registrado).localeCompare(a.row.fecha + a.row.hora + a.row.registrado));
function renderMovs(){
  const box = $('#movsBox'); box.replaceChildren();
  $('#btnCsv').disabled = !records.length;
  if (!records.length){
    box.append(h('div', {class:'tablewrap'}, h('div', {class:'empty', text:'Aún no hay movimientos guardados. Registra el primero en la pestaña Registrar.'})));
    return;
  }
  const head = ['Fecha','Hora','Tipo','Categoría / destino','Cuenta o medio','Persona','Monto','Monto en COP','Acciones'];
  const tb = h('tbody');
  for (const r of sortedDesc()){
    const row = r.row;
    const destination = row.tipo === 'Ajuste de saldo'
      ? 'Ajuste · ' + row.efectoCaja
      : row.tipo === 'Inversión'
      ? [row.tipoInversion, row.proyecto, row.operacion].filter(Boolean).join(' · ')
      : row.categoria + (row.empresa ? ' · ' + row.empresa : '');
    tb.append(h('tr', {},
      h('td', {text:row.fecha}), h('td', {text:row.hora}), h('td', {text:row.tipo}),
      h('td', {text:destination}),
      h('td', {text:row.cuenta}), h('td', {text:row.persona || row.quien}),
      h('td', {class:'num', text:fmtNum(row.monto) + ' ' + row.moneda}),
      h('td', {class:'num', text:fmtNum(row.montoCop)}),
      h('td', {}, h('div', {class:'act', style:'display:flex;gap:4px'},
        h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'Ver', 'aria-label':'Ver movimiento ' + row.id, onclick:() => { fillDl($('#detailDl'), row); $('#dlgDetail').showModal(); }}),
        h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'Editar', 'aria-label':'Editar movimiento ' + row.id, onclick:() => startEdit(r)}),
        h('button', {type:'button', class:'btn btn-danger btn-sm', text:'Eliminar', 'aria-label':'Eliminar movimiento ' + row.id, onclick:() => askDelete(r)})))));
  }
  box.append(h('div', {class:'tablewrap'}, h('table', {},
    h('caption', {text:records.length + (records.length === 1 ? ' movimiento' : ' movimientos') + '. La tabla es un resumen; el CSV incluye todos los campos.'}),
    h('thead', {}, h('tr', {}, head.map((t, i) => h('th', {scope:'col', class:i === 6 || i === 7 ? 'num' : '', text:t})))), tb)));
}
let toDelete = null;
function askDelete(r){
  toDelete = r;
  const amountText = r.row.monto ? ' por ' + fmtNum(r.row.monto) + ' ' + r.row.moneda : '';
  $('#delText').textContent = r.row.tipo + ' del ' + r.row.fecha + amountText + ' (' + r.id + '). Esta acción no se puede deshacer.';
  $('#dlgDelete').showModal();
}
$('#delOk').addEventListener('click', () => {
  if (toDelete){ const i = records.findIndex(r => r.id === toDelete.id); if (i > -1){ records.splice(i, 1); enqueue({type:'delete', id:toDelete.id}); } if (editingId === toDelete.id) resetForm(); }
  toDelete = null; $('#dlgDelete').close(); renderMovs(); update();
});
$('#delCancel').addEventListener('click', () => $('#dlgDelete').close());
$('#detailClose').addEventListener('click', () => $('#dlgDetail').close());

function toCsv(){
  const esc = (v, numeric) => {
    v = String(v == null ? '' : v);
    if (!numeric && /^[\s\u0000\uFEFF]*[=+\-@]/.test(v)) v = "'" + v;   // evita que Excel o Sheets lo ejecuten como fórmula
    return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  const rows = records.slice().sort((a, b) => (a.row.fecha + a.row.hora + a.row.registrado).localeCompare(b.row.fecha + b.row.hora + b.row.registrado));
  return [COLS.map(c => esc(c[1])).join(','), ...rows.map(r => COLS.map(c => esc(r.row[c[0]], NUMERIC_KEYS.includes(c[0]))).join(','))].join('\n');
}
$('#btnCsv').addEventListener('click', () => { $('#csvText').value = toCsv(); $('#csvMsg').textContent = ''; $('#dlgCsv').showModal(); });
$('#csvClose').addEventListener('click', () => $('#dlgCsv').close());
$('#csvCopy').addEventListener('click', async () => {
  const ta = $('#csvText'), msg = $('#csvMsg');
  try { await navigator.clipboard.writeText(ta.value); msg.textContent = 'Copiado al portapapeles.'; }
  catch (_) {
    ta.focus(); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (__) {}
    msg.textContent = ok ? 'Copiado al portapapeles.' : 'No se pudo copiar automáticamente: el texto quedó seleccionado, cópialo con Ctrl+C.';
  }
});

/* ---------- configuración: cuentas ---------- */
function accInUse(id){
  return records.some(r => r.form.account === id || ((r.form.type === 'transf' || r.form.type === 'ahorro') && r.form.cat === id) || (r.form.type === 'deuda' && r.form.cat === 'card:' + id));
}
function accNameTaken(name, exceptId){
  const n = norm(name);
  return n === norm('Préstamo') || DB.accounts.some(a => a.id !== exceptId && norm(a.name) === n) || DB.otherDebts.some(d => norm(d) === n);
}
function accMsg(t){ $('#accMsg').textContent = t ? 'Aviso: ' + t : ''; }
function renderAccounts(focusId){
  const box = $('#accBox'); box.replaceChildren();
  const groups = [['Efectivo y billeteras', ['cash','nequi','daviplata']], ['Cuentas de ahorro (máximo 20)', ['savings']], ['Tarjetas de crédito (máximo 20)', ['card']]];
  for (const [title, kinds] of groups){
    const list = DB.accounts.filter(a => kinds.includes(a.kind));
    box.append(h('h4', {class:'type-field-label section-gap', text:title}));
    for (const a of list){
      const inp = h('input', {type:'text', class:'input', value:a.name, id:'acc-' + a.id, 'aria-label':'Nombre de ' + title.toLowerCase().replace(/ \(.*\)/, '') + ': ' + a.name, maxlength:'40'});
      inp.addEventListener('change', () => {
        const v = inp.value.replace(/\s+/g, ' ').trim();
        if (!v){ accMsg('El nombre no puede quedar vacío.'); inp.value = a.name; return; }
        if (accNameTaken(v, a.id)){ accMsg('Ya existe una cuenta o medio con el nombre «' + v + '».'); inp.value = a.name; return; }
        a.name = v; markCatalogsChanged(); accMsg('');
        for (const r of records){
          let ch = false;
          if (r.form.account === a.id){ r.row.cuenta = v; ch = true; }
          if ((r.form.type === 'transf' || r.form.type === 'ahorro') && r.form.cat === a.id){ r.row.categoria = v; ch = true; }
          if (r.form.type === 'deuda' && r.form.cat === 'card:' + a.id){ r.row.categoria = v; ch = true; }
          if (ch) enqueueRecord(r);
        }
        update(); renderAccounts();
      });
      const row = h('div', {class:'acc-row'}, inp);
      if (a.kind === 'savings' || a.kind === 'card'){
        row.append(h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'Quitar', 'aria-label':'Quitar ' + a.name, onclick:() => {
          if (accInUse(a.id)) return accMsg('«' + a.name + '» tiene movimientos guardados. Cámbiale el nombre en lugar de quitarla.');
          DB.accounts.splice(DB.accounts.indexOf(a), 1); markCatalogsChanged(); accMsg(''); update(); renderAccounts();
        }}));
      }
      box.append(row);
    }
    if (kinds[0] === 'savings' || kinds[0] === 'card'){
      const full = list.length >= MAX_ACCOUNTS_PER_KIND;
      box.append(h('button', {type:'button', class:'btn btn-secondary btn-sm', disabled:full, text:kinds[0] === 'savings' ? 'Agregar cuenta de ahorro' : 'Agregar tarjeta de crédito', onclick:() => {
        const base = kinds[0] === 'savings' ? 'Cuenta de ahorros ' : 'Tarjeta de crédito ';
        let n = 1; while (accNameTaken(base + n)) n++;
        let id;
        do { id = 'a' + (++accSeq); } while (DB.accounts.some(account => account.id === id));
        DB.accounts.push({id, name:base + n, kind:kinds[0]}); markCatalogsChanged(); accMsg(''); update(); renderAccounts(id);
      }}));
      if (full) box.append(h('p', {class:'help', text:'Llegaste al máximo de 20.'}));
    }
  }
  if (focusId){ const f = $('#acc-' + focusId); if (f){ f.focus(); f.select(); } }
}

/* ---------- configuración: listas ---------- */
const LISTS = [
  ['Personas', 'person', () => DB.persons, 'Comparte la lista entre «Quién me prestó» y «Persona relacionada».'],
  ['Empresas', 'company', () => DB.companies, 'Se usan en ingresos de tipo Salario.'],
  ['Categorías de gasto', 'expcat', () => [...EXPENSE_BASE.map(c => c[0]), ...DB.expenseExtra], 'Las nuevas se crean con «Otro» y no cambian movimientos anteriores.'],
  ['Metas de ahorro', 'savingGoal', () => DB.savingsGoals, 'Se ofrecen al registrar un ahorro, un gasto o una transferencia desde una meta. Puedes tener hasta 16 metas; las que ya estén en uso no se pueden quitar.'],
  ['Monedas', 'currency', () => DB.currencies, 'Se guardan en mayúsculas.'],
  ['Otras deudas', 'debt', () => DB.otherDebts, 'La cuota del apartamento inicia aquí como otra deuda; regístrala como Pago de deuda, no como gasto de Hogar. Las tarjetas de crédito y «Préstamo de una persona» ya están incluidas automáticamente.'],
  ['Proyectos de inversión', 'investmentProject', () => DB.investmentProjects.map(p => p.name), 'Elige el tipo de inversión antes de agregar un proyecto. Máximo 50 proyectos; no se pueden quitar mientras estén usados.'],
  ['Tipos de animal', 'animal', () => DB.animalTypes, 'Se ofrecen al registrar movimientos de ganado. Máximo 80 tipos; no se pueden quitar mientras estén usados.']
];
const chipEls = [];
let catalogStatusElement = null;
let catalogVersion = 0;
let catalogLoadVersion = 0;
let catalogDirty = false;
function setCatalogStatus(text){ if (catalogStatusElement) catalogStatusElement.textContent = text; }
function markCatalogsChanged(){
  catalogVersion++;
  catalogDirty = true;
  persistCatalogs();
}
function itemUsed(kind, name){
  if (kind === 'person') return records.some(r => r.form.person === name || r.form.lender === name) || S.person === name || S.lender === name;
  if (kind === 'company') return records.some(r => r.form.empresa === name) || S.empresa === name;
  if (kind === 'expcat') return records.some(r => r.form.type === 'gasto' && r.form.cat === name) || S.cat === name;
  if (kind === 'savingGoal') return records.some(r => r.form.goal === name) || S.goal === name;
  if (kind === 'currency') return records.some(r => r.form.currency === name) || S.currency === name;
  if (kind === 'debt') return records.some(r => r.form.type === 'deuda' && r.form.cat === 'other:' + name) || S.cat === 'other:' + name;
  if (kind === 'investmentProject'){
    const p = DB.investmentProjects.find(x => x.name === name);
    return !!p && (records.some(r => r.form.project === p.id) || S.project === p.id);
  }
  if (kind === 'animal') return records.some(r => r.form.animal === name) || S.animal === name;
  return true;
}
function canShowRemove(kind, name){
  if (kind === 'expcat') return DB.expenseExtra.includes(name);
  if (kind === 'savingGoal') return DB.savingsGoals.includes(name);
  if (kind === 'currency') return !['COP','USD'].includes(name);
  if (kind === 'debt') return DB.otherDebts.includes(name);
  if (kind === 'investmentProject') return DB.investmentProjects.some(p => p.name === name);
  if (kind === 'animal') return DB.animalTypes.includes(name);
  return true;
}
function canRemoveItem(kind, name){ return canShowRemove(kind, name) && !itemUsed(kind, name); }
function removeItem(kind, name){
  if (kind === 'investmentProject'){
    const i = DB.investmentProjects.findIndex(p => p.name === name);
    if (i < 0 || !canRemoveItem(kind, name)) return;
    DB.investmentProjects.splice(i, 1); markCatalogsChanged(); refreshChips(); update(); return;
  }
  const list = kind === 'person' ? DB.persons : kind === 'company' ? DB.companies : kind === 'expcat' ? DB.expenseExtra : kind === 'savingGoal' ? DB.savingsGoals : kind === 'currency' ? DB.currencies : kind === 'animal' ? DB.animalTypes : DB.otherDebts;
  const i = list.indexOf(name); if (i < 0 || !canRemoveItem(kind, name)) return;
  list.splice(i, 1); markCatalogsChanged(); refreshChips(); update();
}
function refreshChips(){
  LISTS.forEach((l, i) => {
    const ul = chipEls[i]; if (!ul) return;
    ul.replaceChildren();
    const items = l[2]();
    if (!items.length) ul.append(h('li', {class:'muted', text:'Aún no hay elementos'}));
    items.forEach(n => {
      const can = canRemoveItem(l[1], n);
      const li = h('li', {}, h('span', {text:n}));
      if (canShowRemove(l[1], n)) li.append(h('button', {type:'button', class:'chip-remove', text:'Quitar', disabled:!can, title:can ? 'Quitar esta opción de la lista' : 'No se puede quitar mientras se use en el formulario o en un movimiento guardado', 'aria-label':'Quitar opción ' + n, onclick:() => removeItem(l[1], n)}));
      ul.append(li);
    });
  });
}
(function buildLists(){
  const box = $('#listsBox');
  LISTS.forEach((l, i) => {
    const ul = h('ul', {class:'chips', 'aria-label':l[0]});
    chipEls[i] = ul;
    const w = addWidget((item, text) => { refreshChips(); update(); w.say(text); });
    w.say = t => { const m = w.el.querySelector('[role=status]'); m.textContent = t; };
    let typeControl = null, contextProvider = null;
    if (l[1] === 'investmentProject'){
      const typeSelect = h('select', {id:'project-manager-type', class:'input'},
        h('option', {value:'', text:'Selecciona…'}),
        INVESTMENT_TYPES.map(type => h('option', {value:type, text:type})));
      if (INVESTMENT_TYPES.includes(S.investmentType)) typeSelect.value = S.investmentType;
      typeControl = h('div', {class:'field'}, h('label', {for:'project-manager-type', class:'type-field-label'}, 'Tipo de inversión del proyecto'), typeSelect);
      contextProvider = () => ({investmentType:typeSelect.value});
    }
    w.configure(l[1], 'Agregar a ' + l[0].toLowerCase(), contextProvider);
    box.append(h('div', {class:'section-gap'}, h('h4', {class:'type-field-label', text:l[0]}), h('p', {class:'help', text:l[3]}), typeControl, ul, w.el));
  });
  catalogStatusElement = h('p', {class:'help', role:'status', 'aria-live':'polite'});
  box.append(catalogStatusElement);
})();

/* ---------- Inicio de sesión con Google ---------- */
let GOOGLE_CLIENT_ID = '636611674872-ql5j8qqr1d4qgngml45rrb5st2sfeabb.apps.googleusercontent.com'; // ID de cliente web de Google para este sitio.
const DOMINIOS_PERMITIDOS = [];      // Opcional, solo para avisar antes: p. ej. ['miempresa.com']. La regla real vive en el código de Apps Script (PERMITIDOS).
let SESSION = null;                  // {token, exp, sub, email, name} o {demo:true}
const CLIENT_ID_RE = /^[\w.-]+\.apps\.googleusercontent\.com$/;
function parseJwt(t){
  const parts = String(t || '').split('.');
  if (parts.length !== 3) throw new Error('formato');
  const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(parts[1].length / 4) * 4, '=');
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder('utf-8').decode(bytes));
}
/* Comprobación de cortesía en el navegador. La verificación que protege los datos la hace Apps Script con Google. */
function claimsError(p){
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(p.iss)) return 'La credencial no fue emitida por Google.';
  if (p.aud !== GOOGLE_CLIENT_ID) return 'La credencial no corresponde a esta aplicación.';
  if (!(Number(p.exp) * 1000 > Date.now())) return 'La credencial de Google ya venció. Inténtalo de nuevo.';
  if (!(p.email_verified === true || p.email_verified === 'true') || !p.email) return 'Tu correo de Google no está verificado.';
  if (!p.sub) return 'La credencial no incluye el identificador de la cuenta.';
  if (DOMINIOS_PERMITIDOS.length){
    const dom = String(p.hd || String(p.email).split('@')[1] || '').toLowerCase();
    if (!DOMINIOS_PERMITIDOS.map(x => String(x).toLowerCase()).includes(dom)) return 'Tu cuenta (' + p.email + ') no pertenece a un dominio autorizado.';
  }
  return '';
}
const gateStatus = t => { $('#gateStatus').textContent = t; };
function updateUserBar(){
  if (!SESSION) return;
  $('#userName').textContent = SESSION.demo ? 'Modo demostración' : SESSION.name;
  $('#userEmail').textContent = SESSION.demo ? '(sin cuenta: nada se guarda fuera de esta página)' : '(' + SESSION.email + ')';
}
function enterApp(){
  $('#gate').hidden = true; $('#appRoot').hidden = false;
  updateUserBar(); authBarHide(); show('registrar'); update(); renderSync();
  $('#h-reg').setAttribute('tabindex', '-1'); $('#h-reg').focus();
}
function wipeSession(){
  SHEET.dests.forEach(d => clearTimeout(d.timer));
  catalogVersion++; catalogLoadVersion++; catalogDirty = false;
  SHEET.dests = []; SHEET.activeId = ''; listSig = '';
  records.length = 0;
  Object.assign(DB, freshDB()); accSeq = 2;
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  S = blank(); editingId = null; attempted = false;
  $('#dName').value = ''; $('#destErr').textContent = ''; $('#sheetMsg').textContent = ''; resetDrive();
  $('#csvText').value = ''; $('#confirmDl').replaceChildren(); $('#detailDl').replaceChildren();
  $('#confirmSection').hidden = true; $('#formSection').hidden = false;
  $('#editBanner').hidden = true; $('#savedMsg').hidden = true; btnCancelEdit.hidden = true; $('#h-reg').textContent = 'Nuevo movimiento';
  accMsg(''); authBarHide();
  refreshChips(); renderMovs(); renderSync(); update();
}
function doLogout(){
  try { if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect(); } catch (_) {}
  wipeSession();
  SESSION = null;
  $('#appRoot').hidden = true; $('#gate').hidden = false;
  gateStatus('Sesión cerrada. Los datos de esta página se borraron.');
  $('#gateTitle').focus();
}
function pendingSends(){ return SHEET.dests.reduce((n, d) => n + d.queue.length, 0); }
$('#btnLogout').addEventListener('click', () => {
  const n = records.length, p = pendingSends();
  if (!n && !p) return doLogout();
  $('#logoutText').textContent = 'Tienes ' + n + (n === 1 ? ' movimiento' : ' movimientos') + ' en esta página' + (p ? ' y ' + p + ' envíos a Google Sheets pendientes' : '') + '. Al cerrar sesión se borran de esta página y los envíos pendientes se descartan. Lo que ya llegó a Google Sheets no se borra.';
  $('#dlgLogout').showModal();
});
$('#logoutOk').addEventListener('click', () => { $('#dlgLogout').close(); doLogout(); });
$('#logoutCancel').addEventListener('click', () => $('#dlgLogout').close());
function authBarShow(text, withBtn){
  $('#authBarText').textContent = text; $('#authBar').hidden = false;
  $('#reauthBtn').hidden = withBtn === false;
}
function authBarHide(){ $('#authBar').hidden = true; }

function onCredential(resp){
  let p;
  try { p = parseJwt(resp && resp.credential); } catch (_) { return SESSION ? authBarShow('No se pudo leer la credencial de Google.', false) : gateStatus('No se pudo leer la credencial de Google. Inténtalo de nuevo.'); }
  const err = claimsError(p);
  if (err) return SESSION ? authBarShow(err, false) : gateStatus(err);
  if (SESSION && !SESSION.demo){
    if (SESSION.sub !== p.sub) authBarShow('Iniciaste sesión con otra cuenta (' + p.email + '). Para cambiar de cuenta, primero cierra sesión; así los datos no se mezclan.', false);
    return;
  }
  SESSION = {token:resp.credential, exp:Number(p.exp), sub:p.sub, email:String(p.email).toLowerCase(), name:p.name || p.email};
  enterApp();
  authBarShow('Último paso: conecta Google Drive para guardar tus movimientos en tu propia hoja. Se crea sola la primera vez y después se reconoce en cualquier dispositivo.');
}
let gsiLoading = false, gsiInitialized = false;
function initGsi(){
  if (gsiInitialized) return;
  try {
    google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID, callback:onCredential, auto_select:false, cancel_on_tap_outside:true});
    google.accounts.id.renderButton($('#gsiButton'), {theme:'outline', size:'large', text:'signin_with', shape:'rectangular', locale:'es', width:280});
    if (google.accounts.oauth2) tokenClient = google.accounts.oauth2.initTokenClient({client_id:GOOGLE_CLIENT_ID, scope:DRIVE_SCOPE, callback:onToken, error_callback:e => driveMsg('No se pudo abrir la ventana de permisos de Google' + (e && e.type ? ' (' + e.type + ')' : '') + '. Revisa que tu navegador no bloquee ventanas emergentes.')});
    gsiInitialized = true; $('#gateSetup').hidden = true;
    gateStatus('Elige tu cuenta de Google para entrar.');
  } catch (e) { gateStatus('No se pudo iniciar el acceso con Google. Revisa el ID de cliente y el origen autorizado.'); }
}
function initAuth(){
  if (!GOOGLE_CLIENT_ID){ $('#gateSetup').hidden = false; gateStatus('Pega el ID de cliente OAuth para activar el inicio de sesión.'); return; }
  if (!CLIENT_ID_RE.test(GOOGLE_CLIENT_ID)){ $('#gateSetup').hidden = false; gateStatus('El ID de cliente debe terminar en .apps.googleusercontent.com.'); return; }
  const localDev = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (location.origin === 'null' || location.protocol === 'file:' || (location.protocol !== 'https:' && !localDev)){
    $('#gateSetup').hidden = false; $('#gsiButton').replaceChildren();
    gateStatus('El acceso con Google no funciona desde un archivo local ni desde esta vista previa. Publica la app en HTTPS y registra ese origen en Google Cloud.');
    return;
  }
  $('#gateSetup').hidden = true;
  if (window.google && google.accounts && google.accounts.id){ initGsi(); return; }
  if (gsiLoading) return;
  gsiLoading = true;
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
  s.onload = () => { gsiLoading = false; initGsi(); };
  s.onerror = () => { gsiLoading = false; $('#gateSetup').hidden = false; gateStatus('No se pudo cargar el inicio de sesión de Google (sin conexión o bloqueado). No se puede entrar sin iniciar sesión.'); };
  document.head.append(s);
  setTimeout(() => { if (!window.google && !SESSION) gateStatus('El inicio de sesión de Google no responde. Revisa tu conexión o que esta dirección esté autorizada en Google Cloud.'); }, 12000);
}
$('#btnConfigureGoogle').addEventListener('click', () => {
  const id = $('#googleClientId').value.trim();
  if (!CLIENT_ID_RE.test(id)){ gateStatus('Pega un ID de cliente web de Google que termine en .apps.googleusercontent.com.'); return; }
  if (gsiInitialized && GOOGLE_CLIENT_ID !== id){ gateStatus('El ID de cliente ya fue inicializado en esta página. Recarga antes de cambiarlo.'); return; }
  GOOGLE_CLIENT_ID = id;
  initAuth();
});

/* ---------- Google Drive y Google Sheets del propio usuario ----------
   Cada persona escribe en una hoja creada en SU Drive. El permiso usado (drive.file) solo da acceso a las
   hojas que esta app crea; la app las vuelve a encontrar en cualquier dispositivo con la misma cuenta. */
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const TAB = 'Movimientos';
const CATALOG_TAB = 'Catalogos';
const CATALOG_HEADER = 'Catálogo de proyectos y tipos de animal (no editar)';
const DRIVE = {token:'', exp:0, ready:false, loading:false};
let tokenClient = null;
const SHEET = {dests:[], activeId:'', seq:0};
const NUMERIC_KEYS = ['monto','tasa','montoCop','cuotas','cantidad','area','valorEstimado','tasaValorEstimado','valorEstimadoCop','valorPerdida','tasaValorPerdida','valorPerdidaCop','valorActual','valorEnExcel','expectativaAnual'];
const haveToken = () => !!DRIVE.token && Date.now() < DRIVE.exp - 60000;
const driveMsg = t => { $('#sheetMsg').textContent = t; if (!$('#authBar').hidden) $('#authBarText').textContent = t; };
function resetDrive(){ DRIVE.token = ''; DRIVE.exp = 0; DRIVE.ready = false; DRIVE.loading = false; }
function newDest(){ return {id:'d' + (++SHEET.seq), sheetId:'', name:'', link:'', flag:false, tabId:null, movementFormatsReady:false, headersReady:false, synced:{}, queue:[], inflight:null, busy:false, error:'', fatal:false, auth:false, attempts:0, timer:null, lastOk:'', unconfirmed:false}; }
const activeDest = () => SHEET.dests.find(d => d.id === SHEET.activeId) || null;
function friendly(e){
  if (e && e.auth) return 'Tu conexión con Google Drive venció. Pulsa «Conectar Google Drive».';
  const base = 'No se pudo completar: ' + ((e && e.message) || 'error desconocido') + '.';
  return (e && e.status === 403) ? base + ' Revisa que las APIs de Google Sheets y Google Drive estén habilitadas en Google Cloud y que tu cuenta tenga acceso a la app.' : base;
}
function connectDrive(){
  if (!tokenClient){ driveMsg('El acceso de Google aún no está listo. Espera unos segundos e inténtalo de nuevo.'); return; }
  driveMsg('Abriendo la ventana de permisos de Google…');
  try { tokenClient.requestAccessToken({hint: SESSION ? SESSION.email : ''}); }
  catch (e) { driveMsg('No se pudo abrir la ventana de Google. Revisa que tu navegador no bloquee ventanas emergentes.'); }
}
function onToken(resp){
  if (!resp || resp.error){ driveMsg('No se pudo conectar Google Drive' + (resp && resp.error ? ' (' + resp.error + ')' : '') + '. Inténtalo de nuevo.'); return; }
  if (!google.accounts.oauth2.hasGrantedAllScopes(resp, DRIVE_SCOPE)){ driveMsg('Para guardar tu hoja debes aceptar el permiso de Google Drive. Vuelve a pulsar «Conectar Google Drive» y marca la casilla.'); return; }
  DRIVE.token = resp.access_token; DRIVE.exp = Date.now() + (Number(resp.expires_in) || 3600) * 1000;
  loadSheets();
}
async function gapi(url, opt){
  if (!haveToken()){ const e = new Error('Sin conexión con Drive'); e.auth = true; throw e; }
  const r = await fetch(url, Object.assign({headers:{Authorization:'Bearer ' + DRIVE.token, 'Content-Type':'application/json'}}, opt || {}));
  if (r.status === 401){ DRIVE.token = ''; const e = new Error('Sesión de Drive vencida'); e.auth = true; throw e; }
  let j = null; try { j = await r.json(); } catch (_) {}
  if (!r.ok){ const e = new Error((j && j.error && j.error.message) || ('Error ' + r.status)); e.status = r.status; e.fatal = r.status === 400 || r.status === 403 || r.status === 404; throw e; }
  return j;
}
async function ensureCatalogSheet(d){
  const base = 'https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId;
  const readTabs = async () => {
    const j = await gapi(base + '?fields=sheets.properties(sheetId,title)');
    return (j.sheets || []).map(s => s.properties).find(p => p.title === CATALOG_TAB);
  };
  let tab = await readTabs();
  if (!tab){
    try {
      await gapi(base + ':batchUpdate', {method:'POST', body:JSON.stringify({requests:[{addSheet:{properties:{title:CATALOG_TAB, hidden:true}}}]})});
    } catch (e) {
      tab = await readTabs();
      if (!tab) throw e;
    }
    if (!tab) tab = await readTabs();
  }
  const range = encodeURIComponent(CATALOG_TAB + '!A1');
  const cell = await gapi(base + '/values/' + range);
  const header = cell.values && cell.values[0] ? String(cell.values[0][0] || '') : '';
  if (!header){
    await gapi(base + '/values/' + range + '?valueInputOption=RAW', {method:'PUT', body:JSON.stringify({values:[[CATALOG_HEADER]]})});
  } else if (header !== CATALOG_HEADER){
    throw new Error('La pestaña «' + CATALOG_TAB + '» ya existe y tiene un contenido distinto. No se modificó.');
  }
}
function catalogData(source){
  const db = source || DB;
  return {
    version:2,
    accounts:db.accounts.map(a => ({id:a.id, name:a.name, kind:a.kind})),
    persons:db.persons.slice(),
    companies:db.companies.slice(),
    expenseExtra:db.expenseExtra.slice(),
    savingsGoals:db.savingsGoals.slice(),
    currencies:db.currencies.slice(),
    otherDebts:db.otherDebts.slice(),
    animals:db.animalTypes.slice(),
    projects:db.investmentProjects.map(p => ({name:p.name, type:p.type}))
  };
}
function defaultCatalogData(){ return catalogData(freshDB()); }
function applyCatalogData(data){
  DB.accounts = data.accounts;
  DB.persons = data.persons;
  DB.companies = data.companies;
  DB.expenseExtra = data.expenseExtra;
  DB.savingsGoals = data.savingsGoals;
  DB.currencies = data.currencies;
  DB.otherDebts = data.otherDebts;
  DB.animalTypes = data.animals;
  DB.investmentProjects = data.projects.map(p => ({id:investmentProjectId(p.type, p.name), name:p.name, type:p.type}));
}
async function writeCatalogs(d, data){
  await ensureCatalogSheet(d);
  await gapi('https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId + '/values/' + encodeURIComponent(CATALOG_TAB + '!A2') + '?valueInputOption=RAW', {
    method:'PUT',
    body:JSON.stringify({values:[[JSON.stringify(data)]]})
  });
}
function normalizeCatalogData(data){
  let needsSave = false;
  if (data && data.version === 1 && Array.isArray(data.animals) && Array.isArray(data.projects)){
    data = Object.assign(defaultCatalogData(), {animals:data.animals, projects:data.projects});
    needsSave = true;
  } else if (!data || data.version !== 2){
    throw new Error('El catálogo guardado tiene una versión o estructura no compatible.');
  }
  const cleanList = (values, kind, maxItems) => {
    if (!Array.isArray(values)) throw new Error('El catálogo contiene una lista no válida.');
    const result = [];
    values.forEach(value => {
      if (typeof value !== 'string') throw new Error('El catálogo contiene un elemento no válido.');
      const name = cleanText(kind, value);
      if (name.length > KINDS[kind].max) throw new Error('El catálogo contiene un elemento demasiado largo.');
      if (name && !result.some(existing => norm(existing) === norm(name))) result.push(name);
    });
    if (result.length > maxItems) throw new Error('El catálogo supera el máximo permitido de elementos.');
    return result;
  };
  if (!Array.isArray(data.accounts)) throw new Error('El catálogo contiene cuentas no válidas.');
  const accounts = [];
  const accountKinds = ['cash','nequi','daviplata','savings','card'];
  data.accounts.forEach(value => {
    if (!value || typeof value.id !== 'string' || typeof value.name !== 'string' || !accountKinds.includes(value.kind)) {
      throw new Error('El catálogo contiene una cuenta no válida.');
    }
    const id = value.id.trim(), name = value.name.replace(/\s+/g, ' ').trim();
    if (!id || id.length > 80 || !name || name.length > 40) throw new Error('El catálogo contiene una cuenta no válida.');
    if (accounts.some(account => account.id === id || norm(account.name) === norm(name))) throw new Error('El catálogo contiene cuentas duplicadas.');
    accounts.push({id, name, kind:value.kind});
  });
  if (!['cash','nequi','daviplata'].every(kind => accounts.filter(account => account.kind === kind).length === 1) ||
      accounts.filter(account => account.kind === 'savings').length > MAX_ACCOUNTS_PER_KIND ||
      accounts.filter(account => account.kind === 'card').length > MAX_ACCOUNTS_PER_KIND) {
    throw new Error('El catálogo contiene cuentas fuera de los límites permitidos.');
  }
  const persons = cleanList(data.persons, 'person', 60);
  const companies = cleanList(data.companies, 'company', 80);
  const expenseExtra = cleanList(data.expenseExtra, 'expcat', 60);
  const savingsGoals = cleanList(data.savingsGoals, 'savingGoal', MAX_SAVINGS_GOALS);
  const currencies = cleanList(data.currencies, 'currency', 10);
  const otherDebts = cleanList(data.otherDebts, 'debt', 80);
  if (accounts.some(account => norm(account.name) === norm('Préstamo') || otherDebts.some(debt => norm(debt) === norm(account.name)))) {
    throw new Error('El catálogo contiene nombres de cuenta o deuda duplicados.');
  }
  if (!Array.isArray(data.animals) || !Array.isArray(data.projects)) {
    throw new Error('El catálogo contiene proyectos o tipos de animal no válidos.');
  }
  const animals = [], projects = [];
  data.animals.forEach(value => {
    if (typeof value !== 'string') throw new Error('El catálogo contiene un tipo de animal no válido.');
    const name = cleanText('animal', value);
    if (name.length > 80) throw new Error('El catálogo contiene un tipo de animal demasiado largo.');
    if (name && !animals.some(n => norm(n) === norm(name))) animals.push(name);
  });
  data.projects.forEach(value => {
    if (!value || typeof value.name !== 'string') throw new Error('El catálogo contiene un proyecto de inversión no válido.');
    const name = cleanText('investmentProject', value.name);
    const type = String(value && value.type || '');
    if (!name || name.length > 80 || !INVESTMENT_TYPES.includes(type)) throw new Error('El catálogo contiene un proyecto de inversión no válido.');
    if (!projects.some(p => p.type === type && norm(p.name) === norm(name))) projects.push({name, type});
  });
  if (animals.length > MAX_ANIMAL_TYPES || projects.length > MAX_INVESTMENT_PROJECTS) {
    throw new Error('El catálogo supera el máximo permitido de animales o proyectos.');
  }
  return {accounts, persons, companies, expenseExtra, savingsGoals, currencies, otherDebts, animals, projects, needsSave};
}
async function readCatalogs(d){
  await ensureCatalogSheet(d);
  const j = await gapi('https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId + '/values/' + encodeURIComponent(CATALOG_TAB + '!A2'));
  const raw = j.values && j.values[0] ? String(j.values[0][0] || '') : '';
  if (!raw) return Object.assign(defaultCatalogData(), {needsSave:true});
  let data;
  try { data = JSON.parse(raw); } catch (_) { throw new Error('El catálogo guardado en Google Sheets no tiene un formato válido.'); }
  return normalizeCatalogData(data);
}
function persistCatalogs(){
  const d = activeDest();
  if (!d || !haveToken()){
    setCatalogStatus('Pendiente: conecta Google Drive y selecciona una hoja para guardar estas cuentas y listas en tu cuenta.');
    return;
  }
  const version = catalogVersion;
  const data = catalogData();
  d.catalogWrite = (d.catalogWrite || Promise.resolve()).then(async () => {
    await writeCatalogs(d, data);
    if (catalogVersion === version && activeDest() === d){
      catalogDirty = false;
      setCatalogStatus('Cuentas y listas guardadas en la hoja activa de tu Google Drive.');
    }
  }).catch(e => {
    if (catalogVersion === version) setCatalogStatus('No se pudieron guardar los catálogos: ' + ((e && e.message) || 'error desconocido'));
  });
}
async function loadCatalogs(d){
  const request = ++catalogLoadVersion;
  const version = catalogVersion;
  setCatalogStatus('Cargando cuentas y listas desde la hoja activa…');
  try {
    const data = await readCatalogs(d);
    if (request !== catalogLoadVersion || activeDest() !== d) return;
    if (catalogDirty || catalogVersion !== version){
      persistCatalogs();
      return;
    }
    applyCatalogData(data);
    catalogDirty = data.needsSave;
    refreshChips(); update();
    if (catalogDirty) persistCatalogs();
    else setCatalogStatus('Cuentas y listas cargadas desde la hoja activa de tu Google Drive.');
  } catch (e) {
    if (request === catalogLoadVersion && activeDest() === d){
      setCatalogStatus('No se pudieron cargar los catálogos: ' + ((e && e.message) || 'error desconocido'));
    }
  }
}
async function listSheets(){
  const q = "appProperties has { key='registroMov' and value='1' } and trashed=false and mimeType='application/vnd.google-apps.spreadsheet'";
  const j = await gapi('https://www.googleapis.com/drive/v3/files?q=' + encodeURIComponent(q) + '&orderBy=createdTime%20desc&pageSize=50&fields=' + encodeURIComponent('files(id,name,webViewLink,appProperties)'));
  return j.files || [];
}
async function createSheet(title){
  const j = await gapi('https://sheets.googleapis.com/v4/spreadsheets', {method:'POST', body:JSON.stringify({properties:{title}, sheets:[{properties:{title:TAB, gridProperties:{frozenRowCount:1, columnCount:COLS.length}}}]})});
  const id = j.spreadsheetId;
  await gapi('https://www.googleapis.com/drive/v3/files/' + id + '?fields=id', {method:'PATCH', body:JSON.stringify({appProperties:{registroMov:'1', activa:'1'}})});
  await gapi('https://sheets.googleapis.com/v4/spreadsheets/' + id + '/values/' + encodeURIComponent(TAB + '!A1:' + SHEET_LAST_COL + '1') + '?valueInputOption=RAW', {method:'PUT', body:JSON.stringify({values:[COLS.map(c => c[1])]})});
  return {id, name:j.properties.title, link:j.spreadsheetUrl};
}
async function persistActive(){
  const a = activeDest(); if (!a || !haveToken()) return;
  for (const x of SHEET.dests){
    const want = x === a;
    if (x.flag === want) continue;
    try { await gapi('https://www.googleapis.com/drive/v3/files/' + x.sheetId + '?fields=id', {method:'PATCH', body:JSON.stringify({appProperties:{activa: want ? '1' : '0'}})}); x.flag = want; } catch (_) {}
  }
}
function queueUnsynced(d){
  const q = queuedIds(d), todo = records.filter(r => !d.synced[r.id] && !q.has(r.id));
  for (let i = 0; i < todo.length; i += 25){
    const part = todo.slice(i, i + 25);
    d.queue.push({type:'bulk', id:'__bulk__' + Date.now() + '_' + i, rows:part.map(r => sheetRow(r.row)), ids:part.map(r => r.id)});
  }
}
async function loadSheets(){
  if (DRIVE.loading) return;
  DRIVE.loading = true;
  try {
    driveMsg('Buscando tu hoja en Google Drive…');
    let files = await listSheets();
    if (!files.length){
      driveMsg('Creando tu hoja en tu Google Drive (solo la primera vez)…');
      const f = await createSheet('Registro de movimientos ' + new Date().getFullYear());
      files = [{id:f.id, name:f.name, webViewLink:f.link, appProperties:{activa:'1'}}];
    }
    const prev = new Map(SHEET.dests.map(x => [x.sheetId, x]));
    SHEET.dests = files.map(f => {
      const o = prev.get(f.id) || newDest();
      o.sheetId = f.id; o.name = f.name; o.link = f.webViewLink || ('https://docs.google.com/spreadsheets/d/' + f.id + '/edit');
      o.flag = (f.appProperties || {}).activa === '1';
      return o;
    });
    const act = SHEET.dests.find(x => x.id === SHEET.activeId) || SHEET.dests.find(x => x.flag) || SHEET.dests[0];
    SHEET.activeId = act.id; listSig = ''; DRIVE.ready = true;
    authBarHide();
    await ensureMovementColumnFormats(act);
    await loadCatalogs(act);
    queueUnsynced(act);
    renderSync(); retryAll();
    driveMsg('Listo: tus movimientos se guardan en «' + act.name + '».');
  } catch (e) { driveMsg(friendly(e)); if (e.auth) authBarShow(friendly(e)); }
  finally { DRIVE.loading = false; renderSync(); }
}

function sheetDateValue(value){
  const match = String(value == null ? '' : value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) throw new Error('La fecha debe tener el formato AAAA-MM-DD.');
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error('La fecha no es válida.');
  }
  return (date.getTime() - Date.UTC(1899, 11, 30)) / 86400000;
}
const sheetRow = r => COLS.map(([k]) => {
  const v = r[k];
  if (NUMERIC_KEYS.includes(k) && v !== '' && v != null) return Number(v);
  if (k === 'fecha') return sheetDateValue(v);
  if (k === 'primeraCuota') return v ? sheetDateValue(v) : '';
  return String(v == null ? '' : v);
});
const queuedIds = d => { const s = new Set(); d.queue.forEach(o => (o.type === 'bulk' ? o.ids : [o.id]).forEach(i => s.add(i))); return s; };
/* Una cola por hoja. Una edición o eliminación va a la hoja activa y a toda hoja donde la fila ya existe o está pendiente. */
function targetsFor(id){ return SHEET.dests.filter(d => d.id === SHEET.activeId || d.synced[id] || queuedIds(d).has(id)); }
function enqueue(op){
  const ts = targetsFor(op.id);
  ts.forEach(d => {
    d.queue = d.queue.filter(o => o === d.inflight || o.id !== op.id);   // nunca se descarta el envío en curso
    d.queue.push(Object.assign({}, op));
  });
  renderSync(); ts.forEach(flushDest);
}
function enqueueRecord(rec){ enqueue({type:'upsert', id:rec.id, row:sheetRow(rec.row)}); }
const payloadOf = op => op.type === 'delete' ? {action:'delete', id:op.id} : op.type === 'bulk' ? {action:'bulk', rows:op.rows} : {action:'upsert', row:op.row};

async function readIds(d){
  const j = await gapi('https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId + '/values/' + encodeURIComponent(TAB + '!A:A'));
  const ids = {};
  (j.values || []).forEach((v, i) => { if (v && v[0] != null && i > 0) ids[String(v[0])] = i + 1; });
  return ids;
}
async function ensureTabId(d){
  if (d.tabId != null) return d.tabId;
  const j = await gapi('https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId + '?fields=sheets.properties(sheetId,title)');
  const t = (j.sheets || []).map(s => s.properties).find(p => p.title === TAB);
  if (!t){ const e = new Error('No se encontró la pestaña «' + TAB + '» en la hoja. No la cambies de nombre.'); e.fatal = true; throw e; }
  d.tabId = t.sheetId; return d.tabId;
}
async function ensureMovementColumnFormats(d){
  if (d.movementFormatsReady) return;
  const tabId = await ensureTabId(d);
  const expectedReturnCol = COLS.findIndex(([key]) => key === 'expectativaAnual');
  await gapi('https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId + ':batchUpdate', {
    method:'POST',
    body:JSON.stringify({requests:[
      {repeatCell:{
        range:{sheetId:tabId, startRowIndex:1, startColumnIndex:1, endColumnIndex:2},
        cell:{userEnteredFormat:{numberFormat:{type:'DATE', pattern:'dd/MM/yyyy'}}},
        fields:'userEnteredFormat.numberFormat'
      }},
      {repeatCell:{
        range:{sheetId:tabId, startRowIndex:1, startColumnIndex:expectedReturnCol, endColumnIndex:expectedReturnCol + 1},
        cell:{userEnteredFormat:{numberFormat:{type:'NUMBER', pattern:'0.####"%"'}}},
        fields:'userEnteredFormat.numberFormat'
      }}
    ]})
  });
  d.movementFormatsReady = true;
}
async function send(d, payload){
  try {
    if (!haveToken()) return {ok:false, fatal:true, auth:true, error:'Conecta Google Drive con el botón «Conectar Google Drive» para guardar en tu hoja.'};
    const base = 'https://sheets.googleapis.com/v4/spreadsheets/' + d.sheetId;
    if (payload.action === 'ping'){ const j = await gapi(base + '?fields=properties.title'); return {ok:true, confirmed:true, tab:j.properties.title}; }
    if (payload.action !== 'delete' && !d.headersReady){
      const firstAddedColIndex = 23;
      const firstAddedCol = String.fromCharCode(65 + firstAddedColIndex);
      const colRange = encodeURIComponent(TAB + '!' + firstAddedCol + ':' + SHEET_LAST_COL);
      const column = await gapi(base + '/values/' + colRange);
      const values = column.values || [];
      for (let i = 0; i < COLS.length - firstAddedColIndex; i++){
        const colIndex = firstAddedColIndex + i;
        const colLetter = columnLetter(colIndex + 1);
        const expected = COLS[colIndex][1];
        const header = values.length && values[0][i] != null ? values[0][i] : '';
        const hasData = values.slice(1).some(row => row[i] != null && row[i] !== '');
        if ((header && header !== expected) || (header !== expected && hasData)){
          const e = new Error('No se pudo agregar la columna «' + expected + '»: la columna ' + colLetter + ' ya contiene datos en tu hoja. Conserva una copia y libera esa columna para continuar.');
          e.fatal = true; throw e;
        }
        if (header !== expected){
          await gapi(base + '/values/' + encodeURIComponent(TAB + '!' + colLetter + '1') + '?valueInputOption=RAW', {method:'PUT', body:JSON.stringify({values:[[expected]]})});
        }
      }
      d.headersReady = true;
    }
    if (payload.action !== 'delete') await ensureMovementColumnFormats(d);
    const ids = await readIds(d);
    if (payload.action === 'delete'){
      const row = ids[payload.id];
      if (row){ const tabId = await ensureTabId(d); await gapi(base + ':batchUpdate', {method:'POST', body:JSON.stringify({requests:[{deleteDimension:{range:{sheetId:tabId, dimension:'ROWS', startIndex:row - 1, endIndex:row}}}]})}); }
      return {ok:true, confirmed:true};
    }
    const rows = payload.action === 'bulk' ? payload.rows : [payload.row];
    const updates = [], adds = [];
    rows.forEach(r => { const row = ids[String(r[0])]; if (row) updates.push({range:TAB + '!A' + row + ':' + SHEET_LAST_COL + row, values:[r]}); else adds.push(r); });
    if (updates.length) await gapi(base + '/values:batchUpdate', {method:'POST', body:JSON.stringify({valueInputOption:'RAW', data:updates})});
    if (adds.length) await gapi(base + '/values/' + encodeURIComponent(TAB + '!A:' + SHEET_LAST_COL) + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', {method:'POST', body:JSON.stringify({values:adds})});
    return {ok:true, confirmed:true};
  } catch (e) { return {ok:false, auth:!!e.auth, fatal:!!e.fatal || !!e.auth, error:friendly(e)}; }
}
async function flushDest(d){
  if (d.busy || !SHEET.dests.includes(d)) return;
  d.busy = true; clearTimeout(d.timer); renderSync();
  try {
    while (d.queue.length){
      const op = d.queue[0]; d.inflight = op;
      const res = await send(d, payloadOf(op));
      d.inflight = null;
      if (!SHEET.dests.includes(d)) return;
      if (!res.ok){
        d.error = res.error; d.fatal = !!res.fatal; d.auth = !!res.auth;
        if (d.auth && SESSION) authBarShow(res.error);
        if (!d.fatal){ d.attempts++; d.timer = setTimeout(() => flushDest(d), Math.min(300000, 15000 * Math.pow(2, d.attempts - 1))); }
        break;
      }
      const i = d.queue.indexOf(op); if (i > -1) d.queue.splice(i, 1);   // se quita exactamente el envío confirmado
      d.error = ''; d.fatal = false; d.auth = false; d.attempts = 0; d.lastOk = stamp().slice(11, 16); d.unconfirmed = false;
      if (op.type === 'delete') delete d.synced[op.id];
      else if (op.type === 'bulk') op.ids.forEach(id => { d.synced[id] = true; });
      else d.synced[op.id] = true;
      renderSync();
    }
  } finally { d.busy = false; d.inflight = null; renderSync(); }
}
function unsyncedFor(d){ const q = queuedIds(d); return records.filter(r => !d.synced[r.id] && !q.has(r.id)).length; }
function destStatus(d){
  if (d.busy) return 'Enviando…';
  if (d.error) return d.auth ? 'En pausa: ' + d.error : d.fatal ? 'Detenido: ' + d.error + ' Corrígelo y pulsa «Reintentar envíos pendientes».' : 'No se pudo enviar: ' + d.error + ' Se reintenta automáticamente (intento ' + d.attempts + ').';
  if (d.queue.length) return d.queue.length + ' envíos pendientes.';
  return 'Al día' + (d.lastOk ? ' (último envío ' + d.lastOk + ')' : '') + '.';
}
let listSig = '';
function renderSync(){
  const d = activeDest(), chip = $('#syncChip'), sel = $('#destSel');
  const want = SHEET.dests.map(x => x.id + ':' + x.name).join('|');
  if (sel.dataset.sig !== want){
    sel.replaceChildren(h('option', {value:'', text:'Ninguna (solo en esta página)'}), ...SHEET.dests.map(x => h('option', {value:x.id, text:x.name})));
    sel.dataset.sig = want;
  }
  sel.value = SHEET.activeId;
  if (!d){ chip.textContent = DRIVE.ready ? 'Sin hoja seleccionada: los movimientos solo quedan en esta página.' : 'Aún no conectas Google Drive: pulsa «Conectar Google Drive» para guardar en tu hoja.'; }
  else {
    const u = unsyncedFor(d);
    let t = 'Hoja «' + d.name + '». ' + destStatus(d);
    if (u) t += ' ' + u + (u === 1 ? ' movimiento guardado aún no está' : ' movimientos guardados aún no están') + ' en esta hoja: usa «Enviar todos los movimientos guardados».';
    const otros = SHEET.dests.filter(x => x !== d && (x.queue.length || x.error));
    if (otros.length) t += ' Otras hojas con envíos pendientes: ' + otros.map(x => x.name).join(', ') + '.';
    chip.textContent = t;
  }
  $('#btnConnect').textContent = haveToken() ? 'Reconectar Google Drive' : 'Conectar Google Drive';
  const sig = SHEET.dests.map(x => x.id + x.name + (x.id === SHEET.activeId)).join('|');
  const list = $('#destList');
  if (sig !== listSig){
    listSig = sig; list.replaceChildren();
    if (!SHEET.dests.length) list.append(h('p', {class:'help', text:'Aún no hay hoja conectada. Pulsa «Conectar Google Drive»: la primera vez se crea una hoja nueva en tu Drive y después se reconoce sola en cualquier dispositivo.'}));
    for (const x of SHEET.dests){
      const act = x.id === SHEET.activeId;
      list.append(h('div', {class:'dest' + (act ? ' active' : '')},
        h('div', {class:'meta'}, h('strong', {text:x.name + (act ? ' (activa)' : '')}),
          h('div', {class:'help'}, h('a', {href:x.link, target:'_blank', rel:'noopener', text:'Abrir en Google Sheets'})),
          h('div', {class:'help', 'data-st':x.id})),
        h('div', {class:'btns'},
          h('button', {type:'button', class:'btn btn-secondary btn-sm', disabled:act, text:'Usar esta hoja', 'aria-label':'Usar ' + x.name + ' como hoja activa', onclick:async () => {
            SHEET.activeId = x.id; renderSync();
            try { await ensureMovementColumnFormats(x); flushDest(x); await persistActive(); await loadCatalogs(x); }
            catch (e) { driveMsg(friendly(e)); if (e.auth) authBarShow(friendly(e)); }
          }}),
          h('button', {type:'button', class:'btn btn-secondary btn-sm', text:'Probar conexión', 'aria-label':'Probar conexión con ' + x.name, onclick:() => testDest(x)}))));
    }
  }
  list.querySelectorAll('[data-st]').forEach(el => { const x = SHEET.dests.find(y => y.id === el.dataset.st); if (x) el.textContent = destStatus(x); });
  $('#btnRetry').disabled = !SHEET.dests.some(x => x.queue.length && !x.busy);
  $('#btnBulk').disabled = !d || !records.length || d.busy;
}
async function testDest(x){
  const m = $('#sheetMsg'); m.textContent = 'Probando conexión con «' + x.name + '»…';
  const r = await send(x, {action:'ping'});
  m.textContent = r.ok ? 'Conexión confirmada con «' + r.tab + '». Tus movimientos se guardan en la pestaña «' + TAB + '».' : 'Falló la prueba con «' + x.name + '»: ' + r.error;
}
$('#destSel').addEventListener('change', async e => {
  SHEET.activeId = e.target.value; renderSync();
  const d = activeDest();
  if (d){
    try { await ensureMovementColumnFormats(d); flushDest(d); await persistActive(); await loadCatalogs(d); }
    catch (error) { driveMsg(friendly(error)); if (error.auth) authBarShow(friendly(error)); }
  }
});
function retryAll(){ SHEET.dests.forEach(x => { if (x.queue.length){ x.error = ''; x.fatal = false; x.auth = false; x.attempts = 0; flushDest(x); } }); }
$('#btnRetry').addEventListener('click', retryAll);
$('#btnBulk').addEventListener('click', () => {
  const d = activeDest(); if (!d) return;
  d.queue = d.queue.filter(o => o === d.inflight || o.type !== 'bulk');
  for (let i = 0; i < records.length; i += 25){
    const part = records.slice(i, i + 25);
    d.queue.push({type:'bulk', id:'__bulk__' + (i / 25), rows:part.map(r => sheetRow(r.row)), ids:part.map(r => r.id)});
  }
  $('#sheetMsg').textContent = 'Enviando ' + records.length + ' movimientos a «' + d.name + '». Los que ya existan se actualizan, no se duplican.';
  renderSync(); flushDest(d);
});
$('#btnConnect').addEventListener('click', connectDrive);
$('#btnConnectBar').addEventListener('click', connectDrive);
$('#btnNewSheet').addEventListener('click', async () => {
  const err = $('#destErr'); err.textContent = '';
  const name = $('#dName').value.replace(/\s+/g, ' ').trim() || ('Registro de movimientos ' + new Date().getFullYear());
  if (!haveToken()){ err.textContent = 'Error: primero pulsa «Conectar Google Drive».'; return; }
  if (SHEET.dests.some(x => norm(x.name) === norm(name))) { err.textContent = 'Error: ya existe una hoja con ese nombre.'; return; }
  try {
    driveMsg('Creando «' + name + '» en tu Google Drive…');
    const f = await createSheet(name);
    const d = newDest(); d.sheetId = f.id; d.name = f.name; d.link = f.link; d.flag = true;
    SHEET.dests.unshift(d); SHEET.activeId = d.id; listSig = '';
    await persistActive();
    await loadCatalogs(d);
    $('#dName').value = '';
    renderSync(); driveMsg('Listo: se creó «' + f.name + '» y ahora es tu hoja activa.');
  } catch (e) { driveMsg(friendly(e)); }
});
window.addEventListener('online', () => { SHEET.dests.forEach(x => { if (x.queue.length && !x.fatal){ x.attempts = 0; flushDest(x); } }); });
document.addEventListener('submit', e => e.preventDefault());

/* ---------- arranque ---------- */
applyTheme(document.documentElement.dataset.theme || 'azul');
$('#themeOptions').addEventListener('click', e => { const choice = e.target.closest('[data-theme-choice]'); if (choice) applyTheme(choice.dataset.themeChoice); });
let atmosphereFrame=0;
let latestPointerEvent;
window.addEventListener('pointermove',e=>{
  latestPointerEvent=e;
  if(atmosphereFrame)return;
  atmosphereFrame=requestAnimationFrame(()=>{
    atmosphereFrame=0;
    if(latestPointerEvent)moveThemeAtmosphere(latestPointerEvent);
  });
},{passive:true});
$('#motionToggle').addEventListener('change', e => {
  document.documentElement.dataset.motion = e.target.checked ? 'on' : 'off';
  if(!e.target.checked){
    const atmosphere=$('#themeAtmosphere');
    atmosphere.style.setProperty('--background-drift-x','0px');
    atmosphere.style.setProperty('--background-drift-y','0px');
    atmosphere.querySelectorAll('.theme-particle').forEach(particle=>{
      particle.style.setProperty('--drift-x','0px');
      particle.style.setProperty('--drift-y','0px');
    });
  }
});
renderSync();
update();
initAuth();
})();
