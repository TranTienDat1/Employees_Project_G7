import "./Charts.css";

const palette = ["#2f6f73", "#d45d3d", "#7b61a8", "#c49a36", "#4f7fb8", "#6b8e4e"];

export function BarChart({ data, valueKey = "value", labelKey = "label" }) {
  const max = Math.max(...data.map((item) => Number(item[valueKey]) || 0), 1);

  return (
    <div className="chart-box">
      {data.map((item, index) => {
        const value = Number(item[valueKey]) || 0;
        return (
          <div className="bar-row" key={`${item[labelKey]}-${index}`}>
            <span className="bar-label">{item[labelKey]}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${Math.max((value / max) * 100, 3)}%`,
                  background: palette[index % palette.length],
                }}
              />
            </div>
            <span className="bar-value">{value}</span>
          </div>
        );
      })}
    </div>
  );
}

export function LineChart({ data, valueKey = "value", labelKey = "label" }) {
  const width = 520;
  const height = 220;
  const padding = 28;
  const values = data.map((item) => Number(item[valueKey]) || 0);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const points = data.map((item, index) => {
    const x =
      data.length === 1
        ? width / 2
        : padding + (index * (width - padding * 2)) / (data.length - 1);
    const y =
      height - padding - ((Number(item[valueKey]) - min) / range) * (height - padding * 2);
    return { x, y, label: item[labelKey], value: item[valueKey] };
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

  return (
    <div className="chart-box line-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" className="line-chart">
        <path className="axis-line" d={`M ${padding} ${height - padding} H ${width - padding}`} />
        <path className="axis-line" d={`M ${padding} ${padding} V ${height - padding}`} />
        <path className="trend-line" d={path || ""} />
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle className="trend-dot" cx={point.x} cy={point.y} r="4" />
            <text className="line-label" x={point.x} y={height - 8} textAnchor="middle">
              {String(point.label).slice(0, 7)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function PieChart({ data, valueKey = "value", labelKey = "label" }) {
  const total = data.reduce((sum, item) => sum + (Number(item[valueKey]) || 0), 0) || 1;
  let offset = 25;

  return (
    <div className="pie-chart-layout">
      <svg viewBox="0 0 42 42" className="pie-chart" role="img">
        {data.map((item, index) => {
          const value = Number(item[valueKey]) || 0;
          const dash = (value / total) * 100;
          const slice = (
            <circle
              key={`${item[labelKey]}-${index}`}
              r="15.915"
              cx="21"
              cy="21"
              fill="transparent"
              stroke={palette[index % palette.length]}
              strokeWidth="8"
              strokeDasharray={`${dash} ${100 - dash}`}
              strokeDashoffset={offset}
            />
          );
          offset -= dash;
          return slice;
        })}
      </svg>
      <div className="chart-legend">
        {data.map((item, index) => (
          <div className="legend-item" key={`${item[labelKey]}-${index}`}>
            <span className="legend-swatch" style={{ background: palette[index % palette.length] }} />
            <span>{item[labelKey]}</span>
            <strong>{item[valueKey]}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
