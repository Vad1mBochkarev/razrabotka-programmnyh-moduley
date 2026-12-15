const orders = [
  {
    id: 1,
    number: 'INV-2026-001',
    date: '2026-12-01',
    customer: {
      name: 'Смирнов Алексей Владимирович',
      email: 'a.smirnov@example.ru'
    },
    status: 'paid',
    items: [
      {
        title: 'Рабочая станция Dell Precision 3660 Tower (Intel Core i7-13700, 32 ГБ DDR5, SSD 1 ТБ)',
        qty: 2,
        price: 145000
      },
      {
        title: 'Монитор Dell UltraSharp U2723QE 27" 4K IPS Black с концентратором USB-C и RJ45',
        qty: 4,
        price: 62500
      },
      {
        title: 'Механическая клавиатура Keychron K8 Pro QMK/VIA беспроводная с русской раскладкой',
        qty: 3,
        price: 11900
      },
      {
        title: 'Мышь беспроводная Logitech MX Master 3S для бизнеса, графитовый цвет, USB-C',
        qty: 3,
        price: 9800
      },
      {
        title: 'Коммутатор управляемый MikroTik CRS326-24G-2S+RM (24x1G Ethernet, 2x10G SFP+)',
        qty: 1,
        price: 24500
      },
      {
        title: 'Источник бесперебойного питания APC Back-UPS Pro 1500VA BR1500G-RS с LCD-экраном',
        qty: 2,
        price: 34200
      },
      {
        title: 'Кабель патч-корд UTP Cat.6 литой 2 метра серый (упаковка 10 шт.)',
        qty: 5,
        price: 1850
      },
      {
        title: 'Док-станция Thunderbolt 4 универсальная с поддержкой двух 4K-мониторов и 96 Вт PD',
        qty: 2,
        price: 27400
      },
      {
        title: 'Веб-камера Logitech Brio 4K Pro Stream с поддержкой Windows Hello и HDR',
        qty: 3,
        price: 18900
      },
      {
        title: 'Гарнитура проводная Jabra Evolve2 40 USB-C MS Stereo с активным шумоподавлением',
        qty: 4,
        price: 13400
      },
      {
        title: 'Твердотельный накопитель Samsung 990 PRO 2 ТБ NVMe M.2 PCIe 4.0 для серверов',
        qty: 4,
        price: 21500
      },
      {
        title: 'Сетевое хранилище Synology DiskStation DS923+ (4 отсека, AMD Ryzen R1600, 4 ГБ)',
        qty: 1,
        price: 78000
      },
      {
        title: 'Жёсткий диск для NAS Seagate IronWolf Pro 8 ТБ 7200 об/мин SATA III 256 МБ кэш',
        qty: 4,
        price: 26800
      },
      {
        title: 'Маршрутизатор корпоративный Ubiquiti UniFi Dream Machine Pro (UDM-Pro) 10G SFP+',
        qty: 1,
        price: 49900
      },
      {
        title: 'Точка доступа Wi-Fi 6E Ubiquiti UniFi U6 Enterprise с поддержкой PoE+ 2.5GbE',
        qty: 3,
        price: 31500
      },
      {
        title: 'Стойка серверная напольная 19" 22U 600x800 мм со стеклянной дверью и перфорацией',
        qty: 1,
        price: 42000
      },
      {
        title: 'Блок розеток 19" 1U горизонтальный на 8 евророзеток с выключателем и шнуром 3 м',
        qty: 2,
        price: 3200
      },
      {
        title: 'Адаптер питания GaN 100W 4-портовый (2xUSB-C, 2xUSB-A) с кабелем USB-C 2 м',
        qty: 6,
        price: 4500
      },
      {
        title: 'Кронштейн настольный Ergotron LX для монитора до 34" с газовой пружиной, чёрный',
        qty: 4,
        price: 19200
      },
      {
        title: 'МФУ лазерное цветное HP Color LaserJet Pro M479fdw с двусторонней печатью и Wi-Fi',
        qty: 1,
        price: 58700
      },
      {
        title: 'Картридж оригинальный HP 415A чёрный повышенной ёмкости для LaserJet Pro M479',
        qty: 3,
        price: 11200
      },
      {
        title: 'Бумага офисная формата A4 SvetoCopy Classic 80 г/м², 500 листов (коробка 5 пачек)',
        qty: 10,
        price: 2400
      },
      {
        title: 'Фильтр сетевой Pilot Pro 5 метров с защитой от импульсных помех и 6 розетками',
        qty: 6,
        price: 2100
      },
      {
        title: 'Флеш-накопитель SanDisk Extreme PRO 128 ГБ USB 3.2 Gen 1 в алюминиевом корпусе',
        qty: 8,
        price: 2950
      },
      {
        title: 'Кабель HDMI 2.1 Ultra High Speed 8K@60Hz 3 метра в нейлоновой оплётке, позолоченный',
        qty: 5,
        price: 1450
      },
      {
        title: 'Подставка охлаждающая для ноутбука с регулировкой угла наклона и двумя вентиляторами',
        qty: 3,
        price: 3600
      },
      {
        title: 'Лицензия программного обеспечения для резервного копирования рабочих станций (1 год)',
        qty: 5,
        price: 8900
      }
    ]
  },
  {
    id: 2,
    number: 'INV-2026-002',
    date: '2026-12-05',
    customer: {
      name: 'Кузнецова Елена Сергеевна',
      email: 'e.kuznetsova@example.ru'
    },
    status: 'new',
    items: [
      {
        title: 'Ноутбук Apple MacBook Pro 14" M4 Pro 24 ГБ / 512 ГБ SSD Space Black',
        qty: 1,
        price: 215000
      },
      {
        title: 'Переходник Apple USB-C Digital AV Multiport Adapter (HDMI, USB-A, USB-C)',
        qty: 1,
        price: 7900
      },
      {
        title: 'Чехол-папка кожаный для ноутбука 14" с магнитной застёжкой',
        qty: 1,
        price: 4800
      },
      {
        title: 'Внешний SSD Samsung T7 Shield 1 ТБ USB 3.2 Gen 2 с защитой IP65',
        qty: 2,
        price: 12900
      }
    ]
  },
  {
    id: 3,
    number: 'INV-2026-003',
    date: '2026-12-08',
    customer: {
      name: 'Волков Дмитрий Андреевич',
      email: 'd.volkov@example.ru'
    },
    status: 'cancelled',
    items: [
      {
        title: 'Проектор лазерный Epson EB-L210W WXGA 4500 люмен для переговорных комнат',
        qty: 1,
        price: 132000
      },
      {
        title: 'Экран проекционный настенный с электроприводом 200x150 см (16:10)',
        qty: 1,
        price: 28500
      },
      {
        title: 'Крепление потолочное универсальное для проектора с кабель-каналом',
        qty: 1,
        price: 4200
      }
    ]
  },
  {
    id: 4,
    number: 'INV-2026-004',
    date: '2026-12-12',
    customer: {
      name: 'Морозова Ольга Николаевна',
      email: 'o.morozova@example.ru'
    },
    status: 'paid',
    items: [
      {
        title: 'Планшет графический Wacom Intuos Pro Medium PTH-660 с пером Pro Pen 2',
        qty: 2,
        price: 38900
      },
      {
        title: 'Сменные наконечники для пера Wacom Pro Pen 2 (набор 10 шт.)',
        qty: 4,
        price: 1650
      }
    ]
  }
];

module.exports = orders;
