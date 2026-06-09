/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ThemeSettings } from '../types';
import { Sliders, Palette, Zap, Sparkles } from 'lucide-react';

interface ThemeCustomizerProps {
  settings: ThemeSettings;
  onChange: (newSettings: ThemeSettings) => void;
}

export default function ThemeCustomizer({ settings, onChange }: ThemeCustomizerProps) {
  const updateSetting = <K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) => {
    onChange({
      ...settings,
      [key]: value
    });
  };

  const accentColors: { id: ThemeSettings['primaryColor']; name: string; bgClass: string }[] = [
    { id: 'indigo', name: 'Índigo', bgClass: 'bg-indigo-600' },
    { id: 'sky', name: 'Céu (Ciano)', bgClass: 'bg-sky-500' },
    { id: 'emerald', name: 'Esmeralda', bgClass: 'bg-emerald-600' },
    { id: 'amber', name: 'Âmbar (UV)', bgClass: 'bg-amber-500' },
    { id: 'rose', name: 'Laser Rose', bgClass: 'bg-rose-500' },
    { id: 'teal', name: 'Turquesa', bgClass: 'bg-teal-600' },
  ];

  const belowColorOptions: { id: ThemeSettings['colorBelow']; name: string; bg: string }[] = [
    { id: 'text-emerald-500', name: 'Verde Esmeralda', bg: 'bg-emerald-500' },
    { id: 'text-teal-500', name: 'Azul Turquesa', bg: 'bg-teal-500' },
    { id: 'text-blue-500', name: 'Azul', bg: 'bg-blue-500' },
    { id: 'text-indigo-500', name: 'Índigo', bg: 'bg-indigo-500' },
  ];

  const aboveColorOptions: { id: ThemeSettings['colorAbove']; name: string; bg: string }[] = [
    { id: 'text-rose-500', name: 'Rosa Vibrante', bg: 'bg-rose-500' },
    { id: 'text-amber-500', name: 'Laranja Âmbar', bg: 'bg-amber-500' },
    { id: 'text-red-500', name: 'Vermelho Crítico', bg: 'bg-red-500' },
    { id: 'text-orange-500', name: 'Laranja', bg: 'bg-orange-500' },
  ];

  return (
    <div id="theme-customizer" className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-800 pb-3">
        <Palette className="w-5 h-5 text-indigo-500" />
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
          Aparência e Cores do Sistema
        </h2>
      </div>

      {/* 1. Theme and Light/Dark Mode */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            Modo de Visualização
          </label>
          <div className="grid grid-cols-2 gap-2 bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-lg">
            <button
              id="bg-mode-light"
              type="button"
              onClick={() => updateSetting('mode', 'light')}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-all ${
                settings.mode === 'light'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              ☀️ Claro
            </button>
            <button
              id="bg-mode-dark"
              type="button"
              onClick={() => updateSetting('mode', 'dark')}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-all ${
                settings.mode === 'dark'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              🌙 Escuro
            </button>
          </div>
        </div>

        {/* 2. Primary Color Select */}
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            Cor de Destaque da Marca
          </label>
          <div className="flex flex-wrap gap-2">
            {accentColors.map((color) => {
              const isSelected = settings.primaryColor === color.id;
              return (
                <button
                  id={`accent-color-${color.id}`}
                  key={color.id}
                  type="button"
                  onClick={() => updateSetting('primaryColor', color.id)}
                  title={color.name}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${color.bgClass} ${
                    isSelected ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900 scale-110' : 'opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  {isSelected && <span className="text-white text-[10px]">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Color Conditions "condições de cores personalizáveis" */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Alerta por Condição de Cor
            </span>
            <input
              id="enable-price-condition"
              type="checkbox"
              checked={settings.enablePriceCondition}
              onChange={(e) => updateSetting('enablePriceCondition', e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700 cursor-pointer"
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
            Altera automaticamente a cor de destaque do preço total com base em um limite de orçamento.
          </p>

          {settings.enablePriceCondition && (
            <div className="space-y-3 bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-900 animate-fadeIn">
              {/* Threshold input */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 dark:text-slate-550 mb-1">
                  Valor Limite (R$)
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <span className="text-slate-500 text-xs">R$</span>
                  </div>
                  <input
                    id="threshold-price-input"
                    type="number"
                    value={settings.thresholdPrice}
                    onChange={(e) => updateSetting('thresholdPrice', Number(e.target.value) || 0)}
                    className="block w-full pl-8 pr-2.5 py-1 text-xs rounded-md bg-slate-55 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="150"
                  />
                </div>
              </div>

              {/* Color Below */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Cor ABAIXO do Limite (Econômico)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {belowColorOptions.map((opt) => (
                    <button
                      id={`below-color-opt-${opt.id}`}
                      key={opt.id}
                      type="button"
                      onClick={() => updateSetting('colorBelow', opt.id)}
                      title={opt.name}
                      className={`h-6 rounded-md flex items-center justify-center transition-all ${opt.bg} ${
                        settings.colorBelow === opt.id ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-950 scale-105' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      {settings.colorBelow === opt.id && <span className="text-white text-[9px]">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Above */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Cor ACIMA do Limite (Premium)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {aboveColorOptions.map((opt) => (
                    <button
                      id={`above-color-opt-${opt.id}`}
                      key={opt.id}
                      type="button"
                      onClick={() => updateSetting('colorAbove', opt.id)}
                      title={opt.name}
                      className={`h-6 rounded-md flex items-center justify-center transition-all ${opt.bg} ${
                        settings.colorAbove === opt.id ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-950 scale-105' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      {settings.colorAbove === opt.id && <span className="text-white text-[9px]">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
