/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CalculationInput, CalculationResult, CLIENT_MATERIALS, RESALE_MATERIALS, RECORTE_OPTIONS } from '../types';
import { formatCurrency } from '../utils';
import { Printer, X, CreditCard, CalendarCheck, ShieldAlert, FileText, CheckCircle2, Scissors } from 'lucide-react';

interface OrderOfServiceModalProps {
  input: CalculationInput;
  result: CalculationResult;
  onClose: () => void;
}

export default function OrderOfServiceModal({
  input,
  result,
  onClose
}: OrderOfServiceModalProps) {
  const [osNumber, setOsNumber] = useState('');

  // Generate a realistic OS Number upon opening
  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    setOsNumber(`OS-${year}-${randomDigits}`);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const getMaterialName = () => {
    if (input.category === 'cliente_final') {
      return CLIENT_MATERIALS.find(m => m.id === input.materialId)?.name || 'Material lona';
    } else if (input.category === 'revenda') {
      return RESALE_MATERIALS.find(m => m.id === input.materialId)?.name || 'Material lona revenda';
    } else {
      return RECORTE_OPTIONS.find(m => m.id === input.materialId)?.name || 'Vinil recorte plotter';
    }
  };

  const getCategoryLabel = () => {
    if (input.category === 'cliente_final') return 'Cliente Final';
    if (input.category === 'revenda') return 'Revenda Comercial';
    return 'Somente Recorte Eletrônico';
  };

  const formatInputDate = (dateStr: string) => {
    if (!dateStr) return 'Não definida';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  // Financial splits
  const totalAmount = result.totalWithQuantity;
  const upfrontAmt = input.paymentStatus === 'avista' ? totalAmount : totalAmount * 0.5;
  const balanceAmt = input.paymentStatus === 'avista' ? 0 : totalAmount * 0.5;

  // Render a highly compact copy of the Order of Service
  const renderOSCopy = (label: string) => {
    return (
      <div className="bg-white text-slate-900 p-5 rounded-xl border border-slate-200 shadow-sm font-sans relative overflow-hidden print:p-3.5 print:border-slate-400 print:rounded-md">
        
        {/* Copy Indicator Tab */}
        <div className="absolute top-2 right-3 px-2 py-0.5 bg-slate-100 border border-slate-200 text-[#090d16] font-mono text-[9px] font-extrabold rounded uppercase tracking-wider print:border-slate-400">
          {label}
        </div>

        {/* Top Header Row with Logo Info */}
        <div className="flex justify-between items-start gap-2 border-b border-slate-300 pb-2.5 mb-2.5">
          <div>
            <h1 className="text-lg font-black tracking-tight text-indigo-700 uppercase leading-none">
              Ponto do Vinil
            </h1>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">
              Comunicação Visual Premium & Plotagem
            </p>
          </div>
          <div className="text-right text-[9px] space-y-0.5">
            <div className="font-bold text-slate-800 bg-slate-104 px-1.5 py-0.5 rounded inline-block print:border print:border-slate-300">
              {osNumber}
            </div>
            <div className="text-slate-400 font-medium">
              Emissão: {new Date().toLocaleDateString('pt-BR')}
            </div>
            <div className="text-indigo-650 font-black">
              ENTREGA: {formatInputDate(input.deliveryDate)}
            </div>
          </div>
        </div>

        {/* Title Tagline */}
        <div className="text-center my-1">
          <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-800">
            ORDEM DE SERVIÇO (OS)
          </h2>
        </div>

        {/* Client details panel layout */}
        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded-lg border border-slate-150 mb-2.5 text-[10px]">
          <div className="space-y-1 border-r border-slate-200 pr-2">
            <div>
              <span className="text-[8px] font-bold text-slate-400 block uppercase tracking-wide">
                Cliente / Contratante:
              </span>
              <span className="font-extrabold text-slate-800 leading-tight block">
                {input.clientName || 'Cliente Geral (Não Identificado)'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <div>
                <span className="text-[8px] font-bold text-slate-400 block uppercase tracking-wide">
                  Categoria Tarifa:
                </span>
                <span className="font-semibold text-slate-650 block leading-none truncate">
                  {getCategoryLabel()}
                </span>
              </div>
              <div>
                <span className="text-[8px] font-bold text-slate-400 block uppercase tracking-wide">
                  Atendente / Func:
                </span>
                <span className="font-bold text-indigo-700 block leading-none uppercase truncate">
                  {input.employeeName || 'Não Informado'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1 pl-1">
            <div>
              <span className="text-[8px] font-bold text-slate-400 block uppercase tracking-wide">
                Material Contratado:
              </span>
              <span className="font-extrabold text-slate-800 leading-tight block truncate">
                {getMaterialName()}
              </span>
            </div>
            <div>
              <span className="text-[8px] font-bold text-slate-400 block uppercase tracking-wide">
                Trabalho / Observações:
              </span>
              <span className="italic text-slate-600 line-clamp-1 leading-tight block">
                {input.jobDescription || 'Nenhuma nota especial inserida.'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic specification grid info */}
        <div className="mb-2.5">
          <table className="w-full text-[10px] text-left border-collapse border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 text-[8px] uppercase">
                <th className="p-1 px-2">Material / Produto</th>
                <th className="p-1 text-center">Largura</th>
                <th className="p-1 text-center">Altura</th>
                <th className="p-1 text-center">Qtd</th>
                <th className="p-1 text-right pr-2">Medida Útil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              <tr className="font-medium">
                <td className="p-1 px-2 font-bold text-slate-800 truncate max-w-[120px]">{getMaterialName()}</td>
                <td className="p-1 text-center">{input.width.toFixed(2)}m</td>
                <td className="p-1 text-center">{input.height.toFixed(2)}m</td>
                <td className="p-1 text-center font-bold text-indigo-705">{input.quantity} un</td>
                <td className="p-1 text-right pr-2 text-slate-700 font-mono text-[9px]">
                  {input.category === 'recorte' 
                    ? `${result.linearMeters.toFixed(2)}m (linear)`
                    : `${result.areaM2.toFixed(2)}m² (total)`
                  }
                </td>
              </tr>
              
              {/* Optional dynamic finishings metadata compiled into a single beautiful text badge */}
              {((input.category !== 'recorte' && (result.weldPrice > 0 || result.grommetCount > 0 || result.bannerFinishingPrice > 0)) || 
                (input.category === 'recorte' && input.weededAndMasked)) && (
                <tr className="bg-slate-50/50">
                  <td className="p-1 px-2 text-[8px] text-slate-500" colSpan={5}>
                    <span className="font-bold text-[7.5px] uppercase text-indigo-700 shrink-0 mr-1">Serviços Inclusos:</span>
                    {input.category === 'recorte' && input.weededAndMasked && (
                      <span>Depilação manual de retalhos finos + Aplicação de liner plástico de transferência.</span>
                    )}
                    {input.category !== 'recorte' && (
                      <span className="space-x-1.5 inline-block">
                        {result.weldPrice > 0 && <span>• Bainha soldada ({result.weldMeters.toFixed(1)}m)</span>}
                        {result.grommetCount > 0 && <span>• {result.grommetCount} ilhoses instalados</span>}
                        {result.bannerFinishingPrice > 0 && <span>• Estrutura de Banner completa</span>}
                      </span>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Financial & Production footer information block */}
        <div className="grid grid-cols-2 gap-2.5 mb-2.5 text-[9.5px]">
          {/* Box 1: Payments & Entry values */}
          <div className="border border-slate-200 rounded-lg p-2 bg-slate-50/30 flex flex-col justify-between">
            <div>
              <span className="text-[7.5px] font-bold text-slate-400 block uppercase tracking-wide">
                Condição de Pagamento:
              </span>
              {input.paymentStatus === 'avista' ? (
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="bg-emerald-50 text-emerald-800 text-[8px] font-black rounded px-1.5 py-0.2 border border-emerald-250 uppercase">
                    À Vista (100% Pago)
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="bg-amber-50 text-amber-800 text-[8px] font-black rounded px-1.5 py-0.2 border border-amber-250 uppercase">
                    50% Sinal Pago
                  </span>
                </div>
              )}
            </div>

            <div className="mt-1 pt-1 border-t border-slate-200">
              <div className="flex justify-between text-[8.5px] text-slate-500 font-semibold">
                <span>Sinal de Entrada:</span>
                <span className="text-slate-800">{formatCurrency(upfrontAmt)}</span>
              </div>
              {balanceAmt > 0 && (
                <div className="flex justify-between text-[8.5px] font-black text-indigo-705">
                  <span>Saldo a receber:</span>
                  <span>{formatCurrency(balanceAmt)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Box 2: Deadline & Totals */}
          <div className="border border-slate-200 rounded-lg p-2 bg-indigo-50/10 flex flex-col justify-between">
            <div>
              <span className="text-[7.5px] font-bold text-slate-400 block uppercase tracking-wide">
                Prazo e Expedição:
              </span>
              <p className="text-[8.5px] text-slate-650 font-semibold leading-tight">
                {input.isSpecialOrder ? '🚚 Fluxo Especial (Urgente)' : '📅 Fila Regular de Impressão'}
              </p>
            </div>

            <div className="mt-1 text-right">
              <span className="text-[7.5px] text-slate-400 block uppercase tracking-wider font-bold">VALOR FINAL</span>
              <span className="text-xs font-black text-indigo-700">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Small T&C */}
        <p className="text-[7px] text-slate-400 leading-normal border-t border-slate-150 pt-1.5 mb-2">
          * Confirme arquivos aprovados antes de iniciar a impressão. Mudanças de mídia pós-impressão incidirão em nova fatura. Retirada de material montado no balcão da Ponto do Vinil no prazo estipulado.
        </p>

        {/* Signature lines */}
        <div className="grid grid-cols-2 gap-4 pt-0.5 mt-auto">
          <div className="text-center">
            <div className="border-b border-slate-350 w-full h-3" />
            <span className="text-[7px] font-extrabold text-[#090d16] block mt-1 uppercase truncate">
              Operador: {input.employeeName || 'Ponto do Vinil'}
            </span>
          </div>
          <div className="text-center">
            <div className="border-b border-slate-350 w-full h-3" />
            <span className="text-[7px] font-extrabold text-slate-500 block mt-1 uppercase truncate max-w-full">
              {input.clientName || 'Assinatura do Cliente'}
            </span>
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn animate-duration-200 print:absolute print:inset-0 print:bg-white print:p-0 print:block">
      
      {/* Print styles injection centered purely when the modal is active */}
      <style>{`
        @media print {
          /* Force body defaults */
          body, html, #root {
            background: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
          }

          /* Hide other root structures if any remained */
          header, footer, .modal-no-print {
            display: none !important;
          }

          /* Reset margin and spacing specifically inside containers */
          #printable-os-receipt {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0.3cm 0.5cm !important;
            background: white !important;
            color: black !important;
            margin: 0 !important;
            display: block !important;
          }

          /* Prevent page split inside copies */
          .os-copy-print {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          /* Keep colored badges and texts neat in prints */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden print:max-h-none print:h-auto print:border-none print:shadow-none print:rounded-none print:w-full">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-505" />
            <span className="font-extrabold text-sm text-slate-850 dark:text-slate-100 uppercase tracking-wide">
              Gerador de Ordem de Serviço (Autocopiável - 2 Vias)
            </span>
          </div>
          <button
            id="close-os-modal-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Printable Frame Scroll Container */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-100/50 dark:bg-slate-950/40 space-y-4 print:p-0 print:overflow-visible print:bg-white print:space-y-0">
          
          {/* Quick interactive notice print tooltip */}
          <div className="bg-indigo-50/75 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 p-3 rounded-xl flex items-start gap-2 text-xs print:hidden">
            <ShieldAlert className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
            <div className="text-slate-750 dark:text-slate-300">
              <span className="font-bold">Gerador de 2 Vias (A4):</span> Configuramos o documento para renderizar automaticamente <span className="font-semibold text-indigo-600 dark:text-indigo-400">duas vias (Via do Cliente + Via da Empresa)</span> perfeitamente formatadas para caber em uma única folha A4 em modo retrato quando impresso. A página do sistema será temporariamente escondida durante a impressão.
            </div>
          </div>

          <div className="flex justify-end print:hidden">
            <button
              id="top-print-btn"
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Exportar OS em PDF (2 Vias A4)
            </button>
          </div>

          {/* Printable Document Core Sheet (A4 Mimic Style) */}
          <div
            id="printable-os-receipt"
            className="printable-os-container-two-copies space-y-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 print:p-0 print:border-none print:shadow-none print:rounded-none bg-white"
          >
            
            {/* COPY 1: CLIENT COPY */}
            <div className="os-copy-print">
              {renderOSCopy("1ª VIA - CLIENTE CONTRATANTE")}
            </div>

            {/* CUT LINE INDICATOR */}
            <div className="w-full relative flex items-center justify-center my-3 py-1 print-divisor font-sans print:my-2">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-dashed border-slate-400" />
              </div>
              <div className="relative flex justify-center text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 px-3 rounded-full border border-slate-200 py-0.5 flex items-center gap-1.5 print:bg-white print:border-slate-350">
                <Scissors className="w-3" style={{ height: '12px' }} />
                <span>Destaque Aqui (Corte com Tesoura)</span>
              </div>
            </div>

            {/* COPY 2: SHOP COPY */}
            <div className="os-copy-print">
              {renderOSCopy("2ª VIA - VIA DA EMPRESA (PONTO DO VINIL)")}
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-between gap-3 items-center print:hidden">
          <span className="text-[9.5px] text-slate-400 font-semibold uppercase">
            Ponto do Vinil OS System v2.1 (Duas Vias)
          </span>
          <div className="flex gap-2.5">
            <button
              id="footer-close-os-btn"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-bold text-xs rounded-xl cursor-pointer transition-all"
            >
              Fechar Painel
            </button>
            <button
              id="footer-print-os-btn"
              onClick={handlePrint}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow transition-all"
            >
              <Printer className="w-4 h-4" />
              Exportar OS em PDF
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
