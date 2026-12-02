export type OccurrenceType = 'accident' | 'infrastructure' | 'traffic' | 'other';
export type VehicleType = 'car' | 'motorcycle' | 'bicycle' | 'pedestrian' | 'other';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  vehicle_type: VehicleType | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Occurrence {
  id: string;
  user_id: string | null;
  type: OccurrenceType;
  description: string | null;
  latitude: number;
  longitude: number;
  neighborhood: string | null;
  created_at: string;
  expires_at: string;
}

export interface UserSettings {
  id: string;
  font_size: 'small' | 'medium' | 'large' | null;
  alert_volume: number | null;
  notifications_enabled: boolean | null;
  updated_at: string | null;
}

export interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  created_at: string;
}
