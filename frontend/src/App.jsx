
import { useState } from 'react';
import './App.css';
import { formatChartData } from './utils/formatChartData';
import { repeatChartData } from './utils/repeatChartData';


const MAX_REPEATS = 20;
const MAX_CHART_CELLS = 10000;

function isValidRepeat(value) {
  const count = Number(value);

  return (
    value.trim() !== '' &&
    Number.isSafeInteger(count) &&
    count >= 1 &&
    count <= MAX_REPEATS
  );
}

// Display the parsed pattern as a visual knitting chart

function PatternChart({
  parsedArray,
  stitchDetails,
  colorA,
  colorB,
  selectedStitch,
  setSelectedStitch,
  horizontalRepeats,
  verticalRepeats,
}) {
  const originalRows = formatChartData(parsedArray, { stitchDetails });
  const rows = repeatChartData(
    originalRows,
    horizontalRepeats,
    verticalRepeats
  );

  return (
    <div className="pattern-chart">
      {[...rows].reverse().map((row) => (
        <div key={row.rowNumber} className="chart-row">
          {[...row.squares].reverse().map((square) => {
            const isSelected =
              selectedStitch?.row === square.row &&
              selectedStitch?.position === square.position;

            const instruction =
              square.stitch === 'knit'
                ? 'Knit (k1)'
                : square.stitch === 'slip'
                  ? 'Slip (sl1)'
                  : 'Unknown';

            const details = `Row ${square.row}, Stitch ${square.position + 1}: ${instruction}`;

            return (
              <button
                key={square.position}
                type="button"
                className={`chart-cell ${isSelected ? 'selected' : ''}`}
                style={{
                  backgroundColor: square.color === 'A' ? colorA : colorB,
                }}
                onClick={() => setSelectedStitch(square)}
                data-tooltip={details}
                aria-label={details}
                aria-pressed={isSelected}
              />
            );
          })}

          <span className="row-number">{row.rowNumber}</span>
        </div>
      ))}
    </div>
  );
}

function App() {
  const [patternInput, setPatternInput] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Custom colors for the knitting chart
  const [colorA, setColorA] = useState('#4A7C59');
  const [colorB, setColorB] = useState('#FFFFFF');
  const [selectedStitch, setSelectedStitch] = useState(null);
  const [horizontalRepeats, setHorizontalRepeats] = useState(1);
  const [verticalRepeats, setVerticalRepeats] = useState(1);
  const [horizontalInput, setHorizontalInput] = useState('1');
  const [verticalInput, setVerticalInput] = useState('1');
  const originalRows = response?.success
  ? formatChartData(response.parsed_array, {
      stitchDetails: response.stitch_details,
    })
  : [];

const originalHeight = originalRows.length;

const originalWidth = originalRows.reduce(
  (max, row) => Math.max(max, row.squares.length),
  0
);

const originalCellCount = originalRows.reduce(
  (total, row) => total + row.squares.length,
  0
);

const hasChart = originalCellCount > 0;

const chartWidth = originalWidth * horizontalRepeats;
const chartHeight = originalHeight * verticalRepeats;

const horizontalValid = isValidRepeat(horizontalInput);
const verticalValid = isValidRepeat(verticalInput);

const exceedsChartLimit =
  horizontalValid &&
  verticalValid &&
  originalCellCount *
    Number(horizontalInput) *
    Number(verticalInput) > MAX_CHART_CELLS;

  
const handleRepeatChange = (value, direction) => {
  const nextHorizontal =
    direction === 'horizontal' ? value : horizontalInput;

  const nextVertical =
    direction === 'vertical' ? value : verticalInput;

  setHorizontalInput(nextHorizontal);
  setVerticalInput(nextVertical);

  if (
    !isValidRepeat(nextHorizontal) ||
    !isValidRepeat(nextVertical)
  ) {
    return;
  }

  const horizontal = Number(nextHorizontal);
  const vertical = Number(nextVertical);

  if (
    originalCellCount * horizontal * vertical >
    MAX_CHART_CELLS
  ) {
    return;
  }

  setHorizontalRepeats(horizontal);
  setVerticalRepeats(vertical);
  setSelectedStitch(null);
};

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResponse(null);
    setSelectedStitch(null);

    try {
      const result = await fetch('http://localhost:8000/api/pattern', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instructions: patternInput,
        }),
      });

      if (!result.ok) {
        throw new Error('Failed to send pattern.');
      }

      const data = await result.json();

      if (data.success && Array.isArray(data.parsed_array)) {
        const newRows = formatChartData(data.parsed_array, {
          stitchDetails: data.stitch_details,
        });

        const newCellCount = newRows.reduce(
          (total, row) => total + row.squares.length,
          0
        );

        if (
          newCellCount * horizontalRepeats * verticalRepeats >
          MAX_CHART_CELLS
        ) {
          setHorizontalRepeats(1);
          setVerticalRepeats(1);
          setHorizontalInput('1');
          setVerticalInput('1');
        } else {
          setHorizontalInput(String(horizontalRepeats));
          setVerticalInput(String(verticalRepeats));
        }
      }

      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Mosaic Knitting Converter</h1>
      </header>

      <main className="app-main">
        <div className="workspace">
          <section className="workspace-panel">
            <h2>Pattern Editor</h2>

            <div className="pattern-input">
              <label htmlFor="pattern-text">
                Pattern Instructions
              </label>

              <textarea
                id="pattern-text"
                placeholder="Row 1: With Color A, k1, sl1, k1..."
                value={patternInput}
                onChange={(event) => setPatternInput(event.target.value)}
                rows={12}
              />
            </div>
            <button
              type="button"
              className="generate-button"
              onClick={handleGenerate}
              disabled={!patternInput.trim() || loading}
            >
              {loading ? 'Generating...' : 'Generate Chart'}
            </button>
          </section>

          <section className="workspace-panel preview-panel">
            <div className="chart-preview-header">
              <h2>Chart Preview</h2>

              {hasChart && (
                <span className="chart-dimensions" aria-live="polite">
                  {chartWidth} stitches × {chartHeight} chart rows
                </span>
              )}
            </div>

            <div className="chart-placeholder">
              {error ? (
                <p role="alert">{error}</p>
              ) : response?.success && Array.isArray(response.parsed_array) ? (
                <PatternChart
                  parsedArray={response.parsed_array}
                  stitchDetails={response.stitch_details}
                  colorA={colorA}
                  colorB={colorB}
                  selectedStitch={selectedStitch}
                  setSelectedStitch={setSelectedStitch}
                  horizontalRepeats={horizontalRepeats}
                  verticalRepeats={verticalRepeats}
                />
              ) : response && !response.success ? (
                <p role="alert">{response.instructions}</p>
              ) : response?.success ? (
                <p>Chart data is not available.</p>
              ) : loading ? (
                <p>Generating chart...</p>
              ) : (
                <p>Your generated chart will appear here.</p>
              )}
            </div>

            {response?.success && Array.isArray(response.parsed_array) && (
              <div className="stitch-details" aria-live="polite">
                <h3>Stitch Details</h3>

                {selectedStitch ? (
                  <div className="stitch-details-grid">
                    <p>
                      <strong>Row:</strong> {selectedStitch.row}
                    </p>
                    <p>
                      <strong>Stitch Position:</strong> {selectedStitch.position + 1}
                    </p>
                    <p>
                      <strong>Instruction:</strong>{' '}
                      {selectedStitch.stitch === 'knit'
                        ? 'Knit (k1)'
                        : selectedStitch.stitch === 'slip'
                          ? 'Slip (sl1)'
                          : 'Unknown'}
                    </p>
                    <p>
                      <strong>Stitch Color:</strong> Color {selectedStitch.color}
                    </p>
                  </div>
                ) : (
                  <p>Select a stitch on the chart to view its details.</p>
                )}
              </div>
            )}

            <div className="pattern-colors">
              <h3>Pattern Colors</h3>

              <div className="color-picker-group">
                <label htmlFor="color-a">Color A</label>
                <input
                  id="color-a"
                  type="color"
                  value={colorA}
                  onChange={(event) => setColorA(event.target.value)}
                />

                <label htmlFor="color-b">Color B</label>
                <input
                  id="color-b"
                  type="color"
                  value={colorB}
                  onChange={(event) => setColorB(event.target.value)}
                />
              </div>
            </div>
            
            <div className="pattern-repeats">
              <h3>Pattern Repeats</h3>

              <div className="repeat-input-group">
                <div className="repeat-input">
                  <label htmlFor="horizontal-repeats">
                    Horizontal Repeats
                  </label>

                  <input
                    id="horizontal-repeats"
                    type="number"
                    min="1"
                    max={MAX_REPEATS}
                    step="1"
                    value={horizontalInput}
                    disabled={!hasChart}
                    aria-invalid={!horizontalValid}
                    onChange={(event) =>
                      handleRepeatChange(event.target.value, 'horizontal')
                    }
                  />

                  {!horizontalValid && (
                    <span className="repeat-error">
                      Enter a whole number from 1 to {MAX_REPEATS}.
                    </span>
                  )}
                </div>

                <div className="repeat-input">
                  <label htmlFor="vertical-repeats">
                    Vertical Repeats
                  </label>

                  <input
                    id="vertical-repeats"
                    type="number"
                    min="1"
                    max={MAX_REPEATS}
                    step="1"
                    value={verticalInput}
                    disabled={!hasChart}
                    aria-invalid={!verticalValid}
                    onChange={(event) =>
                      handleRepeatChange(event.target.value, 'vertical')
                    }
                  />

                  {!verticalValid && (
                    <span className="repeat-error">
                      Enter a whole number from 1 to {MAX_REPEATS}.
                    </span>
                  )}
                </div>
              </div>

              {exceedsChartLimit && (
                <p className="repeat-error" role="alert">
                  Reduce the repeat counts. Repeated charts are limited
                  to {MAX_CHART_CELLS.toLocaleString()} cells.
                </p>
              )}

              {!hasChart && (
                <p className="repeat-hint">
                  Generate a chart to customize pattern repeats.
                </p>
              )}
            </div>

          </section>
        </div>
      </main>
    </div>
  );
}

export default App;