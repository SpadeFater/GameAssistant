from django.shortcuts import render
from django.http import JsonResponse
from collections import defaultdict

from .models import YuanshenCharacter, YuanshenWeapon, YuanshenArtifact


def yuanshen(request):
    characters = YuanshenCharacter.objects.all()

    stats = {
        'total': characters.count(),
        'count_5star': characters.filter(stars=5).count(),
        'count_4star': characters.filter(stars=4).count(),
        'elements': {},
        'weapons': {},
        'regions': {},
    }
    for char in characters:
        stats['elements'][char.element] = stats['elements'].get(char.element, 0) + 1
        stats['weapons'][char.weapon_type] = stats['weapons'].get(char.weapon_type, 0) + 1
        stats['regions'][char.region] = stats['regions'].get(char.region, 0) + 1

    context = {
        'characters': characters,
        'weapons': YuanshenWeapon.objects.all(),
        'artifacts_by_set': _get_artifacts_by_set(),
        'stats': stats,
    }
    return render(request, 'yuanshen.html', context)


def _get_artifacts_by_set():
    artifacts = YuanshenArtifact.objects.all()
    result = defaultdict(list)
    for art in artifacts:
        result[art.set_name].append({
            'piece_type': art.piece_type,
            'piece_display': art.get_piece_type_display(),
            'stars': art.stars,
            'main_stat': art.main_stat,
            'description': art.description,
            'set_2pc_bonus': art.set_2pc_bonus,
            'set_4pc_bonus': art.set_4pc_bonus,
            'obtain_method': art.obtain_method,
            'image_url': art.image.url if art.image else '',
        })
    return dict(result)


def api_character_list(request):
    characters = YuanshenCharacter.objects.all()

    element = request.GET.get('element', '').strip()
    search = request.GET.get('search', '').strip()
    sort = request.GET.get('sort', '').strip()

    if element:
        characters = characters.filter(element=element)
    if search:
        characters = characters.filter(name__icontains=search) | characters.filter(name_en__icontains=search)

    sort_map = {
        'hp': '-hp',
        'atk': '-atk',
        'defense': '-defense',
        'stars': '-stars',
        'name': 'name',
    }
    if sort in sort_map:
        characters = characters.order_by(sort_map[sort])

    data = []
    for c in characters:
        data.append({
            'id': c.id,
            'name': c.name,
            'name_en': c.name_en,
            'element': c.element,
            'weapon_type': c.weapon_type,
            'region': c.region,
            'stars': c.stars,
            'hp': c.hp,
            'atk': c.atk,
            'defense': c.defense,
            'description': c.description,
            'talents': c.talents,
            'constellations': c.constellations,
            'ascension_materials': c.ascension_materials,
            'portrait_url': c.portrait.url if c.portrait else '',
        })
    return JsonResponse(data, safe=False)


def api_weapon_list(request):
    weapons = YuanshenWeapon.objects.all()
    data = []
    for w in weapons:
        data.append({
            'id': w.id,
            'name': w.name,
            'name_en': w.name_en,
            'weapon_type': w.weapon_type,
            'stars': w.stars,
            'base_atk': w.base_atk,
            'secondary_stat': w.secondary_stat,
            'secondary_value': w.secondary_value,
            'passive': w.passive,
            'description': w.description,
            'obtain_method': w.obtain_method,
            'image_url': w.image.url if w.image else '',
        })
    return JsonResponse(data, safe=False)


def api_artifact_list(request):
    return JsonResponse(_get_artifacts_by_set(), safe=False)
