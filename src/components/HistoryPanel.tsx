/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SavedCalculation, ThemeSettings } from '../types';
import { formatCurrency, generateQuoteText } from '../utils';
import { History, Search, Trash2, Calendar, ClipboardCheck, ArrowUpRight, Share2 } from 'lucide-react';

interface HistoryPanelProps {
  history: SavedCalculation[];
  onLoadCalculation: (calc: SavedCalculation) => void;
  onDeleteCalculation: (id: string) => void;
  onClearHistory: () => void;
  themeSettings: ThemeSettings;
}

export default function HistoryPanel({
  history,
  onLoadCalculation,
  onDeleteCalculation,
  onClearHistory,
  themeSettings
}: HistoryPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Search filter
  const filteredHistory = history.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchesClient = item.input.clientName?.toLowerCase().includes(term);
    const matchesDescription = item.input.jobDescription?.toLowerCase().includes(term);
    const matchesMaterial = item.title?.toLowerCase().includes(term);
    const matchesCategory = item.input.category.replace('_', ' ').toLowerCase().includes(term);
    return matchesClient || matchesDescription || matchesMaterial || matchesCategory;
  });

  const handleCopyQuote = (item: SavedCalculation) => {
    const quoteText = generateQuoteText(item);
    navigator.clipboard.writeText(quoteText).then(() => {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'cliente_final':
        return 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400';
      case 'revenda':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400';
      case 'recorte':
        return 'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400';
      default:
        return 'bg-slate-50 text-slate-600';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'cliente_final': return 'Cliente Final';
      case 'revenda': return 'Revenda';
      case 'recorte': return 'Recorte';
      default: return category;
    }
  };

  return (
    <div id="history-panel" className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
            Histórico de Cálculos Salvos
          </h2>
        </div>
        
        {history.length > 0 && (
          <button
            id="clear-all-history"
            type="button"
            onClick={onClearHistory}
            className="text-[11px] font-medium text-rose-500 hover:text-rose-600 dark:hover:text-rose-450 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            Limpar Tudo
          </button>
        )}
      </div>

      {/* Search Input */}
      {history.length > 0 && (
        <div className="relative mb-4">
          <Search className="absolute w-4 h-4 left-3 top-2.5 text-slate-400" />
          <input
            id="history-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
            placeholder="Buscar por cliente, material ou observação..."
          />
        </div>
      )}

      {/* History Items List */}
      <div className="flex-1 overflow-y-auto max-h-[350px] pr-1 space-y-3 scrollbar-sm">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400 dark:text-slate-500">
            <History className="w-10 h-10 stroke-[1.25] mb-2 opacity-50" />
            <p className="text-xs font-medium">Nenhum cálculo salvo ainda.</p>
            <p className="text-[10px] opacity-75 mt-1 max-w-[200px]">
              Insira as informações na calculadora e clique em "Salvar Orçamento".
            </p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <p className="text-xs">Nenhum resultado encontrado para "{searchTerm}".</p>
          </div>
        ) : (
          filteredHistory.map((item) => {
            const dateStr = new Date(item.timestamp).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                id={`history-item-${item.id}`}
                key={item.id}
                className="group relative bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl p-3.5 hover:border-indigo-300 dark:hover:border-indigo-900 shadow-sm hover:shadow transition-all duration-200"
              >
                {/* Visual Label Section */}
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getCategoryBadgeClass(item.input.category)}`}>
                        {getCategoryLabel(item.input.category)}
                      </span>
                      {item.input.isSpecialOrder && (
                        <span className="bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                          ⚡ 2 Dias
                        </span>
                      )}
                    </div>
                    {/* Title or Client Name */}
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate mt-1.5">
                      {item.input.clientName ? item.input.clientName : 'Cliente Avulso'}
                    </h3>
                  </div>

                  {/* Actions Trash & Load */}
                  <div className="flex items-center gap-1">
                    <button
                      id={`load-calc-btn-${item.id}`}
                      type="button"
                      onClick={() => onLoadCalculation(item)}
                      title="Carregar de volta na calculadora"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`delete-calc-btn-${item.id}`}
                      type="button"
                      onClick={() => onDeleteCalculation(item.id)}
                      title="Deletar este registro"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtitle description */}
                {item.input.jobDescription && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-350 truncate">
                    {item.input.jobDescription}
                  </p>
                )}

                {/* Spec details */}
                <div className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500 flex flex-wrap gap-x-2.5 gap-y-0.5">
                  <span>{item.title}</span>
                  {item.input.category !== 'recorte' ? (
                    <span>• {item.input.width.toFixed(2)}x{item.input.height.toFixed(2)}m</span>
                  ) : (
                    <span>• {item.result.linearMeters.toFixed(2)}m lin.</span>
                  )}
                  <span>• Qtd: {item.input.quantity}</span>
                </div>

                {/* Footer price and WhatsApp button */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    <span>{dateStr}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {formatCurrency(item.result.totalWithQuantity)}
                    </span>
                    <button
                      id={`copy-quote-btn-${item.id}`}
                      type="button"
                      onClick={() => handleCopyQuote(item)}
                      title="Copiar Orçamento do WhatsApp"
                      className={`flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md transition-all ${
                        copiedId === item.id
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-150 dark:bg-slate-900 text-slate-600 hover:text-indigo-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      {copiedId === item.id ? (
                        <>
                          <ClipboardCheck className="w-3 h-3" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3 h-3" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
