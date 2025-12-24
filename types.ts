
export interface Pharmacist {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  latitude: number | null;
  longitude: number | null;
  pharmacyName: string;
  timestamp: number;
}

export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}
