/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CLIENT_MATERIALS,
  RESALE_MATERIALS,
  RECORTE_OPTIONS,
  CalculationInput,
  CalculationResult
} from './types';

/**
 * Calculadora de Comunicação Visual Core Mathematics
 */
export function calculateEstimate(input: CalculationInput): CalculationResult {
  const {
    category,
    width,
    height,
    materialId,
    quantity,
    bannerFinishing,
    weldOption,
    weldCustomMeters,
    grommetOption,
    grommetCount,
    weededAndMasked,
    recorteMode,
    manualLinearMeters,
    isSpecialOrder,
  } = input;

  let areaM2 = 0;
  let basePrice = 0;
  let linearMeters = 0;
  let weldMeters = 0;
  let weldPrice = 0;
  let grommetCountCalculated = 0;
  let grommetPrice = 0;
  let bannerFinishingPrice = 0;
  let isDoublePriceApplied = false;

  // 1. Calculate Base Material Price
  if (category === 'cliente_final' || category === 'revenda') {
    areaM2 = Number((width * height).toFixed(4));
    
    // Find material price
    const materialsList = category === 'cliente_final' ? CLIENT_MATERIALS : RESALE_MATERIALS;
    const material = materialsList.find(m => m.id === materialId) || materialsList[0];
    const pricePerM2 = material.pricePerM2 || 0;
    
    basePrice = Number((areaM2 * pricePerM2).toFixed(2));

    // Impressão mínima se ficar abaixo de 50cm quadrados (0.25m² ou ambos lados < 50cm)
    const isBelow50cmSquare = (width < 0.5 && height < 0.5) || areaM2 < 0.25;
    if (isBelow50cmSquare) {
      if (category === 'cliente_final') {
        basePrice = Math.max(basePrice, 25.00);
      } else if (category === 'revenda') {
        basePrice = Math.max(basePrice, 20.00);
      }
    }

    // 2. Calculate Welding Options (Solda: R$ 5,00/m linear)
    if (weldOption === 'perimeter') {
      weldMeters = Number((2 * (width + height)).toFixed(2));
    } else if (weldOption === 'width_only') {
      weldMeters = Number((2 * width).toFixed(2));
    } else if (weldOption === 'height_only') {
      weldMeters = Number((2 * height).toFixed(2));
    } else if (weldOption === 'custom') {
      weldMeters = Number(weldCustomMeters || 0);
    }
    weldPrice = Number((weldMeters * 5.00).toFixed(2));

    // 3. Calculate Grommets (Ilhós: R$ 1,00 each)
    if (grommetOption === 'corners') {
      grommetCountCalculated = 4;
    } else if (grommetOption === 'manual') {
      grommetCountCalculated = Number(grommetCount || 0);
    } else if (grommetOption === 'spaced_30' || grommetOption === 'spaced_50') {
      const spacing = grommetOption === 'spaced_30' ? 0.3 : 0.5;
      // Number of grommets including vertices
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      // Formula: perimeter vertices & intermediate places without doubles
      // top + bottom borders = 2 * cols
      // left + right interior = 2 * (rows - 2)
      grommetCountCalculated = Math.max(4, 2 * cols + 2 * Math.max(0, rows - 2));
    }
    grommetPrice = grommetCountCalculated * 1.00;

    // 4. Calculate Banner Finishing (Acabamento Banner: + R$ 10,00)
    // Only available for Cliente Final
    if (category === 'cliente_final' && bannerFinishing) {
      // Typically Banner has sticks and ropes, user prompt: "Banner mais R$10,00 acabamento"
      bannerFinishingPrice = 10.00;
    }
  } else if (category === 'recorte') {
    // Recorte can calculate based on Roll Width (50cm / 60cm) and linear length
    const material = RECORTE_OPTIONS.find(m => m.id === materialId) || RECORTE_OPTIONS[0];
    const pricePerMeter = material.pricePerMeter || 0;

    if (recorteMode === 'manual_meters') {
      linearMeters = Number(manualLinearMeters || 0);
    } else {
      // Dimensions mode: Auto fit width & height on roll size (50cm or 60cm)
      const rollLimit = materialId === 'vinil_50' ? 0.5 : 0.6;
      
      if (width <= rollLimit) {
        // Fits width side, length is height
        linearMeters = height;
      } else if (height <= rollLimit) {
        // Fits height side, length is width
        linearMeters = width;
      } else {
        // Exceeds roll width but we calculate on largest side to provide safe fallback
        linearMeters = Math.max(width, height);
      }
      linearMeters = Number(linearMeters.toFixed(2));
    }

    basePrice = Number((linearMeters * pricePerMeter).toFixed(2));

    // "Depilado e mascarado dobrar o valor"
    if (weededAndMasked) {
      isDoublePriceApplied = true;
      basePrice = basePrice * 2;
    }
  }

  // Calculate Finals
  const totalSingle = Number((basePrice + weldPrice + grommetPrice + bannerFinishingPrice).toFixed(2));
  const totalWithQuantity = Number((totalSingle * quantity).toFixed(2));

  // Prazo de entrega
  // Pedidos especiais: até dois dias úteis
  const deliveryDays = isSpecialOrder ? 2 : 4;
  const formattedDelivery = isSpecialOrder
    ? 'Até 2 dias úteis (Pedido Especial)'
    : 'Até 4 dias úteis (Prazo Regular)';

  return {
    basePrice,
    areaM2,
    linearMeters,
    weldPrice,
    weldMeters,
    grommetPrice,
    grommetCount: grommetCountCalculated,
    bannerFinishingPrice,
    isDoublePriceApplied,
    totalSingle,
    totalWithQuantity,
    deliveryDays,
    formattedDelivery
  };
}

/**
 * Currency formatter BRL
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Generate formatted shareable quote text for WhatsApp or clipboard
 */
export function generateQuoteText(calc: { timestamp: number; title: string; input: CalculationInput; result: CalculationResult }): string {
  const { input, result } = calc;
  const dateStr = new Date(calc.timestamp).toLocaleDateString('pt-BR');
  
  let text = `*ORÇAMENTO DE COMUNICAÇÃO VISUAL*\n`;
  text += `📅 Data: ${dateStr}\n`;
  
  if (input.clientName) {
    text += `👤 Cliente: ${input.clientName}\n`;
  }
  if (input.jobDescription) {
    text += `📋 Serviço: ${input.jobDescription}\n`;
  }
  
  text += `------------------------------------\n`;
  
  if (input.category === 'cliente_final') {
    text += `🏢 Categoria: Cliente Final\n`;
    const matName = CLIENT_MATERIALS.find(m => m.id === input.materialId)?.name || 'Material';
    text += `📦 Material: ${matName}\n`;
    text += `📐 Medidas: ${input.width.toFixed(2)}m (L) x ${input.height.toFixed(2)}m (A) (${result.areaM2.toFixed(2)} m²)\n`;
  } else if (input.category === 'revenda') {
    text += `🤝 Categoria: Revenda comercial\n`;
    const matName = RESALE_MATERIALS.find(m => m.id === input.materialId)?.name || 'Material';
    text += `📦 Material: ${matName}\n`;
    text += `📐 Medidas: ${input.width.toFixed(2)}m (L) x ${input.height.toFixed(2)}m (A) (${result.areaM2.toFixed(2)} m²)\n`;
  } else {
    text += `⚙️ Categoria: Recorte Eletrônico\n`;
    const matName = RECORTE_OPTIONS.find(m => m.id === input.materialId)?.name || 'Vinil';
    text += `📦 Material: ${matName}\n`;
    if (input.recorteMode === 'dimensions') {
      text += `📐 Medidas: ${input.width.toFixed(2)}m (L) x ${input.height.toFixed(2)}m (A)\n`;
    }
    text += `📏 Comprimento: ${result.linearMeters.toFixed(2)} metros lineares\n`;
  }

  text += `🔢 Quantidade: ${input.quantity} peça(s)\n`;
  text += `🛠️ Valor Unitário Base: ${formatCurrency(result.basePrice / (input.category === 'recorte' && input.weededAndMasked ? 2 : 1))}\n`;

  // Finishing details
  if (input.category !== 'recorte') {
    if (result.weldPrice > 0) {
      text += `🔥 Solda: ${result.weldMeters}m (${formatCurrency(result.weldPrice)})\n`;
    }
    if (result.grommetCount > 0) {
      text += `🔘 Ilhós: ${result.grommetCount}un (${formatCurrency(result.grommetPrice)})\n`;
    }
    if (result.bannerFinishingPrice > 0) {
      text += `🪵 Acabamento Bastão/Corda (Banner): ${formatCurrency(result.bannerFinishingPrice)}\n`;
    }
  } else {
    if (input.weededAndMasked) {
      text += `✨ Depilado e Mascarado: Sim (Valor dobrado)\n`;
    }
  }

  text += `------------------------------------\n`;
  
  if (input.deliveryDate) {
    const formattedDeliveryDate = new Date(input.deliveryDate + 'T12:00:00').toLocaleDateString('pt-BR');
    text += `📅 Data de Entrega: ${formattedDeliveryDate}\n`;
  } else {
    text += `🚚 Prazo Estimado: ${result.formattedDelivery}\n`;
  }
  
  const paymentLabel = input.paymentStatus === 'avista' ? 'À Vista (integral)' : '50% Entrada + 50% na Entrega';
  text += `💰 Pagamento: ${paymentLabel}\n`;
  text += `💰 *VALOR TOTAL: ${formatCurrency(result.totalWithQuantity)}*\n`;
  
  return text;
}
