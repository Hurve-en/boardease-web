export default function TableSkeletonRows({ columns, rows = 5 }: { columns: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, row) => (
        <tr className="page-skeleton-inline-row" key={row} aria-hidden="true">
          {Array.from({ length: columns }, (_, column) => (
            <td key={column}>
              <span
                className="tenant-skeleton-block page-skeleton-inline-block"
                style={{ width: column === 0 ? "76%" : column === columns - 1 ? "56%" : "64%" }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
