console.log('Файл main.js подключён');

// === Проверка работы JavaScript на странице ===
const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'JavaScript подключён корректно.';
}

if (productOutputElement) {
  const totalCount = products ? products.length : 0;
  const availableCount = products
    ? products.filter((p) => p.isAvailable).length
    : 0;

  productOutputElement.textContent = [
    `Всего товаров в каталоге: ${totalCount}`,
    `Товаров в наличии: ${availableCount}`
  ].join('\n');
}

// === Функции форматирования и расчёта (используются в других модулях) ===

/**
 * Форматирует цену: добавляет пробелы и "руб."
 * @param {number} price - Цена
 * @returns {string} Отформатированная строка цены
 */
function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

/**
 * Рассчитывает размер скидки
 * @param {number} price - Исходная цена
 * @param {number} discountPercent - Процент скидки
 * @returns {number} Размер скидки
 */
function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

/**
 * Рассчитывает итоговую цену со скидкой
 * @param {number} price - Исходная цена
 * @param {number} discountPercent - Процент скидки
 * @returns {number} Итоговая цена
 */
function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

/**
 * Определяет статус товара (в наличии / нет в наличии)
 * @param {Object} product - Объект товара
 * @returns {string} Статус товара
 */
function getProductStatus(product) {
  return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}

/**
 * Создаёт краткое описание товара
 * @param {Object} product - Объект товара
 * @returns {string} Краткое описание
 */
function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)}. Статус: ${status}.`;
}

// Демонстрация работы функций (только если есть products)
if (typeof products !== 'undefined') {
  console.table(products);

  // Вывод сводки по каждому товару в консоль
  products.forEach((product) => {
    console.log(createProductSummary(product));
  });
}