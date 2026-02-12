
import { Driver } from './types';

export const KG_TO_MON = 40;

// Preload 39 sample drivers as requested
export const DEFAULT_DRIVERS: Driver[] = Array.from({ length: 39 }).map((_, i) => ({
  id: `driver-${i + 1}`,
  name: `Driver ${i + 1}`,
  truckNumber: `TRK-${1000 + i}`,
  tareWeight: 1500 + (Math.floor(Math.random() * 500)),
  avatar: undefined
}));

export const INITIAL_SETTINGS = {
  pinEnabled: false,
  pin: '0000',
  isDarkMode: false,
  language: 'en' as const
};

export const BENGALI_LABELS = {
  calc: 'ক্যালকুলেটর',
  drivers: 'ড্রাইভার',
  history: 'ইতিহাস',
  setup: 'সেটআপ',
  gross: 'মোট ওজন (Gross)',
  tare: 'খালি ওজন (Tare)',
  net: 'নিট ওজন (Net)',
  mon: 'মণ (Mon)',
  save: 'সংরক্ষণ করুন',
  add_driver: 'ড্রাইভার যোগ করুন',
  search: 'অনুসন্ধান করুন',
  settings: 'সেটিংস',
  export: 'এক্সপোর্ট',
  print: 'প্রিন্ট',
  reset: 'রিসেট'
};
