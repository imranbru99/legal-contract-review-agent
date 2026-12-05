import { panel } from "./ui";

export function BarList({
  title,
  description,
  rows,
}: {
  title: string;
  description: string;
  rows: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  const summary = rows.map((row) => `${row.label} ${row.value}`).join(", ");
  const height = Math.max(rows.length, 1) * 36;

  return (
    <figure className={`${panel} p-4`}>
      <figcaption>
        <h2 className="font-serif text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </figcaption>
      <svg role="img" aria-label={`${title}. ${summary}`} viewBox={`0 0 360 ${height}`} className="mt-4 w-full text-ink">
        {rows.map((row, index) => {
          const width = (row.value / max) * 180;
          const y = index * 36;
          return (
            <g key={row.label}>
              <text x="0" y={y + 18} fill="currentColor" fontSize="13">
                {row.label}
              </text>
              <rect x="120" y={y + 6} width={row.value > 0 ? Math.max(width, 4) : 0} height="16" rx="3" fill="#1e4a38" />
              <text x={128 + (row.value > 0 ? Math.max(width, 4) : 0)} y={y + 18} fill="currentColor" fontSize="13">
                {row.value}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="mt-4 w-full text-sm">
        <caption className="sr-only">{title} counts</caption>
        <thead>
          <tr className="text-left text-muted">
            <th className="py-1 font-medium">Label</th>
            <th className="py-1 font-medium">Count</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-line">
              <td className="py-1 capitalize">{row.label}</td>
              <td className="py-1">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
