from django.urls import path
from . import views

app_name = 'starve'
urlpatterns = [
    path('', views.starve, name='starve'),
    path('api/food/', views.api_food_list, name='api_food_list'),
    path('api/resources/', views.api_resource_list, name='api_resource_list'),
]
