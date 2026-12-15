const { sequelize, Category, Article, syncDatabase } = require('./models');

async function seed() {
  try {
    await syncDatabase({ force: true });

    const categories = await Category.bulkCreate([
      { name: 'Спорт' },
      { name: 'Технологии' },
      { name: 'Наука' },
      { name: 'Культура' },
    ]);

    await Article.bulkCreate([
      {
        title: 'Сборная одержала победу в финале',
        content: 'Решающий гол был забит на последних минутах матча.',
        categoryId: categories[0].id,
      },
      {
        title: 'Новый рекорд на марафоне',
        content: 'Спортсмен улучшил прошлое достижение на 12 секунд.',
        categoryId: categories[0].id,
      },
      {
        title: 'Вышел новый релиз Node.js',
        content: 'Обновление приносит улучшения производительности и стабильности.',
        categoryId: categories[1].id,
      },
      {
        title: 'Учёные открыли новую экзопланету',
        content: 'Планета находится в обитаемой зоне своей звезды.',
        categoryId: categories[2].id,
      },
    ]);

    await Article.create({
      title: 'Открытие выставки современного искусства',
      content: 'В центре города представлена новая экспозиция.',
      categoryId: categories[3].id,
    });

    console.log('База данных синхронизирована и заполнена тестовыми данными.');
  } finally {
    await sequelize.close();
  }
}

seed().catch((err) => {
  console.error('Ошибка при заполнении БД:', err);
  process.exit(1);
});
