
import { describe, it, expect } from 'vitest';
import { repeatChartData } from './repeatChartData';
import { formatChartData } from './formatChartData';

// Create a sample motif with two rows and three stitches per row.
function createMotif() {
  const parsedArray = [
    ' | ', '#', ' | ', ' ', ' | ', ' ', 3,
    ' | ', ' ', ' | ', ' ', ' | ', '#', 1,
  ];

  const stitchDetails = {
    1: ['knit', 'slip', 'slip'],
    3: ['knit', 'knit', 'slip'],
  };

  return formatChartData(parsedArray, { stitchDetails });
}

describe('repeatChartData', () => {
  it('preserves the original motif with default repeat counts', () => {
    const rows = createMotif();

    const result = repeatChartData(rows);

    expect(result).toEqual(rows);
  });

  it('repeats the motif horizontally', () => {
    const rows = createMotif();

    const result = repeatChartData(rows, 2, 1);

    expect(result).toHaveLength(2);

    result.forEach((row) => {
      expect(row.squares).toHaveLength(6);
      expect(row.stitches).toHaveLength(6);
    });

    expect(result[0].stitches).toEqual([
      '#', ' ', ' ', '#', ' ', ' ',
    ]);
  });

  it('repeats the motif vertically', () => {
    const rows = createMotif();

    const result = repeatChartData(rows, 1, 3);

    expect(result).toHaveLength(6);

    result.forEach((row) => {
      expect(row.squares).toHaveLength(3);
    });

    expect(result[0].stitches).toEqual(result[2].stitches);
    expect(result[1].stitches).toEqual(result[3].stitches);

    expect(result[0].stitches).toEqual(result[4].stitches);
    expect(result[1].stitches).toEqual(result[5].stitches);
  });

  it('repeats the motif horizontally and vertically together', () => {
    const rows = createMotif();

    const result = repeatChartData(rows, 2, 3);

    expect(result).toHaveLength(6);

    result.forEach((row) => {
      expect(row.squares).toHaveLength(6);
    });

    const totalCells = result.reduce(
      (total, row) => total + row.squares.length,
      0
    );

    expect(totalCells).toBe(36);
  });

  it('preserves stitch instructions and colors in repeated cells', () => {
    const rows = createMotif();

    const result = repeatChartData(rows, 2, 2);

    expect(result[0].squares.map((square) => square.stitch))
      .toEqual([
        'knit', 'slip', 'slip',
        'knit', 'slip', 'slip',
      ]);

    expect(result[0].squares.map((square) => square.color))
      .toEqual([
        'A', 'B', 'B',
        'A', 'B', 'B',
      ]);

    expect(result[2].squares.map((square) => square.stitch))
      .toEqual(
        result[0].squares.map((square) => square.stitch)
      );
  });

  it('assigns unique stitch positions within repeated rows', () => {
    const rows = createMotif();

    const result = repeatChartData(rows, 3, 1);

    result.forEach((row) => {
      expect(row.squares.map((square) => square.position))
        .toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    });
  });

  it('preserves consecutive row numbering during vertical repeats', () => {
    const rows = formatChartData([
      ' | ', '#', 2,
      ' | ', ' ', 1,
    ]);

    const result = repeatChartData(rows, 1, 3);

    expect(result.map((row) => row.rowNumber))
      .toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('preserves mosaic row spacing during vertical repeats', () => {
    const rows = createMotif();

    const result = repeatChartData(rows, 1, 3);

    expect(result.map((row) => row.rowNumber))
      .toEqual([1, 3, 5, 7, 9, 11]);

    result.forEach((row) => {
      row.squares.forEach((square) => {
        expect(square.row).toBe(row.rowNumber);
      });
    });
  });

  it('supports vertical repeats of a single-row motif', () => {
    const rows = formatChartData([
      ' | ', ' ', ' | ', '#', 1,
    ]);

    const result = repeatChartData(rows, 1, 3);

    expect(result).toHaveLength(3);

    expect(result.map((row) => row.rowNumber))
      .toEqual([1, 2, 3]);
  });

  it('returns the original motif for invalid repeat counts', () => {
    const rows = createMotif();

    const invalidCounts = [
      0, -1, 1.5, NaN, Infinity, '2',
    ];

    invalidCounts.forEach((count) => {
      expect(repeatChartData(rows, count, 1))
        .toEqual(rows);

      expect(repeatChartData(rows, 1, count))
        .toEqual(rows);
    });
  });

  it('handles empty or invalid chart data safely', () => {
    expect(repeatChartData([], 2, 2)).toEqual([]);
    expect(repeatChartData(null, 2, 2)).toEqual([]);
    expect(repeatChartData(undefined, 2, 2)).toEqual([]);
  });

  it('does not modify the original motif', () => {
    const rows = createMotif();
    const original = JSON.parse(JSON.stringify(rows));

    const result = repeatChartData(rows, 3, 3);

    expect(rows).toEqual(original);

    expect(result).not.toBe(rows);
    expect(result[0]).not.toBe(rows[0]);
    expect(result[0].squares[0]).not.toBe(rows[0].squares[0]);
  });
});