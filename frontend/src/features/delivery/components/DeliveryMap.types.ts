export interface DeliveryMapPoint {
  latitude: number;
  longitude: number;
}

export interface DeliveryMapStore
  extends DeliveryMapPoint {
  id?: string;
  label?: string;
}
