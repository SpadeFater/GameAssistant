from django.http import JsonResponse
from django.shortcuts import render
from .models import Donot_starve_food, Donot_starve_characters, Starve_game_item
from django.db.models import Q


def starve(request):
    """服务器端渲染饥荒图鉴页 — 食物 + 物资 + 角色/Boss"""
    foods = Donot_starve_food.objects.all().order_by("food_name")
    resources = Starve_game_item.objects.all()
    characters = Donot_starve_characters.objects.all().order_by("char_type", "name")

    # 收集物资分类
    category_order = [
        "material", "tool", "weapon", "armor", "light", "survival",
        "building", "refine", "magic", "dress", "food_ingredient", "other"
    ]
    existing_categories = list(resources.values_list("category", flat=True).distinct())
    categories = [c for c in category_order if c in existing_categories]

    return render(request, "starve.html", {
        "foods": foods,
        "resources": resources,
        "characters": characters,
        "character_count": Donot_starve_characters.objects.filter(char_type="character").count(),
        "boss_count": Donot_starve_characters.objects.filter(char_type="boss").count(),
        "categories": categories,
    })


def api_food_list(request):
    foods = Donot_starve_food.objects.all().values(
        "id", "food_name", "food_route", "hunger_level",
        "sanity_meter", "health_point", "remarks",
        "chef_special", "character_status_effect"
    )
    return JsonResponse(list(foods), safe=False)


def api_resource_list(request):
    resources = Starve_game_item.objects.all().values(
        "id", "item_name", "category", "item_info",
        "crafting_recipe", "tech_level", "damage",
        "durability", "stack_size", "obtain_method", "special_effect"
    )
    return JsonResponse(list(resources), safe=False)
