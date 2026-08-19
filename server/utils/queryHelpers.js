export const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const commaList = value => [...new Set(String(value || "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean))];
export const pagination = query => ({
  page: Math.max(1, Number.parseInt(query.page, 10) || 1),
  limit: Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 12)),
});
export const paginationData = (page, limit, total) => ({
  page, limit, total, pages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPreviousPage: page > 1,
});
