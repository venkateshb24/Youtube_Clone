export function formatCount(value = 0) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return `${value}`;
}

export function formatRelativeDate(dateValue) {
  const date = new Date(dateValue);
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (hours < 24) {
    return `${Math.max(hours, 1)}h ago`;
  }
  if (days < 30) {
    return `${days}d ago`;
  }

  return date.toLocaleDateString();
}

export function normalizeStorageUrl(value) {
  if (!value) {
    return null;
  }
  return value.startsWith('http') ? value : `http://localhost:5000${value}`;
}
