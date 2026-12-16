"""Regression tests: production dashboard must keep real editor functionality."""
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]


class DashboardUITests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(ROOT/'web/index.html').read_text(encoding='utf-8')
        cls.css=(ROOT/'web/dashboard.css').read_text(encoding='utf-8')
        cls.js=(ROOT/'web/dashboard.js').read_text(encoding='utf-8')
        cls.server=(ROOT/'server.py').read_text(encoding='utf-8')

    def test_dashboard_shows_real_module_cards(self):
        for title in ('Предпросмотр монтажа','Очередь анализа','Статистика','Речь и субтитры','Сцены','Экспорт'):
            with self.subTest(title=title): self.assertIn(title,self.html)

    def test_old_editor_controls_retained(self):
        for control in ('id="folder"','id="player"','id="resolution"','id="pacingMode"','id="captions"','id="clipEditTitle"','id="montagePlayer"'):
            with self.subTest(control=control): self.assertEqual(self.html.count(control),1)
        self.assertIn('id="workspaceDetails"',self.html)

    def test_dashboard_binds_actual_status_without_mocked_numbers(self):
        self.assertIn("'/api/status'",self.html)
        for word in ('state.files','state.clips','state.analysis_queue','state.python_rss_mib','state.last_output'):
            self.assertIn(word,self.js)
        self.assertNotIn('42%',self.html)
        self.assertNotIn('61%',self.html)

    def test_static_resources_are_served_explicitly(self):
        for path in ('dashboard.css','dashboard.js'):
            self.assertIn('"/'+path+'"', self.html)
            self.assertIn("'/"+path+"'", self.server)
            self.assertTrue((ROOT/'web'/path).is_file())

    def test_portable_includes_dashboard_assets(self):
        package=(ROOT/'packaging/cliptora.spec').read_text(encoding='utf-8')
        for filename in ('dashboard.css','dashboard.js'):
            self.assertIn(filename,package)

    def test_real_editor_export_preserved(self):
        self.assertIn('onclick="dashExport()"',self.html)
        self.assertIn("el('resolution').value=el('dashResolution').value",self.js)
        self.assertIn("el('captions').checked=el('dashCaptions').checked",self.js)
        self.assertIn("if(typeof render==='function')render()",self.js)


if __name__=='__main__':unittest.main()
