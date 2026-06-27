import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

export function SortButton({ field, sort, direction, onSort, children }) {
  const active = sort === field;
  const Icon = !active ? ChevronsUpDown : direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <button className={`sort-button ${active ? "active" : ""}`} onClick={() => onSort(field)}>
      {children}
      <Icon size={14} />
    </button>
  );
}
