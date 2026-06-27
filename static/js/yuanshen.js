(function () {
    'use strict';
    var el = function (id) { return document.getElementById(id); };
    var els = function (sel, ctx) { return (ctx || document).querySelectorAll(sel); };

    var state = {
        elementFilter: 'all', weaponFilter: 'all', regionFilter: 'all', starFilter: 'all',
        searchQuery: '', sortMode: 'default', activeTab: 'characters',
        weaponDataLoaded: false, artifactDataLoaded: false
    };
    var cachedWeapons = null;
    var cachedArtifacts = null;

    function getAttr(card, attr) { return card.getAttribute('data-' + attr) || ''; }

    function readCardData(card) {
        return {
            name: getAttr(card, 'name'), nameEn: getAttr(card, 'name-en'),
            element: getAttr(card, 'element'), weapon: getAttr(card, 'weapon'),
            region: getAttr(card, 'region'), stars: parseInt(getAttr(card, 'stars')) || 0,
            hp: parseInt(getAttr(card, 'hp')) || 0, atk: parseInt(getAttr(card, 'atk')) || 0,
            def: parseInt(getAttr(card, 'def')) || 0, description: getAttr(card, 'description') || '',
            talents: getAttr(card, 'talents') || '', constellations: getAttr(card, 'constellations') || '',
            ascension: getAttr(card, 'ascension') || '', portrait: getAttr(card, 'portrait') || '', el: card
        };
    }

    function safeJson(str, fb) {
        if (!str) return fb;
        try { return JSON.parse(str); } catch (e) {}
        try {
            var fixed = str
                .replace(/\\u005C/g, '\\')
                .replace(/\\u0022/g, '"')
                .replace(/\\u0027/g, "'")
                .replace(/\\u003C/g, '<')
                .replace(/\\u003E/g, '>')
                .replace(/\\u0026/g, '&')
                .replace(/\\u003D/g, '=')
                .replace(/\\u002D/g, '-')
                .replace(/\\u003B/g, ';')
                .replace(/\\u0060/g, '');
            return JSON.parse(fixed);
        } catch (e2) {}
        return fb;
    }

    function cardMatches(card) {
        if (state.elementFilter !== 'all' && getAttr(card, 'element') !== state.elementFilter) return false;
        if (state.weaponFilter !== 'all' && getAttr(card, 'weapon') !== state.weaponFilter) return false;
        if (state.regionFilter !== 'all' && getAttr(card, 'region') !== state.regionFilter) return false;
        if (state.starFilter !== 'all' && getAttr(card, 'stars') !== state.starFilter) return false;
        if (state.searchQuery) {
            var q = state.searchQuery.toLowerCase();
            var n = getAttr(card, 'name').toLowerCase();
            var ne = getAttr(card, 'name-en').toLowerCase();
            if (n.indexOf(q) === -1 && ne.indexOf(q) === -1) return false;
        }
        return true;
    }

    function applyFilters() {
        var grid = el('characterGrid');
        var cards = grid.querySelectorAll('.character-card');
        var vc = 0;
        cards.forEach(function (c) {
            if (cardMatches(c)) { c.classList.remove('hidden'); vc++; }
            else { c.classList.add('hidden'); }
        });
        var emp = grid.querySelector('.filter-empty-state');
        if (vc === 0) {
            if (!emp) {
                var d = document.createElement('div');
                d.className = 'empty-state filter-empty-state';
                d.innerHTML = '<i class=\"fas fa-search\"></i><p>未找到匹配的角色</p>';
                grid.appendChild(d);
            }
        } else { if (emp) emp.remove(); }
    }

    function sortCards() {
        var grid = el('characterGrid');
        var cards = Array.prototype.slice.call(grid.querySelectorAll('.character-card'));
        if (cards.length === 0) return;
        var emp = grid.querySelector('.filter-empty-state');
        if (emp) emp.remove();
        var m = state.sortMode;
        if (m === 'default') return;
        cards.sort(function (a, b) {
            if (m === 'hp-desc') return (parseInt(getAttr(b, 'hp')) || 0) - (parseInt(getAttr(a, 'hp')) || 0);
            if (m === 'atk-desc') return (parseInt(getAttr(b, 'atk')) || 0) - (parseInt(getAttr(a, 'atk')) || 0);
            if (m === 'def-desc') return (parseInt(getAttr(b, 'def')) || 0) - (parseInt(getAttr(a, 'def')) || 0);
            if (m === 'stars-desc') return (parseInt(getAttr(b, 'stars')) || 0) - (parseInt(getAttr(a, 'stars')) || 0);
            if (m === 'name-asc') return getAttr(a, 'name').localeCompare(getAttr(b, 'name'), 'zh-CN');
            return 0;
        });
        cards.forEach(function (c) { grid.appendChild(c); });
    }

    function applySortAndFilter() { sortCards(); applyFilters(); }

    function bindFilter(containerId, stateKey) {
        var ct = el(containerId);
        if (!ct) return;
        ct.addEventListener('click', function (e) {
            var btn = e.target.closest('.filter-btn');
            if (!btn) return;
            ct.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            state[stateKey] = btn.getAttribute('data-filter');
            applySortAndFilter();
        });
    }

    function initFilters() {
        bindFilter('elementFilters', 'elementFilter');
        bindFilter('weaponFilters', 'weaponFilter');
        bindFilter('regionFilters', 'regionFilter');
        bindFilter('starFilters', 'starFilter');
        var si = el('searchInput');
        if (si) si.addEventListener('input', function () { state.searchQuery = this.value.trim(); applyFilters(); });
        var ss = el('sortSelect');
        if (ss) ss.addEventListener('change', function () { state.sortMode = this.value; applySortAndFilter(); });
    }

    function switchTab(tabName) {
        state.activeTab = tabName;
        els('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === tabName); });
        els('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + tabName); });
        if (tabName === 'weapons' && !state.weaponDataLoaded) loadWeapons();
        if (tabName === 'artifacts' && !state.artifactDataLoaded) loadArtifacts();
    }

    function initTabs() {
        els('.tab-btn').forEach(function (b) { b.addEventListener('click', function () { switchTab(this.getAttribute('data-tab')); }); });
    }

    function loadWeapons() {
        state.weaponDataLoaded = true;
        var grid = el('weaponGrid');
        grid.innerHTML = '<div class=\"loading-state\"><i class=\"fas fa-spinner fa-spin\"></i><p>加载武器数据中...</p></div>';
        fetch('/genshin/api/weapons/')
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function (weapons) {
                cachedWeapons = weapons;
                renderWeapons(weapons);
                var ws = el('weaponSearch');
                if (ws) ws.addEventListener('input', function () { renderWeapons(weapons, this.value.trim()); });
            })
            .catch(function (e) { grid.innerHTML = '<div class=\"empty-state\"><i class=\"fas fa-exclamation-triangle\"></i><p>武器数据加载失败</p></div>'; console.error(e); });
    }

    function renderWeapons(weapons, sq) {
        var grid = el('weaponGrid');
        var tf = 'all';
        var ab = document.querySelector('#weaponTypeFilters .filter-btn.active');
        if (ab) tf = ab.getAttribute('data-filter');
        var f = weapons.filter(function (w) {
            if (tf !== 'all' && w.weapon_type !== tf) return false;
            if (sq) { var q = sq.toLowerCase(); if (w.name.toLowerCase().indexOf(q) === -1 && (w.name_en || '').toLowerCase().indexOf(q) === -1) return false; }
            return true;
        });
        if (f.length === 0) { grid.innerHTML = '<div class=\"empty-state\"><i class=\"fas fa-search\"></i><p>未找到匹配的武器</p></div>'; return; }
        var ti = { '单手剑': '🗡️', '双手剑': '⚔️', '长柄武器': '🔱', '弓': '🏹', '法器': '📖' };
        grid.innerHTML = f.map(function (w) {
            var sh = ''; for (var i = 0; i < w.stars; i++) sh += '⭐';
            var ih = w.image_url ? '<img src=\"' + w.image_url + '\" alt=\"' + w.name + '\" loading=\"lazy\">' : '<span style=\"font-size:2rem;opacity:0.3;\">' + (ti[w.weapon_type] || '⚔️') + '</span>';
            return '<div class=\"card weapon-card\"><div class=\"card-banner\"></div><div class=\"card-body\">'
                + '<div class=\"weapon-header-row\"><div class=\"weapon-image\">' + ih + '</div>'
                + '<div class=\"weapon-info\"><div class=\"card-title\">' + w.name + '</div>'
                + '<div class=\"card-title-en\">' + (w.name_en || '') + '</div>'
                + '<div class=\"card-star\" style=\"color:#d4a84a\">' + sh + '</div></div></div>'
                + '<div class=\"card-meta\"><span class=\"meta-tag tag-weapon\">' + (ti[w.weapon_type] || '') + ' ' + w.weapon_type + '</span>'
                + '<span class=\"meta-tag tag-element\">ATK ' + w.base_atk + '</span>'
                + (w.secondary_stat ? '<span class=\"meta-tag tag-region\">' + w.secondary_stat + ' ' + (w.secondary_value || '') + '</span>' : '')
                + '</div>'
                + (w.passive ? '<div class=\"weapon-passive\"><strong>特效:</strong> ' + w.passive + '</div>' : '')
                + (w.description ? '<div class=\"card-desc\">' + w.description + '</div>' : '')
                + (w.obtain_method ? '<div style=\"font-size:0.68rem;color:#8a9aaa;margin-top:0.3rem;\"><i class=\"fas fa-gem\"></i> ' + w.obtain_method + '</div>' : '')
                + '</div></div>';
        }).join('');
    }

    function initWeaponTypeFilter() {
        var ct = el('weaponTypeFilters');
        if (!ct) return;
        ct.addEventListener('click', function (e) {
            var btn = e.target.closest('.filter-btn');
            if (!btn) return;
            ct.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            if (cachedWeapons) { renderWeapons(cachedWeapons, el('weaponSearch').value.trim()); }
        });
    }

    function loadArtifacts() {
        state.artifactDataLoaded = true;
        var grid = el('artifactGrid');
        grid.innerHTML = '<div class=\"loading-state\"><i class=\"fas fa-spinner fa-spin\"></i><p>加载圣遗物数据中...</p></div>';
        fetch('/genshin/api/artifacts/')
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function (data) {
                cachedArtifacts = data;
                renderArtifacts(data);
                var as = el('artifactSearch');
                if (as) as.addEventListener('input', function () { renderArtifacts(data, this.value.trim()); });
            })
            .catch(function (e) { grid.innerHTML = '<div class=\"empty-state\"><i class=\"fas fa-exclamation-triangle\"></i><p>圣遗物数据加载失败</p></div>'; console.error(e); });
    }

    function renderArtifacts(data, sq) {
        var grid = el('artifactGrid');
        var entries = [];
        Object.keys(data).forEach(function (k) { entries.push({ setName: k, pieces: data[k] }); });
        if (sq) { var q = sq.toLowerCase(); entries = entries.filter(function (e) { return e.setName.toLowerCase().indexOf(q) !== -1; }); }
        if (entries.length === 0) { grid.innerHTML = '<div class=\"empty-state\"><i class=\"fas fa-search\"></i><p>未找到匹配的圣遗物套装</p></div>'; return; }
        grid.innerHTML = entries.map(function (entry) {
            var pieces = entry.pieces, fp = pieces[0] || {};
            var ph = pieces.map(function (p) { var img = p.image_url ? '<img src=\"' + p.image_url + '\" class=\"artifact-piece-img\" alt=\"\" loading=\"lazy\">' : '<div class=\"artifact-piece-img-placeholder\"><i class=\"fas fa-gem\"></i></div>'; return '<div class=\"artifact-piece\"><div class=\"artifact-piece-img-wrap\">' + img + '</div><div class=\"artifact-piece-type\">' + (p.piece_display || p.piece_type || '') + '</div><div class=\"artifact-piece-main\">' + (p.main_stat || '') + '</div></div>'; }).join('');
            return '<div class=\"artifact-set-card\"><div class=\"artifact-set-title\">' + entry.setName + '</div>'
                + '<div class=\"artifact-pieces\">' + ph + '</div>'
                + '<div class=\"artifact-set-bonus\">' + (fp.set_2pc_bonus ? '<div><strong>2件套:</strong> ' + fp.set_2pc_bonus + '</div>' : '') + (fp.set_4pc_bonus ? '<div><strong>4件套:</strong> ' + fp.set_4pc_bonus + '</div>' : '') + '</div>'
                + (fp.obtain_method ? '<div class=\"artifact-obtain\"><i class=\"fas fa-dungeon\"></i> ' + fp.obtain_method + '</div>' : '')
                + '</div>';
        }).join('');
    }

    function openDetailModal(card) {
        var d = readCardData(card);
        el('modalName').textContent = d.name;
        el('modalNameEn').textContent = d.nameEn;
        var pd = el('modalPortrait');
        if (d.portrait) { pd.innerHTML = '<img src=\"' + d.portrait + '\" alt=\"' + d.name + '\" loading=\"lazy\">'; }
        else { pd.innerHTML = '<span class=\"portrait-placeholder\"><i class=\"fas fa-user\"></i></span>'; }
        var ei = { '火': '🔥', '水': '💧', '风': '🍃', '雷': '⚡', '冰': '❄️', '岩': '🪨', '草': '🌿' };
        var wi = { '单手剑': '🗡️', '双手剑': '⚔️', '长柄武器': '🔱', '弓': '🏹', '法器': '📖' };
        var sh = ''; for (var i = 0; i < d.stars; i++) sh += '⭐';
        el('modalMeta').innerHTML = '<span class=\"meta-tag tag-element\">' + (ei[d.element] || '') + ' ' + d.element + '</span><span class=\"meta-tag tag-weapon\">' + (wi[d.weapon] || '') + ' ' + d.weapon + '</span><span class=\"meta-tag tag-region\">' + d.region + '</span><span style=\"font-size:0.7rem;color:#d4a84a;\">' + sh + '</span>';
        el('modalStats').innerHTML = '<div class=\"modal-stat-item\"><div class=\"modal-stat-val\" style=\"color:#5a9a6a\">' + d.hp.toLocaleString() + '</div><div class=\"modal-stat-lbl\">基础生命值</div></div><div class=\"modal-stat-item\"><div class=\"modal-stat-val\" style=\"color:#c87050\">' + d.atk + '</div><div class=\"modal-stat-lbl\">基础攻击力</div></div><div class=\"modal-stat-item\"><div class=\"modal-stat-val\" style=\"color:#5a7a9a\">' + d.def + '</div><div class=\"modal-stat-lbl\">基础防御力</div></div>';
        el('modalDesc').textContent = d.description;
        var talents = safeJson(d.talents, []);
        var th = '';
        if (Array.isArray(talents) && talents.length > 0) {
            th = talents.map(function (t) { return '<div class=\"talent-item\"><span class=\"talent-name\">' + (t.name || '未知天赋') + '</span>' + (t.type ? '<span class=\"talent-type\">[' + t.type + ']</span>' : '') + '<div class=\"talent-desc\">' + (t.desc || t.description || '') + '</div></div>'; }).join('');
        } else if (typeof talents === 'string' && talents) { th = '<div class=\"talent-item\"><div class=\"talent-desc\">' + talents + '</div></div>'; }
        else { th = '<div class=\"talent-item\"><div class=\"talent-desc\" style=\"color:#b0c0d0;\">暂无天赋数据</div></div>'; }
        el('modalTalents').innerHTML = th;
        var cons = safeJson(d.constellations, []);
        var ch = '';
        if (Array.isArray(cons) && cons.length > 0) {
            ch = cons.map(function (c) { return '<div class=\"constellation-item\"><span class=\"constellation-level\">C' + (c.level || c.c_level || '?') + '</span> <span class=\"constellation-name\">' + (c.name || '未知') + '</span><div class=\"constellation-desc\">' + (c.desc || c.description || '') + '</div></div>'; }).join('');
        } else if (typeof cons === 'string' && cons) { ch = '<div class=\"constellation-item\"><div class=\"constellation-desc\">' + cons + '</div></div>'; }
        else { ch = '<div class=\"constellation-item\"><div class=\"constellation-desc\" style=\"color:#b0c0d0;\">暂无命之座数据</div></div>'; }
        el('modalConstellations').innerHTML = ch;
        var ascS = el('ascensionSection');
        if (d.ascension) { ascS.style.display = 'block'; el('modalAscension').textContent = d.ascension; }
        else { ascS.style.display = 'none'; }
        el('detailModal').classList.add('visible');
        document.body.style.overflow = 'hidden';
    }

    function closeDetailModal() { el('detailModal').classList.remove('visible'); document.body.style.overflow = ''; }

    function initDetailModal() {
        el('characterGrid').addEventListener('click', function (e) { var c = e.target.closest('.character-card'); if (c) openDetailModal(c); });
        el('detailModalClose').addEventListener('click', closeDetailModal);
        el('detailModal').addEventListener('click', function (e) { if (e.target === el('detailModal')) closeDetailModal(); });
    }

    function gachaRoll(g4) { var r = Math.random() * 100; if (g4) return r < 0.6 ? 5 : 4; if (r < 0.6) return 5; if (r < 5.7) return 4; return 3; }
    function gachaTenPull() { var rs = [], h4 = false; for (var i = 0; i < 10; i++) { var s = gachaRoll(false); rs.push(s); if (s >= 4) h4 = true; } if (!h4) rs[9] = 4; return rs; }
    function gachaSinglePull() { return [gachaRoll(false)]; }
    var gachaNames = { 5: ['\u6e29\u8fea','\u523b\u6674','\u83ab\u5a1c','\u8fea\u5362\u514b','\u7434','\u4e03\u4e03','\u53ef\u8389','\u949f\u79bb','\u8fbe\u8fbe\u5229\u4e9a','\u7518\u96e8','\u80e1\u6843','\u795e\u91cc\u7eeb\u534e','\u96f7\u7535\u5c06\u519b','\u516b\u91cd\u795e\u5b50','\u591c\u5170','\u7eb3\u897f\u59b2','\u827e\u5c14\u6d77\u68ee','\u59ae\u9732','\u9b48','\u963f\u8d1d\u591a','\u4e07\u53f6','\u7eeb\u4eba','\u63d0\u7eb3\u91cc','\u8d5b\u8bfa','\u767d\u672f'], 4: ['\u73ed\u5c3c\u7279','\u884c\u79cb','\u9999\u83f1','\u83f2\u8c22\u5c14','\u5317\u6597','\u51dd\u5149','\u70df\u7eef','\u7f57\u838e\u8389\u4e9a','\u8fea\u5965\u5a1c','\u82ad\u82ad\u62c9','\u7802\u7cd6','\u91cd\u4e91','\u96f7\u6cfd','\u8bfa\u827e\u5c14','\u8f9b\u7131','\u4e5d\u6761\u88df\u7f57','\u4e94\u90ce','\u6258\u9a6c','\u4e91\u5807','\u73d0\u9732\u73ca','\u4e45\u5c90\u5fcd','\u83b1\u4f9d\u62c9','\u591a\u8389','\u574e\u8482\u4e1d','\u67ef\u83b1'], 3: ['\u9ece\u660e\u795e\u5251','\u51b7\u5203','\u98de\u5929\u5fa1\u5251','\u4ee5\u7406\u670d\u4eba','\u94c1\u5f71\u9614\u5251','\u5f39\u5f13','\u795e\u5c04\u624b\u4e4b\u8a93','\u9e26\u7fbd\u5f13','\u7fe1\u7389\u6cd5\u7403','\u9b54\u5bfc\u7eea\u8bba','\u8ba8\u9f99\u82f1\u6770\u8c2d','\u9ed1\u7f28\u67aa','\u767d\u7f28\u67aa','\u94ba\u77db','\u6c90\u6d74\u9f99\u8840\u7684\u5251'] };
    function gachaRandomName(s) { var p = gachaNames[s] || gachaNames[3]; return p[Math.floor(Math.random() * p.length)]; }

    function displayGachaResults(rs) {
        var c = el('gachaResult');
        c.innerHTML = rs.map(function (s) {
            var cl = 'star' + s, ss = ''; for (var i = 0; i < s; i++) ss += '⭐';
            var ic = s === 5 ? '✨' : (s === 4 ? '💎' : '⚔️');
            return '<div class=\"gacha-item ' + cl + '\"><div class=\"gacha-stars\">' + ss + '</div><div class=\"gacha-icon\">' + ic + '</div><div class=\"gacha-name\">' + gachaRandomName(s) + '</div></div>';
        }).join('');
    }

    function closeGachaModal() { el('gachaModal').classList.remove('visible'); document.body.style.overflow = ''; }

    function initGacha() {
        el('gachaFloatBtn').addEventListener('click', function () { el('gachaModal').classList.add('visible'); document.body.style.overflow = 'hidden'; });
        el('gachaModalClose').addEventListener('click', closeGachaModal);
        el('gachaModal').addEventListener('click', function (e) { if (e.target === el('gachaModal')) closeGachaModal(); });
        el('gachaPullBtn').addEventListener('click', function () { displayGachaResults(gachaTenPull()); });
        el('gachaSingleBtn').addEventListener('click', function () { displayGachaResults(gachaSinglePull()); });
    }

    function initBackBtn() {
        var bb = el('backBtn');
        if (!bb) return;
        bb.addEventListener('click', function (e) { e.preventDefault(); if (window.history.length > 1) window.history.back(); else window.location.href = '/'; });
    }

    function initEscKey() {
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                if (el('detailModal').classList.contains('visible')) closeDetailModal();
                if (el('gachaModal').classList.contains('visible')) closeGachaModal();
            }
        });
    }

    function init() {
        initFilters(); initTabs(); initDetailModal(); initGacha(); initBackBtn(); initEscKey(); initWeaponTypeFilter();
        applySortAndFilter();
    }

    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); }
    else { init(); }
})();
