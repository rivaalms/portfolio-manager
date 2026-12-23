import * as migration_20261222_033422_initial from './20261222_033422_initial';
import * as migration_20261223_041718_relasi from './20261223_041718_relasi';
import * as migration_20261223_042805_info_project_profile from './20261223_042805_info_project_profile';

export const migrations = [
  {
    up: migration_20261222_033422_initial.up,
    down: migration_20261222_033422_initial.down,
    name: '20261222_033422_initial',
  },
  {
    up: migration_20261223_041718_relasi.up,
    down: migration_20261223_041718_relasi.down,
    name: '20261223_041718_relasi',
  },
  {
    up: migration_20261223_042805_info_project_profile.up,
    down: migration_20261223_042805_info_project_profile.down,
    name: '20261223_042805_info_project_profile'
  },
];
