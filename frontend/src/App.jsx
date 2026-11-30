import { useState } from 'react';
import './App.css';
import { formatChartData } from './utils/formatChartData';
import PatternEditor from './components/PatternEditor';
import ChartPreview from './components/ChartPreview';
import ChartSettings from './components/ChartSettings';
import { DEFAULT_PALETTE } from './constants/colorPalettes';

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

function App() {
  const [patternInput, setPatternInput] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Custom colors for the knitting chart
  const [colorA, setColorA] = useState(DEFAULT_PALETTE.colorA);
  const [colorB, setColorB] = useState(DEFAULT_PALETTE.colorB);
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
          <PatternEditor
            patternInput={patternInput}
            setPatternInput={setPatternInput}
            handleGenerate={handleGenerate}
            loading={loading}
          />

          <ChartPreview
            response={response}
            error={error}
            loading={loading}
            hasChart={hasChart}
            chartWidth={chartWidth}
            chartHeight={chartHeight}
            colorA={colorA}
            colorB={colorB}
            selectedStitch={selectedStitch}
            setSelectedStitch={setSelectedStitch}
            horizontalRepeats={horizontalRepeats}
            verticalRepeats={verticalRepeats}
          />

          <ChartSettings
            colorA={colorA}
            colorB={colorB}
            setColorA={setColorA}
            setColorB={setColorB}
            horizontalInput={horizontalInput}
            verticalInput={verticalInput}
            horizontalValid={horizontalValid}
            verticalValid={verticalValid}
            hasChart={hasChart}
            exceedsChartLimit={exceedsChartLimit}
            handleRepeatChange={handleRepeatChange}
            maxRepeats={MAX_REPEATS}
            maxChartCells={MAX_CHART_CELLS}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
