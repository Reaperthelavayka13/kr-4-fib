// === catalog.js — Поиск, фильтрация, сортировка и вывод карточек товаров ===

// Элементы страницы
const productsContainer = document.querySelector('[data-products-container]');
const searchInput = document.querySelector('#catalog-search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort-select');
const catalogCount = document.querySelector('.catalog-count');
const catalogEmpty = document.querySelector('.catalog-empty');

if (!productsContainer) {
  console.warn('Контейнер товаров не найден. Проверьте data-products-container.');
}

// === Состояние каталога ===
const catalogState = {
  query: '',
  category: 'all',
  sort: 'default'
};

// === Функции подготовки данных ===

/**
 * Поиск товаров по названию (регистронезависимый)
 * @param {Array} products - Массив товаров
 * @param {string} query - Поисковая строка
 * @returns {Array} Отфильтрованный массив
 */
function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();

  if (normalizedQuery === '') {
    return products;
  }

  return products.filter((product) => {
    return product.title.toLowerCase().includes(normalizedQuery);
  });
}

/**
 * Фильтрация товаров по категории
 * @param {Array} products - Массив товаров
 * @param {string} category - Категория ('all' — все товары)
 * @returns {Array} Отфильтрованный массив
 */
function filterProductsByCategory(products, category) {
  if (category === 'all') {
    return products;
  }

  return products.filter((product) => {
    return product.category === category;
  });
}

/**
 * Сортировка товаров
 * @param {Array} products - Массив товаров
 * @param {string} sortType - Тип сортировки (default, price-asc, price-desc, title-asc)
 * @returns {Array} Отсортированная копия массива
 */
function sortProducts(products, sortType) {
  const productsCopy = [...products];

  if (sortType === 'price-asc') {
    return productsCopy.sort((a, b) => a.price - b.price);
  }

  if (sortType === 'price-desc') {
    return productsCopy.sort((a, b) => b.price - a.price);
  }

  if (sortType === 'title-asc') {
    return productsCopy.sort((a, b) => a.title.localeCompare(b.title));
  }

  return productsCopy;
}

/**
 * Комбинированная подготовка товаров: поиск → фильтр → сортировка
 * @param {Array} products - Исходный массив товаров
 * @param {Object} state - Состояние каталога { query, category, sort }
 * @returns {Array} Подготовленный массив
 */
function getPreparedProducts(products, state) {
  let result = [...products];

  result = searchProducts(result, state.query);
  result = filterProductsByCategory(result, state.category);
  result = sortProducts(result, state.sort);

  return result;
}

// === Функции создания DOM-элементов ===

/**
 * Создаёт DOM-элемент карточки товара
 * @param {Object} product - Объект товара
 * @returns {HTMLElement} Карточка товара
 */
function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card', 'card', 'h-100', 'shadow-sm');

  // Изображение
  const imageWrapper = document.createElement('div');
  imageWrapper.classList.add('product-card__image-wrapper');

  const image = document.createElement('img');
  image.classList.add('product-card__image', 'card-img-top');
  image.src = product.image;
  image.alt = product.title;
  image.loading = 'lazy';
  imageWrapper.append(image);

  // Тело карточки
  const cardBody = document.createElement('div');
  cardBody.classList.add('card-body', 'd-flex', 'flex-column');

  // Заголовок
  const title = document.createElement('h3');
  title.classList.add('product-card__title', 'card-title', 'h5');
  title.textContent = product.title;

  // Описание
  const description = document.createElement('p');
  description.classList.add('product-card__description', 'card-text', 'text-muted');
  description.textContent = product.description;

  // Рейтинг
  const rating = document.createElement('p');
  rating.classList.add('product-card__rating', 'mb-1');
  rating.textContent = `★ ${product.rating}`;

  // Цена
  const price = document.createElement('p');
  price.classList.add('product-card__price', 'fw-bold', 'fs-5', 'mt-auto');
  price.textContent = formatPrice(product.price);

  // Скидка
  if (product.discountPercent > 0) {
    const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
    const priceRow = document.createElement('div');
    priceRow.classList.add('d-flex', 'align-items-center', 'gap-2', 'mb-2');

    const oldPrice = document.createElement('span');
    oldPrice.classList.add('text-muted', 'text-decoration-line-through', 'small');
    oldPrice.textContent = formatPrice(product.price);

    const discountBadge = document.createElement('span');
    discountBadge.classList.add('badge', 'bg-danger');
    discountBadge.textContent = `-${product.discountPercent}%`;

    priceRow.append(oldPrice, discountBadge);

    price.textContent = formatPrice(finalPrice);

    cardBody.append(title, description, rating, priceRow, price);
  } else {
    cardBody.append(title, description, rating, price);
  }

  // Статус
  const status = document.createElement('p');
  status.classList.add('product-card__status', 'mb-2');
  status.textContent = getProductStatus(product);

  // Кнопка
  const button = document.createElement('button');
  button.classList.add('product-card__button', 'btn', 'w-100');
  button.type = 'button';
  button.dataset.action = 'add-to-cart';
  button.dataset.productId = String(product.id);

  if (!product.isAvailable) {
    button.disabled = true;
    button.classList.add('btn-secondary');
    button.textContent = 'Нет в наличии';
  } else {
    button.classList.add('btn-primary');
    button.textContent = 'В корзину';
  }

  cardBody.append(status, button);
  card.append(imageWrapper, cardBody);

  return card;
}

// === Функции рендера ===

/**
 * Выводит карточки товаров на страницу
 * @param {Array} productsToRender - Массив товаров для отображения
 */
function renderProducts(productsToRender) {
  // Очистка контейнера
  productsContainer.textContent = '';

  // Количество найденных товаров
  if (catalogCount) {
    catalogCount.textContent = `Найдено товаров: ${productsToRender.length}`;
  }

  // Пустое состояние
  if (catalogEmpty) {
    catalogEmpty.hidden = productsToRender.length > 0;
  }

  // Вывод карточек
  productsToRender.forEach((product) => {
    const col = document.createElement('div');
    col.classList.add('col-12', 'col-md-6', 'col-lg-4');
    const card = createProductCard(product);
    col.append(card);
    productsContainer.append(col);
  });
}

/**
 * Обновляет каталог: применяет поиск, фильтр, сортировку и перерисовывает карточки
 */
function updateCatalog() {
  const preparedProducts = getPreparedProducts(products, catalogState);
  renderProducts(preparedProducts);
}

// === Обработчики событий ===

// Поиск
if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    catalogState.query = event.target.value;
    updateCatalog();
  });
}

// Фильтр по категории
if (categoryFilter) {
  categoryFilter.addEventListener('change', (event) => {
    catalogState.category = event.target.value;
    updateCatalog();
  });
}

// Сортировка
if (sortSelect) {
  sortSelect.addEventListener('change', (event) => {
    catalogState.sort = event.target.value;
    updateCatalog();
  });
}

// === Делегирование событий для кнопок товаров ===
if (productsContainer) {
  productsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="add-to-cart"]');

    if (!button) {
      return;
    }

    const productId = Number(button.dataset.productId);
    const selectedProduct = products.find((product) => product.id === productId);

    if (!selectedProduct) {
      console.warn('Товар не найден:', productId);
      return;
    }

    console.log(`Товар добавлен в корзину: ${selectedProduct.title}`);
  });
}

// === Первичный вывод товаров ===
if (productsContainer) {
  updateCatalog();
}