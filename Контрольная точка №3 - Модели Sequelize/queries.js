const { sequelize, Category, Article, syncDatabase } = require('./models');

async function runQueries() {
  try {
    await syncDatabase();

    const allArticles = await Article.findAll();
    console.log('1. Все статьи:', allArticles.map((a) => a.toJSON()));

    const articleById = await Article.findByPk(1);
    console.log('2. Статья по id=1:', articleById ? articleById.toJSON() : null);

    const sportArticles = await Article.findAll({
      include: [
        {
          model: Category,
          where: { name: 'Спорт' },
        },
      ],
    });
    console.log('3. Статьи категории «Спорт»:', sportArticles.map((a) => a.toJSON()));

    const techCategory = await Category.findOne({ where: { name: 'Технологии' } });
    const createdArticle = await Article.create({
      title: 'ИИ помогает в анализе данных',
      content: 'Новые инструменты ускоряют обработку больших объёмов информации.',
      categoryId: techCategory.id,
    });
    console.log('4. Созданная статья:', createdArticle.toJSON());

    const allCategories = await Category.findAll();
    console.log('5. Все категории:', allCategories.map((c) => c.toJSON()));
  } finally {
    await sequelize.close();
  }
}

runQueries().catch((err) => {
  console.error('Ошибка выполнения запросов:', err);
  process.exit(1);
});
