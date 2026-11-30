
import unittest
from simplified_demo import parse_pattern


class TestStitchDetails(unittest.TestCase):

    # Verify that grouped knit instructions are expanded
    def test_knit_stitches(self):
        result = parse_pattern("Row 1: Using A, k3")

        self.assertEqual(
            result["stitch_details"],
            {1: ["knit", "knit", "knit"]}
        )

    # Verify that grouped slip instructions are expanded
    def test_slip_stitches(self):
        result = parse_pattern("Row 1: Using A, sl3")

        self.assertEqual(
            result["stitch_details"],
            {1: ["slip", "slip", "slip"]}
        )

    # Verify that stitch instructions remain in the correct order
    def test_mixed_stitches(self):
        result = parse_pattern("Row 1: Using A, k1, sl2, k3")

        self.assertEqual(
            result["stitch_details"],
            {1: ["knit", "slip", "slip", "knit", "knit", "knit"]}
        )

    # Verify that stitch details are associated with the correct rows
    def test_multiple_rows(self):
        result = parse_pattern(
            "Row 1: Using A, k2, sl1\n"
            "Row 3: Using B, sl2, k1"
        )

        self.assertEqual(
            result["stitch_details"],
            {
                1: ["knit", "knit", "slip"],
                3: ["slip", "slip", "knit"]
            }
        )

    # Verify that stitch type is independent of yarn color
    def test_stitch_type_with_different_colors(self):
        result_a = parse_pattern("Row 1: Using A, k1, sl1")
        result_b = parse_pattern("Row 1: Using B, k1, sl1")

        self.assertEqual(
            result_a["stitch_details"],
            result_b["stitch_details"]
        )

        self.assertNotEqual(
            result_a["parsed_array"],
            result_b["parsed_array"]
        )

    # Verify that skipped wrong-side rows do not contain details
    def test_wrong_side_rows(self):
        result = parse_pattern(
            "Row 1: (RS) Using A, k2\n"
            "Row 2: (WS) k2\n"
            "Row 3: (RS) Using B, sl2"
        )

        self.assertEqual(
            result["stitch_details"],
            {
                1: ["knit", "knit"],
                3: ["slip", "slip"]
            }
        )

    # Verify that generating a new pattern clears previous details
    def test_stitch_details_reset(self):
        parse_pattern("Row 1: Using A, k3")
        result = parse_pattern("Row 3: Using B, sl2")

        self.assertEqual(
            result["stitch_details"],
            {3: ["slip", "slip"]}
        )
    # Verify that existing chart output is preserved
    def test_existing_chart_output(self):
        result = parse_pattern("Row 1: Using A, k1, sl1, k2")

        self.assertEqual(
            result["parsed_array"],
            [" | ", "#", " | ", "#", " | ", " ", " | ", "#", 1]
        )

        self.assertEqual(
            result["chart_string"],
            " | # | # |   | #  1\n"
            "----------------\n"
        )

if __name__ == "__main__":
    unittest.main()