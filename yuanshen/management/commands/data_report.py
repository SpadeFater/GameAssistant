from django.core.management.base import BaseCommand
from yuanshen.models import YuanshenCharacter, YuanshenWeapon, YuanshenArtifact


class Command(BaseCommand):
    help = '原神数据报告：角色/武器/圣遗物全量摘要 + 指定元素角色立绘抽查'

    def add_arguments(self, parser):
        parser.add_argument(
            '--check-element', type=str, default='',
            help='抽查指定元素的角色（如：冰）'
        )
        parser.add_argument(
            '--full', action='store_true',
            help='输出全量摘要（角色+武器+圣遗物）'
        )

    def handle(self, *args, **options):
        check_element = options['check_element']
        full = options['full']

        if not check_element and not full:
            full = True  # 默认全量

        if full:
            self._print_full_report()

        if check_element:
            self._print_element_check(check_element)

    def _print_full_report(self):
        chars = YuanshenCharacter.objects.all().order_by('stars', 'element', 'name')
        weapons = YuanshenWeapon.objects.all().order_by('stars', 'weapon_type', 'name')
        artifacts = YuanshenArtifact.objects.all().order_by('set_name', 'piece_type')

        empty_talents = sum(1 for c in chars if not c.talents)
        empty_constellations = sum(1 for c in chars if not c.constellations)
        empty_ascension = sum(1 for c in chars if not c.ascension_materials)

        self.stdout.write('=== CHARACTERS ===')
        self.stdout.write(f"Total: {chars.count()}  5star: {chars.filter(stars=5).count()}  4star: {chars.filter(stars=4).count()}")
        self.stdout.write(f'Empty talents: {empty_talents}')
        self.stdout.write(f'Empty constellations: {empty_constellations}')
        self.stdout.write(f'Empty ascension_materials: {empty_ascension}')
        self.stdout.write('')

        for c in chars:
            stars = '★' * c.stars
            self.stdout.write(f'{stars} {c.name} ({c.element}) - {c.region}')

        self.stdout.write('')
        self.stdout.write('=== WEAPONS ===')
        self.stdout.write(f"Total: {weapons.count()}  5star: {weapons.filter(stars=5).count()}  4star: {weapons.filter(stars=4).count()}  3star: {weapons.filter(stars=3).count()}")

        for w in weapons:
            stars = '★' * w.stars
            self.stdout.write(f'{stars} {w.name} ({w.weapon_type})')

        self.stdout.write('')
        self.stdout.write('=== ARTIFACTS ===')
        from collections import defaultdict
        by_set = defaultdict(list)
        for a in artifacts:
            by_set[a.set_name].append(a)
        for set_name, pieces in sorted(by_set.items()):
            self.stdout.write(f'{set_name} : {len(pieces)} pieces')

    def _print_element_check(self, element):
        chars = YuanshenCharacter.objects.filter(element=element).order_by('stars', 'name')
        if not chars:
            self.stdout.write(self.style.WARNING(f'未找到元素为「{element}」的角色'))
            return

        self.stdout.write(f'--- {element}元素角色立绘抽查 ({chars.count()}位) ---')
        for c in chars:
            portrait = c.portrait.url if c.portrait else '(无立绘)'
            self.stdout.write(
                f'{c.name} | element={c.element} | weapon={c.weapon_type} | '
                f'region={c.region} | stars={c.stars} | portrait={portrait}'
            )
