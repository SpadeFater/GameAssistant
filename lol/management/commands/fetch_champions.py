"""
从 Riot DataDragon API 抓取全部英雄数据并导入数据库
用法: python manage.py fetch_champions [--ddversion VERSION]
"""
import json
import urllib.request
import ssl
import re
import os
from django.core.management.base import BaseCommand
from lol.models import LolChampion

# 创建不验证 SSL 的 context (用于沙箱环境)
SSL_CONTEXT = ssl.create_default_context()
SSL_CONTEXT.check_hostname = False
SSL_CONTEXT.verify_mode = ssl.CERT_NONE


def load_position_map():
    path = os.path.join(os.path.dirname(__file__), '..', '..', '_position_map.json')
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    return data['positions'], data['tag_roles']


def http_get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'GameAssistant/1.0'})
    resp = urllib.request.urlopen(req, timeout=30, context=SSL_CONTEXT)
    return json.loads(resp.read().decode('utf-8'))


def strip_html(text):
    return re.sub(r'<[^>]+>', '', text).replace('\n', ' ').strip()


def get_abilities(detail):
    data = detail['data'][list(detail['data'].keys())[0]]
    abilities = {}
    passive = data.get('passive', {})
    abilities['被动'] = {
        'name': passive.get('name', ''),
        'desc': strip_html(passive.get('description', ''))
    }
    for spell in data.get('spells', []):
        key = spell.get('id', '')[:1]
        abilities[key] = {
            'name': spell.get('name', ''),
            'desc': strip_html(spell.get('description', ''))
        }
    return abilities


def get_base_stats(detail):
    stats = detail['data'][list(detail['data'].keys())[0]].get('stats', {})
    return {
        'hp': int(stats.get('hp', 500)),
        'atk': int(stats.get('attackdamage', 50)),
        'armor': int(stats.get('armor', 20)),
        'mr': int(stats.get('spellblock', 30)),
        'ms': int(stats.get('movespeed', 330)),
        'range': int(stats.get('attackrange', 125)),
    }


class Command(BaseCommand):
    help = '从 DataDragon API 抓取全部英雄数据并导入数据库'

    def add_arguments(self, parser):
        parser.add_argument('--ddversion', type=str, help='DataDragon 版本号')

    def handle(self, *args, **options):
        positions, tag_roles = load_position_map()

        self.stdout.write('获取 DataDragon 版本...')
        try:
            versions = http_get('https://ddragon.leagueoflegends.com/api/versions.json')
            version = options.get('ddversion') or versions[0]
        except Exception as e:
            self.stderr.write(f'无法获取版本列表: {e}')
            return

        self.stdout.write(f'使用版本: {version}')

        self.stdout.write('获取英雄列表...')
        try:
            champion_list = http_get(
                f'https://ddragon.leagueoflegends.com/cdn/{version}/data/zh_CN/champion.json'
            )
        except Exception as e:
            self.stderr.write(f'无法获取英雄列表: {e}')
            return

        names = list(champion_list['data'].keys())
        total = len(names)
        self.stdout.write(f'共 {total} 位英雄，开始获取详情...')

        created = updated = failed = 0
        for i, name in enumerate(names):
            try:
                detail = http_get(
                    f'https://ddragon.leagueoflegends.com/cdn/{version}/data/zh_CN/champion/{name}.json'
                )
                d = detail['data'][name]

                obj, is_new = LolChampion.objects.update_or_create(
                    en_name=name,
                    defaults={
                        'name': d.get('name', name),
                        'title': d.get('title', ''),
                        'position': positions.get(name, '中单'),
                        'role_type': tag_roles.get(d.get('tags', [''])[0], '战士'),
                        'difficulty': d.get('info', {}).get('difficulty', 5),
                        'abilities': get_abilities(detail),
                        'base_stats': get_base_stats(detail),
                        'lore': strip_html(d.get('lore', '')),
                        'tips': [strip_html(d.get('blurb', ''))],
                    }
                )
                if is_new: created += 1
                else: updated += 1
            except Exception as e:
                failed += 1
                self.stderr.write(f'  [FAIL] {name}: {e}')
                continue

            if (i + 1) % 30 == 0:
                self.stdout.write(f'  进度: {i+1}/{total}')

        self.stdout.write(self.style.SUCCESS(
            f'完成! 新增 {created} 更新 {updated} 失败 {failed} 总计 {LolChampion.objects.count()}'
        ))
