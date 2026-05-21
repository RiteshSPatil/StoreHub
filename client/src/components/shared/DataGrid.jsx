import { useState } from 'react';

// Reusable table component with sorting
export default function DataGrid({ columns, rows, onRowAction }) {
  const [sortConfig, setSortConfig] = useState({ field: null, direction: 'ASC' });

  function handleSortToggle(field) {
    setSortConfig((prev) => ({
      field,
      direction: prev.field === field && prev.direction === 'ASC' ? 'DESC' : 'ASC',
    }));
  }

  // Client-side sorting
  const sortedRows = [...(rows || [])].sort((a, b) => {
    if (!sortConfig.field) return 0;
    const valA = a[sortConfig.field] ?? '';
    const valB = b[sortConfig.field] ?? '';

    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortConfig.direction === 'ASC' ? valA - valB : valB - valA;
    }

    const strA = String(valA).toLowerCase();
    const strB = String(valB).toLowerCase();
    if (strA < strB) return sortConfig.direction === 'ASC' ? -1 : 1;
    if (strA > strB) return sortConfig.direction === 'ASC' ? 1 : -1;
    return 0;
  });

  function renderSortIcon(field) {
    if (sortConfig.field !== field) return '⇅';
    return sortConfig.direction === 'ASC' ? '↑' : '↓';
  }

  return (
    <div className="data-grid-wrapper">
      <table className="data-grid" id="data-grid-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && handleSortToggle(col.key)}
                className={col.sortable !== false ? 'sortable-header' : ''}
                id={`th-${col.key}`}
              >
                <span className="header-label">{col.label}</span>
                {col.sortable !== false && (
                  <span className="sort-indicator">{renderSortIcon(col.key)}</span>
                )}
              </th>
            ))}
            {onRowAction && <th className="action-column">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (onRowAction ? 1 : 0)}
                className="empty-state"
              >
                No data available.
              </td>
            </tr>
          ) : (
            sortedRows.map((row, idx) => (
              <tr key={row.id || idx} className="data-row">
                {columns.map((col) => (
                  <td key={col.key} id={`cell-${idx}-${col.key}`}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                  </td>
                ))}
                {onRowAction && (
                  <td className="action-cell">
                    {onRowAction(row)}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
