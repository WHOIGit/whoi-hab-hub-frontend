// eslint-disable-next-line no-undef
const API_URL = import.meta.env.VITE_API_URL;

// the API call for the IFCB Bins a saved map view covers. The bookmark id
// stands in for its date range, species, agreement and bounding box filters,
// so the URL needs nothing else
export function bookmarkDataUrl(bookmarkId) {
  return `${API_URL}api/v2/ifcb-bins/?bookmark=${bookmarkId}`;
}

// the map itself, as a link to hand to someone else
export function bookmarkMapUrl(bookmarkId) {
  return `${window.location.protocol}//${window.location.hostname}/bookmark/${bookmarkId}/`;
}
