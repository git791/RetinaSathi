/**
 * DataTable — NetraMitra UI Component
 *
 * Generic accessible table for clinical data.
 * - Semantic HTML table structure
 * - Keyboard accessible
 * - No excessive decoration
 * - Supports loading skeleton rows
 *
 * For full sorting/filtering, extend per-page as needed.
 */
import React from 'react';
import { SkeletonTableRow } from './LoadingState';

export interface Column<T> {
  key: string;
  header: string;
  /** Render cell content. Return undefined to render raw field value. */
  render?: (row: T, index: number) => React.ReactNode;
  /** Optional header className */
  headerClassName?: string;
  /** Optional cell className */
  cellClassName?: string;
  /** aria-sort if this column is sortable */
  sortable?: boolean;
}

interface DataTableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  /** Row key extractor */
  getRowKey: (row: T, index: number) => string;
  isLoading?: boolean;
  /** Number of skeleton rows to show when loading */
  skeletonRows?: number;
  caption?: string;
  className?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T extends object>({
  columns,
  data,
  getRowKey,
  isLoading = false,
  skeletonRows = 5,
  caption,
  className = '',
  onRowClick,
}: DataTableProps<T>) {
  return (
    <div
      className={['overflow-x-auto rounded-[12px] border border-[#D9E2EC]', className].filter(Boolean).join(' ')}
      role="region"
      aria-label={caption ?? 'Data table'}
      tabIndex={0}
    >
      <table className="w-full border-collapse text-sm">
        {caption && (
          <caption className="sr-only">{caption}</caption>
        )}
        <thead>
          <tr className="border-b border-[#D9E2EC] bg-[#F7FAFC]">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={[
                  'px-4 py-3 text-left text-xs font-semibold text-[#52606D] uppercase tracking-wide whitespace-nowrap',
                  col.headerClassName ?? '',
                ].filter(Boolean).join(' ')}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: skeletonRows }).map((_, i) => (
              <SkeletonTableRow key={i} cols={columns.length} />
            ))
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-sm text-[#7B8794]"
              >
                No records found.
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={getRowKey(row, rowIndex)}
                className={[
                  'border-b border-[#D9E2EC] last:border-0',
                  'transition-colors duration-100',
                  onRowClick
                    ? 'cursor-pointer hover:bg-[#F7FAFC] focus-within:bg-[#F7FAFC]'
                    : 'hover:bg-[#FAFCFE]',
                ].filter(Boolean).join(' ')}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                role={onRowClick ? 'button' : undefined}
                aria-label={onRowClick ? `View screening ${getRowKey(row, rowIndex)}` : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={[
                      'px-4 py-3 text-[#102A43] whitespace-nowrap',
                      col.cellClassName ?? '',
                    ].filter(Boolean).join(' ')}
                  >
                    {col.render
                      ? col.render(row, rowIndex)
                      : String((row as Record<string, unknown>)[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
