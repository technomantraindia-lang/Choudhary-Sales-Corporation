import * as migration_20261221_065147_initial from './20261221_065147_initial';
import * as migration_20261221_085155_hero_video from './20261221_085155_hero_video';

export const migrations = [
  {
    up: migration_20261221_065147_initial.up,
    down: migration_20261221_065147_initial.down,
    name: '20261221_065147_initial',
  },
  {
    up: migration_20261221_085155_hero_video.up,
    down: migration_20261221_085155_hero_video.down,
    name: '20261221_085155_hero_video'
  },
];
