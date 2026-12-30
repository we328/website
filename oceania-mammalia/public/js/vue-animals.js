// 動物圖鑑（Vue 3）：分類與搜尋都送到 /api/animals，由 NeDB 查詢後回傳
Vue.createApp({
  components: { FxBtn },
  data: () => ({ categories: [], animals: [], cat: new URLSearchParams(location.search).get('cat') || 'all', q: '', loading: true, error: '' }),
  computed: {
    tabs() { return [{ id: 'all', name: '全部' }, ...this.categories]; },
    title() { return this.cat === 'all' ? '全部動物' : this.catName(this.cat); }
  },
  watch: {
    cat(v) { history.replaceState(null, '', v === 'all' ? 'animals.html' : '?cat=' + v); this.load(); },
    q() { clearTimeout(this.timer); this.timer = setTimeout(this.load, 200); }
  },
  methods: {
    async load() {
      const my = this.turn = (this.turn || 0) + 1;
      this.loading = true;
      try {
        const list = await api('/api/animals?' + new URLSearchParams({ cat: this.cat, q: this.q }));
        if (my === this.turn) { this.animals = list; this.error = ''; }
      } catch (e) { if (my === this.turn) { this.animals = []; this.error = e.message; } }
      if (my === this.turn) this.loading = false;
    },
    catName(id) { const c = this.categories.find(c => c.id === id); return c ? c.name : ''; },
    img: a => imgUrl(a), credit: a => creditText(a), tags: a => tagsOf(a),
    tagClass: t => 't-' + (t === '外來種' ? 'alien' : t === '已滅絕' ? 'ex' : 'sea')
  },
  async created() {
    try { this.categories = await api('/api/categories'); } catch (e) { this.error = e.message; this.loading = false; return; }
    if (this.cat !== 'all' && !this.catName(this.cat)) this.cat = 'all'; else this.load();
  }
}).mount('#app');
