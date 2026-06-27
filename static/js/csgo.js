(function(){
    var weapons = [
        {name:"AK-47",type:"步枪",side:"T",price:2700,damage:36,fireRate:600,armorPen:77.5,mag:30,desc:"恐怖分子标志性步枪，一枪爆头必杀。压枪难度较高但回报巨大。"},
        {name:"M4A4",type:"步枪",side:"CT",price:3100,damage:33,fireRate:666,armorPen:70,mag:30,desc:"反恐精英主力步枪，射速略快，精准度高，消音器版本（M4A1-S）更安静。"},
        {name:"M4A1-S",type:"步枪",side:"CT",price:2900,damage:33,fireRate:600,armorPen:70,mag:20,desc:"带消音器的M4版本，更便宜但弹匣较小，适合中距离点射。"},
        {name:"AWP",type:"狙击枪",side:"通用",price:4750,damage:115,fireRate:41,armorPen:97.5,mag:10,desc:"绿色大狙，击中躯干以上即死。经济的奢侈品和翻盘利器。"},
        {name:"Desert Eagle",type:"手枪",side:"通用",price:700,damage:53,fireRate:—,armorPen:93.2,mag:7,desc:"沙鹰，手枪之王。爆头即死，经济局翻盘的神器。"},
        {name:"USP-S",type:"手枪",side:"CT",price:200,damage:35,fireRate:—,armorPen:50.5,mag:12,desc:"CT默认手枪，带消音器，精准度高，爆头伤害出色。"},
        {name:"Glock-18",type:"手枪",side:"T",price:200,damage:30,fireRate:—,armorPen:47,mag:20,desc:"T默认手枪，三连发模式，弹匣充裕，近战泼水能力不错。"},
        {name:"P250",type:"手枪",side:"通用",price:300,damage:38,fireRate:—,armorPen:64,mag:13,desc:"性价比极高的ECO手枪，近距离两枪爆头击杀有甲敌人。"},
        {name:"MP9",type:"冲锋枪",side:"CT",price:1250,damage:26,fireRate:857,armorPen:60,mag:30,desc:"CT廉价冲锋枪，射速极快，反ECO局和近身防守表现出色。"},
        {name:"MAC-10",type:"冲锋枪",side:"T",price:1050,damage:29,fireRate:800,armorPen:57.5,mag:30,desc:"T廉价冲锋枪，便宜好用，跑打精准度高，反ECO清点首选。"},
        {name:"UMP-45",type:"冲锋枪",side:"通用",price:1200,damage:35,fireRate:666,armorPen:65,mag:25,desc:"性价比冲锋枪，伤害和穿甲都不错，适合各种经济状况。"},
        {name:"MAG-7",type:"霰弹枪",side:"CT",price:1300,damage:30,fireRate:—,armorPen:75,mag:5,desc:"CT喷子，近距离爆头秒杀，守点阴人一流。"},
        {name:"XM1014",type:"霰弹枪",side:"通用",price:2000,damage:20,fireRate:—,armorPen:80,mag:7,desc:"自动散弹枪，可以连续喷洒，守小通道极其强势。"},
        {name:"Negev",type:"机枪",side:"通用",price:1700,damage:35,fireRate:800,armorPen:75,mag:150,desc:"内格夫激光枪，持续射击越打越准，M249的平替版本。"},
        {name:"SSG 08",type:"狙击枪",side:"通用",price:1700,damage:88,fireRate:48,armorPen:85,mag:10,desc:"鸟狙，移动速度快，爆头可秒，性价比极高的轻狙。"},
        {name:"FAMAS",type:"步枪",side:"CT",price:2050,damage:30,fireRate:666,armorPen:70,mag:25,desc:"CT廉价步枪，三连发模式，经济局替代M4的不错选择。"},
        {name:"Galil AR",type:"步枪",side:"T",price:1800,damage:30,fireRate:666,armorPen:77.5,mag:35,desc:"T廉价步枪，弹匣大、价格低，ECO局可靠的替代品。"}
    ];

    var maps = [
        {name:"Dust II",icon:"🏜️",info:"经典沙漠，CS标志性地图"},
        {name:"Mirage",icon:"🏛️",info:"荒漠迷城，竞技首选"},
        {name:"Inferno",icon:"🔥",info:"炼狱小镇，香蕉道对决"},
        {name:"Nuke",icon:"☢️",info:"核子危机，垂直地形的迷宫"},
        {name:"Overpass",icon:"🌉",info:"死亡游乐园，下水道奇袭"},
        {name:"Ancient",icon:"🏺",info:"远古遗迹，丛林战场"},
        {name:"Anubis",icon:"🐺",info:"阿努比斯，埃及神庙"},
        {name:"Vertigo",icon:"🏗️",info:"殒命大厦，工地肉搏"}
    ];

    var currentFilter="all", currentSearch="";
    var wGrid=document.getElementById("weaponGrid");

    function renderWeapons(){
        updateStats();
        var filtered=weapons.filter(function(w){
            if(currentSearch&&w.name.toLowerCase().indexOf(currentSearch)===-1)return false;
            if(currentFilter!=="all"&&w.type!==currentFilter)return false;
            return true;
        });

        if(filtered.length===0){
            wGrid.innerHTML='<div class="empty-state"><i class="fas fa-gun"></i><p>未找到匹配的武器</p></div>';
            return;
        }

        wGrid.innerHTML=filtered.map(function(w){
            return '<div class="card">'
                +'<div class="card-accent"></div>'
                +'<div class="card-body">'
                +'<div class="card-header"><div><div class="card-title">'+w.name+'</div><div class="card-side">'+w.side+'</div></div><span class="card-type">'+w.type+'</span></div>'
                +'<div class="card-stats">'
                +'<div class="card-stat damage"><span class="stat-val">'+w.damage+'</span><div class="stat-lbl">伤害</div></div>'
                +'<div class="card-stat firerate"><span class="stat-val">'+w.fireRate+'</span><div class="stat-lbl">射速 RPM</div></div>'
                +'<div class="card-stat armor"><span class="stat-val">'+w.armorPen+'%</span><div class="stat-lbl">穿甲</div></div>'
                +'<div class="card-stat mag"><span class="stat-val">'+w.mag+'</span><div class="stat-lbl">弹匣</div></div>'
                +'</div>'
                +'<div class="card-desc">'+w.desc+'</div>'
                +'<div class="card-price"><span class="dollar">$</span>'+w.price+'</div>'
                +'</div></div>';
        }).join("");
    }

    function renderMaps(){
        document.getElementById("mapGrid").innerHTML=maps.map(function(m){
            return '<div class="map-card"><div class="map-icon">'+m.icon+'</div><div class="map-name">'+m.name+'</div><div class="map-info">'+m.info+'</div></div>';
        }).join("");
    }

    function updateStats(){
        document.getElementById("totalBadge").innerHTML='<i class="fas fa-crosshairs"></i> 共 '+weapons.length+' 件武器';
        document.getElementById("statTotal").textContent=weapons.length;
        document.getElementById("statPistol").textContent=weapons.filter(function(w){return w.type==="手枪"}).length;
        document.getElementById("statRifle").textContent=weapons.filter(function(w){return w.type==="步枪"}).length;
        document.getElementById("statSMG").textContent=weapons.filter(function(w){return w.type==="冲锋枪"}).length;
        document.getElementById("statSniper").textContent=weapons.filter(function(w){return w.type==="狙击枪"}).length;
    }

    document.getElementById("searchInput").addEventListener("input",function(){
        currentSearch=this.value.trim().toLowerCase();
        renderWeapons();
    });

    document.querySelectorAll(".filter-btn").forEach(function(btn){
        btn.addEventListener("click",function(){
            document.querySelectorAll(".filter-btn").forEach(function(b){b.classList.remove("active")});
            this.classList.add("active");
            currentFilter=this.dataset.filter;
            renderWeapons();
        });
    });

    document.getElementById("backBtn").addEventListener("click",function(e){
        e.preventDefault();
        if(window.history.length>1)window.history.back();
        else window.location.href="/";
    });

    renderWeapons();
    renderMaps();
})();