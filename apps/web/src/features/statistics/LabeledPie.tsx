interface CategorySlice {
  label: string;
  start: number;
  end: number;
  color: string;
}

function characterWidth(character: string): number {
  const code = character.codePointAt(0)!;
  return code >= 0x1100 && (code <= 0x11ff || code >= 0x2e80 && code <= 0x9fff || code >= 0xac00 && code <= 0xd7af || code >= 0xf900 && code <= 0xfaff || code >= 0x1f300) ? 2 : 1;
}

function wrapLabel(label: string): string[] {
  const lines: string[] = [];
  let line = '';
  let width = 0;
  for (const word of label.match(/\S+\s*|\s+/gu) ?? []) {
    const wordWidth = Array.from(word).reduce((total, character) => total + characterWidth(character), 0);
    if (line && width + wordWidth > 11) {
      lines.push(line);
      line = '';
      width = 0;
    }
    for (const character of word) {
      const glyphWidth = characterWidth(character);
      if (line && width + glyphWidth > 11) {
        lines.push(line);
        line = '';
        width = 0;
      }
      line += character;
      width += glyphWidth;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function LabeledPie({ slices, background }: { slices: CategorySlice[]; background: string }) {
  const external = slices.filter(slice => !(slice.end - slice.start >= 50 && Array.from(slice.label).length <= 12));
  const candidates = [0, ...external.flatMap(slice => {
    const midpoint = (slice.start + slice.end) / 200 * 2 * Math.PI - Math.PI / 2;
    return [Math.PI / 2 - midpoint + 0.00001, Math.PI / 2 - midpoint - 0.00001];
  })];
  const score = (rotation: number) => {
    const sides = [0, 0];
    for (const slice of external) {
      const angle = (slice.start + slice.end) / 200 * 2 * Math.PI - Math.PI / 2 + rotation;
      sides[Math.cos(angle) < 0 ? 0 : 1]! += Math.max(18, wrapLabel(slice.label).length * 13 + 5);
    }
    return Math.abs(sides[0]! - sides[1]!);
  };
  const rotation = candidates.reduce((best, candidate) => score(candidate) < score(best) ? candidate : best, 0);
  const labels = slices.map((slice, index) => {
    const middle = (slice.start + slice.end) / 2;
    const angle = middle / 100 * 2 * Math.PI - Math.PI / 2 + rotation;
    return {
      ...slice, index, angle,
      inline: slice.end - slice.start >= 50 && Array.from(slice.label).length <= 12,
      side: Math.cos(angle) < 0 ? 'left' : 'right',
      lines: wrapLabel(slice.label),
    };
  });
  const lanes = (['left', 'right'] as const).map(side => {
    let nextY = 12;
    const items = labels.filter(label => !label.inline && label.side === side)
      .sort((a, b) => Math.sin(a.angle) - Math.sin(b.angle))
      .map(label => {
        const y = nextY;
        nextY += Math.max(18, label.lines.length * 13 + 5);
        return { ...label, y };
      });
    return { side, items, height: nextY };
  });
  const height = Math.max(150, ...lanes.map(lane => lane.height));
  const centerY = height / 2;
  return <div className="statistics-pie-labeled" aria-hidden="true" style={{ aspectRatio: `280 / ${height}` }}>
    <div className="statistics-pie" style={{ background, top: `${(centerY - 60) / height * 100}%`, transform: `rotate(${rotation}rad)` }} />
    <svg viewBox={`0 0 280 ${height}`} className="statistics-pie-overlay">
      {labels.filter(label => label.inline).map(label => {
        const radius = label.end - label.start > 99.9 ? 0 : 28;
        return <text key={label.index} data-slice-label className="statistics-pie-inline"
          x={140 + Math.cos(label.angle) * radius} y={centerY + Math.sin(label.angle) * radius}
          textAnchor="middle" dominantBaseline="middle">{label.label}</text>;
      })}
      {lanes.flatMap(lane => lane.items.map(label => {
        const labelY = label.y + (height - lane.height) / 2;
        const left = lane.side === 'left';
        const x = 140 + Math.cos(label.angle) * 60;
        const y = centerY + Math.sin(label.angle) * 60;
        const elbow = left ? 78 : 202;
        const end = left ? 73 : 207;
        return <g key={label.index} data-slice-lane={lane.side}>
          <polyline data-slice-leader style={{ stroke: label.color }} points={`${x},${y} ${elbow},${y} ${end},${labelY - 4}`} />
          <circle cx={end} cy={labelY - 4} r="2" style={{ fill: label.color }} />
          <text data-slice-label x={left ? 70 : 210} y={labelY} textAnchor={left ? 'end' : 'start'} className="statistics-pie-outside">
            {label.lines.map((line, lineIndex) => <tspan key={lineIndex} x={left ? 70 : 210} dy={lineIndex === 0 ? 0 : 13}>{line}</tspan>)}
          </text>
        </g>;
      }))}
    </svg>
  </div>;
}
