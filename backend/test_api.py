
import unittest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


class TestPatternAPI(unittest.TestCase):

    # Verify that the API returns stitch details
    def test_pattern_returns_stitch_details(self):
        response = client.post(
            "/api/pattern",
            json={
                "instructions": (
                    "Row 1: Using A, k2, sl1\n"
                    "Row 3: Using B, sl2, k1"
                )
            }
        )

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertTrue(data["success"])
        self.assertIn("parsed_array", data)
        self.assertIn("chart_string", data)

        self.assertEqual(
            data["stitch_details"],
            {
                "1": ["knit", "knit", "slip"],
                "3": ["slip", "slip", "knit"]
            }
        )

    # Verify that invalid patterns do not return stitch details
    def test_invalid_pattern(self):
        response = client.post(
            "/api/pattern",
            json={"instructions": "Invalid pattern"}
        )

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertFalse(data["success"])
        self.assertNotIn("stitch_details", data)


if __name__ == "__main__":
    unittest.main()