from django.contrib import admin

from starve.models import Donot_starve_food, Donot_starve_characters, Starve_game_item

@admin.register(Donot_starve_food)
class DonotStarveFoodAdmin(admin.ModelAdmin):
    list_display = ("id", "food_name", "hunger_level", "sanity_meter", "health_point")
    search_fields = ("food_name",)

@admin.register(Donot_starve_characters)
class DonotStarveCharactersAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "char_type", "health", "attack_damage", "drops")
    search_fields = ("name", "character_info", "drops")
    list_filter = ("char_type",)

@admin.register(Starve_game_item)
class StarveGameItemAdmin(admin.ModelAdmin):
    list_display = ("id", "item_name", "category", "tech_level", "damage", "durability", "data_time")
    search_fields = ("item_name", "item_info")
    list_filter = ("category", "tech_level")
    fieldsets = (
        ("基本信息", {"fields": ("item_name", "category", "item_type", "item_info", "image")}),
        ("制作与来源", {"fields": ("crafting_recipe", "tech_level", "obtain_method")}),
        ("属性", {"fields": ("damage", "durability", "stack_size", "special_effect")}),
    )
