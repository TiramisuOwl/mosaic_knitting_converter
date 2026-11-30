import re

#regex patterns
#rows and stitches with row number and stitch counts
row = re.compile(r"((row(s)?)( )?\d+(:)?)|((\d+((st |nd |rd |th )?(and |-|to )?))*(row(s)?))( )?(:)?", re.I)
knit = re.compile(
    r"(k|kn|knit)\s*\d+", re.I
)
slip = re.compile(
    r"(sl|slst|sl st|slip|slipst|slip st|"
    r"slipstitch|slip stitch)\s*\d+", re.I
)
side_right = re.compile(r"\(?RS\)?", re.I)
side_wrong = re.compile(r"\(?WS\)?", re.I)
#determines chart
color = re.compile(
    r"(with|use|using)\s+(?:color\s+)?([AB12]|dominant|contrast)\b",
    re.I
)
col_A = re.compile(r"a|1|dominant", re.I)
#to deal with the rest of the written pattern
whitespace = re.compile(r"\s")
language = re.compile(r"\w|\.|\,", re.I)

def row_match(curr_row_var):
    """Processes row information (number, truncates knit patt)"""
    global knit_patt
    global symbol_chart_stack
    global curr_row_num
    global stitch_details
    if curr_row_num_match := re.search(r"\d+", curr_row_var.group()):
        curr_row_num = int(curr_row_num_match.group())
        knit_patt = knit_patt[curr_row_var.end():]
    else:
        print("ERROR: No row number found, please check pattern and try again")
        knit_patt = ""
        return

    symbol_chart_stack.append(curr_row_num)
    stitch_details[curr_row_num] = []

def side_match(curr_side_var, side_var):
    global knit_patt
    global symbol_chart_stack
    if side_var:
        knit_patt = knit_patt[curr_side_var.end():]
    else:
        symbol_chart_stack.pop()
        stitch_details.pop(curr_row_num, None)
        if next_row := row.search(knit_patt):
            knit_patt = knit_patt[next_row.start():]
        else:
            knit_patt = ""

def color_match(curr_color_var):
    """Process the current working color."""
    global knit_patt
    global currcolor
    global currcolor2

    knit_patt = knit_patt[curr_color_var.end():]
    designation = curr_color_var.group(2).lower()

    if designation in ("a", "1", "dominant"):
        currcolor = color_A
        currcolor2 = color_B
    else:
        currcolor = color_B
        currcolor2 = color_A

def knit_match(curr_stitch_var):
    """Process knit stitch information (color, num stitches, update stack, truncate knit_patt)"""
    global knit_patt
    global symbol_chart_stack
    global stitch_details

    if knit_num := re.search(r"\d+", curr_stitch_var.group()):
        curr_knit_num = int(knit_num.group())
        for i in range(curr_knit_num):
            symbol_chart_stack.append(currcolor)
            symbol_chart_stack.append(" | ")
            stitch_details[curr_row_num].append("knit")
        knit_patt = knit_patt[curr_stitch_var.end():]
    else:
        print("ERROR: No stitch count found for this stitch. Please check pattern and try again." +
            "\nROW NUMBER: " + str(curr_row_num) +
            "\nSTICH: " + curr_stitch_var.group())
        knit_patt = ""
def slip_match(curr_stitch_var):
    """Process slip stitch information (color, num stitches, update stack, truncate knit_patt)"""
    global knit_patt
    global symbol_chart_stack
    global stitch_details
    if slip_num := re.search(r"\d+", curr_stitch_var.group()):
        curr_slip_num = int(slip_num.group())
        for i in range(curr_slip_num):
            symbol_chart_stack.append(currcolor2)
            symbol_chart_stack.append(" | ")
            stitch_details[curr_row_num].append("slip")
        knit_patt = knit_patt[curr_stitch_var.end():]
    else:
        print("ERROR: No stitch count found for this stitch. Please check pattern and try again." +
            "\nROW NUMBER: " + str(curr_row_num) +
            "\nSTICH: " +curr_stitch_var.group())
        knit_patt = ""

def whitespace_language_match(curr_char):
    """Process and ignore"""
    global knit_patt
    knit_patt = knit_patt[curr_char.end():]


def parse_pattern(instructions):
    global knit_patt, knit_patt_original
    global symbol_chart_stack, color_A, color_B
    global currcolor, currcolor2, curr_row_num
    global stitch_details

    knit_patt = instructions
    knit_patt_original = instructions
    symbol_chart_stack = []
    stitch_details = {}
    color_A = "#"
    color_B = " "
    currcolor = color_A
    currcolor2 = color_B
    curr_row_num = 1

    while knit_patt:
        if curr_row := row.match(knit_patt):
            #TODO: change later to find all for repeating rows
            row_match(curr_row)
        elif curr_side := side_wrong.match(knit_patt):
            side_match(curr_side, False)
        elif curr_side := side_right.match(knit_patt):
            side_match(curr_side, True)
        #next step is to find color info
        elif curr_color := color.match(knit_patt):
            color_match(curr_color)
        #next find our stitches (similar to row, but we do this in order)
        elif curr_stitch := knit.match(knit_patt):
            knit_match(curr_stitch)
        elif curr_stitch := slip.match(knit_patt):
            slip_match(curr_stitch)
        elif curr_char := whitespace.match(knit_patt):
            whitespace_language_match(curr_char)
        elif curr_char := language.match(knit_patt):
            whitespace_language_match(curr_char)
        else:
            raise ValueError(
                f"Error on row {curr_row_num}: "
                "Unexpected or unsupported instruction."
            )

    row_length = 0
    symbol_chart = ""
    symbol_chart_stack.reverse()
    for i in range(len(symbol_chart_stack)):
        if type(symbol_chart_stack[i])==int:
            symbol_chart += "  " + str(symbol_chart_stack[i]) + "\n"
            for j in range(row_length):
                symbol_chart = symbol_chart + "--"
            row_length = 0
            symbol_chart += "\n"
        else:
            symbol_chart += symbol_chart_stack[i]
            row_length += 1
    return {
        "parsed_array": symbol_chart_stack,
        "chart_string": symbol_chart,
        "stitch_details": stitch_details
    }