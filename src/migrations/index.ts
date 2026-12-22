import * as migration_20261222_033422_initial from './20261222_033422_initial';

export const migrations = [
  {
    up: migration_20261222_033422_initial.up,
    down: migration_20261222_033422_initial.down,
    name: '20261222_033422_initial'
  },
];
