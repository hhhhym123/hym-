/* 玄枢 · 命理核心（纯计算，无 DOM；可在 node 里直接 require 测试） */
(function (global) {
  'use strict';

  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var GAN_WX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  var ZHI_WX = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' };
  var WX = ['木', '火', '土', '金', '水'];
  var SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };   // 我生
  var KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };         // 我克
  var HIDE = {
    子: ['癸'], 丑: ['己', '癸', '辛'], 寅: ['甲', '丙', '戊'], 卯: ['乙'],
    辰: ['戊', '乙', '癸'], 巳: ['丙', '庚', '戊'], 午: ['丁', '己'], 未: ['己', '丁', '乙'],
    申: ['庚', '壬', '戊'], 酉: ['辛'], 戌: ['戊', '辛', '丁'], 亥: ['壬', '甲']
  };
  var SHENGXIAO = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
  var WX_COLOR = { 木: '青碧', 火: '赤红', 土: '黄褐', 金: '素白', 水: '玄黑' };
  var WX_FANG = { 木: '东方', 火: '南方', 土: '中部', 金: '西方', 水: '北方' };
  var WX_TRADE = {
    木: '文教、出版、园林、木材、纺织、医药',
    火: '能源、电子、餐饮、照明、演艺、传媒',
    土: '地产、建筑、农业、仓储、陶瓷、顾问',
    金: '金融、机械、五金、司法、军警、珠宝',
    水: '航运、贸易、旅游、水产、饮品、传播'
  };
  var LIUQIN_ORDER = ['父母', '兄弟', '子孙', '妻财', '官鬼'];

  var TRIG = { 乾: '111', 兑: '110', 离: '101', 震: '100', 巽: '011', 坎: '010', 艮: '001', 坤: '000' };
  var TRIG_BY_BITS = {};
  Object.keys(TRIG).forEach(function (n) { TRIG_BY_BITS[TRIG[n]] = n; });
  var TRIG_ORDER = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
  var TRIG_WX = { 乾: '金', 兑: '金', 离: '火', 震: '木', 巽: '木', 坎: '水', 艮: '土', 坤: '土' };
  var TRIG_XIANG = {
    乾: '乾为天，刚健不息', 兑: '兑为泽，喜悦和悦', 离: '离为火，光明附丽', 震: '震为雷，震动奋起',
    巽: '巽为风，顺入无孔不入', 坎: '坎为水，险陷中藏智', 艮: '艮为山，止而不动', 坤: '坤为地，厚德载物'
  };
  var TRIG_ATTR = { 乾: '天', 兑: '泽', 离: '火', 震: '雷', 巽: '风', 坎: '水', 艮: '山', 坤: '地' };
  var NAJIA = {
    乾: [['甲', '子', '寅', '辰'], ['壬', '午', '申', '戌']],
    兑: [['丁', '巳', '卯', '丑'], ['丁', '亥', '酉', '未']],
    离: [['己', '卯', '丑', '亥'], ['己', '酉', '未', '巳']],
    震: [['庚', '子', '寅', '辰'], ['庚', '午', '申', '戌']],
    巽: [['辛', '丑', '亥', '酉'], ['辛', '未', '巳', '卯']],
    坎: [['戊', '寅', '辰', '午'], ['戊', '申', '戌', '子']],
    艮: [['丙', '辰', '午', '申'], ['丙', '戌', '子', '寅']],
    坤: [['乙', '未', '巳', '卯'], ['癸', '丑', '亥', '酉']]
  };
  var LIUHE = { 否: 1, 困: 1, 旅: 1, 豫: 1, 节: 1, 贲: 1, 复: 1, 泰: 1 };
  var LIUCHONG = { 乾: 1, 坤: 1, 坎: 1, 离: 1, 震: 1, 艮: 1, 巽: 1, 兑: 1, 大壮: 1, 无妄: 1 };

  /* ---------- 基础 ---------- */
  function ganPolarity(g) { return GAN.indexOf(g) % 2 === 0 ? '阳' : '阴'; }
  function zhiPolarity(z) { return ZHI.indexOf(z) % 2 === 0 ? '阳' : '阴'; }

  function shishen(dayGan, otherGan) {
    var e = GAN_WX[dayGan], f = GAN_WX[otherGan];
    var same = ganPolarity(dayGan) === ganPolarity(otherGan);
    if (e === f) return same ? '比肩' : '劫财';
    if (SHENG[e] === f) return same ? '食神' : '伤官';
    if (SHENG[f] === e) return same ? '偏印' : '正印';
    if (KE[e] === f) return same ? '偏财' : '正财';
    if (KE[f] === e) return same ? '七杀' : '正官';
    return '—';
  }
  function shishenZhi(dayGan, zhi) {
    return HIDE[zhi].map(function (g) { return { gan: g, wx: GAN_WX[g], ss: shishen(dayGan, g) }; });
  }
  function zhiMainGan(zhi) { return HIDE[zhi][0]; }
  function shishenZhiMain(dayGan, zhi) { return shishen(dayGan, zhiMainGan(zhi)); }

  /* 旺相休囚死：按月令五行 */
  function wangxiang(wx, monthZhi) {
    var m = ZHI_WX[monthZhi];
    if (m === wx) return '旺';
    if (SHENG[m] === wx) return '相';
    if (SHENG[wx] === m) return '休';
    if (KE[wx] === m) return '囚';
    return '死';
  }
  var WX_SCORE = { 旺: 1.0, 相: 0.75, 休: 0.5, 囚: 0.3, 死: 0.15 };

  /* ---------- 真太阳时 ---------- */
  function dayOfYear(date) {
    var start = Date.UTC(date.getFullYear(), 0, 1);
    return Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000) + 1;
  }
  function eotMinutes(date) {
    var n = dayOfYear(date), b = 2 * Math.PI * (n - 81) / 364;
    return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  }
  /** 返回 {adj:Date, eot:分钟, lonMin:分钟, total:分钟} */
  function trueSolarTime(y, mo, d, h, mi, lon) {
    var base = new Date(y, mo - 1, d, h, mi, 0);
    var eot = eotMinutes(base);
    var lonMin = (lon - 120) * 4;
    var total = lonMin + eot;
    var adj = new Date(base.getTime() + Math.round(total * 60000));
    return { adj: adj, eot: eot, lonMin: lonMin, total: total };
  }

  /* ---------- 命盘 ---------- */
  function baziFromSolar(Y) {
    // Y = {y,mo,d,h,mi,gender(1男/0女),sect(1|2),lon(可选)}
    var L = global, S = L.Solar, out = { ok: false };
    if (!S) return { ok: false, error: '历法库未载入' };
    var src = new Date(Y.y, Y.mo - 1, Y.d, Y.h, Y.mi, 0);
    if (isNaN(src.getTime())) return { ok: false, error: '日期无效' };
    var solar = S.fromYmdHms(Y.y, Y.mo, Y.d, Y.h, Y.mi, 0);
    var solarAbs = solar;
    if (typeof Y.lon === 'number' && !isNaN(Y.lon)) {
      var t = trueSolarTime(Y.y, Y.mo, Y.d, Y.h, Y.mi, Y.lon);
      var a = t.adj;
      solar = S.fromYmdHms(a.getFullYear(), a.getMonth() + 1, a.getDate(), a.getHours(), a.getMinutes(), 0);
      out.solarAdj = t;
    }
    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    ec.setSect(Y.sect === 2 ? 2 : 1);

    var dayGan = ec.getDayGan();
    var pillars = ['Year', 'Month', 'Day', 'Time'].map(function (k, i) {
      var gan = ec['get' + k + 'Gan'](), zhi = ec['get' + k + 'Zhi']();
      return {
        key: k, label: ['年柱', '月柱', '日柱', '时柱'][i],
        gan: gan, zhi: zhi, gz: gan + zhi,
        hide: HIDE[zhi].map(function (g) { return { gan: g, ss: shishen(dayGan, g), wx: GAN_WX[g] }; }),
        ssGan: i === 2 ? '日主' : shishen(dayGan, gan),
        nayin: ec['get' + k + 'NaYin'](),
        dishi: ec['get' + k + 'DiShi'](),
        wuxing: ec['get' + k + 'WuXing'](),
        xun: ec['get' + k + 'Xun'](), kong: ec['get' + k + 'XunKong']()
      };
    });

    /* 五行力量（本工具的简化量化，不是唯一标准）：天干各 1（日干不计）、
       地支本气 1.2 / 中气 0.6 / 余气 0.3，月支再乘 1.6。 */
    var score = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    var detail = { gan: [], zhi: [] };
    var stemW = [1.0, 1.0, 1.0, 1.0];
    var zhiW = [1.0, 1.0, 1.0, 1.0];
    var HIDE_W = [1.2, 0.6, 0.3];
    var zhiMonthIdx = 1;
    pillars.forEach(function (p, i) {
      var wx = GAN_WX[p.gan];
      if (i !== 2) {
        var add = stemW[i];
        score[wx] += add;
        detail.gan.push({ pos: p.label, gan: p.gan, wx: wx, base: add });
      }
      // 地支藏干
      var zw = (i === zhiMonthIdx ? 1.6 : 1.0) * zhiW[i];
      p.hide.forEach(function (h, j) {
        var k_v = zw * HIDE_W[j];
        score[h.wx] += k_v;
        detail.zhi.push({ pos: p.label, zhi: p.zhi, gan: h.gan, wx: h.wx, base: k_v, ss: h.ss });
      });
    });
    var total = WX.reduce(function (s, k) { return s + score[k]; }, 0) || 1;
    var pct = {}; WX.forEach(function (k) { pct[k] = score[k] / total; });

    var dayWx = GAN_WX[dayGan];
    var helpWx = [dayWx, (function () { for (var k in SHENG) if (SHENG[k] === dayWx) return k; })()];
    var drain = [SHENG[dayWx], KE[dayWx], (function () { for (var k in KE) if (KE[k] === dayWx) return k; })()];
    var help = helpWx.reduce(function (s, k) { return s + score[k]; }, 0);
    var ratio = help / total;

    var deLing = wangxiang(dayWx, pillars[1].zhi);
    // 月令为最重：得令（旺/相）与失令在阈值上区分
    var strong = ratio >= 0.55 ? '偏强' : (ratio <= 0.45 ? '偏弱' : '中和');
    if (deLing === '旺' || deLing === '相') { if (strong === '偏弱' && ratio >= 0.50) strong = '中和偏弱'; }
    var isStrong = (strong === '偏强');
    var xi = isStrong ? drain.slice() : helpWx.slice();
    var ji = isStrong ? helpWx.slice() : drain.slice();
    // 调候：冬月喜火，夏月喜水
    var season = ['亥', '子', '丑'].indexOf(pillars[1].zhi) >= 0 ? '冬' : (['巳', '午', '未'].indexOf(pillars[1].zhi) >= 0 ? '夏' : '春秋');
    if (season === '冬' && xi.indexOf('火') < 0) xi.push('火');
    if (season === '夏' && xi.indexOf('水') < 0) xi.push('水');
    ji = ji.filter(function (k) { return xi.indexOf(k) < 0; });

    /* 格局：月支本气十神 */
    var monthSs = shishenZhiMain(dayGan, pillars[1].zhi);
    var GE = { 正官: '正官格', 七杀: '七杀格（杀印相生可成）', 正财: '正财格', 偏财: '偏财格', 正印: '正印格', 偏印: '偏印格', 食神: '食神格', 伤官: '伤官格', 比肩: '建禄格', 劫财: '月劫格（月令羊刃）' };

    /* 十神统计（天干 + 藏干） */
    var ssCount = {};
    pillars.forEach(function (p, i) {
      if (i !== 2) { var s = p.ssGan; ssCount[s] = (ssCount[s] || 0) + 1; }
      p.hide.forEach(function (h) { ssCount[h.ss] = (ssCount[h.ss] || 0) + 1; });
    });

    /* 大运 */
    var yun = ec.getYun(Y.gender === 1 ? 1 : 0, 2);
    var daYun = [];
    var rawDa = yun.getDaYun(11) || [];
    rawDa.forEach(function (d, i) {
      var item = {
        index: d.getIndex(), startYear: d.getStartYear(), endYear: d.getEndYear(),
        startAge: d.getStartAge(), endAge: d.getEndAge(), gz: d.getGanZhi() || '',
        xun: '', kong: ''
      };
      if (i > 0 && item.gz) {
        try { item.xun = d.getXun(); item.kong = d.getXunKong(); } catch (e) { }
        item.gan = item.gz.charAt(0); item.zhi = item.gz.charAt(1);
        item.ssGan = shishen(dayGan, item.gan);
        item.ssZhi = shishenZhiMain(dayGan, item.zhi);
        item.wxGan = GAN_WX[item.gan]; item.wxZhi = ZHI_WX[item.zhi];
        item.relation = relationLabel(dayGan, item.gan, item.wxGan, item.zhi);
      }
      daYun.push(item);
    });
    out.yun = {
      forward: yun.isForward(),
      startYear: yun.getStartYear(), startMonth: yun.getStartMonth(), startDay: yun.getStartDay(), startHour: yun.getStartHour(),
      startSolar: yun.getStartSolar().toYmdHms(),
      daYun: daYun
    };
    out._rawDaYun = rawDa;
    out._dayGan = dayGan;

    /* 其它 */
    var taiYuan = ec.getTaiYuan(), mingGong = ec.getMingGong(), shenGong = ec.getShenGong();
    var taiXi = (typeof ec.getTaiXi === 'function') ? ec.getTaiXi() : '';

    out.ok = true;
    out.input = Y;
    out.solar = solar.toYmdHms(); out.solarAbs = solarAbs.toYmdHms();
    out.lunarText = lunar.toString();
    out.lunarY = lunar.getYear(); out.lunarM = lunar.getMonth(); out.lunarD = lunar.getDay();
    out.lunarChinese = lunar.getYearInChinese() + '年' + lunar.getMonthInChinese() + '月' + lunar.getDayInChinese();
    out.leap = lunar.getMonth() < 0;
    out.shengxiao = SHENGXIAO[ZHI.indexOf(pillars[0].zhi)];
    out.xingzuo = solarAbs.getXingZuo();
    out.pillars = pillars;
    out.dayGan = dayGan; out.dayWx = dayWx; out.dayZhi = pillars[2].zhi;
    out.daySsZhi = pillars[2].hide;
    out.score = score; out.pct = pct; out.total = total;
    out.helpRatio = ratio; out.strength = strong;
    out.deLing = deLing; out.season = season;
    out.xi = xi; out.ji = ji;
    out.geju = GE[monthSs] || (monthSs + '格'); out.monthSs = monthSs;
    out.ssCount = ssCount;
    out.nayin = { day: pillars[2].nayin, year: pillars[0].nayin, month: pillars[1].nayin, time: pillars[3].nayin };
    out.zhu = { taiYuan: taiYuan, taiYuanNaYin: ec.getTaiYuanNaYin(), mingGong: mingGong, mingGongNaYin: ec.getMingGongNaYin(), shenGong: shenGong, shenGongNaYin: ec.getShenGongNaYin(), taiXi: taiXi };
    out.kong = { day: pillars[2].kong, year: pillars[0].kong };
    out.jie = { prev: safeJie(lunar.getPrevJie()), next: safeJie(lunar.getNextJie()) };
    out.xunKong = lunar.getDayXunKong ? lunar.getDayXunKong() : '';
    void detail; void zhiW;
    return out;
  }

  /* 大运下的流年与流月（按 bazi._rawDaYun 取，index 0 为起运前） */
  function liunianOf(bazi, dayunIndex) {
    var raw = bazi && bazi._rawDaYun, d = raw && raw[dayunIndex];
    if (!d) return [];
    var list = [];
    try {
      (d.getLiuNian() || []).forEach(function (ln) {
        var gz = ln.getGanZhi() || '', item = {
          year: ln.getYear(), age: ln.getAge(), gz: gz,
          gan: gz.charAt(0), zhi: gz.charAt(1),
          ssGan: shishen(bazi._dayGan, gz.charAt(0)),
          tendency: yunTendency(bazi, gz),
          liuyue: []
        };
        try {
          (ln.getLiuYue() || []).forEach(function (ly) {
            item.liuyue.push({ name: ly.getMonthInChinese() + '月', gz: ly.getGanZhi() || '', tendency: yunTendency(bazi, ly.getGanZhi() || '') });
          });
        } catch (e) { }
        list.push(item);
      });
    } catch (e) { }
    return list;
  }

  function safeJie(j) {
    if (!j) return null;
    try { return { name: j.getName(), solar: j.getSolar().toYmdHms() }; } catch (e) { return null; }
  }

  function relationLabel(dayGan, gan, wxGan, zhi) {
    var e = GAN_WX[dayGan];
    var parts = [];
    if (WX_SHENG[e] === wxGan) parts.push('食伤泄秀');
    else if (WX_SHENG[wxGan] === e) parts.push('印星生身');
    else if (WX_KE[e] === wxGan) parts.push('财星耗身');
    else if (WX_KE[wxGan] === e) parts.push('官杀制身');
    else parts.push('比劫帮身');
    return parts[0];
  }
  var WX_SHENG = SHENG, WX_KE = KE;

  /* 运势喜忌：天干五行落在喜/忌 */
  function yunTendency(bazi, gz) {
    if (!gz) return '';
    var gan = gz.charAt(0), zhi = gz.charAt(1);
    var w1 = GAN_WX[gan], w2 = ZHI_WX[zhi];
    var good = (bazi.xi.indexOf(w1) >= 0 ? 1 : 0) + (bazi.xi.indexOf(w2) >= 0 ? 1 : 0);
    var bad = (bazi.ji.indexOf(w1) >= 0 ? 1 : 0) + (bazi.ji.indexOf(w2) >= 0 ? 1 : 0);
    if (good > bad) return '顺';
    if (bad > good) return '逆';
    return '平';
  }

  /* ---------- 六十四卦 ---------- */
  function trigramOfBits(bits) { return TRIG_BY_BITS[bits] || '乾'; }
  function flip(c, i) { return c.slice(0, i) + (c[i] === '1' ? '0' : '1') + c.slice(i + 1); }

  var _palaceCache = null;
  function buildPalaceIndex() {
    if (_palaceCache) return _palaceCache;
    var map = {};
    TRIG_ORDER.forEach(function (tn, g) {
      var code = TRIG[tn] + TRIG[tn];
      var seq = [code];
      for (var i = 0; i < 5; i++) { code = flip(code, i); seq.push(code); }
      code = flip(code, 3); seq.push(code);
      var c = seq[6]; [0, 1, 2].forEach(function (i) { c = flip(c, i); }); seq.push(c);
      var shi = [6, 1, 2, 3, 4, 5, 4, 3], ying = [3, 4, 5, 6, 1, 2, 1, 6];
      var stageName = ['本宫', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'];
      seq.forEach(function (cd, i) { map[cd] = { palace: tn, g: g, stage: i, stageName: stageName[i], shi: shi[i], ying: ying[i] }; });
    });
    _palaceCache = map; return map;
  }

  function hexByCode(code) {
    var H = global.HEXAGRAMS || [];
    for (var i = 0; i < H.length; i++) if (H[i].code === code) return H[i];
    return null;
  }
  function hexByFull(full) {
    var H = global.HEXAGRAMS || [];
    for (var i = 0; i < H.length; i++) if (H[i].full === full || H[i].name === full) return H[i];
    return null;
  }
  function guaInfo(code) {
    var h = hexByCode(code);
    var pal = buildPalaceIndex()[code] || {};
    var lowerT = trigramOfBits(code.slice(0, 3)), upperT = trigramOfBits(code.slice(3, 6));
    var palace = pal.palace || upperT;
    var pWx = TRIG_WX[palace];
    var inner = NAJIA[lowerT][0], outer = NAJIA[upperT][1];
    var lines = [];
    // inner/outer = ['甲','子','寅','辰']：第1项为干，后三项依初/二/三（四/五/上）爻顺序
    for (var i = 0; i < 3; i++) lines.push({ pos: i + 1, gan: inner[0], zhi: inner[1 + i], yang: code.charAt(i) === '1' });
    for (var i = 0; i < 3; i++) lines.push({ pos: i + 4, gan: outer[0], zhi: outer[1 + i], yang: code.charAt(i + 3) === '1' });
    lines.forEach(function (l) {
      l.wx = ZHI_WX[l.zhi];
      l.liuqin = liuqinByWx(pWx, ZHI_WX[l.zhi]);
      l.shi = pal.shi === l.pos; l.ying = pal.ying === l.pos;
      l.gan + l.zhi;
    });
    return {
      hex: h, code: code, name: h ? h.full : '', short: h ? h.name : '',
      upper: upperT, lower: lowerT, palace: palace, palaceWx: pWx,
      stage: pal.stage, stageName: pal.stageName, shi: pal.shi, ying: pal.ying,
      lines: lines,
      liuhe: !!(h && LIUHE[h.name]), liuchong: !!(h && LIUCHONG[h.name]),
      isChun: code.slice(0, 3) === code.slice(3, 6)
    };
  }

  function liuqinByWx(selfWx, otherWx) {
    if (selfWx === otherWx) return '兄弟';
    if (SHENG[selfWx] === otherWx) return '子孙';
    if (SHENG[otherWx] === selfWx) return '父母';
    if (KE[selfWx] === otherWx) return '妻财';
    return '官鬼';
  }
  function wxKe(a, b) { if (KE[a] === b) return 1; if (KE[b] === a) return -1; return 0; }
  function wxSheng(a, b) { if (SHENG[a] === b) return 1; if (SHENG[b] === a) return -1; return 0; }

  /* 六神 */
  function liushen(dayGan) {
    var idx = GAN.indexOf(dayGan);
    var start;
    if (idx < 2) start = 0;        // 甲乙 青龙
    else if (idx < 4) start = 1;   // 丙丁 朱雀
    else if (idx === 4) start = 2; // 戊 勾陈
    else if (idx === 5) start = 3; // 己 螣蛇
    else if (idx < 8) start = 4;   // 庚辛 白虎
    else start = 5;                // 壬癸 玄武
    var arr = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'];
    return [0, 1, 2, 3, 4, 5].map(function (i) { return arr[(start + i) % 6]; });
  }

  /* 铜钱：每枚 3(字/阳) 或 2(背/阴)；三枚之和 6/7/8/9 */
  function tossCoins(rand) {
    var r = rand || Math.random;
    var cs = [0, 1, 2].map(function () { return r() < 0.5 ? 2 : 3; });
    return { coins: cs, sum: cs[0] + cs[1] + cs[2] };
  }
  var YAO_NAME = { 6: '老阴', 7: '少阳', 8: '少阴', 9: '老阳' };
  function guaFromYao(yaos) {
    // yaos: 6 个数字（初→上）
    var benCode = yaos.map(function (v) { return (v === 7 || v === 9) ? '1' : '0'; }).join('');
    var changed = yaos.map(function (v) { return v === 6 ? '1' : (v === 9 ? '0' : (v === 7 ? '1' : '0')); }).join('');
    var moving = yaos.map(function (v, i) { return (v === 6 || v === 9) ? i + 1 : 0; }).filter(Boolean);
    return { benCode: benCode, zhiCode: changed, moving: moving, yaos: yaos.slice(), hasChange: moving.length > 0 };
  }

  function guaLiuqinAnalysis(gi, dayGan) {
    // 用神取位：找 六亲 对应的爻
    var ls = liushen(dayGan);
    gi.lines.forEach(function (l, i) { l.liushen = ls[i]; });
    return gi;
  }

  /* 用神吉凶：月建五行与用神/世爻关系 */
  function yongShenNote(ben, bian, yongShen, monthZhi, dayGan) {
    var notes = [];
    var cands = [], cangshen = [];
    ben.lines.forEach(function (l) {
      l.liuqin === yongShen && cands.push(l);
    });
    if (!cands.length) notes.push('用神「' + yongShen + '」不上卦，事多待时、或需借伏神推寻。');
    else {
      var strongState = wangxiang(cands[0].wx, monthZhi);
      notes.push('用神「' + yongShen + '」现于' + cands.map(function (l) { return '第' + l.pos + '爻（' + l.gan + l.zhi + '）'; }).join('、') + '，五行属' + cands[0].wx + '，于月建为「' + strongState + '」。');
      var mvs = ben.yaos || [];
      var moving = cands.filter(function (l) { return mvs[l.pos - 1] === 6 || mvs[l.pos - 1] === 9; });
      if (moving.length) notes.push('用神发动，事机将变；变卦须并看。');
      var holdShi = cands.some(function (l) { return l.shi; });
      if (holdShi) notes.push('用神持世，事体在己，成败多由自决。');
    }
    var shi = ben.lines[ben.shi - 1];
    if (shi) {
      var rel = wxSheng(shi.wx, cands[0] ? cands[0].wx : null);
      if (cands[0]) {
        if (shi.wx === cands[0].wx) notes.push('世爻与用神同气，内外相得。');
        else if (wxSheng(shi.wx, cands[0].wx) === 1) notes.push('世爻生用神，我生事，需主动付出而后成。');
        else if (wxSheng(shi.wx, cands[0].wx) === -1) notes.push('用神生世爻，事来就我，得助之象。');
        else if (wxKe(shi.wx, cands[0].wx) === 1) notes.push('世爻克用神，我制事，力足以任，但费精神。');
        else if (wxKe(shi.wx, cands[0].wx) === -1) notes.push('用神克世爻，事相逼迫，宜顺势而为。');
      }
    }
    if (bian && bian.hex && ben.hex && bian.hex.full !== ben.hex.full) {
      notes.push('变卦为「' + bian.hex.full + '」，' + (bian.hex.xiang || '') + '');
    }
    return notes;
  }

  /* ---------- 六十四卦矩阵 ---------- */
  function matrixData() {
    // rows: 上卦 (天→地), cols: 下卦
    var rows = [], H = global.HEXAGRAMS || [];
    var order = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
    order.forEach(function (up) {
      var row = [];
      order.forEach(function (low) {
        var code = TRIG[low] + TRIG[up];
        row.push(hexByCode(code));
      });
      rows.push({ upper: up, hexes: row });
    });
    return rows;
  }

  /* ---------- 四柱/格局文字 ---------- */
  function readingText(b) {
    var out = [];
    var p = b.pillars;
    var ganZhi = p[0].gz + ' ' + p[1].gz + ' ' + p[2].gz + ' ' + p[3].gz;
    out.push({
      h: '命局总览',
      p: [
        '四柱 ' + ganZhi + '，日主' + b.dayGan + b.dayWx + '，生于' + p[1].zhi + '月（' + b.deLing + '）。' +
        '命宫' + b.zhu.mingGong + '、胎元' + b.zhu.taiYuan + '、身宫' + b.zhu.shenGong + '。',
        '五行力量以藏干与月令权衡：' + WX.map(function (k) { return k + (b.pct[k] * 100).toFixed(1) + '%'; }).join('、') + '。' +
        '同类（' + helpWords(b) + '）占 ' + (b.helpRatio * 100).toFixed(1) + '%，判为' + b.strength + '。'
      ]
    });
    out.push({
      h: '格局与喜忌',
      p: [
        '月令本气为' + b.monthSs + '，取' + b.geju + '参看（格局之名各家取法不一，只作研读线索）。',
        '身' + (b.strength === '偏强' ? '偏旺' : (b.strength === '偏弱' ? '偏弱' : '中和')) +
        '，宜以' + b.xi.join('、') + '为用，以' + b.ji.join('、') + '为忌；' + b.season + '月生人，调候亦须兼顾。' +
        '喜用之色为' + b.xi.map(function (k) { return WX_COLOR[k]; }).join('、') + '，方位偏' + WX_FANG[b.xi[0]] + '。'
      ]
    });
    var ssList = Object.keys(b.ssCount).filter(function (k) { return b.ssCount[k] > 0; })
      .map(function (k) { return k + '×' + b.ssCount[k]; }).join('、');
    out.push({
      h: '十神分布',
      p: [
        '十神见于天干与藏干者：' + (ssList || '无') + '。' +
        (b.ssCount['正官'] || b.ssCount['七杀'] ? '官杀主规矩与压力，是否成用要看日主强弱与印星有无。' : '') +
        (b.ssCount['正印'] || b.ssCount['偏印'] ? '印星主学养与护持，身弱得之为助，身强则嫌其滞。' : '') +
        (b.ssCount['食神'] || b.ssCount['伤官'] ? '食伤主才艺与表达，泄秀为用者宜以专业立身。' : '') +
        (b.ssCount['正财'] || b.ssCount['偏财'] ? '财星主资源与经营，身旺任财方为得用。' : '') +
        (b.ssCount['比肩'] || b.ssCount['劫财'] ? '比劫主同辈与竞争，助身亦分财。' : '')
      ]
    });
    out.push({
      h: '宜忌参看（传统说法）',
      p: [
        '喜用五行：' + b.xi.map(function (k) { return k + '（' + WX_FANG[k] + '、' + WX_COLOR[k] + '）'; }).join('；') + '。',
        '相关行当仅供文化参考：' + b.xi.map(function (k) { return k + '——' + WX_TRADE[k]; }).join('；') + '。',
        '以上为按子平法规则推演的文化解读，不构成医疗、投资、婚恋等任何现实决策建议；命由己造，术数只作观照。'
      ]
    });
    return out;
  }
  function helpWords(b) {
    var dayWx = b.dayWx;
    var sheng = ''; for (var k in SHENG) if (SHENG[k] === dayWx) sheng = k;
    return sheng + '生' + dayWx + '、' + dayWx + '同类';
  }

  var API = {
    GAN: GAN, ZHI: ZHI, GAN_WX: GAN_WX, ZHI_WX: ZHI_WX, WX: WX, SHENG: SHENG, KE: KE, HIDE: HIDE,
    SHENGXIAO: SHENGXIAO, WX_COLOR: WX_COLOR, WX_FANG: WX_FANG, WX_TRADE: WX_TRADE,
    TRIG: TRIG, TRIG_ORDER: TRIG_ORDER, TRIG_WX: TRIG_WX, TRIG_XIANG: TRIG_XIANG, TRIG_ATTR: TRIG_ATTR,
    NAJIA: NAJIA, LIUHE: LIUHE, LIUQIN_ORDER: LIUQIN_ORDER, YAO_NAME: YAO_NAME,
    shishen: shishen, shishenZhi: shishenZhi, shishenZhiMain: shishenZhiMain,
    wangxiang: wangxiang, trueSolarTime: trueSolarTime, eotMinutes: eotMinutes,
    baziFromSolar: baziFromSolar, yunTendency: yunTendency, readingText: readingText,
    buildPalaceIndex: buildPalaceIndex, hexByCode: hexByCode, hexByFull: hexByFull,
    guaInfo: guaInfo, liuqinByWx: liuqinByWx, liushen: liushen, tossCoins: tossCoins,
    guaFromYao: guaFromYao, yongShenNote: yongShenNote, matrixData: matrixData,
    wangxiang: wangxiang, safeJie: safeJie, liunianOf: liunianOf
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else global.XuanShuCore = API;
})(typeof window !== 'undefined' ? window : globalThis);
