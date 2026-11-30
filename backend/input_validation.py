
import re

MAX_PATTERN_CELLS = 10000


class input_validation:
    def __init__(self, instructions):
        self.instructions = instructions
        self.named_colors = {}
        self.used_colors = set()

    def normalize_color(self, instructions, row_number):
        # Identify an optional right-side designation.
        side_match = re.match(
            r"^(?:\((RS|WS)\)|(RS|WS)\b)\s*,?\s*",
            instructions,
            re.IGNORECASE
        )

        side = ""

        if side_match:
            side_name = (
                side_match.group(1) or side_match.group(2)
            ).upper()

            side = f"{side_name}, "
            instructions = instructions[side_match.end():]

        # Identify an optional color designation.
        color_match = re.match(
            r"^(?:(?:with|use|using)\s+(?:color\s+)?"
            r"|color\s+)([a-zA-Z]+|\d+)\b\s*,?\s*",
            instructions,
            re.IGNORECASE
        )

        if not color_match:
            return side + instructions

        color_name = color_match.group(1).lower()

        if color_name in ("a", "1", "dominant"):
            color = "A"

        elif color_name in ("b", "2", "contrast"):
            color = "B"

        elif color_name.isdigit():
            raise ValueError(
                f"Error on row {row_number}: "
                "Only Color 1 and Color 2 are supported."
            )

        elif color_name in self.named_colors:
            color = self.named_colors[color_name]

        else:
            available_colors = [
                color for color in ("A", "B")
                if color not in self.used_colors
            ]

            if not available_colors:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Only two pattern colors are supported."
                )

            color = available_colors[0]
            self.named_colors[color_name] = color

        self.used_colors.add(color)

        remaining = instructions[color_match.end():]

        return f"{side}Using {color}, {remaining}"

    def validate_stitches(self, instructions, row_number):
        # Remove the optional side designation.
        instructions = re.sub(
            r"^(?:\((?:RS|WS)\)|(?:RS|WS)\b)\s*,?\s*",
            "",
            instructions,
            flags=re.IGNORECASE
        )

        # Remove the normalized color designation.
        instructions = re.sub(
            r"^Using [AB]\s*,?\s*",
            "",
            instructions,
            flags=re.IGNORECASE
        )

        if not instructions.strip():
            raise ValueError(
                f"Error on row {row_number}: "
                "No stitches provided."
            )

        total_stitches = 0
        stitches = instructions.split(",")

        for stitch in stitches:
            stitch = stitch.strip()

            match = re.fullmatch(
                r"(k|kn|knit|sl|slst|sl st|slip|slipst|"
                r"slip st|slipstitch|slip stitch)\s*(\d+)",
                stitch,
                re.IGNORECASE
            )

            if not match:
                raise ValueError(
                    f"Error on row {row_number}: "
                    f"Invalid or unsupported stitch instruction '{stitch}'. "
                    "Use instructions such as k3 or sl2."
                )

            count = int(match.group(2))

            if count <= 0:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Stitch counts must be positive."
                )

            total_stitches += count

            if total_stitches > MAX_PATTERN_CELLS:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Row exceeds the maximum of 10,000 stitches."
                )

        return total_stitches

    def expand_repeats(self, instructions, row_number):
        repeat_pattern = re.compile(
            r"(?<![^,\s])\*([^*]+)\*\s*(\d+)(?=\s*(?:,|$))"
        )

        # Track expanded size before creating repeated strings.
        expanded_stitches = 0

        def expand_match(match):
            nonlocal expanded_stitches

            repeat_content = match.group(1).strip()
            repeat_count = int(match.group(2))
            if not re.fullmatch(
                r"[a-zA-Z0-9,\s]+",
                repeat_content
            ) or re.search(
                r"\b(?:with|use|using|color|RS|WS)\b",
                repeat_content,
                re.IGNORECASE
            ):
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Repeat blocks may only contain stitch instructions."
                )
            if repeat_count <= 0:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Repeat counts must be positive."
                )

            # Validate the stitches inside the repeat block.
            stitches_per_repeat = self.validate_stitches(
                repeat_content, row_number
            )

            expanded_stitches += (
                stitches_per_repeat * repeat_count
            )

            if expanded_stitches > MAX_PATTERN_CELLS:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Repeated stitches exceed the maximum pattern size."
                )

            return ", ".join(
                [repeat_content] * repeat_count
            )

        expanded = repeat_pattern.sub(
            expand_match,
            instructions
        )

        # Remaining asterisks indicate invalid repeat syntax.
        if "*" in expanded:
            raise ValueError(
                f"Error on row {row_number}: "
                "Invalid repeat syntax. "
                "Use a format such as *k2, sl2*3."
            )

        return expanded

    def validate(self):
        self.named_colors = {}
        self.used_colors = set()

        rows = [
            line.strip()
            for line in self.instructions.splitlines()
            if line.strip()
        ]

        if not rows:
            raise ValueError("Please enter a knitting pattern.")

        previous_row = 0
        total_pattern_stitches = 0
        validated_rows = []
        chartable_rows = 0
        expected_width = None
        
        for index, row in enumerate(rows, start=1):
            match = re.fullmatch(
                r"Row\s+(\d+)\s*:\s*(.*)",
                row,
                re.IGNORECASE
            )

            if not match:
                raise ValueError(
                    f"Error on line {index}: "
                    "Expected 'Row [number]: instructions'."
                )

            row_number = int(match.group(1))
            instructions = match.group(2).strip()

            if row_number <= 0:
                raise ValueError(
                    "Row numbers must be positive."
                )

            if row_number <= previous_row:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "Row numbers must be unique and in increasing order."
                )

            if not instructions:
                raise ValueError(
                    f"Error on row {row_number}: "
                    "No knitting instructions provided."
                )

            instructions = self.normalize_color(
                instructions, row_number
            )

            instructions = self.expand_repeats(
                instructions, row_number
            )

            row_stitches = self.validate_stitches(
                instructions, row_number
            )
            # Ensure every row contains the same number of stitches.
            if expected_width is None:
                expected_width = row_stitches

            elif row_stitches != expected_width:
                raise ValueError(
                    f"Error on row {row_number}: "
                    f"Expected {expected_width} stitches, "
                    f"but found {row_stitches}."
                )
            if not instructions.startswith("WS, "):
                chartable_rows += 1

            total_pattern_stitches += row_stitches

            if total_pattern_stitches > MAX_PATTERN_CELLS:
                raise ValueError(
                    "Pattern exceeds the maximum of 10,000 stitches."
                )

            validated_rows.append(
                f"Row {row_number}: {instructions}"
            )

            previous_row = row_number

        if chartable_rows == 0:
            raise ValueError(
                "Pattern must contain at least one chartable row."
            )
        return "\n".join(validated_rows)
