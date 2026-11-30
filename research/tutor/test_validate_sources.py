import json
import unittest
from pathlib import Path
from validate_sources import validate

class SourcePolicyTests(unittest.TestCase):
    def setUp(self):
        self.registry = json.loads(Path(__file__).with_name("source_registry.json").read_text())

    def check(self, **changes):
        item = dict(source="languageguide", action="reference", evidence="https://www.languageguide.org/")
        item.update(changes)
        return validate(self.registry, [item])

    def test_reference(self):
        self.assertEqual(self.check(), [])

    def test_unknown_source(self):
        self.assertTrue(self.check(source="invented"))

    def test_import_denied(self):
        self.assertTrue(self.check(action="import"))

    def test_collection_denied(self):
        self.assertTrue(self.check(action="collect"))

    def test_unsupported_region(self):
        self.assertTrue(self.check(region="EC"))

    def test_missing_evidence(self):
        self.assertTrue(self.check(evidence=""))

    def test_unknown_action(self):
        self.assertTrue(self.check(action="other"))

if __name__ == "__main__":
    unittest.main()
