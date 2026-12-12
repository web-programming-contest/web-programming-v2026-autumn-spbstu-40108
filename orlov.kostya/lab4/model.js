export class Car {
  constructor(make, model, owners = []) {
    this.make = make;
    this.model = model;
    this.owners = [...owners];
  }

  addOwner(name) {
    const owner = name.trim();
    if (owner) {
      this.owners.push(owner);
    }
  }

  removeOwner(name) {
    const ownerIndex = this.owners.indexOf(name.trim());
    if (ownerIndex !== -1) {
      this.owners.splice(ownerIndex, 1);
    }
  }

  get ownerCount() {
    return this.owners.length;
  }
}

export function groupCarsByMake(cars) {
  return cars.reduce((groups, car) => {
    const matchingCars = groups.get(car.make) ?? [];
    matchingCars.push(car);
    groups.set(car.make, matchingCars);
    return groups;
  }, new Map());
}

export function getUniqueOwners(cars) {
  return [...new Set(cars.flatMap((car) => car.owners))].sort((first, second) =>
    first.localeCompare(second, 'ru'),
  );
}

export function groupCarsByOwnerCount(cars) {
  return cars.reduce((groups, car) => {
    const matchingCars = groups.get(car.ownerCount) ?? [];
    matchingCars.push(car);
    groups.set(car.ownerCount, matchingCars);
    return groups;
  }, new Map());
}

export function findCarsByOwner(cars, name) {
  const searchName = name.trim().toLocaleLowerCase('ru');
  return cars.filter((car) =>
    car.owners.some((owner) => owner.toLocaleLowerCase('ru') === searchName),
  );
}

export function findModelsByMake(cars, make) {
  const searchMake = make.trim().toLocaleLowerCase('ru');
  return [
    ...new Set(
      cars
        .filter((car) => car.make.toLocaleLowerCase('ru') === searchMake)
        .map((car) => car.model),
    ),
  ].sort((first, second) => first.localeCompare(second, 'ru'));
}
