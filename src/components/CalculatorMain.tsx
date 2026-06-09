/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  CategoryType,
  CLIENT_MATERIALS,
  RESALE_MATERIALS,
  RECORTE_OPTIONS,
  CalculationInput,
  CalculationResult,
  ThemeSettings
} from '../types';
import { calculateEstimate, formatCurrency } from '../utils';
import OrderOfServiceModal from './OrderOfServiceModal';
import {
  Maximize2,
  Minimize2,
  Sparkles,
  Scissors,
  CheckCircle,
  Truck,
  Plus,
  Minus,
  Settings,
  HelpCircle,
  FileText,
  User,
  Share2,
  CalendarCheck
} from 'lucide-react';

interface CalculatorMainProps {
  themeSettings: ThemeSettings;
  onSaveCalculation: (input: CalculationInput, result: CalculationResult) => void;
  // External triggers to reload values
  loadedInput?: CalculationInput;
}

// Initial defaults
const initialInput: CalculationInput = {
  category: 'cliente_final',
  width: 1.0,
  height: 1.0,
  materialId: CLIENT_MATERIALS[0].id,
  quantity: 1,
  bannerFinishing: false,
  weldOption: 'none',
  weldCustomMeters: 0,
  grommetOption: 'none',
  grommetCount: 0,
  weededAndMasked: false,
  recorteMode: 'dimensions',
  manualLinearMeters: 1.0,
  isSpecialOrder: false,
  clientName: '',
  jobDescription: '',
  deliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  paymentStatus: 'avista',
  employeeName: ''
};

export default function CalculatorMain({
  themeSettings,
  onSaveCalculation,
  loadedInput
}: CalculatorMainProps) {
  const [input, setInput] = useState<CalculationInput>(initialInput);
  const [result, setResult] = useState<CalculationResult>(() => calculateEstimate(initialInput));
  const [showWeldHelp, setShowWeldHelp] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isOSModalOpen, setIsOSModalOpen] = useState(false);

  // Sync loaded history calculation back into state
  useEffect(() => {
    if (loadedInput) {
      setInput(loadedInput);
    }
  }, [loadedInput]);

  // Re-calculate whenever input fields change
  useEffect(() => {
    const res = calculateEstimate(input);
    setResult(res);
  }, [input]);

  // Adjust materials if category changes to ensure we have a valid selection
  const handleCategoryChange = (newCategory: CategoryType) => {
    let defaultMaterial = '';
    if (newCategory === 'cliente_final') {
      defaultMaterial = CLIENT_MATERIALS[0].id;
    } else if (newCategory === 'revenda') {
      defaultMaterial = RESALE_MATERIALS[0].id;
    } else {
      defaultMaterial = RECORTE_OPTIONS[0].id;
    }

    setInput((prev) => ({
      ...prev,
      category: newCategory,
      materialId: defaultMaterial,
      // Reset some contradictory states but preserve widths/heights
      bannerFinishing: false,
      weldOption: 'none',
      grommetOption: 'none',
      weededAndMasked: false
    }));
  };

  const handleInputChange = <K extends keyof CalculationInput>(key: K, value: CalculationInput[K]) => {
    setInput((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // Dimension helpers & Presets
  const applyPreset = (w: number, h: number) => {
    setInput((prev) => ({
      ...prev,
      width: w,
      height: h,
      recorteMode: 'dimensions'
    }));
  };

  const adjustDimension = (field: 'width' | 'height', amount: number) => {
    setInput((prev) => {
      const val = prev[field];
      const newVal = Math.max(0.1, Number((val + amount).toFixed(2)));
      return {
        ...prev,
        [field]: newVal
      };
    });
  };

  // Preset sizes for Brazilian printing banner shops
  const dimensionPresets = [
    { label: '1.0x1.0m', w: 1.0, h: 1.0 },
    { label: '1.0x1.5m', w: 1.0, h: 1.5 },
    { label: '2.0x1.0m', w: 2.0, h: 1.0 },
    { label: '3.0x2.0m', w: 3.0, h: 2.0 },
    { label: 'A3 (30x42cm)', w: 0.30, h: 0.42 },
    { label: 'Fachada (4x1m)', w: 4.0, h: 1.0 },
  ];

  // Visual aspect ratio calculations for live canvas drawing
  const maxCanvasSize = 160; // max size in px
  const wider = input.width >= input.height;
  let drawWidth = maxCanvasSize;
  let drawHeight = maxCanvasSize;

  if (wider) {
    drawHeight = Math.max(30, Math.round((input.height / input.width) * maxCanvasSize));
  } else {
    drawWidth = Math.max(30, Math.round((input.width / input.height) * maxCanvasSize));
  }

  // Choose colors based on "Cores personalizáveis" and conditions
  const getAccentColorClass = () => {
    switch (themeSettings.primaryColor) {
      case 'sky': return 'text-sky-500 bg-sky-500 border-sky-500 hover:bg-sky-600 focus:ring-sky-500';
      case 'emerald': return 'text-emerald-600 bg-emerald-600 border-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500';
      case 'amber': return 'text-amber-500 bg-amber-500 border-amber-500 hover:bg-amber-600 focus:ring-amber-500';
      case 'rose': return 'text-rose-500 bg-rose-500 border-rose-500 hover:bg-rose-600 focus:ring-rose-500';
      case 'teal': return 'text-teal-600 bg-teal-600 border-teal-600 hover:bg-teal-700 focus:ring-teal-500';
      default: return 'text-indigo-600 bg-indigo-650 border-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500';
    }
  };

  const getPrimaryBgClass = () => {
    switch (themeSettings.primaryColor) {
      case 'sky': return 'bg-sky-500';
      case 'emerald': return 'bg-emerald-600';
      case 'amber': return 'bg-amber-500';
      case 'rose': return 'bg-rose-500';
      case 'teal': return 'bg-teal-600';
      default: return 'bg-indigo-600';
    }
  };

  const getLightAccentBgClass = () => {
    switch (themeSettings.primaryColor) {
      case 'sky': return 'bg-sky-50 text-sky-700 dark:bg-sky-950/30 dark:text-sky-400';
      case 'emerald': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400';
      case 'amber': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
      case 'rose': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
      case 'teal': return 'bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400';
      default: return 'bg-indigo-50 text-indigo-705 dark:bg-indigo-950/30 dark:text-indigo-400';
    }
  };

  // Determine pricing color based on limit threshold
  const getPriceColorClass = () => {
    if (themeSettings.enablePriceCondition) {
      if (result.totalWithQuantity >= themeSettings.thresholdPrice) {
        return themeSettings.colorAbove;
      } else {
        return themeSettings.colorBelow;
      }
    }
    // Default fallback based on theme
    switch (themeSettings.primaryColor) {
      case 'sky': return 'text-sky-600 dark:text-sky-450';
      case 'emerald': return 'text-emerald-650 dark:text-emerald-400';
      case 'amber': return 'text-amber-550 dark:text-amber-400';
      case 'rose': return 'text-rose-600 dark:text-rose-400';
      case 'teal': return 'text-teal-600 dark:text-teal-400';
      default: return 'text-indigo-650 dark:text-indigo-400';
    }
  };

  const getSelectedMaterialName = () => {
    if (input.category === 'cliente_final') {
      return CLIENT_MATERIALS.find(m => m.id === input.materialId)?.name || '';
    } else if (input.category === 'revenda') {
      return RESALE_MATERIALS.find(m => m.id === input.materialId)?.name || '';
    } else {
      return RECORTE_OPTIONS.find(m => m.id === input.materialId)?.name || '';
    }
  };

  const handleSave = () => {
    onSaveCalculation(input, result);
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:hidden">
      
      {/* LEFT SECTION: MAIN CONTROLS (8 COLS ON LARGE SCREEN) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* 1. Categorias Selection */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl p-5 shadow-sm">
          <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
            Categoria do Cliente
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'cliente_final', label: '👥 Cliente Final', description: 'Consumidor Comum' },
              { id: 'revenda', label: '🤝 Revenda', description: 'Parceiro/Gráfica' },
              { id: 'recorte', label: '✂️ Só Recorte', description: 'Vinil Plotter' }
            ].map((cat) => (
              <button
                id={`cat-btn-${cat.id}`}
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id as CategoryType)}
                className={`py-2.5 px-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  input.category === cat.id
                    ? `border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 shadow-sm ring-1 ring-indigo-500`
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-950'
                }`}
              >
                <span className="text-xs font-bold leading-none">{cat.label}</span>
                <span className="text-[9px] opacity-75">{cat.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Dimensões & Tamanhos (Com Aspect Ratio Preview integrável!) */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-indigo-500" />
              1. Configurar Tamanho & Medidas
            </h2>
            
            {input.category === 'recorte' && (
              <select
                id="recorte-mode-select"
                value={input.recorteMode}
                onChange={(e) => handleInputChange('recorteMode', e.target.value as any)}
                className="text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="dimensions">Calcular por Dimensões</option>
                <option value="manual_meters">Usar Metros Lineares Diretos</option>
              </select>
            )}
          </div>

          {/* Conditional Input UI: Dimensions vs manual linear meters */}
          {input.category === 'recorte' && input.recorteMode === 'manual_meters' ? (
            <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900 rounded-xl p-4 mb-4">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Comprimento total do vinil (Metros Lineares completos)
              </label>
              <div className="flex items-center gap-3">
                <button
                  id="dec-meters-btn"
                  type="button"
                  onClick={() => handleInputChange('manualLinearMeters', Math.max(0.1, Number((input.manualLinearMeters - 0.5).toFixed(1))))}
                  className="p-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                
                <div className="flex-1 relative">
                  <input
                    id="manual-linear-meters-input"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={input.manualLinearMeters}
                    onChange={(e) => handleInputChange('manualLinearMeters', Math.max(0.1, Number(e.target.value) || 0.1))}
                    className="block w-full text-center text-sm font-bold rounded-lg border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-2 focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-semibold">metros</span>
                </div>

                <button
                  id="inc-meters-btn"
                  type="button"
                  onClick={() => handleInputChange('manualLinearMeters', Number((input.manualLinearMeters + 0.5).toFixed(1)))}
                  className="p-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Sliders and direct inputs */}
              <div className="md:col-span-7 space-y-4">
                
                {/* LARGURA INPUT */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    <span>Largura (Horizontal)</span>
                    <span className="text-indigo-500">{input.width.toFixed(2)}m <span className="text-[10px] text-slate-400">({Math.round(input.width * 100)} cm)</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      id="dec-width-btn"
                      type="button"
                      onClick={() => adjustDimension('width', -0.1)}
                      title="Diminuir 10cm"
                      className="p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-450 hover:bg-slate-200 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    
                    <input
                      id="width-range-slider"
                      type="range"
                      min="0.1"
                      max="10.0"
                      step="0.05"
                      value={input.width}
                      onChange={(e) => handleInputChange('width', Number(e.target.value))}
                      className="flex-1 h-1.5 bg-slate-250 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />

                    <button
                      id="inc-width-btn"
                      type="button"
                      onClick={() => adjustDimension('width', 0.1)}
                      title="Aumentar 10cm"
                      className="p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-450 hover:bg-slate-200 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ALTURA INPUT */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    <span>Altura (Vertical)</span>
                    <span className="text-indigo-500">{input.height.toFixed(2)}m <span className="text-[10px] text-slate-400">({Math.round(input.height * 100)} cm)</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      id="dec-height-btn"
                      type="button"
                      onClick={() => adjustDimension('height', -0.1)}
                      title="Diminuir 10cm"
                      className="p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-450 hover:bg-slate-200 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    
                    <input
                      id="height-range-slider"
                      type="range"
                      min="0.1"
                      max="10.0"
                      step="0.05"
                      value={input.height}
                      onChange={(e) => handleInputChange('height', Number(e.target.value))}
                      className="flex-1 h-1.5 bg-slate-250 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />

                    <button
                      id="inc-height-btn"
                      type="button"
                      onClick={() => adjustDimension('height', 0.1)}
                      title="Aumentar 10cm"
                      className="p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-450 hover:bg-slate-200 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Preset badges */}
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 mb-1.5 uppercase hover:">
                    Dimensões Prontas de Lonas / Banners
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {dimensionPresets.map((preset) => (
                      <button
                        id={`preset-size-badge-${preset.label.replace(/\s+/g, '')}`}
                        key={preset.label}
                        type="button"
                        onClick={() => applyPreset(preset.w, preset.h)}
                        className="text-[10px] font-medium py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-indigo-400 text-slate-600 dark:text-slate-300 transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Graphical Canvas aspect preview (The "Craft" visual!) */}
              <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/45 p-4 rounded-xl border border-slate-105 dark:border-slate-805 h-full min-h-[150px]">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mb-2">PROPORÇÃO REAL DO PRODUTO</span>
                
                <div className="relative flex items-center justify-center w-full h-[140px]">
                  {/* Proportional box */}
                  <div
                    id="aspect-ratio-box-preview"
                    className="border-2 border-indigo-500 bg-indigo-500/10 dark:bg-indigo-400/5 rounded-lg shadow-inner flex flex-col items-center justify-center relative transition-all duration-300"
                    style={{
                      width: `${drawWidth}px`,
                      height: `${drawHeight}px`,
                    }}
                  >
                    {/* Measurement strings */}
                    <span className="absolute -bottom-5 text-[9px] font-semibold text-slate-600 dark:text-slate-400">
                      L: {input.width.toFixed(2)}m
                    </span>
                    <span className="absolute -right-14 text-[9px] font-semibold text-slate-600 dark:text-slate-400 rotate-90 origin-left ml-1 translate-y-3">
                      A: {input.height.toFixed(2)}m
                    </span>

                    {/* Area badge central */}
                    {input.category !== 'recorte' && (
                      <span className="text-[10px] text-indigo-705 dark:text-indigo-400 font-bold whitespace-nowrap bg-white dark:bg-slate-900 px-1 py-0.5 rounded shadow-sm">
                        {result.areaM2.toFixed(2)} m²
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Materiais Selection */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mb-3">
            <Scissors className="w-4 h-4 text-indigo-500" />
            2. Tipo de Material para Impressão
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Material dropdown selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5">
                Opções disponíveis ({input.category === 'cliente_final' ? 'Cliente Final' : input.category === 'revenda' ? 'Revenda' : 'Somente Recorte de Vinil'})
              </label>
              
              <select
                id="material-choice-select"
                value={input.materialId}
                onChange={(e) => handleInputChange('materialId', e.target.value)}
                className="w-full border border-slate-350 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
              >
                {input.category === 'cliente_final' &&
                  CLIENT_MATERIALS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — ({formatCurrency(m.pricePerM2 || 0)} / m²)
                    </option>
                  ))}
                
                {input.category === 'revenda' &&
                  RESALE_MATERIALS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — ({formatCurrency(m.pricePerM2 || 0)} / m²)
                    </option>
                  ))}
                
                {input.category === 'recorte' &&
                  RECORTE_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — ({formatCurrency(m.pricePerMeter || 0)} / m lin.)
                    </option>
                  ))}
              </select>
            </div>

            {/* Qtd and Notes */}
            <div>
              <label className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5">
                <span>Quantidade de Peças</span>
                <span className="text-indigo-500 font-bold">{input.quantity} un</span>
              </label>
              <div className="flex items-center gap-1">
                <button
                  id="dec-qty-btn"
                  type="button"
                  onClick={() => handleInputChange('quantity', Math.max(1, input.quantity - 1))}
                  className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-650 rounded-lg"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  id="qty-direct-input"
                  type="number"
                  min="1"
                  value={input.quantity}
                  onChange={(e) => handleInputChange('quantity', Math.max(1, Number(e.target.value) || 1))}
                  className="w-full border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-xl px-2 py-1 text-center font-bold text-xs text-slate-800 dark:text-slate-200"
                />
                <button
                  id="inc-qty-btn"
                  type="button"
                  onClick={() => handleInputChange('quantity', input.quantity + 1)}
                  className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-650 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Acabamento & Extras (Weld / Grommets / Double Recorte) */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mb-2">
            <Settings className="w-4 h-4 text-indigo-500" />
            3. Acabamento & Adicionais
          </h2>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-4">
            A solda linear reforça banners e o ilhós auxilia na instalação. Recorte inclui depilação.
          </p>

          {input.category === 'recorte' ? (
            /* Recorte Extras */
            <div className="bg-indigo-50/25 dark:bg-indigo-950/10 border border-indigo-150/50 dark:border-indigo-900/40 p-4 rounded-xl flex items-start gap-3">
              <input
                id="recorte-weeded-masked-checkbox"
                type="checkbox"
                checked={input.weededAndMasked}
                onChange={(e) => handleInputChange('weededAndMasked', e.target.checked)}
                className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
              <div>
                <label
                  htmlFor="recorte-weeded-masked-checkbox"
                  className="block text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  ✨ Depilado e Mascarado (+ Dobrar o Valor)
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-450 leading-relaxed mt-0.5">
                  Para adesivos complexos que exigem a depilação (retirar os retalhos internos) e aplicação da máscara de transferência para aplicação na superfície. 
                  Conforme condições: <span className="font-semibold text-indigo-600">dobrar o valor do linear m.</span>
                </p>
              </div>
            </div>
          ) : (
            /* CLIENT & RESALE EXTRAS */
            <div className="space-y-4">
              
              {/* Solda / Dobras */}
              <div className="border border-slate-100 dark:border-slate-900/60 rounded-xl p-3 bg-slate-50/40 dark:bg-slate-900/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    🔥 Solda Banner / Reforço (R$ 5,00 / metro)
                  </span>
                  <button
                    id="weld-help-toggle"
                    type="button"
                    onClick={() => setShowWeldHelp(!showWeldHelp)}
                    className="text-[10px] text-indigo-500 hover:underline flex items-center gap-0.5"
                  >
                    <HelpCircle className="w-3 h-3" /> Saber mais
                  </button>
                </div>

                {showWeldHelp && (
                  <p className="text-[10px] text-slate-500 dark:text-slate-450 bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 mb-2.5 leading-relaxed">
                    A solda linear é o processo térmico para fazer as dobras/bainhas nas laterais do banner onde os ilhoses serão rebitados. 
                    Calculados sobre a somas dos metros lineares das dobras solicitadas.
                  </p>
                )}

                <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5">
                  {[
                    { id: 'none', label: 'Nenhuma' },
                    { id: 'perimeter', label: 'Perímetro (4 lados)' },
                    { id: 'width_only', label: 'Apenas Largura' },
                    { id: 'height_only', label: 'Apenas Altura' },
                    { id: 'custom', label: 'Personalizado m.' }
                  ].map((opt) => (
                    <button
                      id={`weld-option-${opt.id}`}
                      key={opt.id}
                      type="button"
                      onClick={() => handleInputChange('weldOption', opt.id as any)}
                      className={`py-1.5 px-1.5 text-[10px] font-semibold rounded-lg border text-center transition-colors cursor-pointer ${
                        input.weldOption === opt.id
                          ? 'border-indigo-500 bg-indigo-50/20 text-indigo-705 dark:text-indigo-405'
                          : 'border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {input.weldOption === 'custom' && (
                  <div className="mt-2 flex items-center gap-2 bg-white dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800 max-w-sm animate-fadeIn">
                    <span className="text-[10px] text-slate-400 font-bold">Mts de Solda:</span>
                    <input
                      id="custom-weld-meters-input"
                      type="number"
                      step="0.5"
                      min="0"
                      value={input.weldCustomMeters}
                      onChange={(e) => handleInputChange('weldCustomMeters', Math.max(0, Number(e.target.value) || 0))}
                      className="border-none p-0 flex-1 text-xs text-right bg-transparent text-slate-800 dark:text-white font-bold focus:ring-0 focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-400">m</span>
                  </div>
                )}
              </div>

              {/* Ilhós */}
              <div className="border border-slate-100 dark:border-slate-900/60 rounded-xl p-3 bg-slate-50/40 dark:bg-slate-900/20">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  🔘 Ilhós para Fixação (R$ 1,00 / unidade)
                </span>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5 mb-2">
                  {[
                    { id: 'none', label: 'Nenhum' },
                    { id: 'corners', label: '4 Cantos' },
                    { id: 'spaced_30', label: 'A cada 30cm' },
                    { id: 'spaced_50', label: 'A cada 50cm' },
                    { id: 'manual', label: 'Manualmente' }
                  ].map((opt) => (
                    <button
                      id={`grommet-option-${opt.id}`}
                      key={opt.id}
                      type="button"
                      onClick={() => handleInputChange('grommetOption', opt.id as any)}
                      className={`py-1.5 px-1.5 text-[10px] font-semibold rounded-lg border text-center transition-colors cursor-pointer ${
                        input.grommetOption === opt.id
                          ? 'border-indigo-500 bg-indigo-50/20 text-indigo-705 dark:text-indigo-405'
                          : 'border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {input.grommetOption === 'manual' && (
                  <div className="mt-2 flex items-center gap-2 bg-white dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800 max-w-sm animate-fadeIn">
                    <span className="text-[10px] text-slate-400 font-bold">Qtde de Ilhós:</span>
                    <input
                      id="manual-grommet-count-input"
                      type="number"
                      min="0"
                      value={input.grommetCount}
                      onChange={(e) => handleInputChange('grommetCount', Math.max(0, parseInt(e.target.value) || 0))}
                      className="border-none p-0 flex-1 text-xs text-right bg-transparent text-slate-800 dark:text-white font-bold focus:ring-0 focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-400">unids</span>
                  </div>
                )}
              </div>

              {/* Banner acabamento flat (Banner mais R$10,00 acabamento - APENAS Cliente Final) */}
              {input.category === 'cliente_final' && (
                <div className="flex items-start gap-2.5 p-3.5 bg-amber-50/30 dark:bg-amber-950/15 border border-amber-200/55 dark:border-amber-900/30 rounded-xl">
                  <input
                    id="banner-finishing-checkbox"
                    type="checkbox"
                    checked={input.bannerFinishing}
                    onChange={(e) => handleInputChange('bannerFinishing', e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                  <div>
                    <label
                      htmlFor="banner-finishing-checkbox"
                      className="block text-xs font-bold text-slate-850 dark:text-slate-100 cursor-pointer"
                    >
                      🪵 Estrutura de Banner completo (+ R$ 10,00 acabamento)
                    </label>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Adiciona bastões de madeira (redondo), pontas de borracha e cordão estirante pronto para pendurar na parede.
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* 5. Dados do Cliente & Identificação */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mb-3">
            <FileText className="w-4 h-4 text-indigo-500" />
            4. Dados do Pedido (Identificação)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5">
                Nome do Cliente / Empresa
              </label>
              <div className="relative">
                <User className="absolute w-4 h-4 text-slate-400 left-3 top-2.5" />
                <input
                  id="client-name-input"
                  type="text"
                  value={input.clientName}
                  onChange={(e) => handleInputChange('clientName', e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                  placeholder="Nome Fantasia / Cliente"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5">
                Nome do Funcionário / Atendente
              </label>
              <div className="relative">
                <User className="absolute w-4 h-4 text-indigo-500/80 left-3 top-2.5" />
                <input
                  id="employee-name-input"
                  type="text"
                  value={input.employeeName}
                  onChange={(e) => handleInputChange('employeeName', e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                  placeholder="Nome do atendente"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5">
                Descrição do Trabalho / Observação
              </label>
              <input
                id="job-desc-input"
                type="text"
                value={input.jobDescription}
                onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                placeholder="Ex: Fachada de loja, Adesivos de parede"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5 flex items-center gap-1">
                📅 Data de Entrega do Serviço
              </label>
              <input
                id="delivery-date-input"
                type="date"
                value={input.deliveryDate}
                onChange={(e) => handleInputChange('deliveryDate', e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-450 mb-1.5">
                💳 Condição de Pagamento (OS)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="pay-status-avista-btn"
                  type="button"
                  onClick={() => handleInputChange('paymentStatus', 'avista')}
                  className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                    input.paymentStatus === 'avista'
                      ? 'border-indigo-500 bg-indigo-50/20 text-indigo-700 dark:text-indigo-400 ring-1 ring-indigo-505 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  À Vista (100%)
                </button>
                <button
                  id="pay-status-50-btn"
                  type="button"
                  onClick={() => handleInputChange('paymentStatus', '50_percent')}
                  className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                    input.paymentStatus === '50_percent'
                      ? 'border-indigo-500 bg-indigo-50/20 text-indigo-700 dark:text-indigo-400 ring-1 ring-indigo-505 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  Sinal 50% / 50% Entrega
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT SECTION: ESTIMATE SUMMARY & DETAILS (5 COLS ON LARGE SCREEN) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Live Calculation Preview Card */}
        <div className="bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-805 rounded-2xl shadow-md p-6 relative overflow-hidden">
          
          {/* Header design elements */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -translate-y-12 translate-x-12" />
          
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Demonstrativo de Custos
          </h3>
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 tracking-tight truncate max-w-xs">
              {getSelectedMaterialName() || 'Material não definido'}
            </h2>
          </div>

          {/* Breakdown lists */}
          <div className="space-y-3.5 border-t border-b border-slate-100 dark:border-slate-800/80 py-4 mb-5">
            
            {/* Base price row */}
            <div className="flex justify-between items-center text-xs text-slate-650 dark:text-slate-300">
              <span>Valor Base ({input.category === 'recorte' ? 'Metro linear' : 'm²'})</span>
              <div className="text-right">
                <span className="font-semibold">{formatCurrency(result.basePrice)}</span>
                <span className="block text-[10px] text-slate-400">
                  {input.category === 'recorte' 
                    ? `${result.linearMeters.toFixed(2)}m ` 
                    : `${result.areaM2.toFixed(2)}m² `
                  } 
                  {input.weededAndMasked && '(Depilado)'}
                </span>
              </div>
            </div>

            {/* Extras for printing only */}
            {input.category !== 'recorte' && (
              <>
                {/* Weld price row */}
                {result.weldPrice > 0 && (
                  <div className="flex justify-between items-center text-xs text-slate-650 dark:text-slate-300 animate-fadeIn">
                    <span>Soldas / Dobras Realizadas</span>
                    <div className="text-right">
                      <span className="font-semibold">{formatCurrency(result.weldPrice)}</span>
                      <span className="block text-[10px] text-slate-400">{result.weldMeters.toFixed(2)} metros lineares</span>
                    </div>
                  </div>
                )}

                {/* Grommet price row */}
                {result.grommetCount > 0 && (
                  <div className="flex justify-between items-center text-xs text-slate-650 dark:text-slate-300 animate-fadeIn">
                    <span>Ilhóses de fixação</span>
                    <div className="text-right">
                      <span className="font-semibold">{formatCurrency(result.grommetPrice)}</span>
                      <span className="block text-[10px] text-slate-400">{result.grommetCount} ilhós(es)</span>
                    </div>
                  </div>
                )}

                {/* Banner stick and cord finishing row */}
                {result.bannerFinishingPrice > 0 && (
                  <div className="flex justify-between items-center text-xs text-slate-650 dark:text-slate-300 animate-fadeIn">
                    <span>Kit Madeira, Ponteira e Cordão (Banner)</span>
                    <div className="text-right">
                      <span className="font-semibold">{formatCurrency(result.bannerFinishingPrice)}</span>
                      <span className="block text-[10px] text-slate-400">Pronto p/ Instalação</span>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Singular unit total */}
            <div className="flex justify-between items-center text-xs text-slate-500 pt-1.5 border-t border-dashed border-slate-100 dark:border-slate-800">
              <span>Subtotal Unitário</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">{formatCurrency(result.totalSingle)}</span>
            </div>

            {/* Quantity total multiplier */}
            {input.quantity > 1 && (
              <div className="flex justify-between items-center text-xs text-slate-500 animate-fadeIn">
                <span>Multiplicador por Lote</span>
                <span className="font-bold text-indigo-500">x {input.quantity} peças</span>
              </div>
            )}
          </div>

          {/* Delivery & Dedlining Requirements (up to 2 business days for specials!) */}
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 mb-6 space-y-3">
            <div className="flex items-start gap-2">
              <Truck className={`w-4 h-4 mt-0.5 ${input.isSpecialOrder ? 'text-amber-500' : 'text-slate-400'}`} />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-250">
                    Prazo de Fabricação
                  </span>
                  
                  {/* Special order toggle right inside */}
                  <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-slate-500">
                    <input
                      id="is-special-order-checkbox"
                      type="checkbox"
                      checked={input.isSpecialOrder}
                      onChange={(e) => handleInputChange('isSpecialOrder', e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-3 h-3 cursor-pointer"
                    />
                    📅 Pedido Especial
                  </label>
                </div>

                <p className="text-[11px] font-semibold text-slate-650 dark:text-slate-350 mt-1">
                  {input.isSpecialOrder 
                    ? '🚚 ATÉ DOIS DIAS ÚTEIS!' 
                    : '📅 Padrão: 4 dias úteis'
                  }
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5 leading-normal">
                  {input.isSpecialOrder 
                    ? 'Opção prioritária garantindo a entrega dentro de até dois dias úteis para pedidos especiais em lona/adesivo.'
                    : 'Prazo normal da fila de produção de comunicação visual.'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* TOTAL FINAL PRICE */}
          <div className="flex justify-between items-baseline mb-6">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
              Valor Total
            </span>
            <div className="text-right">
              <h1 id="total-price-display" className={`text-3xl font-extrabold tracking-tight transition-all duration-300 ${getPriceColorClass()}`}>
                {formatCurrency(result.totalWithQuantity)}
              </h1>
              {themeSettings.enablePriceCondition && (
                <span className="text-[9px] text-slate-400 block mt-0.5">
                  Limite Orçamentário configurado em {formatCurrency(themeSettings.thresholdPrice)}
                </span>
              )}
            </div>
          </div>

          {/* ACTION BUTTON TO SAVE IN HISTORY */}
          <div className="space-y-2.5">
            <button
              id="save-calculation-btn"
              type="button"
              onClick={handleSave}
              className={`w-full py-3 px-4 rounded-xl text-white font-bold text-xs shadow-md shadow-indigo-500/10 cursor-pointer transition-all active:scale-98 flex items-center justify-center gap-2 ${getPrimaryBgClass()}`}
            >
              <CalendarCheck className="w-4 h-4" />
              Salvar Orçamento no Histórico
            </button>
            
            <button
              id="open-os-modal-btn"
              type="button"
              onClick={() => setIsOSModalOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-705 dark:text-slate-350 font-extrabold text-xs cursor-pointer transition-all active:scale-98 flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-indigo-500" />
              📄 Gerar Ordem de Serviço (PDF)
            </button>
          </div>

        </div>

      </div>

      </div>

      {isOSModalOpen && (
        <OrderOfServiceModal
          input={input}
          result={result}
          onClose={() => setIsOSModalOpen(false)}
        />
      )}
    </>
  );
}
