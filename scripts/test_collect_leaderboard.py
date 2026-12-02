"""Regression checks for collection boundaries and refresh failures."""
import copy
import unittest

from collect_leaderboard import collect, collect_source, source_settings


class CollectionTests(unittest.TestCase):
    def setUp(self):
        self.roster = [{"participant": "Cass", "repository": "https://github.com/example/contest"}]
        self.entry = dict(participant="Cass", eligible=True, rank=3, passed=9,
                          required=9, wall_score_seconds=0.5, cpu_score_seconds=0.4,
                          peak_rss_bytes=1048576, git_commit="a" * 40)
        self.payload = dict(schema_version=1, groups=[dict(
            comparison_id="same-id", host={"machine_id": "machine"}, config={},
            entries=[self.entry])])

    def test_preserves_rank_and_replaces_repository(self):
        self.entry["repository_url"] = "https://wrong.example"
        result = collect(self.roster, {}, lambda _: self.payload)
        row = result["groups"][0]["entries"][0]
        self.assertEqual(row["rank"], 3)
        self.assertEqual(row["repository_url"], self.roster[0]["repository"])

    def test_sources_with_same_comparison_are_separate(self):
        self.roster.append(dict(participant="Vivian", source_participant="Cass",
                                repository="https://github.com/another/contest"))
        result = collect(self.roster, {}, lambda _: self.payload)
        self.assertEqual(len(result["groups"]), 2)
        self.assertNotEqual(result["groups"][0]["source_key"], result["groups"][1]["source_key"])
        self.assertEqual(result["groups"][1]["entries"][0]["participant"], "Vivian")

    def test_failed_refresh_retains_previous(self):
        old = collect(self.roster, {}, lambda _: self.payload)
        def fail(_):
            raise OSError("offline")
        result = collect(self.roster, old, fail)
        self.assertTrue(result["groups"][0]["stale"])
        self.assertEqual(result["collection_errors"], ["Cass"])

    def test_missing_sources_keep_sample_notice(self):
        sample = dict(schema_version=1, sample_data=True, groups=[])
        def fail(_):
            raise OSError("missing")
        self.assertTrue(collect(self.roster, sample, fail)["sample_data"])
        self.assertIsNone(collect([], sample))

    def test_invalid_data_rejected(self):
        settings, key, _ = source_settings(self.roster[0])
        for field, value in [("rank", True), ("passed", -1), ("wall_score_seconds", float('nan')),
                             ("eligible", False)]:
            with self.subTest(field=field):
                payload = copy.deepcopy(self.payload)
                payload["groups"][0]["entries"][0][field] = value
                with self.assertRaises(ValueError):
                    collect_source(payload, settings, key)

    def test_unranked_missing_metrics(self):
        self.entry.update(rank=None, eligible=False, passed=2, wall_score_seconds=None,
                          cpu_score_seconds=None, peak_rss_bytes=None)
        result = collect(self.roster, {}, lambda _: self.payload)
        self.assertIsNone(result["groups"][0]["entries"][0]["rank"])

    def test_unmatched_participant_and_sample_rejected(self):
        settings, key, _ = source_settings(self.roster[0])
        self.entry["participant"] = "Someone else"
        with self.assertRaises(ValueError):
            collect_source(self.payload, settings, key)
        self.payload["sample_data"] = True
        with self.assertRaises(ValueError):
            collect_source(self.payload, settings, key)


if __name__ == "__main__":
    unittest.main()
