from django.urls import path
from . import views

app_name = 'csgo'
urlpatterns = [
    path('', views.csgo, name='csgo'),
]
