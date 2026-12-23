"""C0 smoke test: importing the desktop shell must not start the GUI or perform I/O."""
import importlib.util
from pathlib import Path
import unittest


MODULE_PATH = Path(__file__).resolve().parents[1] / "main.py"


class ImportSmokeTest(unittest.TestCase):
    def test_module_imports_without_starting_application(self):
        spec = importlib.util.spec_from_file_location("smb_commander_main", MODULE_PATH)
        self.assertIsNotNone(spec)
        module = importlib.util.module_from_spec(spec)
        assert spec.loader is not None
        spec.loader.exec_module(module)
        self.assertTrue(callable(module.main))
        self.assertTrue(callable(module.CommanderApp))


if __name__ == "__main__":
    unittest.main()
