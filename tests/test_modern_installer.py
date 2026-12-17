import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from scripts.installer.options.general import AdwInstallTarget
from scripts.installer.utils.compat import translate_classes, class_mapping


class InstallerTests(unittest.TestCase):
    def run_installer(self, root, *args):
        result = subprocess.run(
            [sys.executable, '-B', 'install.py', '--target', str(root), *args],
            cwd=ROOT, capture_output=True, text=True,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn('Failed to', result.stdout + result.stderr)
        self.assertNotIn('No changes made', result.stdout + result.stderr)

    def exercise(self, modern, optimize=True):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            ui = root / 'steamui'
            css = ui / 'css'
            css.mkdir(parents=True)
            originals = {}
            names = ['chunk~test.css'] if modern else ['library.css', 'gamerecording.css', 'gamenotes.css']
            for name in names:
                originals[css / name] = b'body { color: white; } .d6lC1DgobB8- { display: flex; }' + b' ' * 4096
            originals[ui / 'library.js'] = b'var steam = 1;\n//# sourceMappingURL=' + b'x' * 200
            originals[ui / 'index.html'] = (
                b'<link rel="stylesheet" href="/css/chunk~test.css?contenthash=test">'
                b'<link rel="modulepreload" href="/chunk~some-module.js?contenthash=test">'
            ) if modern else b'<html></html>'
            for path, content in originals.items():
                path.write_bytes(content)
            target = AdwInstallTarget(root)
            self.assertTrue(target.is_valid)
            self.assertEqual(target.is_modern, modern)
            options = ['--color-theme', 'rose-pine']
            if not optimize:
                options.append('--no-optimize')
            self.run_installer(root, *options)
            for path, content in originals.items():
                self.assertEqual(path.stat().st_size, len(content))
            patched = (css / names[0]).read_text()
            self.assertIn('base.min.css' if optimize else 'base.css', patched)
            if modern:
                installed_header = (ui / 'adwaita/css/main/headerbar/headerbar.css').read_text()
                self.assertIn('div.d6lC1DgobB8-', installed_header)
                self.assertNotIn('._3Z7VQ1IMk4E3HsHvrkLNgo', installed_header)
                menu = (ui / 'adwaita/css/main/headerbar/menu.css').read_text()
                self.assertIn('div.wea-05Lcymo-', menu)
                self.assertNotIn('AuAQXVipfvw-', menu)
                home = (ui / 'adwaita/css/main/library/home/home.css').read_text()
                self.assertIn('div._4jbG0oe2QO4-', home)
                self.assertIn('div.-Jz-lDb1AVM-', home)
                self.assertIn('main.min.css' if optimize else 'main.css', patched)
                self.assertIn('notes.min.css' if optimize else 'notes.css', patched)
                self.assertIn('/adwaita/js/shared.js', (ui / 'index.html').read_text())
            self.run_installer(root, *options)  # Reinstall must preserve originals.
            self.run_installer(root, *options, '--no-js')
            if modern:
                self.assertEqual((ui / 'index.html').read_bytes(), originals[ui / 'index.html'])
            self.run_installer(root, *options)
            self.run_installer(root, '--uninstall')
            for path, content in originals.items():
                if path.name == 'library.js' and not modern:
                    continue  # Legacy removal preserves only the sourcemap marker.
                self.assertEqual(path.read_bytes(), content)
            self.assertFalse((ui / 'adwaita').exists())

    def test_class_token_boundaries(self):
        self.assertEqual(
            translate_classes('.old:hover .old-extra { x: "old"; }', {'old': 'new'}),
            '.new:hover .old-extra { x: "new"; }',
        )

    def test_unknown_build_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            ui = Path(tmp) / 'steamui'
            (ui / 'css').mkdir(parents=True)
            (ui / 'css/chunk~unknown.css').write_text('body { color: red; }')
            (ui / 'index.html').write_text('<link rel="stylesheet" href="/css/chunk~unknown.css">')
            with self.assertRaisesRegex(ValueError, 'compatibility map'):
                class_mapping(AdwInstallTarget(Path(tmp)))

    def test_modern(self):
        self.exercise(True)

    def test_modern_without_bundling(self):
        self.exercise(True, False)

    def test_legacy(self):
        self.exercise(False)


if __name__ == '__main__':
    unittest.main()
