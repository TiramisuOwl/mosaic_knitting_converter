
function mapTokenToCell(token, rowNumber, position, stitch) {
  const isColorA = token === '#';
  return {
    row: rowNumber,
    position,
    color: isColorA ? 'A' : 'B',
    rawSymbol: token,
    stitch,
  };
}

export function formatChartData(
  parsedArray,
  { ascendingRows = true, stitchDetails = {} } = {}
) {
  if (!Array.isArray(parsedArray) || parsedArray.length === 0) {
    return [];
  }

  const rows = [];
  let currentTokens = [];

  for (const item of parsedArray) {
    if (item === ' | ') {
      continue;
    }

    if (item === '#' || item === ' ') {
      currentTokens.push(item);
    } else if (typeof item === 'number') {
      const leftToRightTokens = [...currentTokens].reverse();

      const rowStitches = stitchDetails[item] || [];

      const squares = leftToRightTokens.map((token, colIndex) =>
        mapTokenToCell(
          token,
          item,
          colIndex,
          rowStitches[colIndex] ?? 'unknown'
        )
      );

      rows.push({
        rowNumber: item,
        stitches: leftToRightTokens,
        squares,
      });

      currentTokens = [];
    }
  }

  if (ascendingRows) {
    rows.sort((a, b) => a.rowNumber - b.rowNumber);
  }

  return rows;
}