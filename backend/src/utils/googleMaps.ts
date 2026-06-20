type MapPlaceInput = {
  lat?: number;
  lng?: number;
  address?: string;
  placeName?: string;
};

function hasCoordinates(input: MapPlaceInput): input is MapPlaceInput & { lat: number; lng: number } {
  return typeof input.lat === "number" && Number.isFinite(input.lat) && typeof input.lng === "number" && Number.isFinite(input.lng);
}

export function buildStaticMapUrl(input: MapPlaceInput): string | undefined {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey || !hasCoordinates(input)) return undefined;

  const params = new URLSearchParams({
    center: `${input.lat},${input.lng}`,
    zoom: "17",
    size: "960x540",
    scale: "2",
    maptype: "roadmap",
    markers: `color:green|label:B|${input.lat},${input.lng}`,
    key: apiKey,
  });

  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}

export function buildStreetViewUrl(input: MapPlaceInput): string | undefined {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey || !hasCoordinates(input)) return undefined;

  const params = new URLSearchParams({
    size: "960x540",
    location: `${input.lat},${input.lng}`,
    fov: "80",
    heading: "0",
    pitch: "0",
    key: apiKey,
  });

  return `https://maps.googleapis.com/maps/api/streetview?${params.toString()}`;
}

export function buildBestMapImageUrl(input: MapPlaceInput): string | undefined {
  return buildStreetViewUrl(input) ?? buildStaticMapUrl(input);
}
