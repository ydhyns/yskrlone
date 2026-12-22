/**
 * YSKRKeypad — Komposer Hangul 2-Beolsik Unicode + Mode Simbol/Angka (!?)
 */
window.YSKRKeypad = (function () {
  const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const JUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  const JONG = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const VOWEL_COMB = { 'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ' };
  const JONG_COMB = { 'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ' };
  const JONG_SPLIT = { 'ㄳ':['ㄱ','ㅅ'],'ㄵ':['ㄴ','ㅈ'],'ㄶ':['ㄴ','ㅎ'],'ㄺ':['ㄹ','ㄱ'],'ㄻ':['ㄹ','ㅁ'],'ㄼ':['ㄹ','ㅂ'],'ㄽ':['ㄹ','ㅅ'],'ㄾ':['ㄹ','ㅌ'],'ㄿ':['ㄹ','ㅍ'],'ㅀ':['ㄹ','ㅎ'],'ㅄ':['ㅂ','ㅅ'] };

  const R1_N = ['ㅂ','ㅈ','ㄷ','ㄱ','ㅅ','ㅛ','ㅕ','ㅑ','ㅐ','ㅔ'];
  const R1_S = ['ㅃ','ㅉ','ㄸ','ㄲ','ㅆ','ㅛ','ㅕ','ㅑ','ㅒ','ㅖ'];
  const R2_K = ['ㅁ','ㄴ','ㅇ','ㄹ','ㅎ','ㅗ','ㅓ','ㅏ','ㅣ'];
  const R3_K = ['ㅋ','ㅌ','ㅊ','ㅍ','ㅠ','ㅜ','ㅡ'];

  const R1_NUM = ['1','2','3','4','5','6','7','8','9','0'];
  const R2_SYM = ['!','?','.',',','-','/','(',')',':',';'];
  const R3_SYM = ['~','@','#','%','&','+','=','"',"'"];

  function compose(c, v, t = '') {
    return String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(t));
  }

  function decomposeLast(str) {
    if (!str) return null;
    const code = str.charCodeAt(str.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      const o = code - 0xAC00;
      const t = o % 28;
      const v = ((o - t) / 28) % 21;
      const c = Math.floor(((o - t) / 28) / 21);
      return { type: 'syl', cho: CHO[c], jung: JUNG[v], jong: JONG[t] };
    }
    const ch = str[str.length - 1];
    if (CHO.includes(ch)) return { type: 'cho', cho: ch };
    if (JUNG.includes(ch)) return { type: 'jung', jung: ch };
    return { type: 'other', ch };
  }

  function insertJamo(str, jamo) {
    const isCho = CHO.includes(jamo);
    const isJung = JUNG.includes(jamo);
    const last = decomposeLast(str);
    const head = str.slice(0, -1);

    if (!last) return jamo;
    if (last.type === 'cho' && isJung) return head + compose(last.cho, jamo);

    if (last.type === 'syl') {
      if (!last.jong) {
        if (isJung && VOWEL_COMB[last.jung + jamo]) {
          return head + compose(last.cho, VOWEL_COMB[last.jung + jamo]);
        }
        if (isCho && JONG.includes(jamo)) {
          return head + compose(last.cho, last.jung, jamo);
        }
      } else {
        if (isCho && JONG_COMB[last.jong + jamo]) {
          return head + compose(last.cho, last.jung, JONG_COMB[last.jong + jamo]);
        }
        if (isJung) {
          if (JONG_SPLIT[last.jong]) {
            const [k, m] = JONG_SPLIT[last.jong];
            return head + compose(last.cho, last.jung, k) + compose(m, jamo);
          }
          return head + compose(last.cho, last.jung) + compose(last.jong, jamo);
        }
      }
    }
    return str + jamo;
  }

  function backspaceJamo(str) {
    if (!str) return '';
    const last = decomposeLast(str);
    const head = str.slice(0, -1);
    if (last && last.type === 'syl') {
      if (last.jong) {
        return JONG_SPLIT[last.jong]
          ? head + compose(last.cho, last.jung, JONG_SPLIT[last.jong][0])
          : head + compose(last.cho, last.jung);
      }
      return head + last.cho;
    }
    return head;
  }

  function init($input) {
    let isKoOpen = false;
    let isSymbol = false;
    let isShift = false;

    function renderKeypad() {
      if (isSymbol) {
        $('#koRow1').html(R1_NUM.map(k => `<button type="button" class="ko-key" data-ch="${k}">${k}</button>`).join(''));
        $('#koRow2').html(R2_SYM.map(k => `<button type="button" class="ko-key" data-ch="${k}">${k}</button>`).join(''));
        $('#koRow3').html(R3_SYM.map(k => `<button type="button" class="ko-key" data-ch="${k}">${k}</button>`).join(''));
        $('#koShift').css('opacity', 0.35).prop('disabled', true);
        $('#koSymbol').addClass('active').text('한');
      } else {
        const r1 = isShift ? R1_S : R1_N;
        $('#koRow1').html(r1.map(k => `<button type="button" class="ko-key" data-jamo="${k}">${k}</button>`).join(''));
        $('#koRow2').html(R2_K.map(k => `<button type="button" class="ko-key" data-jamo="${k}">${k}</button>`).join(''));
        $('#koRow3').html(R3_K.map(k => `<button type="button" class="ko-key" data-jamo="${k}">${k}</button>`).join(''));
        $('#koShift').css('opacity', 1).prop('disabled', false).toggleClass('shift-active', isShift);
        $('#koSymbol').removeClass('active').text('!?');
      }
    }

    function setKoMode(open) {
      isKoOpen = open;
      $('#btnKoKeypad').toggleClass('active', open);
      if (open) {
        $input.attr({ readonly: 'readonly', inputmode: 'none' }).blur();
        $('#koKeypad').addClass('open');
      } else {
        isSymbol = false;
        renderKeypad();
        $input.removeAttr('readonly').attr('inputmode', 'text');
        $('#koKeypad').removeClass('open');
        $input.focus();
      }
    }

    renderKeypad();

    $('#btnKoKeypad').on('click', () => setKoMode(!isKoOpen));
    $('#koShift').on('click', () => {
      if (isSymbol) return;
      isShift = !isShift;
      renderKeypad();
    });
    $('#koSymbol').on('click', () => {
      isSymbol = !isSymbol;
      isShift = false;
      renderKeypad();
    });
    $('#koKeypad').on('click', '.ko-key[data-jamo]', function () {
      $input.val(insertJamo($input.val(), $(this).data('jamo'))).trigger('input');
      if (isShift) { isShift = false; renderKeypad(); }
    });
    $('#koKeypad').on('click', '.ko-key[data-ch]', function () {
      $input.val($input.val() + $(this).data('ch')).trigger('input');
    });
    $('#koKeypad').on('click', '.ko-key[data-action="space"]', function () {
      $input.val($input.val() + ' ').trigger('input');
    });
    $('#koBackspace').on('click', () => {
      $input.val(backspaceJamo($input.val())).trigger('input');
    });
    $('#koEnter').on('click', () => {
      $input.val($input.val() + '\n').trigger('input');
    });
  }

  return { init };
})();
