
export default function StitchDetails({ selectedStitch }) {
  return (
    <div className="stitch-details" aria-live="polite">
      <h3>Stitch Details</h3>

      {selectedStitch ? (
        <div className="stitch-details-grid">
          <p>
            <strong>Row:</strong> {selectedStitch.row}
          </p>

          <p>
            <strong>Stitch Position:</strong>{' '}
            {selectedStitch.position + 1}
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
  );
}