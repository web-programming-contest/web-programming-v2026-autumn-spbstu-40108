export class ClothingItem {
  constructor(id, name, size, colors = []) {
    this.id = id;
    this.name = name;
    this.size = size;
    this.colors = [...colors];
  }

  addColor(color) {
    this.colors.push(color);
  }

  removeColor(color) {
    this.colors = this.colors.filter((item) => item !== color);
  }

  get colorsCount() {
    return this.colors.length;
  }
}

export function groupItemsBySize(items) {
  const result = new Map();

  for (const item of items) {
    if (!result.has(item.size)) {
      result.set(item.size, []);
    }

    result.get(item.size).push(item);
  }

  return result;
}

export function getUniqueColors(items) {
  return [...new Set(items.flatMap((item) => item.colors))];
}

export function findItemsByColor(items, color) {
  return items.filter((item) => item.colors.includes(color));
}

export function groupItemsByColorCount(items) {
  const result = new Map();

  for (const item of items) {
    const count = item.colors.length;

    if (!result.has(count)) {
      result.set(count, []);
    }

    result.get(count).push(item);
  }

  return result;
}

export function findItemsAboveColorCount(items, n) {
  return items.filter((item) => item.colors.length > n);
}
