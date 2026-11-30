
import unittest
from input_validation import input_validation
from simplified_demo import parse_pattern


class TestInputValidation(unittest.TestCase):

    def validate(self, instructions):
        return input_validation(instructions).validate()

    # Row validation

    def test_valid_pattern(self):
        pattern = (
            "Row 1: Using A, k2, sl2\n"
            "Row 3: Using B, k1, sl3"
        )

        self.assertEqual(self.validate(pattern), pattern)

    def test_empty_pattern(self):
        with self.assertRaises(ValueError):
            self.validate("")

    def test_invalid_row_format(self):
        with self.assertRaises(ValueError):
            self.validate("Using A, k3")

    def test_invalid_row_number(self):
        with self.assertRaises(ValueError):
            self.validate("Row 0: k3")

    def test_duplicate_rows(self):
        with self.assertRaises(ValueError):
            self.validate(
                "Row 1: k3\n"
                "Row 1: k3"
            )

    def test_decreasing_row_numbers(self):
        with self.assertRaises(ValueError):
            self.validate(
                "Row 3: k3\n"
                "Row 1: k3"
            )

    def test_nonconsecutive_rows(self):
        pattern = "Row 1: k3\nRow 5: sl3"

        self.assertEqual(self.validate(pattern), pattern)

    def test_whitespace_and_capitalization(self):
        result = self.validate(
            "  row 1 : k3\n\n"
            "  ROW 3: sl3  "
        )

        self.assertEqual(
            result,
            "Row 1: k3\nRow 3: sl3"
        )

    def test_empty_row(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1:")

    # Stitch validation

    def test_supported_stitch_abbreviations(self):
        result = self.validate(
            "Row 1: knit 2, slip 2"
        )

        parsed = parse_pattern(result)

        self.assertEqual(
            parsed["stitch_details"],
            {1: ["knit", "knit", "slip", "slip"]}
        )

    def test_unsupported_stitches(self):
        for stitch in ["p3", "yo", "k2tog", "hello"]:
            with self.subTest(stitch=stitch):
                with self.assertRaises(ValueError):
                    self.validate(f"Row 1: {stitch}")

    def test_missing_stitch_counts(self):
        for stitch in ["k", "sl", "knit", "slip"]:
            with self.subTest(stitch=stitch):
                with self.assertRaises(ValueError):
                    self.validate(f"Row 1: {stitch}")

    def test_invalid_stitch_counts(self):
        for stitch in ["k0", "sl0", "k-2", "sl-3"]:
            with self.subTest(stitch=stitch):
                with self.assertRaises(ValueError):
                    self.validate(f"Row 1: {stitch}")

    def test_inconsistent_row_widths(self):
        with self.assertRaisesRegex(ValueError, "Expected 4 stitches"):
            self.validate(
                "Row 1: k4\n"
                "Row 3: sl3"
            )

    # Color validation

    def test_color_aliases(self):
        for color in [
            "With A",
            "With Color A",
            "Using 1",
            "Color A",
            "With Dominant"
        ]:
            with self.subTest(color=color):
                self.assertEqual(
                    self.validate(f"Row 1: {color}, k3"),
                    "Row 1: Using A, k3"
                )

    def test_color_b_aliases(self):
        for color in [
            "With B",
            "With Color B",
            "Using 2",
            "Color B",
            "With Contrast"
        ]:
            with self.subTest(color=color):
                self.assertEqual(
                    self.validate(f"Row 1: {color}, k3"),
                    "Row 1: Using B, k3"
                )

    def test_named_colors(self):
        result = self.validate(
            "Row 1: With Navy, k3\n"
            "Row 3: With Cream, k3\n"
            "Row 5: With Navy, k3"
        )

        self.assertEqual(
            result,
            "Row 1: Using A, k3\n"
            "Row 3: Using B, k3\n"
            "Row 5: Using A, k3"
        )

    def test_too_many_colors(self):
        with self.assertRaises(ValueError):
            self.validate(
                "Row 1: With Navy, k3\n"
                "Row 3: With Cream, k3\n"
                "Row 5: With Pink, k3"
            )

    def test_invalid_numeric_color(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1: Using 3, k3")

    # Written repeats

    def test_repeat_expansion(self):
        result = self.validate(
            "Row 1: Using A, *k2, sl1*3"
        )

        self.assertEqual(
            result,
            "Row 1: Using A, k2, sl1, k2, sl1, k2, sl1"
        )

    def test_repeat_with_edge_stitches(self):
        result = self.validate(
            "Row 1: k1, *k2, sl2*3, k1"
        )

        parsed = parse_pattern(result)

        self.assertEqual(
            parsed["stitch_details"][1],
            ["knit"]
            + ["knit", "knit", "slip", "slip"] * 3
            + ["knit"]
        )

    def test_multiple_repeat_blocks(self):
        result = self.validate(
            "Row 1: *k2, sl1*2, *k1, sl2*3"
        )

        parsed = parse_pattern(result)

        self.assertEqual(
            len(parsed["stitch_details"][1]),
            15
        )

    def test_invalid_repeat_syntax(self):
        for instructions in [
            "*k2, sl2",
            "*k2, sl2*",
            "k1*k2, sl2*3",
            "*k2, sl2*-3"
        ]:
            with self.subTest(instructions=instructions):
                with self.assertRaises(ValueError):
                    self.validate(f"Row 1: {instructions}")

    def test_zero_repeats(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1: *k2, sl2*0")

    def test_invalid_stitch_inside_repeat(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1: *k2, p2*3")

    def test_color_inside_repeat(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1: *Using B, k2, sl2*3")

    # Side designation validation

    def test_wrong_side_rows(self):
        result = self.validate(
            "Row 1: (RS) Using A, k4\n"
            "Row 2: (WS) k4\n"
            "Row 3: (RS) Using B, sl4"
        )

        parsed = parse_pattern(result)

        self.assertEqual(
            parsed["stitch_details"],
            {
                1: ["knit"] * 4,
                3: ["slip"] * 4
            }
        )

    def test_invalid_wrong_side_row(self):
        with self.assertRaises(ValueError):
            self.validate(
                "Row 1: RS, k4\n"
                "Row 2: WS, p4"
            )

    def test_no_chartable_rows(self):
        with self.assertRaises(ValueError):
            self.validate("Row 2: WS, k4")

    # Pattern size validation

    def test_excessive_stitch_count(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1: k10001")

    def test_excessive_repeat_count(self):
        with self.assertRaises(ValueError):
            self.validate("Row 1: *k2, sl2*100000")

    def test_excessive_total_pattern_size(self):
        with self.assertRaises(ValueError):
            self.validate(
                "Row 1: k6000\n"
                "Row 3: sl6000"
            )

    def test_maximum_pattern_size(self):
        self.assertEqual(
            self.validate("Row 1: k10000"),
            "Row 1: k10000"
        )


if __name__ == "__main__":
    unittest.main()
