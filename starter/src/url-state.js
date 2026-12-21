export const DEFAULT_FILTERS = Object.freeze({
  query: "",
  category: "all",
  onlyInStock: false,
  sort: "default",
});

const ALLOWED_SORTS = new Set([
  "default",
  "price-asc",
  "price-desc",
  "rating-desc",
  "title-asc",
]);

export function readFiltersFromUrl(url, availableCategories) {
  // TODO: прочитайте query, category, stock и sort из url.searchParams.
  // Неизвестные category и sort замените значениями по умолчанию.
  console.log("URL для чтения:", url.href);
  console.log("Доступные категории:", availableCategories);
  console.log("Допустимые варианты сортировки:", ALLOWED_SORTS);

  return { ...DEFAULT_FILTERS };
}

export function createUrlWithFilters(filters, currentUrl) {
  // TODO: создайте новый URL и запишите в него только не-default фильтры.
  // Пустые/default параметры должны удаляться из адреса.
  console.log("Фильтры для URL:", filters);

  return new URL(currentUrl);
}

export function writeFiltersToHistory(filters, mode = "replace") {
  // TODO: получите nextUrl через createUrlWithFilters().
  // mode === "push"  → history.pushState()
  // иначе            → history.replaceState()
  console.log("Режим History API:", mode, filters);
}
