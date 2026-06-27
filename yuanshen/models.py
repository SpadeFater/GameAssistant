from django.db import models
from django.utils import timezone


class YuanshenCharacter(models.Model):
    ELEMENT_CHOICES = [
        ('火', '火'), ('水', '水'), ('风', '风'), ('雷', '雷'),
        ('冰', '冰'), ('岩', '岩'), ('草', '草'),
    ]
    WEAPON_CHOICES = [
        ('单手剑', '单手剑'), ('双手剑', '双手剑'), ('长柄武器', '长柄武器'),
        ('弓', '弓'), ('法器', '法器'),
    ]
    REGION_CHOICES = [
        ('蒙德', '蒙德'), ('璃月', '璃月'), ('稻妻', '稻妻'),
        ('须弥', '须弥'), ('枫丹', '枫丹'), ('纳塔', '纳塔'), ('至冬', '至冬'),
    ]

    name = models.CharField(max_length=100, default='', verbose_name='角色名')
    name_en = models.CharField(max_length=100, default='', verbose_name='英文名')
    element = models.CharField(max_length=10, choices=ELEMENT_CHOICES, default='火', verbose_name='元素')
    weapon_type = models.CharField(max_length=20, choices=WEAPON_CHOICES, default='单手剑', verbose_name='武器类型')
    region = models.CharField(max_length=10, choices=REGION_CHOICES, default='蒙德', verbose_name='所属地区')
    stars = models.IntegerField(default=4, verbose_name='星级')
    hp = models.IntegerField(default=0, verbose_name='基础生命值')
    atk = models.IntegerField(default=0, verbose_name='基础攻击力')
    defense = models.IntegerField(default=0, verbose_name='基础防御力')
    description = models.CharField(max_length=500, blank=True, default='', verbose_name='角色简介')
    talents = models.TextField(blank=True, default='', verbose_name='天赋详情(JSON)')
    constellations = models.TextField(blank=True, default='', verbose_name='命之座(JSON)')
    ascension_materials = models.TextField(blank=True, default='', verbose_name='突破材料')
    portrait = models.ImageField(upload_to='yuanshen/characters/', blank=True, verbose_name='角色立绘')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='录入时间')

    class Meta:
        db_table = 'yuanshen_character'
        ordering = ['-stars', 'element', 'name']
        verbose_name = '原神角色'
        verbose_name_plural = '原神角色'

    def __str__(self):
        return f'{"★" * self.stars} {self.name} ({self.element})'


class YuanshenWeapon(models.Model):
    WEAPON_TYPE_CHOICES = [
        ('单手剑', '单手剑'), ('双手剑', '双手剑'), ('长柄武器', '长柄武器'),
        ('弓', '弓'), ('法器', '法器'),
    ]

    name = models.CharField(max_length=100, default='', verbose_name='武器名称')
    name_en = models.CharField(max_length=100, blank=True, default='', verbose_name='英文名')
    weapon_type = models.CharField(max_length=20, choices=WEAPON_TYPE_CHOICES, default='单手剑', verbose_name='武器类型')
    stars = models.IntegerField(default=4, verbose_name='星级')
    base_atk = models.IntegerField(default=0, verbose_name='基础攻击力')
    secondary_stat = models.CharField(max_length=100, blank=True, default='', verbose_name='副属性')
    secondary_value = models.CharField(max_length=50, blank=True, default='', verbose_name='副属性数值')
    passive = models.CharField(max_length=500, blank=True, default='', verbose_name='武器特效')
    description = models.CharField(max_length=500, blank=True, default='', verbose_name='武器描述')
    obtain_method = models.CharField(max_length=256, blank=True, default='', verbose_name='获取方式')
    image = models.ImageField(upload_to='yuanshen/weapons/', blank=True, verbose_name='武器图片')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='录入时间')

    class Meta:
        db_table = 'yuanshen_weapon'
        ordering = ['stars', 'weapon_type', 'name']
        verbose_name = '原神武器'
        verbose_name_plural = '原神武器'

    def __str__(self):
        return f'{"★" * self.stars} {self.name} ({self.weapon_type})'


class YuanshenArtifact(models.Model):
    PIECE_CHOICES = [
        ('花', '生之花'), ('羽', '死之羽'), ('沙', '时之沙'),
        ('杯', '空之杯'), ('冠', '理之冠'),
    ]

    set_name = models.CharField(max_length=100, default='', verbose_name='套装名称')
    piece_type = models.CharField(max_length=5, choices=PIECE_CHOICES, default='花', verbose_name='部位')
    stars = models.IntegerField(default=4, verbose_name='星级')
    main_stat = models.CharField(max_length=100, blank=True, default='', verbose_name='主属性')
    description = models.CharField(max_length=500, blank=True, default='', verbose_name='部位描述')
    set_2pc_bonus = models.CharField(max_length=300, blank=True, default='', verbose_name='2件套效果')
    set_4pc_bonus = models.CharField(max_length=300, blank=True, default='', verbose_name='4件套效果')
    obtain_method = models.CharField(max_length=256, blank=True, default='', verbose_name='获取副本')
    image = models.ImageField(upload_to='yuanshen/artifacts/', blank=True, verbose_name='圣遗物图片')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='录入时间')

    class Meta:
        db_table = 'yuanshen_artifact'
        ordering = ['set_name', 'piece_type']
        verbose_name = '原神圣遗物'
        verbose_name_plural = '原神圣遗物'

    def __str__(self):
        return f'{self.set_name} · {self.get_piece_type_display()}'
