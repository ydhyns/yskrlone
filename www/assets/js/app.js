$(function () {
  const $input = $('#searchInput');

  // === 1. TERAPKAN TEMA AWAL ===
  YSKRStorage.setTheme(YSKRStorage.getTheme());

  // === 2. STATUS LED ONLINE / OFFLINE ===
  function updateConnStatus() {
    const isOnline = navigator.onLine;
    $('#connStatus')
      .toggleClass('offline', !isOnline)
      .attr('title', isOnline ? 'Online' : 'Offline');
  }
  updateConnStatus();
  window.addEventListener('online', updateConnStatus);
  window.addEventListener('offline', updateConnStatus);

  // === 3. DRAWER MENU PROFIL USER & TOMBOL BULAN SABIT ===
  function openDrawer() {
    $('#drawerOverlay').fadeIn(180);
    $('#drawerPanel').addClass('open');
  }
  function closeDrawer() {
    $('#drawerPanel').removeClass('open');
    $('#drawerOverlay').fadeOut(180);
  }
  $('#btnLogoMenu').on('click', openDrawer);
  $('#btnCloseDrawer, #drawerOverlay').on('click', closeDrawer);

  $('#btnMoonToggle').on('click', function () {
    const next = $('html').attr('data-theme') === 'dark' ? 'light' : 'dark';
    YSKRStorage.setTheme(next);
  });

  // === 4. AUTO-RESIZE TEXTAREA ===
  function autoResize() {
    $input.css('height', 'auto');
    $input.css('height', Math.min($input[0].scrollHeight, 100) + 'px');
  }
  $input.on('input', autoResize);

  // === 5. INISIALISASI KEYPAD KOREA ===
  YSKRKeypad.init($input);

  // === 6. PENCARIAN KAMUS OFFLINE ===
  function lakukanPencarian() {
    const kamus = YSKRStorage.getKamusData();
    const q = $input.val().trim().toLowerCase();
    if (!q) {
      $('#resultsView').hide().empty();
      $('#welcomeView').css('display', 'flex');
      return;
    }

    const hasil = kamus.filter(item =>
      item.word.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
    );

    $('#welcomeView').hide();
    const $res = $('#resultsView').empty().css('display', 'flex');

    if (hasil.length === 0) {
      $res.append(
        `<div class="result-card" style="text-align:center; color:#64748B;">Tidak ditemukan hasil untuk "<strong>${$('<div>').text(q).html()}</strong>".</div>`
      );
    } else {
      hasil.forEach(item => {
        $res.append(`
          <div class="result-card">
            <div class="result-top">
              <div>
                <span class="result-word">${item.word}</span>
                ${item.pron ? `<span class="result-pron">${item.pron}</span>` : ''}
              </div>
              <span class="result-badge">${item.type}</span>
            </div>
            <div class="result-meaning">${item.meaning}</div>
          </div>
        `);
      });
    }
    document.getElementById('mainScroll').scrollTop = 0;
  }

  $('#btnSend').on('click', lakukanPencarian);

  $('.pill-btn').on('click', function () {
    const $btn = $(this);
    $btn.addClass('is-active');
    setTimeout(() => {
      $btn.removeClass('is-active');
      window.location.href = $btn.attr('id') === 'btnMasuk'
        ? 'login.html?tab=masuk'
        : 'login.html?tab=daftar';
    }, 140);
  });

  // === 7. SPLASH AURORA + LIQUID GLASS ===
  $('#splashLogoImg').on('error', function () {
    $(this).hide();
    $('#splashLogoFallback').css('display', 'flex');
  });

  window.setSplashStatus = function (text) {
    $('#splashStatusText').css('opacity', 0);
    setTimeout(function () {
      $('#splashStatusText').text(text).css('opacity', 1);
    }, 200);
  };

  $('#splashVersionLabel').text('v' + YSKRStorage.getAppVersion());

  // === 8. ALUR STARTUP: SPLASH -> CEK UPDATE -> HALAMAN KAMUS ===
  (async function startFlow() {
    await YSKRUpdater.checkAndApply((pct, text) => {
      window.setSplashStatus(text);
    });

    setTimeout(() => {
      $('#splashScreen').addClass('hide');
    }, 450);
  })();
});