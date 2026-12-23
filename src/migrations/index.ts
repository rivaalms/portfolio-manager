import * as migration_20261222_033422_initial from './20261222_033422_initial';
import * as migration_20261223_041718_relasi from './20261223_041718_relasi';
import * as migration_20261223_042805_info_project_profile from './20261223_042805_info_project_profile';
import * as migration_20261223_044919_mcp from './20261223_044919_mcp';
import * as migration_20261223_071015_media_links from './20261223_071015_media_links';
import * as migration_20261223_071532_profile_cv_file from './20261223_071532_profile_cv_file';
import * as migration_20261223_101041_profile_site_text from './20261223_101041_profile_site_text';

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
    name: '20261223_042805_info_project_profile',
  },
  {
    up: migration_20261223_044919_mcp.up,
    down: migration_20261223_044919_mcp.down,
    name: '20261223_044919_mcp',
  },
  {
    up: migration_20261223_071015_media_links.up,
    down: migration_20261223_071015_media_links.down,
    name: '20261223_071015_media_links',
  },
  {
    up: migration_20261223_071532_profile_cv_file.up,
    down: migration_20261223_071532_profile_cv_file.down,
    name: '20261223_071532_profile_cv_file',
  },
  {
    up: migration_20261223_101041_profile_site_text.up,
    down: migration_20261223_101041_profile_site_text.down,
    name: '20261223_101041_profile_site_text'
  },
];
