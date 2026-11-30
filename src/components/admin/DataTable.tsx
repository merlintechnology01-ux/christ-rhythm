import type { ReactNode } from "react";

export interface DataTableColumn<T> {
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
  className?: string;
}

interface DataTableProps<T extends object> {
  columns: DataTableColumn<T>[];
  data: T[];
  keyField: keyof T;
}

export default function DataTable<T extends object>({
  columns,
  data,
  keyField,
}: DataTableProps<T>) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((column, index) => (
              <th
                key={index}
                className={`px-4 py-3 font-semibold text-slate-700 ${
                  column.className ?? ""
                }`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {data.length > 0 ? (
            data.map((row) => (
              <tr
                key={String(row[keyField])}
                className="transition-colors hover:bg-slate-50"
              >
                {columns.map((column, index) => {
                  const cellContent =
                    typeof column.accessor === "function"
                      ? column.accessor(row)
                      : (row[column.accessor] as ReactNode);

                  return (
                    <td
                      key={index}
                      className={`px-4 py-4 text-slate-700 ${
                        column.className ?? ""
                      }`}
                    >
                      {cellContent}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="px-4 py-10 text-center text-slate-500"
              >
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
