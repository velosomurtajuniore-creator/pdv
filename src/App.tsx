/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ThemeSettings, SavedCalculation, CalculationInput, CalculationResult } from './types';
import { CLIENT_MATERIALS, RESALE_MATERIALS, RECORTE_OPTIONS } from './types';
import ThemeCustomizer from './components/ThemeCustomizer';
import HistoryPanel from './components/HistoryPanel';
import CalculatorMain from './components/CalculatorMain';
import { Sparkles, Printer, CheckCircle, Clock, VolumeX } from 'lucide-react';

const LOCAL_STORAGE_HISTORY_KEY = 'visual_calc_history_v1';
const LOCAL_STORAGE_THEME_KEY = 'visual_calc_theme_v1';

const defaultThemeSettings: ThemeSettings = {
  primaryColor: 'indigo',
  mode: 'light',
  enablePriceCondition: true,
  thresholdPrice: 150,
  colorBelow: 'text-emerald-500',
  colorAbove: 'text-rose-500'
};

export default function App() {
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(defaultThemeSettings);
  const [history, setHistory] = useState<SavedCalculation[]>([]);
  const [loadedInputForCalc, setLoadedInputForCalc] = useState<CalculationInput | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize and load historical calculations & theme setting at startup
  useEffect(() => {
    try {
      const persistedTheme = localStorage.getItem(LOCAL_STORAGE_THEME_KEY);
      if (persistedTheme) {
        setThemeSettings(JSON.parse(persistedTheme));
      }

      const persistedHistory = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
      if (persistedHistory) {
        setHistory(JSON.parse(persistedHistory));
      }
    } catch (e) {
      console.error('Error reading from localStorage', e);
    }
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleThemeChange = (newSettings: ThemeSettings) => {
    setThemeSettings(newSettings);
    localStorage.setItem(LOCAL_STORAGE_THEME_KEY, JSON.stringify(newSettings));
  };

  // Add calculation quote to persistent local history
  const handleSaveCalculation = (input: CalculationInput, result: CalculationResult) => {
    let materialName = '';
    if (input.category === 'cliente_final') {
      materialName = CLIENT_MATERIALS.find(m => m.id === input.materialId)?.name || 'Lona';
    } else if (input.category === 'revenda') {
      materialName = RESALE_MATERIALS.find(m => m.id === input.materialId)?.name || 'Material Resiliência';
    } else {
      materialName = RECORTE_OPTIONS.find(m => m.id === input.materialId)?.name || 'Vinil Recorte';
    }

    const title = `${materialName}`;

    const newSaved: SavedCalculation = {
      id: Math.random().toString(36).substring(2, 11),
      timestamp: Date.now(),
      title,
      input,
      result
    };

    const updatedHistory = [newSaved, ...history];
    setHistory(updatedHistory);
    localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(updatedHistory));
    
    triggerToast(
      input.clientName 
        ? `Orçamento para ${input.clientName} salvo no histórico!` 
        : 'Orçamento de trabalho salvo no histórico!'
    );
  };

  const handleDeleteCalculation = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(updatedHistory));
    triggerToast('Orçamento excluído com sucesso.');
  };

  const handleClearHistory = () => {
    if (window.confirm('Deseja realmente limpar toda a lista do histórico local? Esta ação é irreversível.')) {
      setHistory([]);
      localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify([]));
      triggerToast('Todo o histórico foi apagado.');
    }
  };

  // Pre-load past calculation values to edit
  const handleLoadCalculation = (item: SavedCalculation) => {
    setLoadedInputForCalc(item.input);
    triggerToast('Cálculo carregado na área de edição!');
    // Smooth scroll back to calculation layout
    const area = document.getElementById('calculator-main-view');
    if (area) {
      area.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Get Primary Color Classes for borders & backgrounds
  const getBrandAccentBorders = () => {
    switch (themeSettings.primaryColor) {
      case 'sky': return 'border-sky-500 text-sky-500';
      case 'emerald': return 'border-emerald-600 text-emerald-600';
      case 'amber': return 'border-amber-500 text-amber-500';
      case 'rose': return 'border-rose-500 text-rose-500';
      case 'teal': return 'border-teal-600 text-teal-600';
      default: return 'border-indigo-600 text-indigo-600';
    }
  };

  const getAccentHeadingText = () => {
    switch (themeSettings.primaryColor) {
      case 'sky': return 'text-sky-500 dark:text-sky-400';
      case 'emerald': return 'text-emerald-600 dark:text-emerald-400';
      case 'amber': return 'text-amber-500 dark:text-amber-400';
      case 'rose': return 'text-rose-500 dark:text-rose-400';
      case 'teal': return 'text-teal-600 dark:text-teal-400';
      default: return 'text-indigo-600 dark:text-indigo-400';
    }
  };

  return (
    <div id="visual-calc-app" className={`${themeSettings.mode === 'dark' ? 'dark' : ''} min-h-screen transition-colors duration-300 bg-slate-50 dark:bg-slate-950`}>
      
      {/* Dynamic Toast Alerts */}
      {toastMessage && (
        <div id="app-toast-alert" className="fixed bottom-6 right-6 z-55 bg-slate-900 border border-slate-800 text-white font-bold py-3 px-5 text-xs rounded-xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Primary Header Glassmorphism layout */}
      <header className="border-b border-slate-200 dark:border-slate-850 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-45 transition-colors duration-200 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border-2 flex items-center justify-center bg-indigo-50/10 dark:bg-indigo-950/20 ${getBrandAccentBorders()}`}>
              <Printer className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 id="app-logo-title" className="text-base font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                  Ponto do Vinil
                </h1>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 px-1.5 py-0.5 rounded-full font-bold">
                  v2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Calculadora de Lonas, Adesivos, Banners e Recortes
              </p>
            </div>
          </div>

          {/* Delivery notice up to 2 business days and priority label */}
          <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/35 dark:border-emerald-500/15 py-1.5 px-4 rounded-full max-w-sm md:max-w-md">
            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="text-left">
              <span className="block text-[10px] font-extrabold text-emerald-800 dark:text-emerald-400 leading-none">
                PRAZO ESPECIAL GARANTIDO
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-300">
                Até dois dias úteis para pedidos especiais!
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:py-0 print:px-0 print:max-w-none">
        
        {/* Welcome Section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-1.5">
              Simulador Tarifário de Impressão
              <Sparkles className={`w-5 h-5 ${getAccentHeadingText()}`} />
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calcule áreas e metros lineares de material, gerencie adicionais de bainhas, ilhoses e recortes de bobinas.
            </p>
          </div>
        </div>

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Main Calculation engine (takes up 9 cols out of 12) */}
          <div id="calculator-main-view" className="xl:col-span-9 space-y-8">
            <CalculatorMain
              themeSettings={themeSettings}
              onSaveCalculation={handleSaveCalculation}
              loadedInput={loadedInputForCalc}
            />
          </div>

          {/* Side rails for Customizer and History Database (takes up 3 cols) */}
          <div className="xl:col-span-3 space-y-6 print:hidden">
            
            {/* Color & Theme customizer */}
            <ThemeCustomizer
              settings={themeSettings}
              onChange={handleThemeChange}
            />

            {/* Calculations History tracker */}
            <HistoryPanel
              history={history}
              onLoadCalculation={handleLoadCalculation}
              onDeleteCalculation={handleDeleteCalculation}
              onClearHistory={handleClearHistory}
              themeSettings={themeSettings}
            />

          </div>

        </div>

      </main>

      {/* Humble Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 mt-16 transition-colors duration-200 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
          <p>© 2026 Ponto do Vinil - Sistema de tarifação de produtos de comunicação visual para clientes finais e revendas.</p>
          <p className="mt-1">Desenvolvido com foco em velocidade de atendimento e integração comercial.</p>
        </div>
      </footer>

    </div>
  );
}
