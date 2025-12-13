import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  MapPin, 
  Locate, 
  Search, 
  Navigation2, 
  Loader2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Import Leaflet CSS
import "leaflet/dist/leaflet.css";

// Fix for default marker icon
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom marker icon
const customIcon = new L.Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface LocationPickerProps {
  onLocationSelect: (location: {
    lat: number;
    lng: number;
    address?: string;
  }) => void;
  initialLocation?: { lat: number; lng: number };
}

// Component to handle map clicks
const MapClickHandler = ({ 
  onLocationChange 
}: { 
  onLocationChange: (lat: number, lng: number) => void 
}) => {
  useMapEvents({
    click: (e) => {
      onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

// Component to recenter map
const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
};

const LocationPicker = ({ onLocationSelect, initialLocation }: LocationPickerProps) => {
  const { toast } = useToast();
  
  // Default to Anand, Gujarat
  const defaultLocation = { lat: 22.5645, lng: 72.9289 };
  
  const [position, setPosition] = useState<{ lat: number; lng: number }>(
    initialLocation || defaultLocation
  );
  const [address, setAddress] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [locationConfirmed, setLocationConfirmed] = useState(false);

  // Reverse geocode to get address from coordinates
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        {
          headers: {
            "Accept-Language": "en",
          },
        }
      );
      const data = await response.json();
      if (data.display_name) {
        setAddress(data.display_name);
        return data.display_name;
      }
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
    }
    return "";
  };

  // Search location by name
  const searchLocation = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      // Add Gujarat, India to search for better local results
      const query = searchQuery.toLowerCase().includes("gujarat") 
        ? searchQuery 
        : `${searchQuery}, Gujarat, India`;
        
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
        {
          headers: {
            "Accept-Language": "en",
          },
        }
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const newLat = parseFloat(lat);
        const newLng = parseFloat(lon);
        setPosition({ lat: newLat, lng: newLng });
        setAddress(display_name);
        setLocationConfirmed(false);
        toast({
          title: "Location Found",
          description: display_name.substring(0, 50) + "...",
        });
      } else {
        toast({
          title: "Location Not Found",
          description: "Try a different search term",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Search Failed",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Get current GPS location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "GPS Not Supported",
        description: "Your browser doesn't support GPS location",
        variant: "destructive",
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setPosition({ lat: latitude, lng: longitude });
        await reverseGeocode(latitude, longitude);
        setLocationConfirmed(false);
        setIsLocating(false);
        toast({
          title: "Location Detected",
          description: "Your GPS location has been captured",
        });
      },
      (error) => {
        setIsLocating(false);
        let message = "Could not get your location";
        if (error.code === error.PERMISSION_DENIED) {
          message = "Location permission denied. Please enable GPS.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "Location information unavailable";
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timed out";
        }
        toast({
          title: "GPS Error",
          description: message,
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Handle map click
  const handleMapClick = async (lat: number, lng: number) => {
    setPosition({ lat, lng });
    setLocationConfirmed(false);
    await reverseGeocode(lat, lng);
  };

  // Confirm location
  const confirmLocation = () => {
    setLocationConfirmed(true);
    onLocationSelect({
      lat: position.lat,
      lng: position.lng,
      address: address,
    });
    toast({
      title: "Location Confirmed",
      description: "Property location has been set",
    });
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search location (e.g., Tarapur, Anand)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && searchLocation()}
            className="h-11 pl-10 rounded-xl"
          />
        </div>
        <Button 
          type="button"
          onClick={searchLocation}
          disabled={isSearching}
          variant="outline"
          className="h-11 px-4"
        >
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Search"
          )}
        </Button>
        <Button
          type="button"
          onClick={getCurrentLocation}
          disabled={isLocating}
          className="h-11 px-4 bg-primary"
        >
          {isLocating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Locate className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">GPS</span>
            </>
          )}
        </Button>
      </div>

      {/* Map Container */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-border shadow-lg">
        <div className="h-[300px] md:h-[400px]">
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={14}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[position.lat, position.lng]} icon={customIcon} />
            <MapClickHandler onLocationChange={handleMapClick} />
            <RecenterMap lat={position.lat} lng={position.lng} />
          </MapContainer>
        </div>

        {/* Map Overlay Instructions */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-2 shadow-md flex items-center gap-2 text-sm">
          <Navigation2 className="h-4 w-4 text-primary" />
          <span className="text-muted-foreground">Click on map to pin location</span>
        </div>
      </div>

      {/* Location Details */}
      <div className="bg-muted/50 rounded-xl p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground mb-1">Selected Location</p>
            <p className="text-sm leading-relaxed break-words">
              {address || "Click on map or use GPS to select location"}
            </p>
          </div>
        </div>

        {/* Coordinates */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="bg-background rounded-lg px-3 py-2">
            <span className="text-muted-foreground">Lat: </span>
            <span className="font-mono font-medium">{position.lat.toFixed(6)}</span>
          </div>
          <div className="bg-background rounded-lg px-3 py-2">
            <span className="text-muted-foreground">Lng: </span>
            <span className="font-mono font-medium">{position.lng.toFixed(6)}</span>
          </div>
        </div>

        {/* Confirm Button */}
        <Button 
          type="button"
          onClick={confirmLocation}
          className={`w-full h-11 transition-all ${
            locationConfirmed 
              ? 'bg-emerald-500 hover:bg-emerald-600' 
              : 'bg-primary hover:bg-primary/90'
          }`}
        >
          {locationConfirmed ? (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Location Confirmed
            </>
          ) : (
            <>
              <MapPin className="h-4 w-4 mr-2" />
              Confirm This Location
            </>
          )}
        </Button>
      </div>

      {/* Help Text */}
      <p className="text-xs text-muted-foreground flex items-start gap-2">
        <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
        Accurate location helps buyers find your property easily. You can search by village name, use GPS, or click directly on the map.
      </p>
    </div>
  );
};

export default LocationPicker;

