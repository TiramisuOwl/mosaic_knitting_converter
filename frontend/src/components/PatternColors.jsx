
import { COLOR_PALETTES } from '../constants/colorPalettes';

export default function PatternColors({
  colorA,
  colorB,
  setColorA,
  setColorB,
}) {
  const selectedPalette = COLOR_PALETTES.find(
    (palette) =>
      palette.colorA.toLowerCase() === colorA.toLowerCase() &&
      palette.colorB.toLowerCase() === colorB.toLowerCase()
  );

  const handlePaletteSelect = (palette) => {
    setColorA(palette.colorA);
    setColorB(palette.colorB);
  };

  const handleSwapColors = () => {
    setColorA(colorB);
    setColorB(colorA);
  };

  return (
    <div className="pattern-colors">
      <h3>Pattern Colors</h3>

      <div className="palette-header">
        <h4>Preset Palettes</h4>

        <span className="active-palette-name">
          {selectedPalette?.name || 'Custom'}
        </span>
      </div>

      <div className="palette-grid">
        {COLOR_PALETTES.map((palette) => {
          const isSelected = selectedPalette?.id === palette.id;

          return (
            <button
              key={palette.id}
              type="button"
              className={`palette-option ${isSelected ? 'active' : ''}`}
              onClick={() => handlePaletteSelect(palette)}
              aria-label={`${palette.name} palette`}
              aria-pressed={isSelected}
            >
              <span className="palette-swatches">
                <span
                  className="palette-swatch"
                  style={{ backgroundColor: palette.colorA }}
                />

                <span
                  className="palette-swatch"
                  style={{ backgroundColor: palette.colorB }}
                />
              </span>

              <span className="palette-name">
                {palette.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="custom-colors">
        <h4>Custom Colors</h4>

        <div className="color-picker-group">
          <div className="color-picker">
            <label htmlFor="color-a">Color A</label>

            <input
              id="color-a"
              type="color"
              value={colorA}
              onChange={(event) => setColorA(event.target.value)}
            />
          </div>

          <div className="color-picker">
            <label htmlFor="color-b">Color B</label>

            <input
              id="color-b"
              type="color"
              value={colorB}
              onChange={(event) => setColorB(event.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="swap-colors-button"
          onClick={handleSwapColors}
        >
          Swap Colors
        </button>
      </div>
    </div>
  );
}
