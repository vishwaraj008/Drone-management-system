// Geo utilities for missions and reports

// Calculate distance (Haversine formula in km)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // in km
}

// Estimate coverage area (rectangle approximation for now)
function estimateCoverageArea(polygonCoords) {
  // polygonCoords = [[lng, lat], [lng, lat], ...]
  if (!polygonCoords || polygonCoords.length < 3) return 0;

  let minLat = 90,
    maxLat = -90,
    minLng = 180,
    maxLng = -180;

  polygonCoords.forEach(([lng, lat]) => {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  });

  // Approx bounding box area (km²)
  const height = calculateDistance(minLat, minLng, maxLat, minLng);
  const width = calculateDistance(minLat, minLng, minLat, maxLng);

  return height * width;
}

module.exports = { calculateDistance, estimateCoverageArea };
