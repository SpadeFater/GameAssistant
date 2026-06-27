from django.contrib import admin
from .models import LolChampion


@admin.register(LolChampion)
class LolChampionAdmin(admin.ModelAdmin):
    list_display = ['name', 'en_name', 'position', 'role_type', 'tier', 'difficulty']
    list_filter = ['position', 'role_type', 'tier']
    search_fields = ['name', 'en_name', 'title']
    ordering = ['name']
