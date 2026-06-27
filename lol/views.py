from django.shortcuts import render
from django.http import JsonResponse
import json
from django.conf import settings
from .models import LolChampion
from .riot_api import (
    get_puuid, get_match_ids, get_match_detail,
    get_league_entries, extract_match_summary,
    REGION_GROUPS, is_riot_region
)


def lol(request):
    champions = LolChampion.objects.all().order_by('name')
    champions_data = []
    for c in champions:
        champions_data.append({
            'id': c.id, 'name': c.name, 'en_name': c.en_name,
            'title': c.title, 'position': c.position, 'role_type': c.role_type,
            'difficulty': c.difficulty, 'abilities': c.abilities,
            'base_stats': c.base_stats, 'core_items': c.core_items,
            'start_items': c.start_items, 'boots': c.boots,
            'situational_items': c.situational_items,
            'primary_rune': c.primary_rune, 'secondary_rune': c.secondary_rune,
            'rune_detail': c.rune_detail, 'summoner_spells': c.summoner_spells,
            'strong_against': c.strong_against, 'weak_against': c.weak_against,
            'synergies': c.synergies, 'tier': c.tier,
            'lore': c.lore, 'tips': c.tips,
        })

    positions = ['上单', '打野', '中单', 'ADC', '辅助']
    stats = {pos: champions.filter(position=pos).count() for pos in positions}
    stats['total'] = champions.count()

    return render(request, 'lol.html', {
        'champions_json': json.dumps(champions_data, ensure_ascii=False),
        'stats': stats, 'positions': positions,
    })


def api_champions_json(request):
    data = list(LolChampion.objects.all().values())
    return JsonResponse(data, safe=False, json_dumps_params={'ensure_ascii': False})


# ===== 战绩查询 =====

def match_history(request):
    return render(request, 'lol_match.html', {
        'region_groups': REGION_GROUPS,
        'has_api_key': bool(getattr(settings, 'RIOT_API_KEY', '')),
    })


def api_match_search(request):
    game_name = request.GET.get('name', '').strip()
    tag_line = request.GET.get('tag', '').strip()
    region = request.GET.get('region', 'KR').strip()
    count = int(request.GET.get('count', 10))

    if not game_name or not tag_line:
        return JsonResponse({'error': '请输入召唤师名称和 Tag'}, status=400)

    # 国服检查
    if region.startswith('CN_'):
        return JsonResponse({
            'error': '国服由腾讯独立运营，暂不支持 Riot API 查询。\n\n可尝试以下方案：\n1. 切换到国际服查询\n2. 前往 OP.GG 或 U.GG 查询国服数据\n3. 使用 WeGame 客户端查看战绩',
            'cn_notice': True,
            'alternatives': [
                {'label': 'OP.GG 国服', 'url': 'https://op.gg/'},
                {'label': 'U.GG', 'url': 'https://u.gg/'},
                {'label': 'WeGame', 'url': 'https://www.wegame.com.cn/'},
            ]
        }, status=400)

    api_key = getattr(settings, 'RIOT_API_KEY', '')
    if not api_key:
        return JsonResponse({'error': '未配置 RIOT_API_KEY，请在 settings.py 中设置'}, status=500)

    try:
        account = get_puuid(game_name, tag_line, region, api_key)
        puuid = account.get('puuid')
        summoner_name = f"{account.get('gameName', game_name)}#{account.get('tagLine', tag_line)}"

        ranks = []
        try:
            entries = get_league_entries(puuid, region, api_key)
            for e in entries:
                ranks.append({
                    'tier': e.get('tier', ''),
                    'rank': e.get('rank', ''),
                    'lp': e.get('leaguePoints', 0),
                    'wins': e.get('wins', 0),
                    'losses': e.get('losses', 0),
                    'queue': '单双排' if e.get('queueType') == 'RANKED_SOLO_5x5' else '灵活排',
                })
        except Exception:
            pass

        match_ids = get_match_ids(puuid, region, count, api_key)

        matches = []
        for mid in match_ids[:count]:
            try:
                detail = get_match_detail(mid, region, api_key)
                summary = extract_match_summary(detail, puuid)
                if summary:
                    matches.append(summary)
            except Exception:
                continue

        return JsonResponse({
            'summoner': summoner_name,
            'puuid': puuid,
            'ranks': ranks,
            'matches': matches,
            'total': len(matches),
        }, json_dumps_params={'ensure_ascii': False})

    except Exception as e:
        error_msg = str(e)
        if '404' in error_msg or 'Not Found' in error_msg:
            return JsonResponse({'error': f'未找到召唤师 {game_name}#{tag_line}，请检查名称和区域'}, status=404)
        if '403' in error_msg or 'Forbidden' in error_msg:
            return JsonResponse({'error': 'API Key 无效或已过期，请更新 RIOT_API_KEY'}, status=403)
        if '429' in error_msg:
            return JsonResponse({'error': '请求频率过高，请稍后再试'}, status=429)
        return JsonResponse({'error': f'查询失败: {error_msg}'}, status=500)
