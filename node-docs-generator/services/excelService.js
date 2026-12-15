const ExcelJS = require('exceljs');

const STATUS_LABELS = {
  new: 'Новый',
  paid: 'Оплачен',
  cancelled: 'Отменён'
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
};

const CURRENCY_FORMAT = '#,##0.00 "₽"';

function styleHeaderRow(sheet) {
  const headerRow = sheet.getRow(1);
  headerRow.height = 24;
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F2937' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
}

function applyBordersToPopulatedCells(sheet) {
  sheet.eachRow((row) => {
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = THIN_BORDER;
    });
  });
}

function autoFitColumns(sheet, maxWidth = 50) {
  sheet.columns.forEach((column) => {
    let maxLen = 10;
    column.eachCell({ includeEmpty: true }, (cell) => {
      const val = cell.value;
      let text = '';
      if (val !== null && val !== undefined) {
        if (typeof val === 'object' && val.formula) {
          // Для формул закладываем запас под отформатированную сумму
          text = '9 999 999,00 ₽';
        } else {
          text = String(val);
        }
      }
      if (text.length > maxLen) {
        maxLen = text.length;
      }
    });
    column.width = Math.min(maxLen + 4, maxWidth);
  });
}

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Node Docs Generator';
  workbook.created = new Date();

  // Лист 1: Сводка по заказам
  const summarySheet = workbook.addWorksheet('Сводка по заказам', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  summarySheet.columns = [
    { header: 'Номер', key: 'number', width: 18 },
    { header: 'Дата', key: 'date', width: 14 },
    { header: 'Клиент', key: 'customer', width: 32 },
    { header: 'Статус', key: 'status', width: 14 },
    { header: 'Позиций', key: 'itemsCount', width: 12 },
    { header: 'Итоговая сумма', key: 'totalAmount', width: 20 }
  ];

  styleHeaderRow(summarySheet);

  orders.forEach((order) => {
    const orderTotal = order.items.reduce(
      (sum, item) => sum + Number(item.qty) * Number(item.price),
      0
    );

    const row = summarySheet.addRow({
      number: order.number,
      date: order.date,
      customer: order.customer.name,
      status: STATUS_LABELS[order.status] || order.status,
      itemsCount: Number(order.items.length),
      totalAmount: Number(orderTotal)
    });

    row.getCell('itemsCount').alignment = { horizontal: 'right' };
    row.getCell('totalAmount').alignment = { horizontal: 'right' };
  });

  const lastSummaryDataRow = orders.length + 1;
  const summaryTotalRow = summarySheet.addRow({
    number: 'Итого',
    date: '',
    customer: { formula: `COUNTA(A2:A${lastSummaryDataRow})` },
    status: '',
    itemsCount: { formula: `SUM(E2:E${lastSummaryDataRow})` },
    totalAmount: { formula: `SUM(F2:F${lastSummaryDataRow})` }
  });

  summaryTotalRow.font = { bold: true };
  summaryTotalRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF3F4F6' }
  };
  summaryTotalRow.getCell('customer').numFmt = '0" зак."';
  summaryTotalRow.getCell('customer').alignment = { horizontal: 'right' };
  summaryTotalRow.getCell('itemsCount').alignment = { horizontal: 'right' };
  summaryTotalRow.getCell('totalAmount').alignment = { horizontal: 'right' };

  summarySheet.getColumn('totalAmount').numFmt = CURRENCY_FORMAT;
  summarySheet.autoFilter = 'A1:F1';
  applyBordersToPopulatedCells(summarySheet);
  autoFitColumns(summarySheet);

  // Лист 2: Детализация позиций
  const detailsSheet = workbook.addWorksheet('Детализация позиций', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  detailsSheet.columns = [
    { header: '№ заказа', key: 'number', width: 18 },
    { header: 'Позиция', key: 'title', width: 45 },
    { header: 'Кол-во', key: 'qty', width: 12 },
    { header: 'Цена', key: 'price', width: 16 },
    { header: 'Сумма', key: 'total', width: 18 }
  ];

  styleHeaderRow(detailsSheet);

  let currentRowIndex = 2;
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const qty = Number(item.qty);
      const price = Number(item.price);

      const row = detailsSheet.addRow({
        number: order.number,
        title: item.title,
        qty,
        price,
        total: { formula: `C${currentRowIndex}*D${currentRowIndex}` }
      });

      row.getCell('qty').alignment = { horizontal: 'right' };
      row.getCell('price').alignment = { horizontal: 'right' };
      row.getCell('total').alignment = { horizontal: 'right' };

      currentRowIndex += 1;
    });
  });

  const lastDetailsDataRow = currentRowIndex - 1;
  const detailsTotalRow = detailsSheet.addRow({
    number: 'Итого',
    title: '',
    qty: { formula: `SUM(C2:C${lastDetailsDataRow})` },
    price: '',
    total: { formula: `SUM(E2:E${lastDetailsDataRow})` }
  });

  detailsTotalRow.font = { bold: true };
  detailsTotalRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF3F4F6' }
  };
  detailsTotalRow.getCell('qty').alignment = { horizontal: 'right' };
  detailsTotalRow.getCell('total').alignment = { horizontal: 'right' };

  detailsSheet.getColumn('price').numFmt = CURRENCY_FORMAT;
  detailsSheet.getColumn('total').numFmt = CURRENCY_FORMAT;
  detailsSheet.autoFilter = 'A1:E1';
  applyBordersToPopulatedCells(detailsSheet);
  autoFitColumns(detailsSheet);

  await workbook.xlsx.write(res);
  res.end();
}

module.exports = {
  streamOrdersExcel
};
