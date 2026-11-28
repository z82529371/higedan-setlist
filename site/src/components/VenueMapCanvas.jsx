import { TourVan3D, TourAirplane3D } from "./map/TourVehicles.jsx";
import { VenueExplorerMap } from "./map/VenueExplorerMap.jsx";
import { JourneyRouteMap } from "./map/JourneyRouteMap.jsx";

export { TourVan3D, TourAirplane3D, VenueExplorerMap, JourneyRouteMap };

/**
 * Thin mode-dispatcher preserved for backwards-compatible callers.
 * Prefer importing VenueExplorerMap or JourneyRouteMap directly.
 */
export function VenueMapCanvas({ mode = "venues", ...props }) {
  if (mode === "journey") {
    return <JourneyRouteMap {...props} />;
  }
  return <VenueExplorerMap {...props} />;
}

export default VenueMapCanvas;
