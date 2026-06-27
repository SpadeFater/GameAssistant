from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from gameassistant import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.index, name='index'),
    path('starve/', include('starve.urls')),
    path('lol/', include('lol.urls')),
    path('csgo/', include('csgo.urls')),
    path('genshin/', include('yuanshen.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
