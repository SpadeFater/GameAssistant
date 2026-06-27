/* 战绩查询 交互 */

(function(){
    var form = document.getElementById('searchForm');
    var resultsEl = document.getElementById('matchResults');
    var summonerEl = document.getElementById('summonerCard');
    var matchListEl = document.getElementById('matchList');
    var loadingEl = document.getElementById('matchLoading');
    var errorEl = document.getElementById('matchError');
    var emptyEl = document.getElementById('matchEmpty');
    var cnNoticeEl = document.getElementById('cnNotice');
    var searchBtn = document.getElementById('searchBtn');

    function hideAll() {
        loadingEl.style.display = 'none';
        errorEl.style.display = 'none';
        emptyEl.style.display = 'none';
        cnNoticeEl.style.display = 'none';
    }

    function showLoading() {
        resultsEl.classList.add('show');
        loadingEl.style.display = 'block';
        summonerEl.innerHTML = '';
        matchListEl.innerHTML = '';
        hideAll();
    }

    function showError(msg) {
        hideAll();
        errorEl.textContent = msg;
        errorEl.style.display = 'block';
    }

    function showCnNotice(msg) {
        hideAll();
        var errEl = cnNoticeEl.querySelector('.match-error');
        if (errEl) errEl.textContent = msg;
        cnNoticeEl.style.display = 'block';
    }

    function showEmpty(msg) {
        hideAll();
        emptyEl.textContent = msg || '暂无战绩数据';
        emptyEl.style.display = 'block';
    }

    function renderSummoner(data) {
        var ranksHtml = '';
        if (data.ranks && data.ranks.length > 0) {
            data.ranks.forEach(function(r) {
                ranksHtml += '<div class="rank-badge"><div class="tier">' + r.tier + ' ' + r.rank + '</div><div class="info">' + r.queue + ' · ' + r.lp + 'LP</div><div class="info">' + r.wins + '胜 ' + r.losses + '负</div></div>';
            });
        }
        summonerEl.innerHTML =
            '<div class="summoner-icon"><i class="fas fa-user"></i></div>' +
            '<div class="summoner-info"><h3>' + data.summoner + '</h3><span class="region-tag">查找到 ' + data.total + ' 场对局</span></div>' +
            '<div class="rank-badges">' + ranksHtml + '</div>';
    }

    function renderMatches(matches) {
        if (!matches || matches.length === 0) {
            showEmpty('该账号近期无对局记录');
            return;
        }
        loadingEl.style.display = 'none';
        matchListEl.innerHTML = matches.map(function(m) {
            var itemsHtml = '';
            for (var i = 0; i < 6; i++) {
                var itemId = m.items[i] || 0;
                if (itemId) {
                    itemsHtml += '<div class="match-item"><img src="https://ddragon.leagueoflegends.com/cdn/16.13.1/img/item/' + itemId + '.png" onerror="this.parentElement.classList.add(\'empty\')" alt=""></div>';
                } else {
                    itemsHtml += '<div class="match-item empty"></div>';
                }
            }
            var winClass = m.win ? 'win' : 'loss';
            return '<div class="match-card ' + winClass + '">' +
                '<div class="match-champ"><img src="https://ddragon.leagueoflegends.com/cdn/16.13.1/img/champion/' + m.champion + '.png" onerror="this.style.display=\'none\'" alt=""><div class="champ-name">' + m.champion + '</div></div>' +
                '<div class="match-kda"><div class="kda-nums ' + winClass + '">' + m.kda + '</div><div class="kda-ratio">' + m.kda_ratio + ' KDA</div></div>' +
                '<div class="match-info">' + m.queue_name + '<br>' + m.duration_str + '</div>' +
                '<div class="match-info">CS ' + m.cs + '<br>Lv.' + m.level + '</div>' +
                '<div class="match-items">' + itemsHtml + '</div>' +
                '</div>';
        }).join('');
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var name = document.getElementById('searchName').value.trim();
        var tag = document.getElementById('searchTag').value.trim();
        var region = document.getElementById('searchRegion').value;

        if (!name || !tag) { showError('请输入召唤师名称和 Tag'); return; }

        // 国服检查
        if (region.indexOf('CN_') === 0) {
            var cnNames = {
                'CN_AI': '艾欧尼亚', 'CN_ZU': '祖安', 'CN_HM': '黑色玫瑰',
                'CN_BN': '比尔吉沃特', 'CN_NX': '诺克萨斯'
            };
            showCnNotice('国服（' + (cnNames[region]||'') + '）由腾讯独立运营，暂不支持 Riot API 直接查询');
            return;
        }

        showLoading();
        searchBtn.disabled = true;

        var url = '/lol/api/match/search/?name=' + encodeURIComponent(name) + '&tag=' + encodeURIComponent(tag) + '&region=' + region + '&count=10';

        fetch(url).then(function(resp) {
            return resp.json().then(function(data) { return {status: resp.status, data: data}; });
        }).then(function(result) {
            searchBtn.disabled = false;
            if (result.status !== 200 || result.data.error) {
                if (result.data.cn_notice) {
                    showCnNotice(result.data.error);
                } else {
                    showError(result.data.error || '查询失败');
                }
                return;
            }
            hideAll();
            renderSummoner(result.data);
            var matches = result.data.matches || [];
            renderMatches(matches);
        }).catch(function(err) {
            searchBtn.disabled = false;
            showError('网络请求失败: ' + err.message);
        });
    });
})();
