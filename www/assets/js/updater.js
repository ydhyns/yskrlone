/**
 * YSKRUpdater — Pengecekan & Pemasangan Pembaruan OTA dari Server (GitHub)
 * Mendukung Capacitor + @capgo/capacitor-updater (mode self-hosted)
 * Jika offline atau tidak ada update, otomatis lanjut ke halaman Kamus.
 */
window.YSKRUpdater = (function () {
  // Ganti URL ini dengan URL GitHub Pages repo Anda
  const VERSION_URL = 'https://ydhyns.github.io/yskr-mandiri/version.json';

  function isNewerVersion(remoteVer, localVer) {
    const r = String(remoteVer).split('.').map(Number);
    const l = String(localVer).split('.').map(Number);
    for (let i = 0; i < Math.max(r.length, l.length); i++) {
      const rv = r[i] || 0;
      const lv = l[i] || 0;
      if (rv > lv) return true;
      if (rv < lv) return false;
    }
    return false;
  }

  async function fetchWithTimeout(url, ms = 4000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url + '?t=' + Date.now(), {
        signal: controller.signal,
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function checkAndApply(onProgress) {
    const localVer = YSKRStorage.getAppVersion();
    const report = (pct, msg) => {
      if (typeof onProgress === 'function') onProgress(pct, msg);
    };

    // Jika tidak ada sinyal -> langsung lanjut offline
    if (!navigator.onLine) {
      report(100, 'Mode offline aktif. Membuka kamus...');
      return { updated: false, version: localVer };
    }

    try {
      report(35, 'Memeriksa pembaruan...');
      const remote = await fetchWithTimeout(VERSION_URL, 4000);

      if (remote && remote.version && isNewerVersion(remote.version, localVer)) {
        report(55, `Pembaruan v${remote.version} ditemukan. Mengunduh...`);

        // 1) Jika berjalan di dalam APK Capacitor dengan plugin Capgo
        const capUpdater =
          window.Capacitor &&
          window.Capacitor.Plugins &&
          window.Capacitor.Plugins.CapacitorUpdater;

        if (capUpdater && remote.bundleUrl) {
          const bundle = await capUpdater.download({
            url: remote.bundleUrl,
            version: remote.version
          });
          report(90, 'Memasang pembaruan...');
          YSKRStorage.setAppVersion(remote.version);
          await capUpdater.set(bundle);
          return { updated: true, version: remote.version };
        }

        // 2) Fallback di browser / jika hanya update data JSON kamus
        if (remote.kamusUrl) {
          const newData = await fetchWithTimeout(remote.kamusUrl, 5000);
          if (Array.isArray(newData)) {
            YSKRStorage.saveKamusData(newData);
          }
        }
        report(92, 'Memperbarui ke versi terbaru...');
        YSKRStorage.setAppVersion(remote.version);
        if (remote.dataVersion) YSKRStorage.setDataVersion(remote.dataVersion);
        report(100, 'Pembaruan selesai!');
        return { updated: true, version: remote.version };
      }

      report(100, 'Aplikasi sudah versi terbaru.');
      return { updated: false, version: localVer };
    } catch (err) {
      // Timeout atau server tidak terjangkau -> tetap masuk kamus offline
      report(100, 'Membuka versi lokal...');
      return { updated: false, version: localVer, error: true };
    }
  }

  return { checkAndApply };
})();
