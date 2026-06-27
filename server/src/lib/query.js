const validDirs = new Set(["asc", "desc"]);

export function buildSort(sort, direction, allowed, fallback) {
  const col = allowed[sort] || allowed[fallback];
  const dir = validDirs.has(direction?.toLowerCase())
    ? direction.toUpperCase()
    : "ASC";
  return `${col} ${dir}`;
}

export function parsePage(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return { page, limit, offset: (page - 1) * limit };
}
