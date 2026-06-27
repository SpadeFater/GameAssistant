from django.urls import path
from . import views

app_name = 'yuanshen'
urlpatterns = [
    path('', views.yuanshen, name='yuanshen'),
    path('api/characters/', views.api_character_list, name='api_character_list'),
    path('api/weapons/', views.api_weapon_list, name='api_weapon_list'),
    path('api/artifacts/', views.api_artifact_list, name='api_artifact_list'),
]
