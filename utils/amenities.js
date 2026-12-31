// Shared "Features & amenities" vocabulary for project pages.
//
// Modelled on the Distress Deals project amenities: the backend stores
// `amenities` as a map of key -> true for the ticked presets below, plus
// `customAmenities` (free-text labels) for anything not in this list. The
// dashboard form and the public project page both read from here so labels
// and icons never drift apart.
//
// Keys are saved in the database: don't rename an existing key, only add new
// ones (renaming would silently untick it on every saved project).
import {
  MdPool, MdFitnessCenter, MdRoomService, MdSecurity, MdSmartToy, MdAcUnit,
  MdCheckroom, MdLocalParking, MdBed, MdMenuBook, MdHotTub, MdOutdoorGrill,
  MdPets, MdChildCare, MdWaves, MdGolfCourse, MdLocationCity, MdSpa, MdWifi,
  MdLocalLaundryService, MdPark, MdRestaurant, MdLocalHospital, MdAccessible,
  MdKitchen, MdBalcony, MdElevator, MdMosque, MdChair, MdBusinessCenter,
  MdGroups, MdVideocam, MdGavel, MdAtm, MdRouter, MdTv, MdPhoneInTalk,
  MdWindow, MdThermostat, MdBolt, MdInventory2, MdDelete, MdHandyman,
  MdCleaningServices, MdStorefront, MdBeachAccess, MdDirectionsRun,
  MdDirectionsBike, MdSportsTennis, MdTheaters, MdLocalCafe, MdSchool,
  MdShoppingCart, MdEvStation, MdCheckCircle, MdSportsSoccer, MdSolarPower,
  MdSailing, MdYard,
} from "react-icons/md";

export const AMENITIES = [
  // Recreation & family
  { key: "pool", label: "Swimming Pool", icon: MdPool },
  { key: "childrenPlay", label: "Kids Play Area", icon: MdChildCare },
  { key: "parks", label: "Parks & Green Spaces", icon: MdPark },
  { key: "lawnOrGarden", label: "Lawn or Garden", icon: MdYard },
  { key: "bbqArea", label: "Barbeque Area", icon: MdOutdoorGrill },
  { key: "beachAccess", label: "Beach Access", icon: MdBeachAccess },
  { key: "joggingTrack", label: "Jogging Track", icon: MdDirectionsRun },
  { key: "cyclingTrack", label: "Cycling Track", icon: MdDirectionsBike },
  { key: "sportsCourts", label: "Sports Courts", icon: MdSportsTennis },
  { key: "sportsField", label: "Sports Field", icon: MdSportsSoccer },
  { key: "cinema", label: "Outdoor Cinema", icon: MdTheaters },
  { key: "dayCareCenter", label: "Day Care Center", icon: MdChildCare },
  { key: "petsAllowed", label: "Pets Allowed", icon: MdPets },
  // Health & fitness
  { key: "gym", label: "Gymnasium", icon: MdFitnessCenter },
  { key: "spa", label: "Spa", icon: MdSpa },
  { key: "jacuzzi", label: "Jacuzzi", icon: MdHotTub },
  { key: "sauna", label: "Sauna", icon: MdThermostat },
  { key: "steamRoom", label: "Steam Room", icon: MdThermostat },
  { key: "healthCare", label: "Health Care Centre", icon: MdLocalHospital },
  { key: "facilitiesForDisabled", label: "Facilities for Disabled", icon: MdAccessible },
  // Community & retail
  { key: "retail", label: "Retail Outlets", icon: MdStorefront },
  { key: "restaurants", label: "Restaurants", icon: MdRestaurant },
  { key: "cafes", label: "Cafés", icon: MdLocalCafe },
  { key: "supermarket", label: "Supermarket", icon: MdShoppingCart },
  { key: "schools", label: "Schools Nearby", icon: MdSchool },
  { key: "mosque", label: "Mosque / Prayer Room", icon: MdMosque },
  { key: "marina", label: "Marina", icon: MdSailing },
  // Building
  { key: "concierge", label: "24 Hours Concierge", icon: MdRoomService },
  { key: "lobbyInBuilding", label: "Lobby in Building", icon: MdLocationCity },
  { key: "elevators", label: "Elevators", icon: MdElevator },
  { key: "coveredParking", label: "Covered Parking", icon: MdLocalParking },
  { key: "evCharging", label: "EV Charging", icon: MdEvStation },
  { key: "balconyOrTerrace", label: "Balcony or Terrace", icon: MdBalcony },
  { key: "receptionRoom", label: "Reception / Waiting Room", icon: MdChair },
  { key: "businessCenter", label: "Business Center", icon: MdBusinessCenter },
  { key: "conferenceRoom", label: "Conference Room", icon: MdGroups },
  { key: "sharedKitchen", label: "Shared Kitchen", icon: MdKitchen },
  { key: "laundryFacility", label: "Laundry Facility", icon: MdLocalLaundryService },
  { key: "storageAreas", label: "Storage Areas", icon: MdInventory2 },
  { key: "wasteDisposal", label: "Waste Disposal", icon: MdDelete },
  { key: "maintenanceStaff", label: "Maintenance Staff", icon: MdHandyman },
  { key: "cleaningServices", label: "Cleaning Services", icon: MdCleaningServices },
  // Security & technology
  { key: "security24h", label: "24/7 Security", icon: MdSecurity },
  { key: "cctvSecurity", label: "CCTV Security", icon: MdVideocam },
  { key: "smartHome", label: "Smart Home", icon: MdSmartToy },
  { key: "broadbandInternet", label: "High-Speed Internet", icon: MdWifi },
  { key: "fiberReady", label: "Fiber Optic Ready", icon: MdRouter },
  { key: "satelliteTV", label: "Satellite / Cable TV", icon: MdTv },
  { key: "intercom", label: "Intercom", icon: MdPhoneInTalk },
  { key: "solarPower", label: "Solar Power", icon: MdSolarPower },
  { key: "electricityBackup", label: "Electricity Backup", icon: MdBolt },
  // Home features
  { key: "centralAC", label: "Central Air-Conditioning", icon: MdAcUnit },
  { key: "builtInWardrobes", label: "Built-in Wardrobes", icon: MdCheckroom },
  { key: "maidRoom", label: "Maid's Room", icon: MdBed },
  { key: "studyRoom", label: "Study Room", icon: MdMenuBook },
  { key: "doubleGlazedWindows", label: "Double Glazed Windows", icon: MdWindow },
  // Views & ownership
  { key: "viewSea", label: "Sea View", icon: MdWaves },
  { key: "viewGolf", label: "Golf View", icon: MdGolfCourse },
  { key: "viewBurjKhalifa", label: "Burj Khalifa View", icon: MdLocationCity },
  { key: "freehold", label: "Freehold", icon: MdGavel },
  { key: "atmFacility", label: "ATM Facility", icon: MdAtm },
];

export const AMENITY_META = Object.fromEntries(
  AMENITIES.map((a) => [a.key, { label: a.label, icon: a.icon }])
);

// Grouped view for the dashboard tick-boxes.
export const AMENITY_GROUPS = [
  { title: "Recreation & Family", keys: ["pool", "childrenPlay", "parks", "lawnOrGarden", "bbqArea", "beachAccess", "joggingTrack", "cyclingTrack", "sportsCourts", "sportsField", "cinema", "dayCareCenter", "petsAllowed"] },
  { title: "Health & Fitness", keys: ["gym", "spa", "jacuzzi", "sauna", "steamRoom", "healthCare", "facilitiesForDisabled"] },
  { title: "Community & Retail", keys: ["retail", "restaurants", "cafes", "supermarket", "schools", "mosque", "marina"] },
  { title: "Building", keys: ["concierge", "lobbyInBuilding", "elevators", "coveredParking", "evCharging", "balconyOrTerrace", "receptionRoom", "businessCenter", "conferenceRoom", "sharedKitchen", "laundryFacility", "storageAreas", "wasteDisposal", "maintenanceStaff", "cleaningServices"] },
  { title: "Security & Technology", keys: ["security24h", "cctvSecurity", "smartHome", "broadbandInternet", "fiberReady", "satelliteTV", "intercom", "solarPower", "electricityBackup"] },
  { title: "Home Features", keys: ["centralAC", "builtInWardrobes", "maidRoom", "studyRoom", "doubleGlazedWindows"] },
  { title: "Views & Ownership", keys: ["viewSea", "viewGolf", "viewBurjKhalifa", "freehold", "atmFacility"] },
];

// Icon used for custom (free-text) amenities.
export const CUSTOM_AMENITY_ICON = MdCheckCircle;

// Turns a saved project into the list shown on the public page: ticked
// presets in vocabulary order, then custom labels. Returns [] when the
// project has none, so the page can fall back to its default list.
export function getProjectAmenities(project) {
  const map = project?.amenities && typeof project.amenities === "object" ? project.amenities : {};
  const presets = AMENITIES.filter((a) => map[a.key] === true).map((a) => ({
    key: a.key,
    label: a.label,
    icon: a.icon,
  }));
  const custom = (Array.isArray(project?.customAmenities) ? project.customAmenities : [])
    .map((label) => String(label || "").trim())
    .filter(Boolean)
    .map((label, i) => ({ key: `custom-${i}`, label, icon: CUSTOM_AMENITY_ICON }));
  return [...presets, ...custom];
}
