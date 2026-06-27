/* LOL 召唤师图鉴 - 完整交互逻辑 */

(function(){
    var currentFilter = "all", currentSearch = "", currentSort = "default";
    var compareSlots = [null, null];
    var grid = document.getElementById("championGrid");

    // DataDragon image helpers
    function getDDId(c) {
        var n = c.en_name || "";
        return n.replace(/['\s]/g, "").replace(/\./g, "");
    }
    function splashUrl(c) {
        var id = getDDId(c);
        return "https://ddragon.leagueoflegends.com/cdn/img/champion/loading/" + id + "_0.jpg";
    }

    function difficultyDots(n) {
        var s = "";
        for (var i=1; i<=10; i++) {
            s += '<span class="diff-dot' + (i<=n?' filled':'') + '"></span>';
        }
        return s;
    }

    // ===== STATS =====
    function updateStats(filtered) {
        var total = filtered.length;
        var posCount = {};
        ["上单","打野","中单","ADC","辅助"].forEach(function(p){posCount[p]=0;});
        filtered.forEach(function(c){
            if (posCount[c.position] !== undefined) posCount[c.position]++;
        });
        var html = '<div class="stat-card"><div class="n">'+total+'</div><div class="l">总计</div></div>';
        ["上单","打野","中单","ADC","辅助"].forEach(function(p){
            html += '<div class="stat-card"><div class="n">'+posCount[p]+'</div><div class="l">'+p+'</div></div>';
        });
        document.getElementById("statsRow").innerHTML = html;
    }

    // ===== RENDER CARDS =====
    function renderCards(champs) {
        if (champs.length === 0) {
            grid.innerHTML = '<div class="empty-state"><i class="fas fa-user-slash"></i><p>未找到匹配的英雄</p></div>';
            return;
        }
        grid.innerHTML = champs.map(function(c){
            var tierHtml = c.tier ? '<span class="tier-badge tier-'+c.tier+'">'+c.tier+'</span>' : '';
            var posHtml = '<span class="pos-badge">'+c.position+'</span>';
            return '<div class="card" onclick="openDetail('+c.id+')" data-id="'+c.id+'">' +
                '<div class="card-img" style="background-image:url(\''+splashUrl(c)+'\')">'+tierHtml+posHtml+'</div>' +
                '<div class="card-body">'+
                '<div class="card-header"><div><div class="card-name">'+c.name+'</div><div class="card-title-s">'+c.title+'</div></div><span class="card-role">'+c.role_type+'</span></div>'+
                '<div class="card-diff">难度: <div class="diff-dots">'+difficultyDots(c.difficulty)+'</div></div>'+
                '<div class="card-tags">'+
                (c.primary_rune?'<span class="card-tag">'+c.primary_rune+'</span>':'')+
                (c.core_items&&c.core_items.length?c.core_items.slice(0,2).map(function(i){return '<span class="card-tag">'+i+'</span>';}).join(''):'')+
                '</div>'+
                '</div></div>';
        }).join("");
    }

    // ===== FILTER / SORT =====
    function getFiltered() {
        var filtered = champions.filter(function(c){
            if (currentFilter !== "all" && c.position !== currentFilter) return false;
            if (currentSearch) {
                var q = currentSearch.toLowerCase();
                if (c.name.indexOf(q)===-1 && c.en_name.toLowerCase().indexOf(q)===-1 && c.title.indexOf(q)===-1) return false;
            }
            return true;
        });
        if (currentSort === "tier") {
            var order = {T0:0,T1:1,T2:2,T3:3,T4:4,T5:5};
            filtered.sort(function(a,b){return (order[a.tier]||9)-(order[b.tier]||9);});
        } else if (currentSort === "difficulty-asc") {
            filtered.sort(function(a,b){return a.difficulty - b.difficulty;});
        } else if (currentSort === "difficulty-desc") {
            filtered.sort(function(a,b){return b.difficulty - a.difficulty;});
        } else if (currentSort === "name") {
            filtered.sort(function(a,b){return a.name.localeCompare(b.name,'zh');});
        }
        return filtered;
    }

    function render() {
        var filtered = getFiltered();
        updateStats(filtered);
        renderCards(filtered);
    }

    // ===== EVENT LISTENERS =====
    document.getElementById("searchInput").addEventListener("input", function(){
        currentSearch = this.value.trim().toLowerCase();
        render();
    });
    document.querySelectorAll(".filter-btn").forEach(function(btn){
        btn.addEventListener("click", function(){
            document.querySelectorAll(".filter-btn").forEach(function(b){b.classList.remove("active");});
            this.classList.add("active");
            currentFilter = this.dataset.filter;
            render();
        });
    });
    document.getElementById("sortSelect").addEventListener("change", function(){
        currentSort = this.value;
        render();
    });
    document.getElementById("backBtn").addEventListener("click", function(e){
        e.preventDefault();
        if (window.history.length > 1) window.history.back();
        else window.location.href = "/";
    });

    // ===== COMPARE =====
    window.clearCompare = function(slot) {
        compareSlots[slot-1] = null;
        var el = document.getElementById("compareSlot"+(slot));
        el.textContent = "点击英雄卡选择";
        el.classList.remove("filled");
        document.getElementById("compareBtn").disabled = true;
    };
    window.doCompare = function() {
        if (compareSlots[0] && compareSlots[1]) {
            var c1 = champions.find(function(c){return c.id===compareSlots[0];});
            var c2 = champions.find(function(c){return c.id===compareSlots[1];});
            if (c1 && c2) showCompare(c1, c2);
        }
    };

    // ===== DETAIL MODAL =====
    window.openDetail = function(id) {
        var c = champions.find(function(x){return x.id===id;});
        if (!c) return;

        // Compare mode
        if (compareSlots[0] === null) {
            compareSlots[0] = id;
            document.getElementById("compareSlot1").textContent = c.name;
            document.getElementById("compareSlot1").classList.add("filled");
            if (compareSlots[1]) document.getElementById("compareBtn").disabled = false;
            return;
        }
        if (compareSlots[1] === null && compareSlots[0] !== id) {
            compareSlots[1] = id;
            document.getElementById("compareSlot2").textContent = c.name;
            document.getElementById("compareSlot2").classList.add("filled");
            document.getElementById("compareBtn").disabled = false;
            return;
        }

        // Show modal
        document.getElementById("modalHero").style.backgroundImage = "url('"+splashUrl(c)+"')";
        document.getElementById("modalName").textContent = c.name;
        document.getElementById("modalSub").textContent = (c.title||"") + "  ·  " + c.position + " / " + c.role_type;
        document.getElementById("modalOverlay").classList.add("show");
        document.body.style.overflow = "hidden";

        document.querySelectorAll(".modal-tab").forEach(function(t){t.classList.remove("active");});
        document.querySelector(".modal-tab[data-tab=abilities]").classList.add("active");
        showTabContent(c, "abilities");
    };

    window.closeModal = function() {
        document.getElementById("modalOverlay").classList.remove("show");
        document.body.style.overflow = "";
    };

    // Tab switching
    document.getElementById("modalTabs").addEventListener("click", function(e){
        if (e.target.classList.contains("modal-tab")) {
            document.querySelectorAll(".modal-tab").forEach(function(t){t.classList.remove("active");});
            e.target.classList.add("active");
            var name = document.getElementById("modalName").textContent;
            var c = champions.find(function(x){return x.name===name;});
            if (c) showTabContent(c, e.target.dataset.tab);
        }
    });

    function showTabContent(c, tab) {
        var content = document.getElementById("modalContent");
        switch(tab) {
        case "abilities": content.innerHTML = renderAbilities(c); break;
        case "build": content.innerHTML = renderBuild(c); break;
        case "runes": content.innerHTML = renderRunes(c); break;
        case "counters": content.innerHTML = renderCounters(c); break;
        case "lore": content.innerHTML = renderLore(c); break;
        }
    }

    function renderAbilities(c) {
        var abs = c.abilities || {};
        var keys = ["被动","Q","W","E","R"];
        var html = '<div class="detail-section"><h4>基础属性</h4><div class="stat-grid">';
        var stats = c.base_stats || {};
        var labels = {hp:"生命值",atk:"攻击力",armor:"护甲",mr:"魔抗",ms:"移速",range:"射程"};
        Object.keys(labels).forEach(function(k){
            if (stats[k] !== undefined) {
                html += '<div class="stat-item"><div class="sv">'+stats[k]+'</div><div class="sl">'+labels[k]+'</div></div>';
            }
        });
        html += '<div class="stat-item"><div class="sv">'+c.difficulty+'/10</div><div class="sl">难度</div></div>';
        html += '</div></div>';
        html += '<div class="detail-section"><h4>技能详情</h4>';
        keys.forEach(function(key){
            var ab = abs[key];
            if (ab) html += '<div class="ability-card"><h5>['+key+'] '+ab.name+'</h5><p>'+ab.desc+'</p></div>';
        });
        html += '</div>';
        if (c.summoner_spells && c.summoner_spells.length) {
            html += '<div class="detail-section"><h4>召唤师技能</h4><div class="tag-list">';
            c.summoner_spells.forEach(function(s){html += '<span class="tag-item blue">'+s+'</span>';});
            html += '</div></div>';
        }
        return html;
    }

    function renderBuild(c) {
        var html = "";
        if (c.start_items && c.start_items.length) {
            html += '<div class="detail-section"><h4>出门装</h4><div class="tag-list">';
            c.start_items.forEach(function(i){html += '<span class="tag-item">'+i+'</span>';});
            html += '</div></div>';
        }
        if (c.core_items && c.core_items.length) {
            html += '<div class="detail-section"><h4>核心装备</h4><div class="tag-list">';
            c.core_items.forEach(function(i){html += '<span class="tag-item danger">'+i+'</span>';});
            html += '</div></div>';
        }
        if (c.boots) {
            html += '<div class="detail-section"><h4>鞋子</h4><div class="tag-list"><span class="tag-item blue">'+c.boots+'</span></div></div>';
        }
        if (c.situational_items && c.situational_items.length) {
            html += '<div class="detail-section"><h4>可选装备</h4><div class="tag-list">';
            c.situational_items.forEach(function(i){html += '<span class="tag-item green">'+i+'</span>';});
            html += '</div></div>';
        }
        return html || '<p style="color:var(--text-dim)">暂无出装数据</p>';
    }

    function renderRunes(c) {
        var html = "";
        if (c.primary_rune || c.secondary_rune) {
            html += '<div class="rune-section">';
            if (c.primary_rune) {
                html += '<div class="rune-tree"><h5>主系: '+c.primary_rune+'</h5>';
                if (c.rune_detail && c.rune_detail.length) {
                    html += '<div class="tag-list" style="margin-top:.3rem">';
                    c.rune_detail.slice(0,4).forEach(function(r){html += '<span class="tag-item danger">'+r+'</span>';});
                    html += '</div>';
                }
                html += '</div>';
            }
            if (c.secondary_rune) {
                html += '<div class="rune-tree"><h5>副系: '+c.secondary_rune+'</h5>';
                if (c.rune_detail && c.rune_detail.length > 4) {
                    html += '<div class="tag-list" style="margin-top:.3rem">';
                    c.rune_detail.slice(4).forEach(function(r){html += '<span class="tag-item blue">'+r+'</span>';});
                    html += '</div>';
                }
                html += '</div>';
            }
            html += '</div>';
        }
        return html || '<p style="color:var(--text-dim)">暂无符文数据</p>';
    }

    function renderCounters(c) {
        var html = "";
        if (c.strong_against && c.strong_against.length) {
            html += '<div class="detail-section"><h4>克制</h4><div class="tag-list">';
            c.strong_against.forEach(function(n){html += '<span class="tag-item green">'+n+'</span>';});
            html += '</div></div>';
        }
        if (c.weak_against && c.weak_against.length) {
            html += '<div class="detail-section"><h4>被克制</h4><div class="tag-list">';
            c.weak_against.forEach(function(n){html += '<span class="tag-item danger">'+n+'</span>';});
            html += '</div></div>';
        }
        if (c.synergies && c.synergies.length) {
            html += '<div class="detail-section"><h4>最佳搭档</h4><div class="tag-list">';
            c.synergies.forEach(function(n){html += '<span class="tag-item blue">'+n+'</span>';});
            html += '</div></div>';
        }
        return html || '<p style="color:var(--text-dim)">暂无克制数据</p>';
    }

    function renderLore(c) {
        var html = "";
        if (c.lore) {
            html += '<div class="detail-section"><h4>背景故事</h4><p style="color:#b0a080;line-height:1.6;font-size:.85rem">'+c.lore+'</p></div>';
        }
        if (c.tips && c.tips.length) {
            html += '<div class="detail-section"><h4>玩法提示</h4>';
            c.tips.forEach(function(t){html += '<div class="ability-card"><p>💡 '+t+'</p></div>';});
            html += '</div>';
        }
        return html || '<p style="color:var(--text-dim)">暂无背景数据</p>';
    }

    // ===== COMPARE MODAL =====
    function showCompare(c1, c2) {
        document.getElementById("modalHero").style.backgroundImage = "linear-gradient(to right, rgba(0,0,0,0.6), rgba(0,0,0,0.1)), url('"+splashUrl(c1)+"')";
        document.getElementById("modalName").textContent = c1.name + "  VS  " + c2.name;
        document.getElementById("modalSub").textContent = c1.position+" / "+c1.role_type+"  |  "+c2.position+" / "+c2.role_type;
        document.getElementById("modalOverlay").classList.add("show");
        document.body.style.overflow = "hidden";
        document.querySelectorAll(".modal-tab").forEach(function(t){t.classList.remove("active");});
        document.querySelector(".modal-tab[data-tab=abilities]").classList.add("active");
        var content = document.getElementById("modalContent");
        var stats = c1.base_stats || {};
        var stats2 = c2.base_stats || {};
        var labels = {hp:"生命值",atk:"攻击力",armor:"护甲",mr:"魔抗",ms:"移速",range:"射程"};
        var html = '<div class="detail-section"><h4>属性对比</h4>';
        html += '<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:.5rem;font-size:.8rem">';
        Object.keys(labels).forEach(function(k){
            var v1 = stats[k]||"-", v2 = stats2[k]||"-";
            html += '<span style="text-align:right;color:'+(v1>v2?"#4caf84":v1<v2?"#e06040":"#b0a080")+'">'+v1+'</span>';
            html += '<span style="color:var(--text-dim)">'+labels[k]+'</span>';
            html += '<span style="color:'+(v2>v1?"#4caf84":v2<v1?"#e06040":"#b0a080")+'">'+v2+'</span>';
        });
        html += '<span style="text-align:right;color:var(--gold-light)">'+c1.difficulty+'</span><span style="color:var(--text-dim)">难度</span>';
        html += '<span style="color:var(--gold-light)">'+c2.difficulty+'</span>';
        html += '<span style="text-align:right;color:var(--gold-light)">'+(c1.tier||"-")+'</span><span style="color:var(--text-dim)">梯度</span>';
        html += '<span style="color:var(--gold-light)">'+(c2.tier||"-")+'</span>';
        html += '</div></div>';
        content.innerHTML = html;
    }

    // Init
    render();
})();
