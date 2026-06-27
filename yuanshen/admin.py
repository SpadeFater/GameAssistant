from django.contrib import admin
from yuanshen.models import YuanshenCharacter, YuanshenWeapon, YuanshenArtifact

@admin.register(YuanshenCharacter)
class YuanshenCharacterAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'name_en', 'element', 'weapon_type', 'region', 'stars', 'hp', 'atk', 'defense')
    search_fields = ('name', 'name_en', 'description')
    list_filter = ('element', 'weapon_type', 'region', 'stars')
    fieldsets = (
        ('基本信息', {'fields': ('name', 'name_en', 'element', 'weapon_type', 'region', 'stars', 'description', 'portrait')}),
        ('基础属性', {'fields': ('hp', 'atk', 'defense')}),
        ('天赋与命座', {'fields': ('talents', 'constellations')}),
        ('突破材料', {'fields': ('ascension_materials',)}),
    )

@admin.register(YuanshenWeapon)
class YuanshenWeaponAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'weapon_type', 'stars', 'base_atk', 'secondary_stat')
    search_fields = ('name', 'description', 'passive')
    list_filter = ('weapon_type', 'stars')
    fieldsets = (
        ('基本信息', {'fields': ('name', 'name_en', 'weapon_type', 'stars', 'description', 'image')}),
        ('属性', {'fields': ('base_atk', 'secondary_stat', 'secondary_value')}),
        ('特效与获取', {'fields': ('passive', 'obtain_method')}),
    )

@admin.register(YuanshenArtifact)
class YuanshenArtifactAdmin(admin.ModelAdmin):
    list_display = ('id', 'set_name', 'piece_type', 'stars', 'main_stat', 'obtain_method')
    search_fields = ('set_name', 'description', 'set_2pc_bonus', 'set_4pc_bonus')
    list_filter = ('stars', 'piece_type')
    fieldsets = (
        ('基本信息', {'fields': ('set_name', 'piece_type', 'stars', 'main_stat', 'description', 'image')}),
        ('套装效果', {'fields': ('set_2pc_bonus', 'set_4pc_bonus')}),
        ('获取', {'fields': ('obtain_method',)}),
    )
