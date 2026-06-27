(function(){
    function showToast(msg,title){
        var t=document.querySelector(".custom-toast");
        if(t)t.remove();
        var d=document.createElement("div");
        d.className="custom-toast";
        d.innerHTML='<div class="toast-icon"><i class="fas fa-campfire"></i></div><div class="toast-content"><strong>'+title+'</strong><span>'+msg+'</span></div><div class="toast-close"><i class="fas fa-times"></i></div>';
        document.body.appendChild(d);
        d.querySelector(".toast-close").onclick=function(){d.style.animation="toastFadeOut 0.2s forwards";setTimeout(function(){d.remove()},250)};
        var tid=setTimeout(function(){if(d.parentNode){d.style.animation="toastFadeOut 0.2s forwards";setTimeout(function(){d.remove()},250)}},4500);
        d.addEventListener("mouseenter",function(){clearTimeout(tid)});
        d.addEventListener("mouseleave",function(){tid=setTimeout(function(){if(d.parentNode){d.style.animation="toastFadeOut 0.2s forwards";setTimeout(function(){d.remove()},250)}},2000)});
    }
    document.querySelectorAll("[data-coming-soon]").forEach(function(btn){
        btn.addEventListener("click",function(e){e.preventDefault();showToast("正在全力开发中，敬请期待...",this.dataset.comingSoon);this.style.transform="scale(0.98)";setTimeout(function(){btn.style.transform=""},120)});
    });
})();