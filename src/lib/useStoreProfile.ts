'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface StoreProfile {
  brandName: string;
  tagline: string;
  announcementBar: string;
  ceoName: string;
  seniorManagerName: string;
  contactPerson: string;
  phonePrimary: string;
  phoneSecondary: string;
  supportEmail: string;
  businessHours: string;
  hqTitle: string;
  hqAddress: string;
  warehouseTitle: string;
  warehouseAddress: string;
  manifestoEyebrow: string;
  manifestoTitle: string;
  manifestoBody: string;
}

export const FALLBACK_STORE_PROFILE: StoreProfile = {
  brandName: 'VastraVita',
  tagline:
    'Modern Indian apparel crafted for everyday comfort and timeless style — rooted in textile expertise since 2011.',
  announcementBar: 'Complimentary Pan-India Shipping Above ₹999 · Code WELCOME10',
  ceoName: 'Manoj Kumar Gupta',
  seniorManagerName: 'Vishal Gupta',
  contactPerson: 'Vishal Gupta',
  phonePrimary: '+91 9478607971',
  phoneSecondary: '+91 9888863063',
  supportEmail: 'concierge@vastravita.in',
  businessHours: 'Monday – Saturday, 10:00 AM – 7:00 PM IST',
  hqTitle: 'VastraVita Head Office (Punjab)',
  hqAddress: 'Aman Enclave, Near Swimming Pool, Meharban, Ludhiana, Punjab — 141007, India',
  warehouseTitle: 'VastraVita Fulfillment Warehouse (UP)',
  warehouseAddress: 'Bardahiya Market, Khalilabad, Sant Kabir Nagar, Uttar Pradesh — 272175, India',
  manifestoEyebrow: 'House of VastraVita · Since 2011',
  manifestoTitle: 'Modern Craft, Rooted Since 2011',
  manifestoBody:
    'Rooted in over a decade of Indian textile craftsmanship since 2011, every VastraVita piece pairs breathable organic cottons, pure linens, and soft brushed wools with tailored precision.',
};

export function useStoreProfile(initialProfile?: StoreProfile) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { data } = useQuery({
    queryKey: ['public-store-profile'],
    queryFn: async () => {
      const res = await api.get<{ data: StoreProfile }>('/pricing/store-profile');
      return res.data.data;
    },
    initialData: initialProfile,
    staleTime: 60_000,
    enabled: hydrated,
  });

  if (initialProfile) {
    return data ?? initialProfile;
  }

  return hydrated && data ? data : FALLBACK_STORE_PROFILE;
}
