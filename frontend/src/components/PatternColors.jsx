
export default function PatternColors({
  colorA,
  colorB,
  setColorA,
  setColorB,
}) {
  return (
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
  );
}
