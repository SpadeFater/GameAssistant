from django.db import models
from django.utils import timezone


class Donot_starve_food(models.Model):
    food_name = models.CharField(max_length=100, default="")
    food_route = models.CharField(max_length=256, default="")
    hunger_level = models.CharField(max_length=256, default="")
    sanity_meter = models.CharField(max_length=256, default="")
    health_point = models.CharField(max_length=256, default="")
    remarks = models.CharField(max_length=256, blank=True, default="")
    chef_special = models.CharField(max_length=256, blank=True, default="")
    character_status_effect = models.CharField(max_length=256, blank=True, default="")
    food_picture = models.ImageField(upload_to="food_pictures/", blank=True)
    data_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "donot_starve_food"


class Donot_starve_characters(models.Model):
    TYPE_CHOICES = [("character", "角色"), ("boss", "Boss")]

    name = models.CharField(max_length=100, default="", verbose_name="名称")
    char_type = models.CharField(
        max_length=10, choices=TYPE_CHOICES, default="character", verbose_name="类型"
    )
    character_info = models.CharField(max_length=500, blank=True, default="", verbose_name="介绍")
    health = models.CharField(max_length=50, blank=True, default="", verbose_name="生命值")
    sanity = models.CharField(max_length=50, blank=True, default="", verbose_name="理智值")
    hunger = models.CharField(max_length=50, blank=True, default="", verbose_name="饥饿值")
    attack_damage = models.CharField(max_length=50, blank=True, default="", verbose_name="攻击力")
    drops = models.CharField(max_length=500, blank=True, default="", verbose_name="掉落物")
    spawn_condition = models.CharField(max_length=500, blank=True, default="", verbose_name="生成条件")
    perks = models.CharField(max_length=500, blank=True, default="", verbose_name="特殊能力")
    image = models.ImageField(upload_to="characters/", blank=True, verbose_name="图片")

    class Meta:
        db_table = "donot_starve_characters"
        ordering = ["char_type", "name"]


class Starve_game_item(models.Model):
    CATEGORY_CHOICES = [
        ("material", "材料"),
        ("tool", "工具"),
        ("weapon", "武器"),
        ("armor", "防具"),
        ("light", "光源"),
        ("survival", "生存"),
        ("building", "建筑"),
        ("refine", "精炼"),
        ("magic", "魔法"),
        ("dress", "服装"),
        ("food_ingredient", "食材"),
        ("other", "其他"),
    ]

    item_name = models.CharField(max_length=100, default="", verbose_name="物品名称")
    item_type = models.CharField(max_length=50, blank=True, default="", verbose_name="原类型")
    category = models.CharField(
        max_length=20, choices=CATEGORY_CHOICES, default="material", verbose_name="分类"
    )
    item_info = models.CharField(max_length=500, blank=True, default="", verbose_name="物品描述")
    crafting_recipe = models.CharField(max_length=500, blank=True, default="", verbose_name="制作配方")
    tech_level = models.CharField(max_length=100, blank=True, default="", verbose_name="科技等级")
    damage = models.CharField(max_length=50, blank=True, default="", verbose_name="伤害值")
    durability = models.CharField(max_length=50, blank=True, default="", verbose_name="耐久度")
    stack_size = models.CharField(max_length=20, blank=True, default="", verbose_name="堆叠上限")
    obtain_method = models.CharField(max_length=256, blank=True, default="", verbose_name="获取方式")
    special_effect = models.CharField(max_length=256, blank=True, default="", verbose_name="特殊效果")
    image = models.ImageField(upload_to="game_items/", blank=True, verbose_name="物品图片")
    data_time = models.DateTimeField(default=timezone.now, verbose_name="录入时间")

    class Meta:
        db_table = "starve_game_item"
        ordering = ["category", "item_name"]
        verbose_name = "物资"
        verbose_name_plural = "物资"

    def __str__(self):
        return f"[{self.get_category_display()}] {self.item_name}"

