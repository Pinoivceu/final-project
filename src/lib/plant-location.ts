export function getCoordinatePairError(lat: string, lng: string) {
  const hasLatitude = lat.trim() !== ""
  const hasLongitude = lng.trim() !== ""

  if (hasLatitude !== hasLongitude) {
    return "Isi latitude dan longitude, atau kosongkan keduanya."
  }
  if (!hasLatitude) return null

  const latitude = Number(lat)
  const longitude = Number(lng)
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return "Koordinat tidak valid. Latitude -90 sampai 90; longitude -180 sampai 180."
  }

  return null
}
