const path = require('path');
const express = require('express');
const orders = require('./data/orders');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

function filterOrdersByStatus(status) {
  if (!status || status === 'all') {
    return orders;
  }
  return orders.filter((order) => order.status === status);
}

// 1. Список заказов с опциональной фильтрацией по ?status=
app.get('/api/orders', (req, res) => {
  const filtered = filterOrdersByStatus(req.query.status);
  res.json(filtered);
});

// 2. Экспорт в Excel (.xlsx) — объявляется до параметрических маршрутов :id
app.get('/api/orders/export/xlsx', async (req, res, next) => {
  try {
    const filtered = filterOrdersByStatus(req.query.status);
    if (filtered.length === 0) {
      return res.status(404).json({
        error: 'Заказы по заданному фильтру не найдены'
      });
    }

    const suffix = req.query.status ? `-${req.query.status}` : '';
    const fileName = `orders-report${suffix}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    await streamOrdersExcel(filtered, res);
  } catch (err) {
    next(err);
  }
});

// 3. Данные одного заказа (цель QR-кода)
app.get('/api/orders/:id', (req, res) => {
  const orderId = Number(req.params.id);
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }

  res.json(order);
});

// 4. Генерация PDF-накладной (inline или attachment при ?download=1)
app.get('/api/orders/:id/pdf', async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const order = orders.find((item) => item.id === orderId);

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const isDownload = req.query.download === '1';
    const disposition = isDownload ? 'attachment' : 'inline';
    const fileName = `order-${order.number}.pdf`;
    const verifyUrl = `${req.protocol}://${req.get('host')}/api/orders/${order.id}`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${fileName}"`
    );

    await streamOrderPdf(order, verifyUrl, res);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
  });
}

module.exports = app;
