// 目擊地圖（Vue 3 + Leaflet）：動物清單與座標都來自 Express API / NeDB
let map, layer; // Leaflet 物件不放進 data，避免被 Vue 包成 Proxy
Vue.createApp({
  components: { FxBtn },
  data: () => ({ categories: [], animals: [], id: '', points: [], status: '載入中…' }),
  computed: { animal() { return this.animals.find(a => a.id === this.id); } },
  watch: { id() { history.replaceState(null, '', '?id=' + this.id); this.load(); } },
  methods: {
    img: a => imgUrl(a),
    async load() {
      const id = this.id, name = this.animal.name;
      this.points = []; layer.clearLayers(); this.status = '讀取目擊地點…';
      try {
        const r = await api(`/api/animals/${id}/observations`);
        if (id !== this.id) return;
        this.points = r.points;
        this.status = r.points.length ? `地圖上有 ${r.points.length} 筆目擊紀錄` : id === 'thylacine' ? '袋狼已經滅絕，沒有可以標示的野外目擊紀錄。' : `目前沒有${name}的公開目擊紀錄。`;
        r.points.forEach(p => L.circleMarker([p.lat, p.lng], p.obscured
          ? { radius: 7, color: '#d9812a', weight: 2.5, fillColor: '#fff', fillOpacity: 0.35 }
          : { radius: 7, color: '#fff', weight: 1.5, fillColor: '#5b6b4f', fillOpacity: 0.95 }).bindPopup(() => this.popup(p, name), { autoPanPaddingTopLeft: [54, 12], maxWidth: 240 }).addTo(layer));
        this.fit();
      } catch (e) { if (id === this.id) this.status = e.message; }
    },
    popup(p, name) { // 用 textContent 放外部資料，避免夾帶 HTML
      const d = document.createElement('div'), add = (tag, t) => { const e = document.createElement(tag); e.textContent = t; d.appendChild(e); return e; };
      add('b', name); if (p.place) add('div', p.place); if (p.date) add('div', p.date.replace(/-/g, '/')); if (p.obscured) add('div', '位置已模糊處理');
      const a = add('a', `${p.by || 'iNaturalist'} 的觀察紀錄`); a.href = 'https://www.inaturalist.org/observations/' + p.id; a.target = '_blank'; a.rel = 'noopener';
      return d;
    },
    fit() {
      if (this.points.length) map.fitBounds(this.points.map(p => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 9 });
      else map.setView([-27, 146], 3);
    },
    random() { let n; do n = this.animals[Math.floor(Math.random() * this.animals.length)].id; while (n === this.id); this.id = n; }
  },
  async mounted() {
    map = L.map('map', { minZoom: 2, worldCopyJump: true, preferCanvas: true, scrollWheelZoom: false }).setView([-27, 146], 3);
    map.on('focus', () => map.scrollWheelZoom.enable()).on('blur', () => map.scrollWheelZoom.disable()); // 點一下地圖後才用滾輪縮放，不擋頁面捲動
    const street = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 貢獻者' }).addTo(map);
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 17, attribution: '影像 © Esri 與其資料提供者' });
    L.control.layers({ '街道地圖': street, '衛星影像': sat }).addTo(map); L.control.scale({ imperial: false }).addTo(map);
    layer = L.layerGroup().addTo(map);
    try { [this.categories, this.animals] = await Promise.all([api('/api/categories'), api('/api/animals')]); }
    catch (e) { this.status = e.message; const p = document.createElement('p'); p.className = 'api-msg'; p.textContent = e.message; document.getElementById('app').before(p); return; }
    const want = new URLSearchParams(location.search).get('id');
    this.id = this.animals.some(a => a.id === want) ? want : 'koala';
  }
}).mount('#app');
