// ===== CONFIGURACIÓ =====
const CITY_COORDS = {
  santacoloma: { lat: 41.4515, lng: 2.2086 },
  barcelona:   { lat: 41.3851, lng: 2.1734 },
  badalona:    { lat: 41.4500, lng: 2.2470 }
};

let map, userMarker, userCircle, infoWindow;
let polygons   = { free: [], blue: [], green: [], private: [] };
let reportMarkers = [];
let layerVisible  = { free: true, blue: true, green: true, private: true, reports: true };
let reports = [];
let userLocation = null;
let recognition  = null;
let activeReportType = 'free';
let reportIdCounter  = 1;

// ===== ZONES D'APARCAMENT (Santa Coloma de Gramenet) =====
const PARKING_ZONES = [
  // ---- GRATUÏTES ----
  { id:'z1', type:'free', name:'C/ Pirineus — Aparcament gratuït',
    coords:[{lat:41.4538,lng:2.2101},{lat:41.4540,lng:2.2115},{lat:41.4534,lng:2.2117},{lat:41.4532,lng:2.2103}],
    info:{ places:'~35 places', horari:'Sense restricció', preu:'Gratuït' }},
  { id:'z2', type:'free', name:'Rbla. Sant Sebastià — lateral nord',
    coords:[{lat:41.4508,lng:2.2060},{lat:41.4510,lng:2.2078},{lat:41.4505,lng:2.2079},{lat:41.4503,lng:2.2061}],
    info:{ places:'~20 places', horari:'Sense restricció', preu:'Gratuït' }},
  { id:'z3', type:'free', name:'C/ Guipúscoa — Zona residencial',
    coords:[{lat:41.4490,lng:2.2100},{lat:41.4492,lng:2.2120},{lat:41.4486,lng:2.2122},{lat:41.4484,lng:2.2102}],
    info:{ places:'~28 places', horari:'Sense restricció', preu:'Gratuït' }},
  { id:'z4', type:'free', name:'C/ Lleida — Aparcament gratuït',
    coords:[{lat:41.4560,lng:2.2080},{lat:41.4562,lng:2.2098},{lat:41.4556,lng:2.2099},{lat:41.4554,lng:2.2081}],
    info:{ places:'~18 places', horari:'Sense restricció', preu:'Gratuït' }},
  { id:'z5', type:'free', name:'C/ Tarragona — lateral',
    coords:[{lat:41.4470,lng:2.2140},{lat:41.4472,lng:2.2158},{lat:41.4466,lng:2.2160},{lat:41.4464,lng:2.2142}],
    info:{ places:'~22 places', horari:'Sense restricció', preu:'Gratuït' }},

  // ---- ZONA BLAVA ----
  { id:'z6', type:'blue', name:'Rbla. Anselm Clavé — Zona blava',
    coords:[{lat:41.4518,lng:2.2070},{lat:41.4520,lng:2.2090},{lat:41.4514,lng:2.2092},{lat:41.4512,lng:2.2072}],
    info:{ places:'~40 places', horari:'L-V 9:00–14:00 / 16:00–20:00 · S 9:00–14:00', preu:'0,80 €/h (màx. 2h)' }},
  { id:'z7', type:'blue', name:'C/ Mossèn Jacint Verdaguer — Zona blava',
    coords:[{lat:41.4528,lng:2.2055},{lat:41.4530,lng:2.2070},{lat:41.4524,lng:2.2072},{lat:41.4522,lng:2.2056}],
    info:{ places:'~25 places', horari:'L-V 9:00–14:00 / 16:00–20:00', preu:'0,80 €/h (màx. 2h)' }},
  { id:'z8', type:'blue', name:'C/ Torres i Bages — Zona blava',
    coords:[{lat:41.4500,lng:2.2085},{lat:41.4502,lng:2.2100},{lat:41.4496,lng:2.2102},{lat:41.4494,lng:2.2086}],
    info:{ places:'~30 places', horari:'L-V 9:00–20:00 · S 9:00–14:00', preu:'0,80 €/h (màx. 2h)' }},
  { id:'z9', type:'blue', name:'Av. Palència — Zona blava centre',
    coords:[{lat:41.4515,lng:2.2108},{lat:41.4517,lng:2.2125},{lat:41.4511,lng:2.2127},{lat:41.4509,lng:2.2109}],
    info:{ places:'~45 places', horari:'L-V 9:00–14:00 / 16:00–20:00', preu:'0,80 €/h (màx. 2h)' }},

  // ---- ZONA VERDA/RESIDENTS ----
  { id:'z10', type:'green', name:'Pl. de la Vila — Zona verda residents',
    coords:[{lat:41.4525,lng:2.2088},{lat:41.4527,lng:2.2105},{lat:41.4521,lng:2.2107},{lat:41.4519,lng:2.2089}],
    info:{ places:'~35 places', horari:'L-V 9:00–14:00 / 16:00–20:00', preu:'Residents: gratuït · Visitants: 1,20 €/h' }},
  { id:'z11', type:'green', name:'C/ Santa Rosa — Zona resident',
    coords:[{lat:41.4542,lng:2.2068},{lat:41.4544,lng:2.2085},{lat:41.4538,lng:2.2087},{lat:41.4536,lng:2.2069}],
    info:{ places:'~20 places', horari:'L-V 9:00–20:00', preu:'Residents: gratuït · Visitants: 1,20 €/h' }},
  { id:'z12', type:'green', name:'C/ Indústria — Zona verda',
    coords:[{lat:41.4480,lng:2.2115},{lat:41.4482,lng:2.2135},{lat:41.4476,lng:2.2137},{lat:41.4474,lng:2.2117}],
    info:{ places:'~28 places', horari:'L-V 9:00–14:00 / 16:00–20:00', preu:'Residents: gratuït · Visitants: 1,20 €/h' }},

  // ---- PÀRQUINGS PRIVATS ----
  { id:'z13', type:'private', name:'Pàrquing Plaça de la Vila',
    coords:[{lat:41.4521,lng:2.2092},{lat:41.4524,lng:2.2105},{lat:41.4518,lng:2.2107},{lat:41.4515,lng:2.2093}],
    info:{ places:'220 places', horari:'24 h tots els dies', preu:'1,80 €/h · Abonament mensual disponible', telefon:'93 462 XX XX' }},
  { id:'z14', type:'private', name:'Pàrquing Estació RENFE',
    coords:[{lat:41.4496,lng:2.2055},{lat:41.4500,lng:2.2075},{lat:41.4493,lng:2.2077},{lat:41.4489,lng:2.2057}],
    info:{ places:'180 places', horari:'L-D 6:00–24:00', preu:'1,50 €/h · Abonament mensual', telefon:'93 462 YY YY' }},
  { id:'z15', type:'private', name:'Pàrquing C/ Guipúscoa',
    coords:[{lat:41.4487,lng:2.2108},{lat:41.4490,lng:2.2122},{lat:41.4484,lng:2.2124},{lat:41.4481,lng:2.2110}],
    info:{ places:'95 places', horari:'24 h', preu:'1,60 €/h', telefon:'93 462 ZZ ZZ' }},
  { id:'z16', type:'private', name:'Pàrquing Mercat Municipal',
    coords:[{lat:41.4534,lng:2.2042},{lat:41.4537,lng:2.2058},{lat:41.4531,lng:2.2060},{lat:41.4528,lng:2.2044}],
    info:{ places:'120 places', horari:'L-S 7:00–22:00', preu:'1h gratuïta amb compra · 1,20 €/h després', telefon:'93 462 WW WW' }}
];

const ZONE_STYLES = {
  free:    { fillColor:'#22c55e', strokeColor:'#16a34a' },
  blue:    { fillColor:'#3b82f6', strokeColor:'#1d4ed8' },
  green:   { fillColor:'#10b981', strokeColor:'#059669' },
  private: { fillColor:'#8b5cf6', strokeColor:'#6d28d9' }
};

const TYPE_LABELS = {
  free:'Aparcament gratuït', blue:'Zona blava',
  green:'Zona verda — Residents', private:'Pàrquing privat'
};

const REPORT_LABELS = {
  free:  { label:'Plaça lliure',   emoji:'🟢', color:'#22c55e' },
  closed:{ label:'Zona tallada',   emoji:'🔴', color:'#ef4444' },
  event: { label:'Esdeveniment',   emoji:'🟡', color:'#eab308' },
  full:  { label:'Zona plena',     emoji:'🟠', color:'#f97316' },
  info:  { label:'Informació',     emoji:'🔵', color:'#3b82f6' }
};

// ===== INIT MAP (callback de Google Maps) =====
function initMap() {
  map = new google.maps.Map(document.getElementById('map'), {
    center: CITY_COORDS.santacoloma,
    zoom: 16,
    mapTypeId: 'roadmap',
    disableDefaultUI: false,
    zoomControl: true,
    mapTypeControl: false,
    streetViewControl: true,
    fullscreenControl: false,
    styles: GOOGLE_MAP_STYLE
  });

  infoWindow = new google.maps.InfoWindow();

  drawZones();
  populateZoneSelect();
  locateUser();
  addSampleReports();
  renderRecentReports();
  updateStats();
  setInterval(expireReports, 30000);
}

// ===== DIBUIXAR ZONES =====
function drawZones() {
  PARKING_ZONES.forEach(zone => {
    const style = ZONE_STYLES[zone.type];
    const poly = new google.maps.Polygon({
      paths: zone.coords,
      strokeColor: style.strokeColor,
      strokeOpacity: 0.9,
      strokeWeight: 2,
      fillColor: style.fillColor,
      fillOpacity: 0.35,
      map: map
    });

    poly.zoneData = zone;
    polygons[zone.type].push(poly);

    poly.addListener('click', (e) => {
      infoWindow.setContent(buildZonePopup(zone));
      infoWindow.setPosition(e.latLng);
      infoWindow.open(map);
    });

    // Etiqueta central
    const center = getPolyCenter(zone.coords);
    const label = new google.maps.Marker({
      position: center,
      map: map,
      icon: { url: 'data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg"/>',
              scaledSize: new google.maps.Size(1,1) },
      label: {
        text: zone.name.split('—')[0].trim().substring(0, 22),
        color: '#ffffff',
        fontSize: '11px',
        fontWeight: 'bold'
      },
      zIndex: 1
    });
    label.zoneType = zone.type;
    polygons[zone.type].push(label);
  });
}

function getPolyCenter(coords) {
  const lat = coords.reduce((s,c) => s + c.lat, 0) / coords.length;
  const lng = coords.reduce((s,c) => s + c.lng, 0) / coords.length;
  return { lat, lng };
}

function buildZonePopup(zone) {
  const i = zone.info;
  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${getPolyCenter(zone.coords).lat},${getPolyCenter(zone.coords).lng}&travelmode=driving`;
  return `<div style="font-family:system-ui,sans-serif;min-width:220px;max-width:280px">
    <div style="font-weight:800;font-size:1rem;margin-bottom:4px;color:#1a202c">${zone.name}</div>
    <div style="display:inline-block;font-size:0.73rem;font-weight:700;padding:2px 8px;border-radius:4px;margin-bottom:8px;
      background:${ZONE_STYLES[zone.type].fillColor}22;color:${ZONE_STYLES[zone.type].strokeColor}">${TYPE_LABELS[zone.type]}</div>
    ${i.places  ? `<div style="font-size:0.83rem;margin:2px 0;color:#4a5568"><strong>Places:</strong> ${i.places}</div>` : ''}
    ${i.horari  ? `<div style="font-size:0.83rem;margin:2px 0;color:#4a5568"><strong>Horari:</strong> ${i.horari}</div>` : ''}
    ${i.preu    ? `<div style="font-size:0.83rem;margin:2px 0;color:#4a5568"><strong>Preu:</strong> ${i.preu}</div>` : ''}
    ${i.telefon ? `<div style="font-size:0.83rem;margin:2px 0;color:#4a5568"><strong>Tel:</strong> ${i.telefon}</div>` : ''}
    <div style="display:flex;gap:6px;margin-top:10px">
      <a href="${navUrl}" target="_blank"
        style="padding:5px 12px;background:#1a73e8;color:#fff;border-radius:6px;font-size:0.78rem;font-weight:700;text-decoration:none">
        Navegar</a>
      <button onclick="closeInfoAndReport('${zone.id}')"
        style="padding:5px 12px;background:#f1f3f4;color:#444;border:none;border-radius:6px;font-size:0.78rem;font-weight:700;cursor:pointer">
        Reportar</button>
    </div>
  </div>`;
}

function closeInfoAndReport(zoneId) {
  infoWindow.close();
  openReportForZone(zoneId);
}

// ===== GEOLOCALITZACIÓ =====
function locateUser() {
  if (!navigator.geolocation) { showToast('El teu navegador no suporta geolocalització'); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    placeUserMarker(userLocation);
    map.panTo(userLocation);
    document.getElementById('report-location-text').textContent =
      `Ubicació: ${userLocation.lat.toFixed(5)}, ${userLocation.lng.toFixed(5)}`;
  }, () => {
    userLocation = { ...CITY_COORDS.santacoloma };
    document.getElementById('report-location-text').textContent = 'Ubicació no disponible — usant centre de Santa Coloma';
    showToast('Geolocalització no disponible. Usant Santa Coloma.');
  }, { enableHighAccuracy: true, timeout: 8000 });

  navigator.geolocation.watchPosition(pos => {
    userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    placeUserMarker(userLocation);
    document.getElementById('report-location-text').textContent =
      `Ubicació: ${userLocation.lat.toFixed(5)}, ${userLocation.lng.toFixed(5)}`;
  }, null, { enableHighAccuracy: true });
}

function placeUserMarker(pos) {
  if (userMarker) {
    userMarker.setPosition(pos);
    userCircle.setCenter(pos);
  } else {
    userMarker = new google.maps.Marker({
      position: pos, map,
      title: 'La teva ubicació',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: '#38bdf8', fillOpacity: 1,
        strokeColor: '#ffffff', strokeWeight: 3
      },
      zIndex: 999
    });
    userCircle = new google.maps.Circle({
      center: pos, radius: 80, map,
      strokeColor: '#38bdf8', strokeOpacity: 0.5, strokeWeight: 1,
      fillColor: '#38bdf8', fillOpacity: 0.08
    });
    userMarker.addListener('click', () => {
      infoWindow.setContent('<div style="font-weight:700;color:#1a202c">La teva ubicació</div>');
      infoWindow.open(map, userMarker);
    });
  }
}

// ===== TOGGLE CAPES =====
function toggleLayer(type) {
  layerVisible[type] = !layerVisible[type];
  const btn = document.getElementById('lyr-' + type);
  const visible = layerVisible[type];
  btn.textContent = visible ? 'ON' : 'OFF';
  btn.classList.toggle('active', visible);

  if (type === 'reports') {
    reportMarkers.forEach(m => m.setMap(visible ? map : null));
  } else {
    polygons[type].forEach(p => p.setMap(visible ? map : null));
  }
}

// ===== CANVI DE CIUTAT =====
function changeCity(city) {
  if (city !== 'santacoloma') {
    showToast('Aquesta ciutat estarà disponible aviat!');
    document.getElementById('city-select').value = 'santacoloma';
    return;
  }
  map.panTo(CITY_COORDS[city]);
  map.setZoom(16);
}

// ===== REPORTS =====
function populateZoneSelect() {
  const sel = document.getElementById('report-zone');
  PARKING_ZONES.forEach(z => {
    const opt = document.createElement('option');
    opt.value = z.id; opt.textContent = z.name;
    sel.appendChild(opt);
  });
}

function openReport(type) {
  activeReportType = type;
  document.getElementById('report-type').value = type;
  document.getElementById('modal-report-title').textContent =
    type === 'free' ? 'Reportar plaça lliure' :
    type === 'closed' ? 'Reportar zona tallada' : 'Nou informe';
  openModal('modal-report');
}

function openReportForZone(zoneId) {
  openReport('info');
  document.getElementById('report-zone').value = zoneId;
}

function submitReport() {
  const type     = document.getElementById('report-type').value;
  const zoneId   = document.getElementById('report-zone').value;
  const desc     = document.getElementById('report-desc').value.trim();
  const duration = parseInt(document.getElementById('report-duration').value);
  if (!zoneId) { showToast('Selecciona una zona d\'aparcament'); return; }

  const zone   = PARKING_ZONES.find(z => z.id === zoneId);
  const center = zone ? getPolyCenter(zone.coords) : (userLocation || CITY_COORDS.santacoloma);
  const report = {
    id: reportIdCounter++, type, zoneId,
    zoneName: zone ? zone.name : 'Desconegut',
    desc: desc || REPORT_LABELS[type].label,
    lat: center.lat, lng: center.lng,
    duration,
    expiresAt: Date.now() + duration * 60000,
    confirmYes: 0, confirmNo: 0,
    author: 'Tu', time: new Date()
  };

  reports.push(report);
  addReportMarker(report);
  renderRecentReports();
  updateStats();
  closeModal('modal-report');
  document.getElementById('report-desc').value = '';
  showToast(`${REPORT_LABELS[type].emoji} Report publicat! Gràcies per ajudar la comunitat.`);
}

function addReportMarker(report) {
  const rl = REPORT_LABELS[report.type];
  const marker = new google.maps.Marker({
    position: { lat: report.lat, lng: report.lng },
    map: layerVisible.reports ? map : null,
    title: rl.label,
    icon: {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" fill="${rl.color}" stroke="white" stroke-width="2.5" opacity="0.95"/>
          <text x="18" y="23" text-anchor="middle" font-size="16">${rl.emoji}</text>
        </svg>`
      )}`,
      scaledSize: new google.maps.Size(36, 36),
      anchor: new google.maps.Point(18, 18)
    },
    zIndex: 500
  });

  marker.addListener('click', () => {
    const minsLeft = Math.max(0, Math.round((report.expiresAt - Date.now()) / 60000));
    infoWindow.setContent(`
      <div style="font-family:system-ui,sans-serif;min-width:200px">
        <div style="font-weight:800;font-size:1rem;margin-bottom:6px">${rl.emoji} ${rl.label}</div>
        <div style="font-size:0.83rem;color:#4a5568;margin:2px 0"><strong>Zona:</strong> ${report.zoneName.split('—')[0].trim()}</div>
        <div style="font-size:0.83rem;color:#4a5568;margin:2px 0">${report.desc}</div>
        <div style="font-size:0.83rem;color:#4a5568;margin:2px 0"><strong>Caduca en:</strong> ${minsLeft} min</div>
        <div style="font-size:0.83rem;color:#4a5568;margin:2px 0"><strong>Confirmacions:</strong> ✅ ${report.confirmYes} · ❌ ${report.confirmNo}</div>
        <div style="display:flex;gap:6px;margin-top:8px">
          <button onclick="confirmReport(${report.id},true)"
            style="padding:4px 10px;background:#d1fae5;color:#065f46;border:none;border-radius:6px;font-size:0.78rem;font-weight:700;cursor:pointer">
            ✅ Confirmar</button>
          <button onclick="confirmReport(${report.id},false)"
            style="padding:4px 10px;background:#fee2e2;color:#991b1b;border:none;border-radius:6px;font-size:0.78rem;font-weight:700;cursor:pointer">
            ❌ No vàlid</button>
        </div>
      </div>`);
    infoWindow.open(map, marker);
  });

  report._marker = marker;
  reportMarkers.push(marker);
}

function addSampleReports() {
  const samples = [
    { type:'free',   zoneId:'z6',  desc:'2 places lliures a la cantonada', duration:20, lat:41.4519, lng:2.2080 },
    { type:'closed', zoneId:'z1',  desc:'Mercat setmanal fins les 14h',    duration:120, lat:41.4539, lng:2.2108 },
    { type:'event',  zoneId:'z10', desc:'Cursa popular — carrer tallat fins les 12h', duration:90, lat:41.4526, lng:2.2096 },
    { type:'free',   zoneId:'z2',  desc:'Zona pràcticament buida ara mateix', duration:30, lat:41.4509, lng:2.2069 }
  ];
  samples.forEach(s => {
    const report = {
      id: reportIdCounter++, ...s,
      zoneName: PARKING_ZONES.find(z => z.id === s.zoneId)?.name || s.zoneId,
      expiresAt: Date.now() + s.duration * 60000,
      confirmYes: Math.floor(Math.random() * 8) + 1,
      confirmNo: Math.floor(Math.random() * 2),
      author: ['Marc P.','Anna G.','Jordi R.','Marta S.'][Math.floor(Math.random()*4)],
      time: new Date(Date.now() - Math.random() * 1800000)
    };
    reports.push(report);
    addReportMarker(report);
  });
  renderRecentReports();
  updateStats();
}

function expireReports() {
  const now = Date.now();
  reports = reports.filter(r => {
    if (r.expiresAt < now) {
      if (r._marker) r._marker.setMap(null);
      reportMarkers = reportMarkers.filter(m => m !== r._marker);
      return false;
    }
    return true;
  });
  renderRecentReports();
  updateStats();
}

// ===== CONFIRMACIÓ =====
function confirmReport(id, yes) {
  const r = reports.find(x => x.id === id);
  if (!r) { showToast('Report no trobat o expirat'); return; }
  infoWindow.close();
  if (yes) { r.confirmYes++; showToast('✅ Confirmació registrada. Gràcies!'); }
  else {
    r.confirmNo++;
    showToast('❌ Marcat com a no vàlid. Gràcies!');
    if (r.confirmNo >= 3) {
      if (r._marker) r._marker.setMap(null);
      reportMarkers = reportMarkers.filter(m => m !== r._marker);
      reports = reports.filter(x => x.id !== id);
    }
  }
  renderRecentReports();
  updateStats();
}

function openConfirmList() {
  const list = document.getElementById('confirm-list');
  if (!reports.length) { showToast('No hi ha reports actius per confirmar'); return; }
  list.innerHTML = reports.slice(0, 6).map(r => {
    const rl = REPORT_LABELS[r.type];
    const minsLeft = Math.max(0, Math.round((r.expiresAt - Date.now()) / 60000));
    return `<div class="confirm-card">
      <div class="confirm-badges">
        <span class="cbadge cbadge-time">${rl.emoji} ${rl.label}</span>
        <span class="cbadge cbadge-time">⏱ ${minsLeft} min</span>
        ${r.confirmYes ? `<span class="cbadge cbadge-yes">✅ ${r.confirmYes}</span>` : ''}
        ${r.confirmNo  ? `<span class="cbadge cbadge-no">❌ ${r.confirmNo}</span>` : ''}
      </div>
      <h4>${r.zoneName.split('—')[0].trim()}</h4>
      <p>${r.desc} — <em>${r.author}</em></p>
      <div class="confirm-actions">
        <button class="btn-yes" onclick="confirmReport(${r.id},true);openConfirmList()">✅ Segueix actiu</button>
        <button class="btn-no"  onclick="confirmReport(${r.id},false);openConfirmList()">❌ Ja no és vàlid</button>
      </div>
    </div>`;
  }).join('');
  openModal('modal-confirm');
}

// ===== REPORTS RECENTS =====
function renderRecentReports() {
  const list = document.getElementById('recent-reports-list');
  const sorted = [...reports].sort((a,b) => b.time - a.time).slice(0, 8);
  list.innerHTML = sorted.length
    ? sorted.map(r => {
        const rl = REPORT_LABELS[r.type];
        return `<div class="recent-item type-${r.type}">
          <div class="ri-title">${rl.emoji} ${r.desc}</div>
          <div class="ri-time">${r.zoneName.split('—')[0].trim()} · ${timeAgo(r.time)}</div>
        </div>`;
      }).join('')
    : '<p style="color:#475569;font-size:0.82rem;text-align:center;padding:0.5rem">Cap report actiu</p>';
}

function timeAgo(date) {
  const s = Math.floor((Date.now() - date) / 1000);
  if (s < 60) return 'ara mateix';
  if (s < 3600) return `fa ${Math.floor(s/60)} min`;
  return `fa ${Math.floor(s/3600)}h`;
}

function updateStats() {
  document.getElementById('stat-free').textContent    = reports.filter(r => r.type === 'free').length;
  document.getElementById('stat-closed').textContent  = reports.filter(r => r.type === 'closed' || r.type === 'event').length;
  document.getElementById('stat-reports').textContent = reports.length;
}

// ===== VEU =====
function toggleVoice() {
  openModal('modal-voice');
  startVoiceRecognition();
}

function startVoiceRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const transcript = document.getElementById('voice-transcript');
  const status = document.getElementById('voice-status');
  if (!SR) { simulateVoice(transcript, status); return; }

  recognition = new SR();
  recognition.lang = 'ca-ES';
  recognition.continuous = false;
  recognition.interimResults = true;
  document.getElementById('btn-voice').classList.add('listening');

  recognition.onresult = e => {
    const text = e.results[0][0].transcript.toLowerCase();
    transcript.textContent = text;
    if (e.results[0].isFinal) processVoiceCommand(text, status);
  };
  recognition.onerror = () => { status.textContent = 'Error. Tornant a intentar...'; setTimeout(() => startVoiceRecognition(), 1500); };
  recognition.onend   = () => document.getElementById('btn-voice').classList.remove('listening');
  recognition.start();
  status.textContent = 'Escoltant... parla ara';
}

function simulateVoice(transcript, status) {
  const phrases = ['plaça lliure','zona blava','zona tallada','quines zones hi ha'];
  let i = 0;
  const iv = setInterval(() => {
    transcript.textContent = phrases[i % phrases.length];
    processVoiceCommand(phrases[i % phrases.length], status);
    i++;
    if (i >= phrases.length) clearInterval(iv);
  }, 2000);
}

function processVoiceCommand(text, status) {
  if (text.includes('plaça lliure') || text.includes('plaça')) {
    status.textContent = '✅ "Reportar plaça lliure"';
    setTimeout(() => { closeModal('modal-voice'); openReport('free'); }, 800);
  } else if (text.includes('tallada') || text.includes('tancada')) {
    status.textContent = '✅ "Zona tallada"';
    setTimeout(() => { closeModal('modal-voice'); openReport('closed'); }, 800);
  } else if (text.includes('blava')) {
    status.textContent = '✅ Filtrant zones blaves...';
    setTimeout(() => { closeModal('modal-voice'); ['free','green','private','reports'].forEach(k => { if (layerVisible[k]) toggleLayer(k); }); showToast('Mostrant només zones blaves'); }, 800);
  } else if (text.includes('zones') || text.includes('quines')) {
    status.textContent = '✅ Mostrant totes les zones';
    setTimeout(() => { closeModal('modal-voice'); Object.keys(layerVisible).forEach(k => { if (!layerVisible[k]) toggleLayer(k); }); showToast('Mostrant totes les zones'); }, 800);
  } else {
    status.textContent = `No he entès "${text}". Torna-ho a intentar.`;
  }
}

// ===== PANEL =====
function togglePanel() {
  document.getElementById('side-panel').classList.toggle('open');
  document.getElementById('panel-overlay').classList.toggle('open');
}

// ===== MODALS =====
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if (recognition) { recognition.stop(); recognition = null; }
  document.getElementById('btn-voice').classList.remove('listening');
}
function closeModalOutside(e, id) { if (e.target === document.getElementById(id)) closeModal(id); }

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ===== ESTIL FOSC GOOGLE MAPS =====
const GOOGLE_MAP_STYLE = [
  { elementType:'geometry', stylers:[{color:'#242f3e'}] },
  { elementType:'labels.text.stroke', stylers:[{color:'#242f3e'}] },
  { elementType:'labels.text.fill',   stylers:[{color:'#746855'}] },
  { featureType:'administrative.locality', elementType:'labels.text.fill', stylers:[{color:'#d59563'}] },
  { featureType:'poi',       elementType:'labels.text.fill', stylers:[{color:'#d59563'}] },
  { featureType:'poi.park',  elementType:'geometry',         stylers:[{color:'#263c3f'}] },
  { featureType:'poi.park',  elementType:'labels.text.fill', stylers:[{color:'#6b9a76'}] },
  { featureType:'road',      elementType:'geometry',         stylers:[{color:'#38414e'}] },
  { featureType:'road',      elementType:'geometry.stroke',  stylers:[{color:'#212a37'}] },
  { featureType:'road',      elementType:'labels.text.fill', stylers:[{color:'#9ca5b3'}] },
  { featureType:'road.highway', elementType:'geometry',       stylers:[{color:'#746855'}] },
  { featureType:'road.highway', elementType:'geometry.stroke',stylers:[{color:'#1f2835'}] },
  { featureType:'road.highway', elementType:'labels.text.fill',stylers:[{color:'#f3d19c'}] },
  { featureType:'transit',   elementType:'geometry',         stylers:[{color:'#2f3948'}] },
  { featureType:'transit.station', elementType:'labels.text.fill', stylers:[{color:'#d59563'}] },
  { featureType:'water',     elementType:'geometry',         stylers:[{color:'#17263c'}] },
  { featureType:'water',     elementType:'labels.text.fill', stylers:[{color:'#515c6d'}] },
  { featureType:'water',     elementType:'labels.text.stroke',stylers:[{color:'#17263c'}] }
];
