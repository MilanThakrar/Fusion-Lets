"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type Cell = string | { href: string; label: string };

export function RecordTable({
  columns,
  rows,
  empty = "No matching records.",
  caption,
}: {
  columns: string[];
  rows: Cell[][];
  empty?: string;
  caption?: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All records");
  const field = (caption ?? "records").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const textOf = (cell: Cell) => (typeof cell === "string" ? cell : cell.label);
  const options = useMemo(
    () => ["All records", ...new Set(rows.map((row) => textOf(row[0])).filter(Boolean))],
    [rows],
  );
  const visible = rows.filter((row) => {
    const text = row.map(textOf).join(" ").toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesFilter = filter === "All records" || textOf(row[0]) === filter;
    return matchesQuery && matchesFilter;
  });
  return (
    <div className="panel">
      {caption ? <h2>{caption}</h2> : null}
      <div className="filters">
        <label htmlFor={`${field}-search`}>
          Search records
          <input id={`${field}-search`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label htmlFor={`${field}-filter`}>
          Filter records
          <select id={`${field}-filter`} value={filter} onChange={(event) => setFilter(event.target.value)}>
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <p aria-live="polite">{visible.length} matching records</p>
      {visible.length === 0 ? (
        <p className="empty">{empty}</p>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td key={columns[cellIndex]} data-label={columns[cellIndex]}>
                    {typeof cell === "string" ? cell : <Link href={cell.href}>{cell.label}</Link>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
