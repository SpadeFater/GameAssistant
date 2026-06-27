from django.db import models

class LolChampion(models.Model):
    POSITION_CHOICES = [
        ('上单', '上单'), ('打野', '打野'), ('中单', '中单'),
        ('ADC', 'ADC'), ('辅助', '辅助'),
    ]
    ROLE_CHOICES = [
        ('战士', '战士'), ('法师', '法师'), ('刺客', '刺客'),
        ('射手', '射手'), ('辅助', '辅助'), ('坦克', '坦克'),
    ]
    TIER_CHOICES = [
        ('T0', 'T0 — OP'), ('T1', 'T1'), ('T2', 'T2'),
        ('T3', 'T3'), ('T4', 'T4'), ('T5', 'T5'),
    ]

    name = models.CharField(max_length=50, verbose_name='中文名')
    en_name = models.CharField(max_length=50, verbose_name='英文名')
    title = models.CharField(max_length=100, default='', blank=True, verbose_name='称号')
    position = models.CharField(max_length=10, choices=POSITION_CHOICES, verbose_name='位置')
    role_type = models.CharField(max_length=10, choices=ROLE_CHOICES, verbose_name='职业类型')
    difficulty = models.IntegerField(default=5, verbose_name='难度 1-10')

    # 技能 (JSON)
    abilities = models.JSONField(default=dict, verbose_name='技能')
    # 示例: {"passive":{"name":"...","desc":"..."},"Q":{"name":"...","desc":"..."},...}

    # 基础属性 (JSON)
    base_stats = models.JSONField(default=dict, verbose_name='基础属性')
    # 示例: {"hp":690,"attack":68,"armor":39,"mr":32,"ms":340,"range":175}

    # 出装
    core_items = models.JSONField(default=list, verbose_name='核心装备')
    start_items = models.JSONField(default=list, verbose_name='出门装')
    boots = models.CharField(max_length=50, default='', blank=True, verbose_name='鞋子')
    situational_items = models.JSONField(default=list, verbose_name='可选装备')

    # 符文
    primary_rune = models.CharField(max_length=50, default='', blank=True, verbose_name='主系符文')
    secondary_rune = models.CharField(max_length=50, default='', blank=True, verbose_name='副系符文')
    rune_detail = models.JSONField(default=list, verbose_name='符文详情')
    # 示例: ["致命节奏","凯旋","传说:欢欣","致命一击"]

    # 召唤师技能
    summoner_spells = models.JSONField(default=list, verbose_name='召唤师技能')
    # 示例: ["闪现","引燃"]

    # 克制关系
    strong_against = models.JSONField(default=list, verbose_name='克制')
    weak_against = models.JSONField(default=list, verbose_name='被克制')
    synergies = models.JSONField(default=list, verbose_name='最佳搭档')

    # 梯度
    tier = models.CharField(max_length=3, choices=TIER_CHOICES, default='', blank=True, verbose_name='梯度')

    # 背景故事
    lore = models.TextField(default='', blank=True, verbose_name='背景故事')

    # 小贴士
    tips = models.JSONField(default=list, verbose_name='玩法提示')

    class Meta:
        db_table = 'lol_champion'
        ordering = ['name']
        verbose_name = '英雄'
        verbose_name_plural = '英雄'

    def __str__(self):
        return f'{self.name} ({self.en_name})'
