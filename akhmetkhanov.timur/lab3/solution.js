export function intersection(arr1, arr2) {
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) {
    return [];
  }

  const secondSet = new Set(arr2);
  const resultSet = new Set();

  for (const item of arr1) {
    if (secondSet.has(item)) {
      resultSet.add(item);
    }
  }

  return Array.from(resultSet);
}
