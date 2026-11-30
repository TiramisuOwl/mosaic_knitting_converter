
// Determine the row number offset for each vertical repeat.
function getRowOffset(rows) {
  const firstRow = rows[0].rowNumber;
  const lastRow = rows[rows.length - 1].rowNumber;

  const rowSpacing = rows.length > 1
    ? rows[1].rowNumber - firstRow
    : 1;

  return lastRow - firstRow + rowSpacing;
}

// Repeat an existing motif horizontally and vertically.
export function repeatChartData(
  rows,
  horizontalRepeats = 1,
  verticalRepeats = 1
) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return [];
  }

  if (
    !Number.isSafeInteger(horizontalRepeats) ||
    !Number.isSafeInteger(verticalRepeats) ||
    horizontalRepeats < 1 ||
    verticalRepeats < 1
  ) {
    return rows;
  }

  const repeatedRows = [];
  const rowOffset = getRowOffset(rows);

  for (let v = 0; v < verticalRepeats; v++) {
    for (const row of rows) {
      const rowNumber = row.rowNumber + v * rowOffset;
      const repeatedSquares = [];

      for (let h = 0; h < horizontalRepeats; h++) {
        for (const square of row.squares) {
          repeatedSquares.push({
            ...square,
            row: rowNumber,
            position: square.position + h * row.squares.length,
          });
        }
      }

      repeatedRows.push({
        rowNumber,
        stitches: repeatedSquares.map((square) => square.rawSymbol),
        squares: repeatedSquares,
      });
    }
  }

  return repeatedRows;
}