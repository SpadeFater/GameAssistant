from django.urls import path
from . import views

app_name = 'lol'
urlpatterns = [
    path('', views.lol, name='lol'),
    path('api/champions/', views.api_champions_json, name='api_champions'),
    path('match/', views.match_history, name='match_history'),
    path('api/match/search/', views.api_match_search, name='api_match_search'),
]
