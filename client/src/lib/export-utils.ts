import type { Opportunity, SalesForecast } from "@shared/schema";
import * as XLSX from "xlsx";

const PIPELINE_STAGES: Record<string, { en: string; ar: string }> = {
  lead: { en: "Lead", ar: "عميل محتمل" },
  qualified: { en: "Qualified", ar: "مؤهل" },
  proposal: { en: "Proposal", ar: "عرض" },
  negotiation: { en: "Negotiation", ar: "تفاوض" },
  closed_won: { en: "Closed Won", ar: "مغلق بنجاح" },
  closed_lost: { en: "Closed Lost", ar: "مغلق بخسارة" },
};

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportOpportunitiesToCSV(
  opportunities: Opportunity[],
  isRTL: boolean = false
) {
  const headers = isRTL
    ? [
        "الشركة",
        "جهة الاتصال",
        "البريد الإلكتروني",
        "الهاتف",
        "قيمة الصفقة",
        "المرحلة",
        "الاحتمالية",
        "تاريخ الإغلاق",
        "المصدر",
        "ملاحظات",
      ]
    : [
        "Company",
        "Contact",
        "Email",
        "Phone",
        "Deal Value",
        "Stage",
        "Probability",
        "Close Date",
        "Source",
        "Notes",
      ];

  const rows = opportunities.map((opp) => [
    opp.companyName,
    opp.contactName,
    opp.contactEmail || "",
    opp.contactPhone || "",
    formatCurrency(opp.dealValue),
    isRTL
      ? PIPELINE_STAGES[opp.stage]?.ar || opp.stage
      : PIPELINE_STAGES[opp.stage]?.en || opp.stage,
    `${opp.probability}%`,
    formatDate(opp.closeDate),
    opp.source || "",
    opp.notes || "",
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, isRTL ? "الصفقات" : "Opportunities");

  const csvData = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob(["\ufeff" + csvData], {
    type: "text/csv;charset=utf-8;",
  });
  downloadBlob(
    blob,
    `pipeline-export-${new Date().toISOString().split("T")[0]}.csv`
  );
}

export function exportOpportunitiesToExcel(
  opportunities: Opportunity[],
  isRTL: boolean = false
) {
  const headers = isRTL
    ? [
        "الشركة",
        "جهة الاتصال",
        "البريد الإلكتروني",
        "الهاتف",
        "قيمة الصفقة ($)",
        "المرحلة",
        "الاحتمالية (%)",
        "تاريخ الإغلاق",
        "المصدر",
        "ملاحظات",
      ]
    : [
        "Company",
        "Contact",
        "Email",
        "Phone",
        "Deal Value ($)",
        "Stage",
        "Probability (%)",
        "Close Date",
        "Source",
        "Notes",
      ];

  const rows = opportunities.map((opp) => [
    opp.companyName,
    opp.contactName,
    opp.contactEmail || "",
    opp.contactPhone || "",
    opp.dealValue / 100,
    isRTL
      ? PIPELINE_STAGES[opp.stage]?.ar || opp.stage
      : PIPELINE_STAGES[opp.stage]?.en || opp.stage,
    opp.probability,
    formatDate(opp.closeDate),
    opp.source || "",
    opp.notes || "",
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);

  const colWidths = [
    { wch: 25 },
    { wch: 20 },
    { wch: 25 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 30 },
  ];
  ws["!cols"] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, isRTL ? "الصفقات" : "Opportunities");

  XLSX.writeFile(
    wb,
    `pipeline-export-${new Date().toISOString().split("T")[0]}.xlsx`
  );
}

export function exportForecastToCSV(
  forecast: SalesForecast,
  isRTL: boolean = false
) {
  const summaryHeaders = isRTL
    ? ["المقياس", "القيمة"]
    : ["Metric", "Value"];

  const summaryRows = [
    [
      isRTL ? "إجمالي قيمة الأنابيب" : "Total Pipeline Value",
      formatCurrency(forecast.totalPipelineValue),
    ],
    [
      isRTL ? "القيمة المرجحة" : "Weighted Pipeline Value",
      formatCurrency(forecast.weightedPipelineValue),
    ],
    [
      isRTL ? "متوسط حجم الصفقة" : "Average Deal Size",
      formatCurrency(forecast.averageDealSize),
    ],
    [isRTL ? "معدل الفوز" : "Win Rate", `${forecast.winRate.toFixed(1)}%`],
    [
      isRTL ? "سرعة المبيعات" : "Sales Velocity",
      `${formatCurrency(forecast.salesVelocity)}/day`,
    ],
    [],
    [isRTL ? "معدلات التحويل" : "Conversion Rates", ""],
    [
      isRTL ? "من عميل محتمل إلى مؤهل" : "Lead to Qualified",
      `${forecast.conversionRates.leadToQualified.toFixed(1)}%`,
    ],
    [
      isRTL ? "من مؤهل إلى عرض" : "Qualified to Proposal",
      `${forecast.conversionRates.qualifiedToProposal.toFixed(1)}%`,
    ],
    [
      isRTL ? "من عرض إلى تفاوض" : "Proposal to Negotiation",
      `${forecast.conversionRates.proposalToNegotiation.toFixed(1)}%`,
    ],
    [
      isRTL ? "من تفاوض إلى فوز" : "Negotiation to Won",
      `${forecast.conversionRates.negotiationToWon.toFixed(1)}%`,
    ],
  ];

  const ws = XLSX.utils.aoa_to_sheet([summaryHeaders, ...summaryRows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, isRTL ? "ملخص" : "Summary");

  if (forecast.monthlyForecast.length > 0) {
    const monthlyHeaders = isRTL
      ? ["الشهر", "المتوقع", "الفعلي"]
      : ["Month", "Projected", "Actual"];

    const monthlyRows = forecast.monthlyForecast.map((item) => [
      item.month,
      formatCurrency(item.projected),
      formatCurrency(item.actual),
    ]);

    const wsMonthly = XLSX.utils.aoa_to_sheet([monthlyHeaders, ...monthlyRows]);
    XLSX.utils.book_append_sheet(
      wb,
      wsMonthly,
      isRTL ? "شهري" : "Monthly"
    );
  }

  if (forecast.pipelineByStage.length > 0) {
    const stageHeaders = isRTL
      ? ["المرحلة", "القيمة", "العدد"]
      : ["Stage", "Value", "Count"];

    const stageRows = forecast.pipelineByStage.map((item) => [
      isRTL
        ? PIPELINE_STAGES[item.stage]?.ar || item.stage
        : PIPELINE_STAGES[item.stage]?.en || item.stage,
      formatCurrency(item.value),
      item.count,
    ]);

    const wsStages = XLSX.utils.aoa_to_sheet([stageHeaders, ...stageRows]);
    XLSX.utils.book_append_sheet(
      wb,
      wsStages,
      isRTL ? "المراحل" : "Stages"
    );
  }

  const csvData = XLSX.utils.sheet_to_csv(
    wb.Sheets[isRTL ? "ملخص" : "Summary"]
  );
  const blob = new Blob(["\ufeff" + csvData], {
    type: "text/csv;charset=utf-8;",
  });
  downloadBlob(
    blob,
    `forecast-export-${new Date().toISOString().split("T")[0]}.csv`
  );
}

export function exportForecastToExcel(
  forecast: SalesForecast,
  isRTL: boolean = false
) {
  const summaryHeaders = isRTL ? ["المقياس", "القيمة"] : ["Metric", "Value"];

  const summaryRows = [
    [
      isRTL ? "إجمالي قيمة الأنابيب" : "Total Pipeline Value",
      forecast.totalPipelineValue / 100,
    ],
    [
      isRTL ? "القيمة المرجحة" : "Weighted Pipeline Value",
      forecast.weightedPipelineValue / 100,
    ],
    [
      isRTL ? "متوسط حجم الصفقة" : "Average Deal Size",
      forecast.averageDealSize / 100,
    ],
    [isRTL ? "معدل الفوز (%)" : "Win Rate (%)", forecast.winRate],
    [
      isRTL ? "سرعة المبيعات (يومياً)" : "Sales Velocity (per day)",
      forecast.salesVelocity / 100,
    ],
  ];

  const ws = XLSX.utils.aoa_to_sheet([summaryHeaders, ...summaryRows]);
  ws["!cols"] = [{ wch: 30 }, { wch: 20 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, isRTL ? "ملخص" : "Summary");

  const conversionHeaders = isRTL
    ? ["التحويل", "المعدل (%)"]
    : ["Conversion", "Rate (%)"];

  const conversionRows = [
    [
      isRTL ? "من عميل محتمل إلى مؤهل" : "Lead to Qualified",
      forecast.conversionRates.leadToQualified,
    ],
    [
      isRTL ? "من مؤهل إلى عرض" : "Qualified to Proposal",
      forecast.conversionRates.qualifiedToProposal,
    ],
    [
      isRTL ? "من عرض إلى تفاوض" : "Proposal to Negotiation",
      forecast.conversionRates.proposalToNegotiation,
    ],
    [
      isRTL ? "من تفاوض إلى فوز" : "Negotiation to Won",
      forecast.conversionRates.negotiationToWon,
    ],
  ];

  const wsConversion = XLSX.utils.aoa_to_sheet([
    conversionHeaders,
    ...conversionRows,
  ]);
  wsConversion["!cols"] = [{ wch: 30 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(
    wb,
    wsConversion,
    isRTL ? "التحويلات" : "Conversions"
  );

  if (forecast.monthlyForecast.length > 0) {
    const monthlyHeaders = isRTL
      ? ["الشهر", "المتوقع", "الفعلي"]
      : ["Month", "Projected", "Actual"];

    const monthlyRows = forecast.monthlyForecast.map((item) => [
      item.month,
      item.projected / 100,
      item.actual / 100,
    ]);

    const wsMonthly = XLSX.utils.aoa_to_sheet([monthlyHeaders, ...monthlyRows]);
    wsMonthly["!cols"] = [{ wch: 15 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsMonthly, isRTL ? "شهري" : "Monthly");
  }

  if (forecast.pipelineByStage.length > 0) {
    const stageHeaders = isRTL
      ? ["المرحلة", "القيمة", "العدد"]
      : ["Stage", "Value", "Count"];

    const stageRows = forecast.pipelineByStage.map((item) => [
      isRTL
        ? PIPELINE_STAGES[item.stage]?.ar || item.stage
        : PIPELINE_STAGES[item.stage]?.en || item.stage,
      item.value / 100,
      item.count,
    ]);

    const wsStages = XLSX.utils.aoa_to_sheet([stageHeaders, ...stageRows]);
    wsStages["!cols"] = [{ wch: 20 }, { wch: 15 }, { wch: 10 }];
    XLSX.utils.book_append_sheet(wb, wsStages, isRTL ? "المراحل" : "Stages");
  }

  XLSX.writeFile(
    wb,
    `forecast-export-${new Date().toISOString().split("T")[0]}.xlsx`
  );
}

export function generatePipelinePDF(
  opportunities: Opportunity[],
  isRTL: boolean = false
) {
  const doc = createPDFDocument(isRTL ? "تقرير خط المبيعات" : "Sales Pipeline Report", isRTL);

  const totalValue = opportunities.reduce((sum, o) => sum + o.dealValue, 0);
  const weightedValue = opportunities.reduce(
    (sum, o) => sum + (o.dealValue * (o.probability || 0)) / 100,
    0
  );
  const activeDeals = opportunities.filter(
    (o) => !["closed_won", "closed_lost"].includes(o.stage)
  ).length;
  const closedWon = opportunities.filter((o) => o.stage === "closed_won").length;

  doc.push(
    `<div style="margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">`,
    `<h3 style="margin: 0 0 10px 0;">${isRTL ? "ملخص" : "Summary"}</h3>`,
    `<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">`,
    `<div><strong>${isRTL ? "إجمالي القيمة:" : "Total Value:"}</strong> ${formatCurrency(totalValue)}</div>`,
    `<div><strong>${isRTL ? "القيمة المرجحة:" : "Weighted Value:"}</strong> ${formatCurrency(weightedValue)}</div>`,
    `<div><strong>${isRTL ? "الصفقات النشطة:" : "Active Deals:"}</strong> ${activeDeals}</div>`,
    `<div><strong>${isRTL ? "الصفقات الرابحة:" : "Closed Won:"}</strong> ${closedWon}</div>`,
    `</div>`,
    `</div>`
  );

  doc.push(
    `<table style="width: 100%; border-collapse: collapse; font-size: 12px;">`,
    `<thead>`,
    `<tr style="background: #333; color: white;">`,
    `<th style="padding: 8px; text-align: left; border: 1px solid #ddd;">${isRTL ? "الشركة" : "Company"}</th>`,
    `<th style="padding: 8px; text-align: left; border: 1px solid #ddd;">${isRTL ? "جهة الاتصال" : "Contact"}</th>`,
    `<th style="padding: 8px; text-align: right; border: 1px solid #ddd;">${isRTL ? "القيمة" : "Value"}</th>`,
    `<th style="padding: 8px; text-align: center; border: 1px solid #ddd;">${isRTL ? "المرحلة" : "Stage"}</th>`,
    `<th style="padding: 8px; text-align: center; border: 1px solid #ddd;">${isRTL ? "الاحتمالية" : "Probability"}</th>`,
    `</tr>`,
    `</thead>`,
    `<tbody>`
  );

  opportunities.forEach((opp, index) => {
    const bgColor = index % 2 === 0 ? "#fff" : "#f9f9f9";
    doc.push(
      `<tr style="background: ${bgColor};">`,
      `<td style="padding: 8px; border: 1px solid #ddd;">${opp.companyName}</td>`,
      `<td style="padding: 8px; border: 1px solid #ddd;">${opp.contactName}</td>`,
      `<td style="padding: 8px; text-align: right; border: 1px solid #ddd;">${formatCurrency(opp.dealValue)}</td>`,
      `<td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${isRTL ? PIPELINE_STAGES[opp.stage]?.ar : PIPELINE_STAGES[opp.stage]?.en}</td>`,
      `<td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${opp.probability}%</td>`,
      `</tr>`
    );
  });

  doc.push(`</tbody></table>`);

  downloadPDFDocument(doc, `pipeline-report-${new Date().toISOString().split("T")[0]}.pdf`);
}

export function generateForecastPDF(
  forecast: SalesForecast,
  isRTL: boolean = false
) {
  const doc = createPDFDocument(isRTL ? "تقرير توقعات الإيرادات" : "Revenue Forecast Report", isRTL);

  doc.push(
    `<div style="margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">`,
    `<h3 style="margin: 0 0 15px 0;">${isRTL ? "المقاييس الرئيسية" : "Key Metrics"}</h3>`,
    `<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">`,
    `<div style="padding: 10px; background: white; border-radius: 4px;">`,
    `<div style="font-size: 12px; color: #666;">${isRTL ? "إجمالي قيمة الأنابيب" : "Total Pipeline"}</div>`,
    `<div style="font-size: 18px; font-weight: bold;">${formatCurrency(forecast.totalPipelineValue)}</div>`,
    `</div>`,
    `<div style="padding: 10px; background: white; border-radius: 4px;">`,
    `<div style="font-size: 12px; color: #666;">${isRTL ? "القيمة المرجحة" : "Weighted Value"}</div>`,
    `<div style="font-size: 18px; font-weight: bold;">${formatCurrency(forecast.weightedPipelineValue)}</div>`,
    `</div>`,
    `<div style="padding: 10px; background: white; border-radius: 4px;">`,
    `<div style="font-size: 12px; color: #666;">${isRTL ? "متوسط حجم الصفقة" : "Average Deal Size"}</div>`,
    `<div style="font-size: 18px; font-weight: bold;">${formatCurrency(forecast.averageDealSize)}</div>`,
    `</div>`,
    `<div style="padding: 10px; background: white; border-radius: 4px;">`,
    `<div style="font-size: 12px; color: #666;">${isRTL ? "معدل الفوز" : "Win Rate"}</div>`,
    `<div style="font-size: 18px; font-weight: bold;">${forecast.winRate.toFixed(1)}%</div>`,
    `</div>`,
    `</div>`,
    `</div>`
  );

  doc.push(
    `<div style="margin-bottom: 20px;">`,
    `<h3 style="margin: 0 0 10px 0;">${isRTL ? "معدلات التحويل" : "Conversion Rates"}</h3>`,
    `<table style="width: 100%; border-collapse: collapse;">`,
    `<tr style="background: #f9f9f9;">`,
    `<td style="padding: 8px; border: 1px solid #ddd;">${isRTL ? "من عميل محتمل إلى مؤهل" : "Lead to Qualified"}</td>`,
    `<td style="padding: 8px; border: 1px solid #ddd; text-align: right; font-weight: bold;">${forecast.conversionRates.leadToQualified.toFixed(1)}%</td>`,
    `</tr>`,
    `<tr>`,
    `<td style="padding: 8px; border: 1px solid #ddd;">${isRTL ? "من مؤهل إلى عرض" : "Qualified to Proposal"}</td>`,
    `<td style="padding: 8px; border: 1px solid #ddd; text-align: right; font-weight: bold;">${forecast.conversionRates.qualifiedToProposal.toFixed(1)}%</td>`,
    `</tr>`,
    `<tr style="background: #f9f9f9;">`,
    `<td style="padding: 8px; border: 1px solid #ddd;">${isRTL ? "من عرض إلى تفاوض" : "Proposal to Negotiation"}</td>`,
    `<td style="padding: 8px; border: 1px solid #ddd; text-align: right; font-weight: bold;">${forecast.conversionRates.proposalToNegotiation.toFixed(1)}%</td>`,
    `</tr>`,
    `<tr>`,
    `<td style="padding: 8px; border: 1px solid #ddd;">${isRTL ? "من تفاوض إلى فوز" : "Negotiation to Won"}</td>`,
    `<td style="padding: 8px; border: 1px solid #ddd; text-align: right; font-weight: bold;">${forecast.conversionRates.negotiationToWon.toFixed(1)}%</td>`,
    `</tr>`,
    `</table>`,
    `</div>`
  );

  if (forecast.pipelineByStage.length > 0) {
    doc.push(
      `<div style="margin-bottom: 20px;">`,
      `<h3 style="margin: 0 0 10px 0;">${isRTL ? "الأنابيب حسب المرحلة" : "Pipeline by Stage"}</h3>`,
      `<table style="width: 100%; border-collapse: collapse;">`,
      `<thead>`,
      `<tr style="background: #333; color: white;">`,
      `<th style="padding: 8px; text-align: left; border: 1px solid #ddd;">${isRTL ? "المرحلة" : "Stage"}</th>`,
      `<th style="padding: 8px; text-align: right; border: 1px solid #ddd;">${isRTL ? "القيمة" : "Value"}</th>`,
      `<th style="padding: 8px; text-align: center; border: 1px solid #ddd;">${isRTL ? "العدد" : "Count"}</th>`,
      `</tr>`,
      `</thead>`,
      `<tbody>`
    );

    forecast.pipelineByStage.forEach((item, index) => {
      const bgColor = index % 2 === 0 ? "#fff" : "#f9f9f9";
      doc.push(
        `<tr style="background: ${bgColor};">`,
        `<td style="padding: 8px; border: 1px solid #ddd;">${isRTL ? PIPELINE_STAGES[item.stage]?.ar : PIPELINE_STAGES[item.stage]?.en}</td>`,
        `<td style="padding: 8px; text-align: right; border: 1px solid #ddd;">${formatCurrency(item.value)}</td>`,
        `<td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${item.count}</td>`,
        `</tr>`
      );
    });

    doc.push(`</tbody></table></div>`);
  }

  downloadPDFDocument(doc, `forecast-report-${new Date().toISOString().split("T")[0]}.pdf`);
}

function createPDFDocument(title: string, isRTL: boolean = false): string[] {
  const direction = isRTL ? "rtl" : "ltr";
  const textAlign = isRTL ? "right" : "left";
  const fontFamily = isRTL 
    ? "'Cairo', 'Tajawal', Arial, sans-serif" 
    : "Arial, sans-serif";
  
  return [
    `<!DOCTYPE html>`,
    `<html dir="${direction}" lang="${isRTL ? 'ar' : 'en'}">`,
    `<head>`,
    `<meta charset="UTF-8">`,
    `<title>${title}</title>`,
    `<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">`,
    `<style>`,
    `body { font-family: ${fontFamily}; padding: 40px; max-width: 800px; margin: 0 auto; direction: ${direction}; text-align: ${textAlign}; }`,
    `h1 { color: #333; border-bottom: 2px solid #6366f1; padding-bottom: 10px; }`,
    `h3 { color: #444; }`,
    `table { direction: ${direction}; }`,
    `th, td { text-align: ${textAlign}; }`,
    `.footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; text-align: center; }`,
    `@media print { body { padding: 20px; } }`,
    `</style>`,
    `</head>`,
    `<body>`,
    `<h1>${title}</h1>`,
    `<p style="color: #666; margin-bottom: 20px;">${isRTL ? 'تم إنشاؤه في' : 'Generated on'} ${new Date().toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</p>`,
  ];
}

function downloadPDFDocument(doc: string[], filename: string) {
  doc.push(
    `<div class="footer">`,
    `<p>FLUXO - AI Social Commerce Platform</p>`,
    `</div>`,
    `</body>`,
    `</html>`
  );

  const htmlContent = doc.join("\n");
  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
}
