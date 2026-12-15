/* 玄枢 · 界面层（依赖 window.XuanShuCore / HEXAGRAMS / SHIYI / lunar-javascript） */
(function () {
  'use strict';
  var C = window.XuanShuCore;
  var H = window.HEXAGRAMS || [];
  var S = window.SHIYI || {};
  var P = window.PLAIN || {};

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function nowParts() {
    var d = new Date();
    return { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes() };
  }

  var state = {
    bazi: null, tab: 'pan', selYun: 1, selLn: 0,
    yaos: [], tossing: false, yong: '妻财', gua: null,
    guaSearch: '', wing: 'xici', today: null,
    topic: 'gen', theme: 'night'
  };

  /* 问事类别 → 用神与取用提示（依六爻通行取用：财取妻财、官取官鬼、文书学业取父母、同辈竞争取兄弟、子女医药取子孙） */
  var TOPIC = {
    gen: { yong: '妻财', hint: '「综合」不限定用神，先取「妻财」为主参看；若心里问的是别的事，可在下面改用神。' },
    wealth: { yong: '妻财', hint: '问财、问生意、问营收，以「妻财」为用神：财爻旺相有气则财可得，财爻空破受克则求财费力。' },
    career: { yong: '官鬼', hint: '问事业、升迁、名次、项目成败，以「官鬼」为用神：官鬼旺相持世或生世为得位，官鬼受制则阻力大。' },
    study: { yong: '父母', hint: '问学业、考试、文书、证书、房屋车船，以「父母」为用神：父母旺相主文书有成，受克则学业有阻。' },
    love: { yong: '妻财', hint: '问婚恋感情，男问女取「妻财」、女问男取「官鬼」；此处先取妻财，女占请把用神改为官鬼。' },
    health: { yong: '官鬼', hint: '问病，古法以世爻为病人、官鬼为病、子孙为医药；此处先取「官鬼」看病因，可改子孙看药力。' },
    travel: { yong: '父母', hint: '问出行、搬迁、远行，古法近取世爻、远取应爻，父母为舟车行李；此处取父母参看。' },
    other: { yong: '兄弟', hint: '问同辈、朋友、兄弟、竞争、分财之事，以「兄弟」为用神。' }
  };
  function setTopic(t) {
    var cfg = TOPIC[t] || TOPIC.gen;
    state.topic = TOPIC[t] ? t : 'gen';
    state.yong = cfg.yong;
    var ys = $('#yong-sel'); if (ys) ys.value = cfg.yong;
    $('#yong-hint').textContent = cfg.hint;
  }
  function setYong(y) {
    state.yong = y;
    var cfg = TOPIC[state.topic] || TOPIC.gen;
    $('#yong-hint').textContent = y === cfg.yong ? cfg.hint : ('已手动把用神改为「' + y + '」；' + cfg.hint);
  }

  function plainOf(h) { return h ? P[String(h.no)] : null; }
  function plainHtml(h, compact, topic) {
    var p = plainOf(h);
    if (!p) return '';
    var cells = [['career', '事业'], ['wealth', '财运'], ['love', '感情'], ['study', '学业'], ['health', '健康']];
    var mainKey = { career: 'career', wealth: 'wealth', love: 'love', study: 'study', health: 'health' }[topic || ''] || '';
    var grid = '';
    if (mainKey && p[mainKey]) {
      grid += '<div class="p-cell" style="grid-column:1/-1"><b>所问所答 · ' + ({ career: '事业', wealth: '财运', love: '感情', study: '学业', health: '健康' }[topic]) + '</b><p>' + esc(p[mainKey]) + '</p></div>';
    }
    grid += cells.map(function (c) {
      return '<div class="p-cell"><b>' + c[1] + '</b><p>' + esc(p[c[0]] || '') + '</p></div>';
    }).join('');
    return '<div class="plain' + (compact ? ' compact' : '') + '">' +
      '<div class="p-head"><span class="p-img">' + esc(p.img) + '</span>' +
      '<span class="p-lead">' + esc(h.full) + ' · 第 ' + h.no + ' 卦 · 白话解</span></div>' +
      '<p class="p-plain">' + esc(p.plain) + '</p>' +
      '<p class="p-core">「' + esc(p.core) + '」</p>' +
      (compact ? '' : '<div class="p-grid">' + grid + '</div>') +
      '</div>';
  }

  /* 爻位取象（用于断语的白话补充） */
  var YAO_POS = {
    1: '初爻：事之始、位在下，主根基与起步。',
    2: '二爻：内卦之中，主自身处境、家宅与内部。',
    3: '三爻：内卦之终，进退交界，易有反复。',
    4: '四爻：外卦之始，近于尊位，主外缘与转折。',
    5: '五爻：尊位，主当事者、决断者与核心。',
    6: '上爻：事之终、位之极，主结果与收尾。'
  };

  function themeInit() {
    var t = 'night';
    try { var s = localStorage.getItem('xuanshu-theme'); if (s === 'paper' || s === 'night') t = s; } catch (e) { }
    applyTheme(t);
  }
  function applyTheme(t) {
    state.theme = t;
    document.body.setAttribute('data-theme', t === 'paper' ? 'paper' : 'night');
    var mt = $('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', t === 'paper' ? '#efe5d2' : '#0c0f14');
    var b = $('#theme-btn'); if (b) b.textContent = t === 'paper' ? '宣纸' : '玄夜';
    try { localStorage.setItem('xuanshu-theme', t); } catch (e) { }
  }

  /* ---------------- 页签 ---------------- */
  function switchTab(name) {
    state.tab = name;
    $$('nav.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === name ? 'true' : 'false'); });
    $$('section.page').forEach(function (p) { p.classList.toggle('on', p.id === 'page-' + name); });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- 排盘表单 ---------------- */
  function fillNow() {
    var t = nowParts();
    $('#in-y').value = t.y; $('#in-mo').value = t.mo; $('#in-d').value = t.d;
    $('#in-h').value = t.h; $('#in-mi').value = t.mi;
  }

  function solarFromForm() {
    var y = +$('#in-y').value, mo = +$('#in-mo').value, d = +$('#in-d').value;
    var h = +$('#in-h').value, mi = +$('#in-mi').value;
    if (!(y >= 1 && y <= 9999) || !(mo >= 1 && mo <= 12) || !(d >= 1 && d <= 31)) return { error: '请填写有效的年、月、日。' };
    if (!(h >= 0 && h <= 23) || !(mi >= 0 && mi <= 59)) return { error: '请填写有效的时、分。' };
    var isLunar = $('#cal-lunar') && $('#cal-lunar').checked;
    if (isLunar) {
      var lm = $('#lp-leap') && $('#lp-leap').checked ? -mo : mo;
      var lmObj;
      try { lmObj = window.LunarMonth.fromYm(y, lm); } catch (e) { lmObj = null; }
      if (!lmObj) return { error: '该年没有' + (lm < 0 ? '闰' : '') + mo + '月。' };
      if (d > lmObj.getDayCount()) return { error: '农历' + (lm < 0 ? '闰' : '') + mo + '月只有 ' + lmObj.getDayCount() + ' 天。' };
      try {
        var sol = window.Lunar.fromYmdHms(y, lm, d, h, mi, 0).getSolar();
        return { y: sol.getYear(), mo: sol.getMonth(), d: sol.getDay(), h: h, mi: mi };
      } catch (e) { return { error: '农历日期转换失败。' }; }
    }
    var chk = new Date(y, mo - 1, d);
    if (chk.getMonth() !== mo - 1 || chk.getDate() !== d) return { error: '公历日期不存在。' };
    return { y: y, mo: mo, d: d, h: h, mi: mi };
  }

  function doPan(e) {
    if (e) e.preventDefault();
    var err = $('#pan-err');
    err.textContent = '';
    var sf = solarFromForm();
    if (sf.error) { err.textContent = sf.error; return; }
    var lonRaw = $('#in-lon').value;
    var Y = {
      y: sf.y, mo: sf.mo, d: sf.d, h: sf.h, mi: sf.mi,
      gender: $('#g-male').checked ? 1 : 0,
      sect: $('#sect2').checked ? 2 : 1
    };
    if (lonRaw !== '') {
      var lon = parseFloat(lonRaw);
      if (isNaN(lon) || lon < -180 || lon > 180) { err.textContent = '经度应在 -180 到 180 之间。'; return; }
      Y.lon = lon;
    }
    var b;
    try { b = C.baziFromSolar(Y); } catch (ex) { err.textContent = '排盘失败：' + ex.message; return; }
    if (!b || !b.ok) { err.textContent = (b && b.error) || '排盘失败。'; return; }
    state.bazi = b; state.selYun = 1; state.selLn = 0;
    renderPan();
    $('#pan-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function pillarRow(label, fn) {
    return '<tr><td class="rowlab">' + label + '</td>' + state.bazi.pillars.map(fn).join('') + '</tr>';
  }

  function renderPan() {
    var b = state.bazi, box = $('#pan-out');
    if (!b) { box.innerHTML = ''; return; }
    var p = b.pillars;

    /* 四柱 */
    var ths = ['年柱', '月柱', '日柱', '时柱'];
    var tbl = '<table class="pillars"><thead><tr><th></th>' + ths.map(function (t) { return '<th>' + t + '</th>'; }).join('') + '</tr></thead><tbody>';
    tbl += '<tr><td class="rowlab">十神</td>' + p.map(function (x, i) { return '<td class="ssgan">' + esc(x.ssGan) + '</td>'; }).join('') + '</tr>';
    tbl += '<tr><td class="rowlab">天干</td>' + p.map(function (x, i) { return '<td class="gz' + (i === 2 ? ' day' : '') + '">' + esc(x.gan) + '</td>'; }).join('') + '</tr>';
    tbl += '<tr><td class="rowlab">地支</td>' + p.map(function (x, i) { return '<td class="gz">' + esc(x.zhi) + '</td>'; }).join('') + '</tr>';
    tbl += '<tr><td class="rowlab">藏干</td>' + p.map(function (x) {
      return '<td><div class="hide-list">' + x.hide.map(function (h) { return '<span>' + esc(h.gan) + ' <i>' + esc(h.ss) + '</i></span>'; }).join('') + '</div></td>';
    }).join('') + '</tr>';
    tbl += '<tr><td class="rowlab">纳音</td>' + p.map(function (x) { return '<td class="tiny">' + esc(x.nayin) + '</td>'; }).join('') + '</tr>';
    tbl += '<tr><td class="rowlab">星运</td>' + p.map(function (x) { return '<td class="tiny">' + esc(x.dishi) + '</td>'; }).join('') + '</tr>';
    tbl += '<tr><td class="rowlab">空亡</td>' + p.map(function (x) { return '<td class="kong">' + esc(x.kong) + '</td>'; }).join('') + '</tr>';
    tbl += '</tbody></table>';

    /* 五行 */
    var wx = '<div class="wuxing">' + C.WX.map(function (k) {
      var v = (b.pct[k] * 100).toFixed(1);
      return '<div class="wx-' + k + '"><span class="name">' + k + '</span><span class="bar"><i style="width:' + Math.min(100, b.pct[k] * 100 * 2.2) + '%"></i></span><span class="val">' + v + '%</span></div>';
    }).join('') + '</div>';

    var meta = [
      ['公历', esc(b.solarAbs)],
      ['农历', esc(b.lunarChinese) + (b.leap ? '（闰）' : '')],
      ['生肖', esc(b.shengxiao)], ['星座', esc(b.xingzuo)],
      ['节气', (b.jie.prev ? esc(b.jie.prev.name + ' ' + b.jie.prev.solar.slice(0, 16)) : '—') + ' ～ ' + (b.jie.next ? esc(b.jie.next.name + ' ' + b.jie.next.solar.slice(0, 16)) : '—')],
      ['日主', esc(b.dayGan + b.dayWx) + ' · 月令' + esc(p[1].zhi + '（' + b.deLing + '）')],
      ['强度', esc(b.strength) + '（同类 ' + (b.helpRatio * 100).toFixed(1) + '%）'],
      ['格局', esc(b.geju)],
      ['喜用', b.xi.map(function (k) { return esc(k) + '（' + esc(C.WX_FANG[k]) + '·' + esc(C.WX_COLOR[k]) + '）'; }).join('、')],
      ['忌', b.ji.map(esc).join('、')],
      ['命宫', esc(b.zhu.mingGong) + ' <span class="muted">' + esc(b.zhu.mingGongNaYin) + '</span>'],
      ['胎元', esc(b.zhu.taiYuan) + ' <span class="muted">' + esc(b.zhu.taiYuanNaYin) + '</span>'],
      ['身宫', esc(b.zhu.shenGong) + ' <span class="muted">' + esc(b.zhu.shenGongNaYin) + '</span>'],
      ['胎息', esc(b.zhu.taiXi || '—')]
    ];
    var kv = '<div class="kv">' + meta.map(function (m) { return '<div><b>' + m[0] + '</b><span>' + m[1] + '</span></div>'; }).join('') + '</div>';

    /* 神煞与刑冲合害速览 */
    var ssChips = (b.shensha || []).map(function (s) {
      return '<span class="chip-note" title="' + esc(s.note) + '">' + esc(s.name) + '<i>' + esc(s.hits.map(function (h) { return h.label + h.zhi; }).join('·')) + '</i></span>';
    }).join('');
    var ssBox = ssChips
      ? '<h3 class="sub">神煞</h3><div class="chip-row">' + ssChips + '</div>'
      : '<h3 class="sub">神煞</h3><p class="hint">按子平常用查法，本命四支未命中主要神煞。</p>';
    var relChips = (b.relations || []).map(function (r) {
      return '<span class="chip-note ' + (r.type.indexOf('冲') >= 0 || r.type.indexOf('刑') >= 0 || r.type.indexOf('害') >= 0 ? 'warn' : '') + '" title="' + esc(r.text) + '">' + esc(r.type) + '<i>' + esc(r.a + '·' + r.b) + '</i></span>';
    }).join('');
    var relBox = '<h3 class="sub">刑冲合害</h3>' + (relChips
      ? '<div class="chip-row">' + relChips + '</div>'
      : '<p class="hint">四柱之间未见明显的合冲刑害，原局较静，看大运流年引动。</p>');

    /* 解读 */
    var rd = C.readingText(b).map(function (sec) {
      return '<h3>' + esc(sec.h) + '</h3>' + sec.p.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    }).join('');

    /* 大运 */
    var dy = b.yun.daYun.filter(function (d) { return d.gz; });
    var strip = '<div class="yun-strip">' + dy.map(function (d) {
      return '<div class="yun-card' + (d.index === state.selYun ? ' on' : '') + '" data-yun="' + d.index + '" tabindex="0" role="button">' +
        '<div class="gz">' + esc(d.gz) + '</div><div class="age">' + d.startAge + '–' + d.endAge + ' 岁</div>' +
        '<div class="yr">' + d.startYear + '–' + d.endYear + '</div>' +
        '<div class="ss">' + esc(d.ssGan) + ' · ' + esc(d.tendency ? C.yunTendency(b, d.gz) : '') + '</div></div>';
    }).join('') + '</div>';

    var head = '<div class="chart-head"><div class="chart-title">' + esc(b.pillars.map(function (x) { return x.gz; }).join(' ')) + '</div>' +
      '<div class="chart-sub">' + esc(b.lunarChinese) + ' · ' + (b.input.gender === 1 ? '乾造（男）' : '坤造（女）') + ' · ' + (b.input.sect === 2 ? '子正换日' : '子初换日') + '</div></div>';

    box.innerHTML =
      '<section class="card ruled">' + head + tbl +
        '<div class="chart-sub" style="margin-top:14px">五行力量（本工具简化量化）</div>' + wx +
      '</section>' +
      '<section class="card ruled"><h2 class="sec">命局参看 <small>子平法</small></h2>' + kv + ssBox + relBox + '<hr class="sep"><div class="reading">' + rd + '</div></section>' +
      '<section class="card ruled"><h2 class="sec">大运流年 <small>' + (b.yun.forward ? '顺排' : '逆排') + ' · 出生后 ' + b.yun.startYear + ' 年 ' + b.yun.startMonth + ' 月 ' + b.yun.startDay + ' 日 ' + b.yun.startHour + ' 时起运（约 ' + esc(String(b.yun.startSolar).slice(0, 16)) + '）</small></h2>' +
        strip + '<div id="lny-box"></div></section>' +
      '<div class="actions"><button class="btn ghost" id="btn-copy">复制命盘摘要</button>' +
      '<button class="btn ghost" id="btn-to-liu">以此时起卦</button></div>';

    renderLny();
    bindPanOut();
    box.dataset.summary = summaryText(b);
  }

  function summaryText(b) {
    var p = b.pillars.map(function (x) { return x.gz; }).join(' ');
    return '【玄枢排盘】' + p + '\n公历 ' + b.solarAbs + ' / 农历 ' + b.lunarChinese + '\n日主 ' + b.dayGan + b.dayWx + '，' + b.deLing + '，' + b.strength + '；' + b.geju + '\n喜用 ' + b.xi.join('、') + '，忌 ' + b.ji.join('、') + '\n（文化推演，仅供参考）';
  }

  function renderLny() {
    var b = state.bazi, box = $('#lny-box');
    if (!b || !box) return;
    var list = C.liunianOf(b, state.selYun);
    if (!list.length) { box.innerHTML = '<p class="hint">该步大运未起运，无流年可列。</p>'; return; }
    if (state.selLn >= list.length) state.selLn = 0;
    var html = '<div class="liunian">' + list.map(function (ln, i) {
      return '<div class="ln' + (i === state.selLn ? ' on' : '') + '" data-ln="' + i + '" tabindex="0" role="button">' +
        '<b>' + esc(ln.gz) + '</b><span>' + ln.year + ' 年 · ' + ln.age + ' 岁</span><span>' + esc(ln.ssGan) + ' · ' + esc(ln.tendency) + '</span></div>';
    }).join('') + '</div>';
    var cur = list[state.selLn];
    if (cur && cur.liuyue.length) {
      html += '<div class="liuyue">' + cur.liuyue.map(function (ly) {
        return '<span class="ly"><b>' + esc(ly.gz) + '</b> ' + esc(ly.name) + ' · ' + esc(ly.tendency) + '</span>';
      }).join('') + '</div>';
      html += '<p class="hint">流年流月之「顺/逆/平」只按天干地支五行落在喜用或忌神判定，是粗线条的倾向提示；真正的断法须结合大运、原局冲合刑害与用神有力无力，本页不作吉凶断言。</p>';
    }
    box.innerHTML = html;
    $$('.ln', box).forEach(function (el) {
      el.addEventListener('click', function () { state.selLn = +el.dataset.ln; renderLny(); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
    });
  }

  function bindPanOut() {
    var box = $('#pan-out');
    $$('.yun-card', box).forEach(function (el) {
      el.addEventListener('click', function () {
        state.selYun = +el.dataset.yun; state.selLn = 0;
        $$('.yun-card', box).forEach(function (x) { x.classList.toggle('on', x === el); });
        renderLny();
      });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
    });
    var cp = $('#btn-copy');
    if (cp) cp.addEventListener('click', function () {
      var txt = box.dataset.summary || '';
      copyText(txt, cp);
    });
    var tl = $('#btn-to-liu');
    if (tl) tl.addEventListener('click', function () {
      switchTab('liu');
      if (!state.yaos.length) $('#liu-hint').textContent = '已取命盘日辰：月建' + state.bazi.pillars[1].zhi + '、日干' + state.dayGanOf() + '。可以开始掷钱了。';
      renderLiu();
    });
  }

  function copyText(txt, btn) {
    function done() { if (btn) { var o = btn.textContent; btn.textContent = '已复制'; setTimeout(function () { btn.textContent = o; }, 1400); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
    } else { fallbackCopy(txt); done(); }
  }
  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(ta);
  }

  state.dayGanOf = function () {
    if (state.bazi) return state.bazi.dayGan;
    return (state.today && state.today.dayGan) || '甲';
  };

  /* ---------------- 六爻 ---------------- */
  function ensureToday() {
    if (state.today) return state.today;
    var t = nowParts();
    try {
      var tb = C.baziFromSolar({ y: t.y, mo: t.mo, d: t.d, h: t.h, mi: t.mi, gender: 1, sect: 1 });
      state.today = { bazi: tb, monthZhi: tb.pillars[1].zhi, dayGan: tb.dayGan, text: t.y + '-' + pad2(t.mo) + '-' + pad2(t.d) + ' ' + pad2(t.h) + ':' + pad2(t.mi) };
    } catch (e) {
      state.today = { bazi: null, monthZhi: '子', dayGan: '甲', text: '' };
    }
    return state.today;
  }

  function tossOne() {
    if (state.tossing) return;
    if (state.yaos.length >= 6) { $('#liu-hint').textContent = '已成六爻，如需再占请点「重新起卦」。'; return; }
    state.tossing = true;
    var cs = $$('#coins .coin');
    cs.forEach(function (c, i) { setTimeout(function () { c.classList.remove('spin'); void c.offsetWidth; c.classList.add('spin'); }, i * 70); });
    setTimeout(function () {
      var r = C.tossCoins();
      state.yaos.push(r.sum);
      state.tossing = false;
      renderLiu();
      $('#liu-hint').textContent = state.yaos.length < 6 ? ('已得第 ' + state.yaos.length + ' 爻（' + C.YAO_NAME[r.sum] + '），共需六爻。') : '六爻已成，卦象如下。';
    }, 420);
  }

  function resetLiu() {
    state.yaos = []; state.gua = null; state.tossing = false;
    $('#liu-hint').textContent = '';
    renderLiu();
  }

  function guaLinesHtml(code, moving, size) {
    // 自上而下显示（上爻在上、初爻在下）
    var arr = [];
    for (var i = 5; i >= 0; i--) {
      var yang = code.charAt(i) === '1';
      var mv = moving && moving.indexOf(i + 1) >= 0;
      arr.push('<div class="gl' + (mv ? ' moving' : '') + '">' + (yang ? '<b></b>' : '<span class="yin"><i></i><i></i></span>') + '</div>');
    }
    return arr.join('');
  }

  function yaoRowHtml(pos, v) {
    var yang = (v === 7 || v === 9);
    var name = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'][pos - 1];
    return '<div class="yao-row"><span class="idx">' + name + '</span><span class="line">' +
      (yang ? '<b></b>' : '<span class="yin"><i></i><i></i></span>') +
      '</span><span class="mark">' + (v === 9 || v === 6 ? ('动·' + C.YAO_NAME[v]) : C.YAO_NAME[v]) + '</span></div>';
  }

  function sixqinTable(gi, yaos) {
    var rows = [];
    // 自上（上爻）而下（初爻）
    for (var i = 5; i >= 0; i--) {
      var l = gi.lines[i], v = yaos ? yaos[i] : null;
      rows.push('<tr><td>' + esc(l.liushen || '') + '</td><td>' + esc(l.liuqin) + '</td><td class="g">' + esc(l.gan + l.zhi) + '</td><td>' + esc(l.wx) + '</td>' +
        '<td>' + (l.shi ? '世' : (l.ying ? '应' : '')) + '</td>' +
        '<td class="' + ((v === 6 || v === 9) ? 'dong' : '') + '">' + (v ? (v === 6 || v === 9 ? '动' : '静') : '') + '</td></tr>');
    }
    return '<table class="sixqin"><thead><tr><th>六神</th><th>六亲</th><th>纳甲</th><th>五行</th><th>世应</th><th>动变</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
  }

  function guaTextHtml(h, moving) {
    var yaoRows = h.yao.map(function (y, i) {
      var cut = y.indexOf('：');
      var head = cut >= 0 ? y.slice(0, cut + 1) : '';
      var body = cut >= 0 ? y.slice(cut + 1) : y;
      var mv = moving && moving.indexOf(i + 1) >= 0;
      return '<li class="' + (mv ? 'moving' : '') + '"><b>' + esc(head) + '</b>' + esc(body) + (h.yxiang[i] ? '<span>象曰：' + esc(h.yxiang[i]) + '</span>' : '') + '</li>';
    }).join('');
    return '<div class="gt-h">卦辞</div><p class="gt-p">' + esc(h.gua) + '</p>' +
      '<div class="gt-h">彖曰</div><p class="gt-p y">' + esc(h.tuan) + '</p>' +
      '<div class="gt-h">象曰</div><p class="gt-p y">' + esc(h.xiang) + '</p>' +
      '<div class="gt-h">爻辞</div><ul class="yaoci-list">' + yaoRows + '</ul>';
  }

  function renderLiu() {
    var box = $('#liu-out');
    var coins = $$('#coins .coin');
    var yaoBox = $('#yao-list');
    /* 铜钱显示：最后一爻结果 */
    if (state.yaos.length === 0) {
      coins.forEach(function (c) { c.classList.remove('spin'); $('.zi', c).textContent = ''; });
    }
    var hint = ensureToday();
    var srcLine = state.bazi
      ? '以命盘日辰断：月建' + state.bazi.pillars[1].zhi + '、日干' + state.bazi.dayGan
      : '以今日断：月建' + hint.monthZhi + '、日干' + hint.dayGan + (hint.text ? '（' + hint.text + '）' : '');
    $('#liu-src').textContent = srcLine;

    /* 爻列表 */
    if (state.yaos.length) {
      yaoBox.innerHTML = state.yaos.map(function (v, i) { return yaoRowHtml(i + 1, v); }).join('');
    } else yaoBox.innerHTML = '';

    if (state.yaos.length < 6) { box.innerHTML = ''; return; }
    var g = C.guaFromYao(state.yaos);
    var gi = C.guaInfo(g.benCode);
    gi.yaos = state.yaos.slice();
    var dayGan = state.dayGanOf();
    var ls = C.liushen(dayGan);
    gi.lines.forEach(function (l, i) { l.liushen = ls[i]; });

    var monthZhi = state.bazi ? state.bazi.pillars[1].zhi : hint.monthZhi;
    var yong = state.yong;

    var html = '';
    html += '<div class="chart-head"><div class="chart-title">本卦 · ' + esc(gi.hex.full) + '</div><div class="chart-sub">' + esc(gi.palace) + '宫 · ' + esc(gi.stageName) + ' · 世' + gi.shi + ' 应' + gi.ying + (gi.liuhe ? ' · 六合' : '') + (gi.liuchong ? ' · 六冲' : '') + '</div></div>';
    html += '<div class="gua-detail"><div class="gua-lines">' + guaLinesHtml(g.benCode, g.moving) + '</div><div class="gua-text"><div class="gua-name">' + esc(gi.hex.full) + '<small>' + esc(gi.hex.name) + ' 第' + gi.hex.no + '卦</small></div>' + sixqinTable(gi, state.yaos) + '</div></div>';
    html += '<hr class="sep">';

    /* 变卦 */
    var bianGi = null;
    if (g.hasChange) {
      bianGi = C.guaInfo(g.zhiCode);
      bianGi.yaos = state.yaos.slice();
      bianGi.lines.forEach(function (l, i) { l.liushen = ls[i]; });
      html += '<div class="chart-head"><div class="chart-title">变卦 · ' + esc(bianGi.hex.full) + '</div><div class="chart-sub">' + esc(bianGi.palace) + '宫 · ' + esc(bianGi.stageName) + ' · 世' + bianGi.shi + ' 应' + bianGi.ying + '</div></div>';
      html += '<div class="gua-detail"><div class="gua-lines">' + guaLinesHtml(g.zhiCode, null) + '</div><div class="gua-text">' + sixqinTable(bianGi, null) + '</div></div>';
    } else {
      html += '<p class="hint">六爻皆静，无变卦；古法「静卦以本卦断」。</p>';
    }

    var notes2 = C.yongShenNote(gi, bianGi, yong, monthZhi, dayGan);
    /* —— 白话解卦 —— */
    var topicCfg = TOPIC[state.topic] || TOPIC.gen;
    html += '<hr class="sep"><h2 class="sec">卦意白话解 <small>先看这一卦此刻在说什么</small></h2>';
    html += plainHtml(gi.hex, false, state.topic);
    if (bianGi) {
      html += '<p class="hint" style="margin-top:14px">事有变动，本卦言其始，变卦言其终——</p>';
      html += plainHtml(bianGi.hex, true, '');
    }

    /* —— 断语参看 —— */
    html += '<hr class="sep"><h2 class="sec">断语参看 <small>用神：' + esc(yong) + '</small></h2>';
    html += '<div class="reading">';
    html += '<p><b>所问：</b>' + esc(topicCfg.hint) + '</p>';
    html += notes2.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    html += '<p>动爻：' + (g.moving.length ? g.moving.map(function (p) { return '第' + p + '爻（' + YAO_POS[p] + '）'; }).join('；') : '无') + '。' +
      (g.moving.length > 1 ? '多爻动者，以本卦为事之始、变卦为事之终，兼看动爻之辞。' : '') +
      '六爻为古法占筮，取象比类，本页只作文化演示，不作现实决断。</p></div>';
    html += '<div class="rule-box"><h4>怎么自己读这一卦</h4><ul>' +
      '<li>先看本卦卦辞与卦意，定事情的「大势」；再看动爻的爻辞，那是事情变化的关键。</li>' +
      '<li>六亲看关系：世爻是自己、应爻是对面；用神落世为事在己，落应为他方。六神看事情的「气氛」（青龙喜、朱雀口舌、勾陈迟滞、螣蛇虚惊、白虎急猛、玄武暗昧）。</li>' +
      '<li>有变卦时，本卦定起点、变卦定走向，两者合看。</li>' +
      '<li>一事一占。同一个问题不要反复起卦，越占越乱。</li>' +
      '</ul></div>';
    html += '<hr class="sep"><div class="gua-detail"><div class="gua-text" style="max-width:100%">' + guaTextHtml(gi.hex, g.moving) + '</div></div>';
    if (bianGi) {
      html += '<hr class="sep"><div class="gua-text" style="max-width:100%"><div class="gua-name" style="font-size:20px">' + esc(bianGi.hex.full) + '</div>' + guaTextHtml(bianGi.hex, null) + '</div>';
    }
    box.innerHTML = html;
  }

  /* ---------------- 卦典 ---------------- */
  function renderMatrix() {
    var rows = C.matrixData();
    var order = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
    var html = '<table class="matrix"><thead><tr><th>上＼下</th>' + order.map(function (t) { return '<th>' + t + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr><th>' + r.upper + '</th>' + r.hexes.map(function (h) {
        if (!h) return '<td></td>';
        return '<td><button data-code="' + h.code + '" title="' + esc(h.full) + '"><span class="sym">' + h.symbol + '</span>' + esc(h.name) + '</button></td>';
      }).join('') + '</tr>';
    });
    html += '</tbody></table><div class="matrix-cap">行：上卦（外卦） · 列：下卦（内卦） · 点击任一卦查看全文</div>';
    $('#matrix').innerHTML = html;
    $$('#matrix button').forEach(function (b) { b.addEventListener('click', function () { showGua(b.dataset.code); }); });
  }

  function renderSearch() {
    var q = state.guaSearch.trim();
    var box = $('#searchhit');
    if (!q) { box.innerHTML = ''; return; }
    var hits = H.filter(function (h) {
      return h.name.indexOf(q) >= 0 || h.full.indexOf(q) >= 0 || String(h.no) === q || (h.gua && h.gua.indexOf(q) >= 0) || (h.symbol && h.symbol === q);
    });
    if (!hits.length) { box.innerHTML = '<p class="hint">未找到与「' + esc(q) + '」相关的卦。可搜卦名（乾、屯、未济）、卦序（1–64）或卦辞里的字。</p>'; return; }
    box.innerHTML = hits.map(function (h) {
      return '<button data-code="' + h.code + '">' + esc(h.full) + '<small>第' + h.no + '卦 · ' + esc(h.name) + '</small></button>';
    }).join('');
    $$('#searchhit button').forEach(function (b) { b.addEventListener('click', function () { showGua(b.dataset.code); }); });
  }

  function showGua(code) {
    var gi = C.guaInfo(code);
    if (!gi || !gi.hex) return;
    var h = gi.hex;
    var s = '<div class="chart-head"><div class="chart-title">' + esc(h.full) + ' <small class="muted">第' + h.no + '卦 · ' + esc(h.name) + '</small></div>' +
      '<div class="chart-sub">' + esc(gi.palace) + '宫 · ' + esc(gi.stageName) + ' · 世' + gi.shi + ' 应' + gi.ying + (gi.liuhe ? ' · 六合' : '') + (gi.liuchong ? ' · 六冲' : '') + ' · 上' + esc(gi.upper) + '下' + esc(gi.lower) + '</div></div>';
    s += '<div class="gua-detail"><div class="gua-lines">' + guaLinesHtml(code, null) + '</div>' +
      '<div class="gua-text">' + sixqinTable(BaseGi(gi), null) + '</div></div>';
    s += '<hr class="sep"><div class="gua-text" style="max-width:100%">' + plainHtml(h, false, '') + '</div>';
    s += '<hr class="sep"><div class="gua-text" style="max-width:100%">' + guaTextHtml(h, null) + '</div>';
    $('#gua-detail').innerHTML = s;
    $('#gua-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function BaseGi(gi) {
    // 卦典里的六爻表不带动爻：六神按当日日干
    var ls = C.liushen(ensureToday().dayGan);
    gi.lines.forEach(function (l, i) { l.liushen = ls[i]; });
    return gi;
  }

  /* ---------------- 十翼 ---------------- */
  function renderWing() {
    var key = state.wing, data = S[key];
    var tabs = [['xici', '系辞传'], ['xugua', '序卦传'], ['wenyan', '文言传'], ['shuogua', '说卦传'], ['zagua', '杂卦传']];
    $$('#wing-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.wing === key); });
    if (!data) { $('#wing-body').innerHTML = '<p class="hint">无内容。</p>'; return; }
    var html = '';
    if (Array.isArray(data.content)) {
      var first = data.content[0];
      if (first && typeof first === 'object') {
        data.content.forEach(function (sec) {
          html += '<h3>' + esc(data.title) + (sec.subtitle ? ' · ' + esc(sec.subtitle) : '') + '</h3>' +
            sec.content.map(function (p, i) { return '<div class="para"><span class="n">' + (i + 1) + '</span><p>' + esc(p) + '</p></div>'; }).join('');
        });
      } else {
        html += '<h3>' + esc(data.title) + '</h3>' +
          data.content.map(function (p, i) { return '<div class="para"><span class="n">' + (i + 1) + '</span><p>' + esc(p) + '</p></div>'; }).join('');
      }
    } else if (typeof data.content === 'string') {
      html += '<h3>' + esc(data.title) + '</h3><div class="para"><p>' + esc(data.content) + '</p></div>';
    }
    $('#wing-body').innerHTML = html;
  }

  /* ---------------- 八卦条 / 关于 ---------------- */
  function renderTrigrams() {
    var order = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
    var syms = { 乾: '☰', 兑: '☱', 离: '☲', 震: '☳', 巽: '☴', 坎: '☵', 艮: '☶', 坤: '☷' };
    $('#bagua-strip').innerHTML = order.map(function (t) {
      return '<div class="bg"><div class="sym">' + syms[t] + '</div><div class="nm">' + t + '</div>' +
        '<div class="at">' + C.TRIG_ATTR[t] + ' · ' + C.TRIG_WX[t] + '</div></div>';
    }).join('');
  }

  function renderAbout() {
    var url = location.href.split('#')[0];
    $('#about-body').innerHTML =
      '<h2 class="sec">数据与算法来源</h2>' +
      '<dl>' +
      '<dt>历法 · 八字</dt><dd><code>lunar-javascript</code> 1.7.9（MIT，6tail）——公农历转换、节气、四柱、藏干、纳音、十二长生、大运起运。内嵌于本页，离线可用。</dd>' +
      '<dt>六十四卦</dt><dd><code>@freizl/yijing</code> 2.1.0（MIT）<code>zh-CN/64gua.json</code>——卦辞、彖传、大象、六爻爻辞与小象；<code>shiyi</code> 五篇——系辞、说卦、文言、序卦、杂卦。</dd>' +
      '<dt>纳甲 · 八宫</dt><dd>纳甲表与六十四卦八宫世应按通行京房八宫法推算（<code>@taoracle/najia</code> 0.1.0 常量校核）。</dd>' +
      '<dt>五行量化</dt><dd>天干各 1、地支本气 1.2 / 中气 0.6 / 余气 0.3、月支 ×1.6 的简化权重；不同命理流派权重各异，此处只为给出可复算的倾向，不是唯一标准。</dd>' +
      '</dl>' +
      '<p class="hint">本页为周易术数文化展示与自娱工具：所出断语皆按古法规则推演，不构成医疗、投资、婚恋、法律等任何现实决策建议；命理之说见仁见智，请以理性看待。</p>' +
      '<h2 class="sec">静态托管（免费公网可访问）</h2>' +
      '<p>本页是单个 <code>index.html</code>，所有数据与脚本都已内嵌，不依赖任何后端。任选其一：</p>' +
      '<ol class="steps">' +
      '<li><b>GitHub Pages</b>：新建仓库 → 上传 <code>index.html</code>（可加 <code>.nojekyll</code>）→ Settings → Pages → Branch 选 <code>main</code> / 根目录 → 等 1–2 分钟，得到 <code>https://&lt;用户名&gt;.github.io/&lt;仓库名&gt;/</code>。</li>' +
      '<li><b>Gitee Pages</b>（国内访问快）：建仓库上传 → 服务 → Gitee Pages → 部署；免费版需实名，且可能要求手动更新。</li>' +
      '<li><b>Cloudflare Pages / Netlify / Vercel</b>：新建项目 → 连 Git 仓库或直接拖入这个文件夹 → 无构建命令、输出目录填根目录 → 自动发 HTTPS 域名。</li>' +
      '<li><b>自己的服务器</b>：把 <code>index.html</code> 放进 Nginx 的根目录即可（示例 <code>/var/www/html/index.html</code>），无需 Node/Python。</li>' +
      '</ol>' +
      '<div class="copybox"><input id="about-url" readonly value="' + esc(url) + '"><button class="btn ghost" id="about-copy">复制本页地址</button></div>' +
      '<p class="hint">提示：本页若通过本地临时隧道分享，链接随计算机休息而失效；要让别人长期打开，请用上面的静态托管。</p>';
    $('#about-copy').addEventListener('click', function () { copyText($('#about-url').value, $('#about-copy')); });
  }

  /* ---------------- 绑定 ---------------- */
  function init() {
    state.tab = 'pan';
    $$('nav.tabs button').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.dataset.tab); });
    });
    $('#pan-form').addEventListener('submit', doPan);
    $('#btn-now').addEventListener('click', fillNow);
    $('#cal-lunar').addEventListener('change', function () {
      $('#lp-leap').disabled = !$('#cal-lunar').checked;
      if (!$('#cal-lunar').checked) $('#lp-leap').checked = false;
    });
    $('#btn-toss').addEventListener('click', tossOne);
    $('#btn-reset').addEventListener('click', resetLiu);
    $('#q-topic').addEventListener('change', function () { setTopic($('#q-topic').value); renderLiu(); });
    $('#yong-sel').addEventListener('change', function () { setYong($('#yong-sel').value); renderLiu(); });
    var tb = $('#theme-btn');
    if (tb) tb.addEventListener('click', function () { applyTheme(state.theme === 'paper' ? 'night' : 'paper'); });
    $('#gua-q').addEventListener('input', function () { state.guaSearch = $('#gua-q').value; renderSearch(); });
    $$('#wing-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { state.wing = b.dataset.wing; renderWing(); });
    });
    fillNow();
    themeInit();
    setTopic('gen');
    ensureToday();
    renderTrigrams();
    renderMatrix();
    renderWing();
    renderAbout();
    renderLiu();
    switchTab('pan');
    $('#pan-out').innerHTML = '<p class="hint" style="margin-top:18px">填写出生信息后点「排盘」。</p>';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
