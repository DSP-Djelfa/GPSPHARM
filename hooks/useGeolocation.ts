
import { useState, useCallback } from 'react';
import { GeolocationState } from '../types';

export const useGeolocation = () => {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: false,
  });

  const getPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({ ...prev, error: "المتصفح لا يدعم تحديد الموقع" }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
          loading: false,
        });
      },
      (error) => {
        let msg = "خطأ غير معروف";
        switch (error.code) {
          case error.PERMISSION_DENIED: msg = "تم رفض إذن الوصول للموقع"; break;
          case error.POSITION_UNAVAILABLE: msg = "معلومات الموقع غير متاحة"; break;
          case error.TIMEOUT: msg = "انتهت مهلة الطلب"; break;
        }
        setState(prev => ({ ...prev, error: msg, loading: false }));
      }
    );
  }, []);

  return { ...state, getPosition };
};
