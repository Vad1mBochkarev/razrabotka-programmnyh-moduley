const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

const REGULAR_FONT_PATH = path.join(__dirname, '..', 'fonts', 'regular.ttf');
const BOLD_FONT_PATH = path.join(__dirname, '..', 'fonts', 'bold.ttf');

const STATUS_LABELS = {
  new: 'Новый',
  paid: 'Оплачен',
  cancelled: 'Отменён'
};

const COLUMNS = {
  index: { x: 40, width: 30, align: 'center' },
  title: { x: 70, width: 235, align: 'left' },
  qty: { x: 305, width: 50, align: 'right' },
  price: { x: 355, width: 95, align: 'right' },
  total: { x: 450, width: 105, align: 'right' }
};

const TABLE_LEFT = 40;
const TABLE_WIDTH = 515;
const HEADER_ROW_HEIGHT = 26;

function formatMoney(amount) {
  const num = Number(amount) || 0;
  const formatted = num
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    .replace('.', ',');
  return `${formatted} ₽`;
}

function drawTableHeader(doc, y) {
  doc.save();
  doc.rect(TABLE_LEFT, y, TABLE_WIDTH, HEADER_ROW_HEIGHT).fill('#1f2937');

  doc.font('Bold').fontSize(9.5).fillColor('#ffffff');
  const textY = y + 8;

  doc.text('№', COLUMNS.index.x + 4, textY, {
    width: COLUMNS.index.width - 8,
    align: COLUMNS.index.align
  });
  doc.text('Наименование', COLUMNS.title.x + 6, textY, {
    width: COLUMNS.title.width - 12,
    align: COLUMNS.title.align
  });
  doc.text('Кол-во', COLUMNS.qty.x + 4, textY, {
    width: COLUMNS.qty.width - 8,
    align: COLUMNS.qty.align
  });
  doc.text('Цена', COLUMNS.price.x + 4, textY, {
    width: COLUMNS.price.width - 8,
    align: COLUMNS.price.align
  });
  doc.text('Сумма', COLUMNS.total.x + 4, textY, {
    width: COLUMNS.total.width - 8,
    align: COLUMNS.total.align
  });

  doc.restore();
  return y + HEADER_ROW_HEIGHT;
}

async function streamOrderPdf(order, verifyUrl, res) {
  const qrBuffer = await QRCode.toBuffer(verifyUrl, {
    width: 110,
    margin: 1
  });

  const doc = new PDFDocument({
    size: 'A4',
    margin: 40,
    bufferPages: true
  });

  doc.pipe(res);

  doc.registerFont('Regular', REGULAR_FONT_PATH);
  doc.registerFont('Bold', BOLD_FONT_PATH);

  // Шапка документа
  const topY = doc.page.margins.top;

  doc.font('Bold').fontSize(18).fillColor('#111827').text(
    `Счёт-накладная № ${order.number}`,
    TABLE_LEFT,
    topY,
    { width: 380 }
  );

  const statusLabel = STATUS_LABELS[order.status] || order.status;
  let infoY = topY + 28;

  doc.font('Regular').fontSize(10).fillColor('#374151');
  doc.text(`Дата заказа: ${order.date}`, TABLE_LEFT, infoY, { width: 380 });
  infoY += 16;
  doc.text(`Клиент: ${order.customer.name}`, TABLE_LEFT, infoY, { width: 380 });
  infoY += 16;
  doc.text(`Email: ${order.customer.email}`, TABLE_LEFT, infoY, { width: 380 });
  infoY += 16;
  doc.font('Bold').fillColor('#111827').text(`Статус: ${statusLabel}`, TABLE_LEFT, infoY, {
    width: 380
  });

  // QR-код в правом верхнем углу
  const qrSize = 95;
  const qrX = TABLE_LEFT + TABLE_WIDTH - qrSize;
  doc.image(qrBuffer, qrX, topY, { width: qrSize, height: qrSize });

  doc.font('Regular').fontSize(7.5).fillColor('#6b7280').text(
    'Проверить заказ',
    qrX - 5,
    topY + qrSize + 3,
    { width: qrSize + 10, align: 'center' }
  );

  // Линия-разделитель под шапкой
  let y = Math.max(infoY + 22, topY + qrSize + 20);
  doc
    .moveTo(TABLE_LEFT, y)
    .lineTo(TABLE_LEFT + TABLE_WIDTH, y)
    .strokeColor('#d1d5db')
    .lineWidth(1)
    .stroke();
  y += 14;

  // Заголовок таблицы
  y = drawTableHeader(doc, y);

  const bottomLimit = doc.page.height - doc.page.margins.bottom - 35;
  let grandTotal = 0;

  // Строки таблицы
  order.items.forEach((item, idx) => {
    const qty = Number(item.qty) || 0;
    const price = Number(item.price) || 0;
    const lineTotal = qty * price;
    grandTotal += lineTotal;

    doc.font('Regular').fontSize(9.5);
    const titleWidth = COLUMNS.title.width - 12;
    const textHeight = doc.heightOfString(item.title, { width: titleWidth });
    const rowHeight = Math.max(textHeight + 12, 24);

    if (y + rowHeight > bottomLimit) {
      doc.addPage();
      y = doc.page.margins.top;
      y = drawTableHeader(doc, y);
    }

    // Чередование фона (зебра)
    if (idx % 2 === 1) {
      doc.save();
      doc.rect(TABLE_LEFT, y, TABLE_WIDTH, rowHeight).fill('#f9fafb');
      doc.restore();
    }

    const cellY = y + 6;
    doc.font('Regular').fontSize(9.5).fillColor('#111827');

    doc.text(String(idx + 1), COLUMNS.index.x + 4, cellY, {
      width: COLUMNS.index.width - 8,
      align: COLUMNS.index.align
    });
    doc.text(item.title, COLUMNS.title.x + 6, cellY, {
      width: titleWidth,
      align: COLUMNS.title.align
    });
    doc.text(String(qty), COLUMNS.qty.x + 4, cellY, {
      width: COLUMNS.qty.width - 8,
      align: COLUMNS.qty.align
    });
    doc.text(formatMoney(price), COLUMNS.price.x + 4, cellY, {
      width: COLUMNS.price.width - 8,
      align: COLUMNS.price.align
    });
    doc.font('Bold').text(formatMoney(lineTotal), COLUMNS.total.x + 4, cellY, {
      width: COLUMNS.total.width - 8,
      align: COLUMNS.total.align
    });

    y += rowHeight;

    // Горизонтальный разделитель строки
    doc
      .moveTo(TABLE_LEFT, y)
      .lineTo(TABLE_LEFT + TABLE_WIDTH, y)
      .strokeColor('#e5e7eb')
      .lineWidth(0.5)
      .stroke();
  });

  // Итоговый блок
  const summaryHeight = 56;
  if (y + summaryHeight > bottomLimit) {
    doc.addPage();
    y = doc.page.margins.top;
  }

  y += 14;
  doc.save();
  doc.rect(TABLE_LEFT, y, TABLE_WIDTH, 40).fill('#f3f4f6');
  doc.restore();

  doc.font('Regular').fontSize(10).fillColor('#374151').text(
    `Всего позиций: ${order.items.length}`,
    TABLE_LEFT + 12,
    y + 13
  );

  doc.font('Bold').fontSize(13).fillColor('#111827').text(
    `Итого к оплате: ${formatMoney(grandTotal)}`,
    TABLE_LEFT + 200,
    y + 11,
    { width: TABLE_WIDTH - 212, align: 'right' }
  );

  // Сквозная нумерация страниц
  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    doc
      .font('Regular')
      .fontSize(9)
      .fillColor('#6b7280')
      .text(
        `Страница ${i + 1} из ${count}`,
        TABLE_LEFT,
        doc.page.height - 30,
        {
          align: 'center',
          width: doc.page.width - TABLE_LEFT * 2,
          lineBreak: false
        }
      );
  }

  doc.end();
}

module.exports = {
  streamOrderPdf
};
