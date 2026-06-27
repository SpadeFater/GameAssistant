"""
Riot Games API 服务模块
文档: https://developer.riotgames.com/apis
"""
import urllib.request
import ssl
import json
from django.conf import settings

SSL_CTX = ssl.create_default_context()
SSL_CTX.check_hostname = False
SSL_CTX.verify_mode = ssl.CERT_NONE

# 国际服路由映射
REGIONAL = {
    'KR': 'asia',    'JP1': 'asia',
    'NA1': 'americas', 'BR1': 'americas', 'LA1': 'americas', 'LA2': 'americas',
    'EUW1': 'europe', 'EUN1': 'europe', 'RU': 'europe', 'TR1': 'europe',
    'OC1': 'sea', 'PH2': 'sea', 'SG2': 'sea', 'TH2': 'sea', 'TW2': 'sea', 'VN2': 'sea',
}

# 区域分组 (前端用)
REGION_GROUPS = [
    {
        'label': '🌍 国际服',
        'options': [
            {'id': 'KR', 'label': '韩服'},
            {'id': 'JP1', 'label': '日服'},
            {'id': 'NA1', 'label': '美服'},
            {'id': 'EUW1', 'label': '欧服 (西欧)'},
            {'id': 'EUN1', 'label': '欧服 (北欧)'},
            {'id': 'BR1', 'label': '巴西'},
            {'id': 'LA1', 'label': '拉美 (北)'},
            {'id': 'LA2', 'label': '拉美 (南)'},
            {'id': 'OC1', 'label': '大洋洲'},
            {'id': 'RU', 'label': '俄服'},
            {'id': 'TR1', 'label': '土耳其'},
            {'id': 'SG2', 'label': '新加坡'},
            {'id': 'PH2', 'label': '菲律宾'},
            {'id': 'TH2', 'label': '泰国'},
            {'id': 'TW2', 'label': '台服'},
            {'id': 'VN2', 'label': '越南'},
        ]
    },
    {
        'label': '🇨🇳 国服 (暂不可用)',
        'options': [
            {'id': 'CN_AI', 'label': '艾欧尼亚 (暂不可用)', 'disabled': True},
            {'id': 'CN_ZU', 'label': '祖安 (暂不可用)', 'disabled': True},
            {'id': 'CN_HM', 'label': '黑色玫瑰 (暂不可用)', 'disabled': True},
            {'id': 'CN_BN', 'label': '比尔吉沃特 (暂不可用)', 'disabled': True},
            {'id': 'CN_NX', 'label': '诺克萨斯 (暂不可用)', 'disabled': True},
        ]
    }
]

# 队列名称
QUEUE_NAMES = {
    420: '单双排', 440: '灵活排', 430: '盲选', 450: '大乱斗',
    700: '斗魂', 900: '无限火力', 1700: '竞技场',
}

def riot_get(url, api_key=None):
    key = api_key or getattr(settings, 'RIOT_API_KEY', '')
    req = urllib.request.Request(url, headers={'X-Riot-Token': key})
    resp = urllib.request.urlopen(req, timeout=15, context=SSL_CTX)
    return json.loads(resp.read().decode('utf-8'))


def get_puuid(game_name, tag_line, region='KR', api_key=None):
    route = REGIONAL.get(region, 'asia')
    url = f'https://{route}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/{urllib.request.quote(game_name)}/{urllib.request.quote(tag_line)}'
    return riot_get(url, api_key)


def get_match_ids(puuid, region='KR', count=20, api_key=None):
    route = REGIONAL.get(region, 'asia')
    url = f'https://{route}.api.riotgames.com/lol/match/v5/matches/by-puuid/{puuid}/ids?start=0&count={count}'
    return riot_get(url, api_key)


def get_match_detail(match_id, region='KR', api_key=None):
    route = REGIONAL.get(region, 'asia')
    url = f'https://{route}.api.riotgames.com/lol/match/v5/matches/{match_id}'
    return riot_get(url, api_key)


def get_league_entries(puuid, region='KR', api_key=None):
    platform = region.lower()
    platform_hosts = {
        'kr': 'kr', 'jp1': 'jp1', 'na1': 'na1', 'euw1': 'euw1', 'eun1': 'eun1',
        'br1': 'br1', 'la1': 'la1', 'la2': 'la2', 'oc1': 'oc1', 'ru': 'ru',
        'tr1': 'tr1', 'sg2': 'sg2', 'ph2': 'ph2', 'th2': 'th2', 'tw2': 'tw2', 'vn2': 'vn2',
    }
    host = platform_hosts.get(platform, platform)
    url = f'https://{host}.api.riotgames.com/lol/league/v4/entries/by-puuid/{puuid}'
    return riot_get(url, api_key)


def extract_match_summary(match_detail, puuid):
    info = match_detail.get('info', {})
    participants = info.get('participants', [])
    player = next((p for p in participants if p.get('puuid') == puuid), None)
    if not player:
        return None

    player_team = player.get('teamId')
    teams = info.get('teams', [])
    player_team_data = next((t for t in teams if t.get('teamId') == player_team), {})
    win = player_team_data.get('win', False)

    duration = info.get('gameDuration', 0)
    minutes = duration // 60
    seconds = duration % 60

    kills = player.get('kills', 0)
    deaths = player.get('deaths', 0)
    assists = player.get('assists', 0)

    items = []
    for i in range(6):
        item_id = player.get(f'item{i}', 0)
        if item_id:
            items.append(item_id)

    return {
        'match_id': match_detail.get('metadata', {}).get('matchId', ''),
        'champion': player.get('championName', ''),
        'champion_id': player.get('championId', 0),
        'win': win,
        'kills': kills, 'deaths': deaths, 'assists': assists,
        'kda': f'{kills}/{deaths}/{assists}',
        'kda_ratio': round((kills + assists) / max(deaths, 1), 1),
        'level': player.get('champLevel', 1),
        'cs': player.get('totalMinionsKilled', 0) + player.get('neutralMinionsKilled', 0),
        'gold': player.get('goldEarned', 0),
        'damage': player.get('totalDamageDealtToChampions', 0),
        'vision': player.get('visionScore', 0),
        'items': items,
        'summoner1': player.get('summoner1Id', 0),
        'summoner2': player.get('summoner2Id', 0),
        'lane': player.get('lane', ''),
        'role': player.get('role', ''),
        'duration_str': f'{minutes}分{seconds}秒',
        'duration_sec': duration,
        'queue_id': info.get('queueId', 0),
        'queue_name': QUEUE_NAMES.get(info.get('queueId', 0), '匹配'),
        'game_mode': info.get('gameMode', ''),
        'game_creation': info.get('gameCreation', 0),
    }


def is_riot_region(region_code):
    """判断是否为 Riot API 支持的区域"""
    return region_code in REGIONAL
