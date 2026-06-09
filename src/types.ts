/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CategoryType = 'cliente_final' | 'revenda' | 'recorte';

export interface MaterialOption {
  id: string;
  name: string;
  pricePerM2?: number; // for m2 pricing
  pricePerMeter?: number; // for linear meter pricing
  category: CategoryType;
}

// Cliente Final materials
export const CLIENT_MATERIALS: MaterialOption[] = [
  { id: 'lona', name: 'Lona', pricePerM2: 50.00, category: 'cliente_final' },
  { id: 'adesivo', name: 'Adesivo', pricePerM2: 50.00, category: 'cliente_final' },
  { id: 'transparente', name: 'Adesivo Transparente', pricePerM2: 50.00, category: 'cliente_final' },
  { id: 'citru', name: 'Citru (Perfurado)', pricePerM2: 60.00, category: 'cliente_final' },
  { id: 'lona_back', name: 'Lona Backlight', pricePerM2: 60.00, category: 'cliente_final' },
  { id: 'recorte', name: 'Impressão com Recorte', pricePerM2: 60.00, category: 'cliente_final' },
];

// Revenda materials
export const RESALE_MATERIALS: MaterialOption[] = [
  { id: 'adesivo_brilho', name: 'Adesivo Brilho', pricePerM2: 35.00, category: 'revenda' },
  { id: 'lona_rev', name: 'Lona', pricePerM2: 35.00, category: 'revenda' },
  { id: 'adesivo_fosco', name: 'Adesivo Fosco', pricePerM2: 45.00, category: 'revenda' },
  { id: 'lona_back_rev', name: 'Lona Backlight', pricePerM2: 45.00, category: 'revenda' },
  { id: 'citru_rev', name: 'Citru (Perfurado)', pricePerM2: 45.00, category: 'revenda' },
  { id: 'recorte_rev', name: 'Impressão com Recorte', pricePerM2: 45.00, category: 'revenda' },
];

// Recorte details
export const RECORTE_OPTIONS: MaterialOption[] = [
  { id: 'vinil_50', name: 'Vinil 50cm (Bobina de 50cm)', pricePerMeter: 16.00, category: 'recorte' },
  { id: 'vinil_60', name: 'Vinil 60cm (Bobina de 60cm)', pricePerMeter: 24.00, category: 'recorte' },
];

export interface ThemeSettings {
  primaryColor: 'indigo' | 'sky' | 'emerald' | 'amber' | 'rose' | 'teal';
  mode: 'light' | 'dark';
  // Price threshold colors "condições de cores personalizáveis"
  enablePriceCondition: boolean;
  thresholdPrice: number;
  colorBelow: 'text-emerald-500' | 'text-teal-500' | 'text-blue-500' | 'text-indigo-500';
  colorAbove: 'text-rose-500' | 'text-amber-500' | 'text-red-500' | 'text-orange-500';
}

export interface CalculationInput {
  category: CategoryType;
  width: number; // in meters (if applicable)
  height: number; // in meters (if applicable)
  materialId: string;
  quantity: number;
  
  // Finishings for Cliente Final & Revenda
  bannerFinishing: boolean; // Banner acabamento: + R$10.00 per unit (only for Cliente final we apply this if selected)
  weldOption: 'none' | 'perimeter' | 'width_only' | 'height_only' | 'custom';
  weldCustomMeters: number;
  grommetOption: 'none' | 'manual' | 'spaced_30' | 'spaced_50' | 'corners';
  grommetCount: number;
  
  // Finishings for Recorte
  weededAndMasked: boolean; // Depilado e mascarado (double price)
  recorteMode: 'dimensions' | 'manual_meters';
  manualLinearMeters: number;

  // Custom Delivery Option
  isSpecialOrder: boolean;
  clientName: string;
  jobDescription: string;
  
  // New OS Specific options
  deliveryDate: string; // Target delivery date
  paymentStatus: 'avista' | '50_percent'; // Payment status selection
  employeeName: string; // Employee who processed the OS
}

export interface CalculationResult {
  basePrice: number;
  areaM2: number;
  linearMeters: number;
  weldPrice: number;
  weldMeters: number;
  grommetPrice: number;
  grommetCount: number;
  bannerFinishingPrice: number;
  isDoublePriceApplied: boolean; // Recorte
  totalSingle: number;
  totalWithQuantity: number;
  deliveryDays: number;
  formattedDelivery: string;
}

export interface SavedCalculation {
  id: string;
  timestamp: number;
  title: string; // clientName - jobDesc or auto-generated
  input: CalculationInput;
  result: CalculationResult;
}
