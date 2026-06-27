(function() {
    // ========== Tab 切换 ==========
    var tabBtns = document.querySelectorAll('.tab-btn');
    var tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            tabBtns.forEach(function(b) { b.classList.remove('active'); });
            tabPanels.forEach(function(p) { p.classList.remove('active'); });
            this.classList.add('active');
            document.getElementById('tab-' + this.dataset.tab).classList.add('active');
        });
    });

    // ========== 食物搜索 & 筛选 ==========
    (function() {
        var foodCards = document.querySelectorAll('#tab-food .food-card');
        var foodSearch = document.getElementById('foodSearch');
        var foodFilterBtns = document.querySelectorAll('#foodFilters .filter-btn');
        var currentFoodFilter = 'all';

        // 统计
        var chefCount = document.querySelectorAll('#tab-food [data-chef="T"]').length;
        var effectCount = document.querySelectorAll('#tab-food [data-status]:not([data-status=""])').length;
        document.getElementById('statChef').textContent = chefCount;
        document.getElementById('statEffect').textContent = effectCount;

        function applyFoodFilters() {
            var query = foodSearch.value.trim().toLowerCase();
            foodCards.forEach(function(card) {
                var name = card.dataset.name.toLowerCase();
                var chef = card.dataset.chef;
                var status = card.dataset.status;
                var show = true;
                if (query && name.indexOf(query) === -1) show = false;
                if (currentFoodFilter === 'chef' && chef !== 'T') show = false;
                if (['hot','cold','attack','change','light','dry'].indexOf(currentFoodFilter) >= 0 && status !== currentFoodFilter) show = false;
                card.classList.toggle('hidden', !show);
            });
        }

        foodSearch.addEventListener('input', applyFoodFilters);
        foodFilterBtns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                foodFilterBtns.forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                currentFoodFilter = this.dataset.filter;
                applyFoodFilters();
            });
        });
    })();

    // ========== 物资搜索 & 筛选 ==========
    (function() {
        var resCards = document.querySelectorAll('#tab-resource .resource-card');
        var resSearch = document.getElementById('resourceSearch');
        var resFilterBtns = document.querySelectorAll('#resourceFilters .filter-btn');
        var currentResFilter = 'all';

        function applyResFilters() {
            var query = resSearch.value.trim().toLowerCase();
            resCards.forEach(function(card) {
                var name = card.dataset.name.toLowerCase();
                var desc = (card.dataset.desc || '').toLowerCase();
                var cat = card.dataset.category;
                var show = true;
                if (query && name.indexOf(query) === -1 && desc.indexOf(query) === -1) show = false;
                if (currentResFilter !== 'all' && cat !== currentResFilter) show = false;
                card.classList.toggle('hidden', !show);
            });
        }

        if (resSearch) resSearch.addEventListener('input', applyResFilters);
        resFilterBtns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                resFilterBtns.forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                currentResFilter = this.dataset.filter;
                applyResFilters();
            });
        });
    })();

    // ========== 角色搜索 + 类型筛选 ==========
    (function() {
        var charCards = document.querySelectorAll('#tab-character .character-card');
        var charSearch = document.getElementById('charSearch');
        var charTypeBtns = document.querySelectorAll('#charTypeFilters .filter-btn');
        var currentCharType = 'all';

        function applyCharFilter() {
            var query = charSearch.value.trim().toLowerCase();
            charCards.forEach(function(card) {
                var name = card.dataset.name.toLowerCase();
                var type = card.dataset.type;
                var show = true;
                if (query && name.indexOf(query) === -1) show = false;
                if (currentCharType !== 'all' && type !== currentCharType) show = false;
                card.classList.toggle('hidden', !show);
            });
        }

        if (charSearch) charSearch.addEventListener('input', applyCharFilter);
        charTypeBtns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                charTypeBtns.forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                currentCharType = this.dataset.filter;
                applyCharFilter();
            });
        });
    })();

    // ========== 返回按钮 ==========
    document.getElementById('backBtn').addEventListener('click', function(e) {
        e.preventDefault();
        if (window.history.length > 1) window.history.back();
        else window.location.href = '/';
    });
})();