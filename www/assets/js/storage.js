/**
 * YSKRStorage — Mengelola penyimpanan lokal offline
 * Terpisah dari file bundle agar aman saat update OTA Capgo
 */
window.YSKRStorage = (function () {
  const KEYS = {
    THEME: 'yskr_theme_mode',
    APP_VERSION: 'yskr_app_version',
    DATA_VERSION: 'yskr_data_version',
    KAMUS_CACHE: 'yskr_kamus_cache'
  };

  function getTheme() {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setTheme(mode) {
    localStorage.setItem(KEYS.THEME, mode);
    document.documentElement.setAttribute('data-theme', mode);
  }

  function getAppVersion() {
    return localStorage.getItem(KEYS.APP_VERSION) || '1.0.0';
  }

  function setAppVersion(ver) {
    localStorage.setItem(KEYS.APP_VERSION, ver);
  }

  function getDataVersion() {
    return localStorage.getItem(KEYS.DATA_VERSION) || '2026.12.21-r1';
  }

  function setDataVersion(ver) {
    localStorage.setItem(KEYS.DATA_VERSION, ver);
  }

  function getKamusData() {
    try {
      const raw = localStorage.getItem(KEYS.KAMUS_CACHE);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    // Data dasar bawaan saat belum pernah sinkronisasi
    return [
      { word: '먹다', pron: '[먹따]', type: 'Kosakata', meaning: 'makan' },
      { word: '보다', pron: '[보다]', type: 'Kosakata', meaning: 'melihat, menonton' },
      { word: '-이/가', pron: '', type: 'Tata Bahasa', meaning: 'penanda subjek kalimat' }
    ];
  }

  function saveKamusData(list) {
    localStorage.setItem(KEYS.KAMUS_CACHE, JSON.stringify(list));
  }

  return {
    getTheme,
    setTheme,
    getAppVersion,
    setAppVersion,
    getDataVersion,
    setDataVersion,
    getKamusData,
    saveKamusData
  };
})();
