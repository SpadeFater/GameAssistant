# GameAssistant 项目规则与备忘

## 项目概况

- **项目名**: GameAssistant（游戏助手）
- **框架**: Django 6.0.6
- **Python**: 3.14
- **数据库**: MySQL 8.x (GameAssistant 库, root / root)
- **前端**: jQuery + Font Awesome 6 + Google Fonts (CDN)
- **IDE**: PyCharm

---

## 完整项目结构

```
GameAssistant/
├── gameassistant/          # Django 主项目配置
│   ├── settings.py         # 数据库 / 静态文件 / 媒体配置
│   ├── urls.py             # 根路由 → 分发到各 App
│   └── views.py            # index 首页视图
├── starve/                 # 饥荒图鉴 App（数据库驱动）
│   ├── models.py           # 3 个模型：food / characters / game_item
│   ├── views.py            # starve() 服务端渲染 + api_food_list() JSON
│   ├── urls.py             # ''→starve 页, 'api/food/'→JSON
│   ├── admin.py            # 3 个模型全部注册到 Admin
│   └── migrations/         # 0001-0004
├── lol/                    # 英雄联盟 App（纯前端，无模型）
│   ├── views.py            # lol() → render('lol.html')
│   └── urls.py             # ''→lol 页
├── yuanshen/               # 原神 App（纯前端，无模型）
│   ├── views.py            # yuanshen() → render('genshin.html')
│   └── urls.py             # ''→原神页（路由前缀 /genshin/）
├── csgo/                   # CS:GO App（纯前端，无模型）
│   ├── views.py            # csgo() → render('csgo.html')
│   └── urls.py             # ''→csgo 页
├── templates/              # 5 个 HTML 模板
│   ├── index.html          # 首页：饥荒/原神/英雄联盟/CS:GO 四选一入口
│   ├── starve.html         # 饥荒图鉴（Django SSR, 106 张食物卡片）
│   ├── lol.html            # 英雄联盟（JS 硬编码 16 英雄）
│   ├── genshin.html        # 原神图鉴（JS 硬编码 16 角色）
│   └── csgo.html           # CS:GO 军械库（JS 硬编码 17 武器 + 8 地图）
├── media/
│   └── food_pictures/      # 106 张食物 PNG（ImageField）
├── static/                 # css/, js/（空，CSS/JS 全部内联在模板中）
└── manage.py
```

---

## 路由架构

| URL               | 视图                          | 模板               | 说明              |
|-------------------|------------------------------|--------------------|-------------------|
| `/`               | gameassistant.views.index    | index.html         | 首页四选一入口       |
| `/starve/`        | starve.views.starve          | starve.html        | 饥荒图鉴，查询 DB 渲染 |
| `/starve/api/food/` | starve.views.api_food_list | JSON               | 食物 JSON API      |
| `/lol/`           | lol.views.lol                | lol.html           | 英雄联盟图鉴         |
| `/genshin/`       | yuanshen.views.yuanshen      | genshin.html       | 原神图鉴            |
| `/csgo/`          | csgo.views.csgo              | csgo.html          | CS:GO 军械库       |

---

## App 分类

| App      | 类型       | 数据源                   | 渲染方式         | 模型数量 |
|----------|-----------|------------------------|------------------|---------|
| starve   | 数据库驱动    | MySQL 三张表              | Django SSR       | 3       |
| lol      | 纯前端      | JS 硬编码 (16 英雄)         | 客户端 JS 渲染      | 0       |
| yuanshen | 纯前端      | JS 硬编码 (16 角色)         | 客户端 JS 渲染      | 0       |
| csgo     | 纯前端      | JS 硬编码 (17 武器 + 8 地图)  | 客户端 JS 渲染      | 0       |

---

## starve App 详细架构

### 数据流
1. 用户访问 `/starve/`
2. `starve()` 视图执行 `Donot_starve_food.objects.all().order_by("food_name")` → 106 条
3. `render(request, "starve.html", {"foods": foods})` 传给模板
4. 模板 `{% for food in foods %}` 生成 106 张卡片
5. 每张卡片 `<img src="{{ food.food_picture.url }}">` → `/media/food_pictures/食物名.png`
6. JS 仅做客户端搜索/筛选（操作 DOM `class="hidden"`）

### 模型（3 张表）

**donot_starve_food**（106 条）- 食物图鉴

| 字段                      | 类型            | 说明                                |
|--------------------------|---------------|-------------------------------------|
| food_name                | CharField(100) | 食物名称                              |
| food_route               | CharField(256) | 获取路线/配方                          |
| hunger_level             | CharField(256) | 饥饿值                               |
| sanity_meter             | CharField(256) | 理智值                               |
| health_point             | CharField(256) | 生命值                               |
| remarks                  | CharField(256) | 备注                                |
| chef_special             | CharField(256) | 厨师专精 (T=专精)                      |
| character_status_effect  | CharField(256) | 角色状态效果 (hot/cold/attack 等)       |
| food_picture             | ImageField    | 食物图片，upload_to="food_pictures/"   |
| data_time                | DateTimeField  | 数据录入时间 (auto_now_add)             |

> db_table = "donot_starve_food"

**donot_starve_characters**（17 条）- 角色

| 字段              | 类型            | 说明   |
|------------------|---------------|------|
| name             | CharField(100) | 角色名  |
| character_info   | CharField(500) | 角色介绍 |
| health           | CharField(20)  | 生命值  |
| sanity           | CharField(20)  | 理智值  |
| hunger           | CharField(20)  | 饥饿值  |
| perks            | CharField(500) | 技能   |

> db_table = "donot_starve_characters"

**starve_game_item**（16 条）- 武器/工具

| 字段             | 类型            | 说明    |
|-----------------|---------------|-------|
| item_name       | CharField(100) | 物品名称  |
| item_type       | CharField(50)  | 物品类型  |
| item_info       | CharField(500) | 物品介绍  |
| damage          | CharField(50)  | 伤害值   |
| durability      | CharField(50)  | 耐久度   |
| obtain_method   | CharField(256) | 获取方式  |

> db_table = "starve_game_item"

### 图片规范 ⚠️
- ImageField 存相对路径: `"food_pictures/肉丸.png"`
- `.url` 生成完整 URL: `/media/food_pictures/肉丸.png`
- 文件必须在 `media/food_pictures/` 实际存在
- 绝不要存外链 URL！
- 图片以食物名命名（中文），重名食物加 `_2` 后缀
- 当前状态：106 张图片全部为有效 PNG，与 DB 记录 1:1 匹配

---

## 已知问题与解决方案

### 1. Django 自动生成新表而非使用已有表
**现象**: 数据库已存在 donot_starve_food 表，但 makemigrations + migrate 后新建了 starve_donot_starve_food 表。
**原因**: Django 默认表名为 {app_label}_{model_name}。
**解决**: 在模型的 Meta 中指定 `db_table = 'donot_starve_food'`

### 2. 已有数据库列名与模型字段名不一致
**现象**: MySQL 表中部分列名与 Django 模型字段名不同。
**解决**: 使用 `ALTER TABLE ... CHANGE` 将列名改为与模型一致，避免 ORM 查询报错。

### 3. 给已有表新增 auto_now_add 字段时的交互提示
**解决**: 提供 one-off default `django.utils.timezone.now`，迁移中的 AddField 会自动处理。

### 4. PowerShell 中反引号和 && 的坑
**解决**: PowerShell 不支持 `&&` 串联命令，使用 `;` 分隔。写复杂 Python 脚本时先写 .py 文件再执行，避免转义问题。

---

## 代码风格 / 约定

- Django 模型字段名使用小写下划线命名 (snake_case)
- HTML 模板使用中文注释
- 所有 CSS/JS 均内联在模板中（static/css/ 和 static/js/ 为空）
- 模板编码 UTF-8，lang="zh-CN"
- 模型中的字符串字段统一使用 `blank=True, default=""`
- starve 模板使用 Django 服务端渲染（SSR），lol/yuanshen/csgo 使用纯前端 JS 渲染

## 注意事项

- ImageField 绝不能存储网络 URL，只能存储本地文件相对路径
- 食物图片以食物名命名（中文），重复名称的食物在文件名后加 `_2`
- starve.html 使用 Django 模板语法 `{% for %}` / `{{ }}`，不依赖 JS 渲染食物数据
- 其他三个 App（lol/yuanshen/csgo）无数据库模型，数据全部硬编码在模板 JS 中
- 图片通过 Django 的 `static()` 辅助函数在开发环境下由 runserver 直接提供
