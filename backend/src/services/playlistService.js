const Playlist = require('../models/Playlist');

async function ensureSystemPlaylist(ownerId, systemType, title) {
  let playlist = await Playlist.findOne({ owner: ownerId, systemType });
  if (!playlist) {
    playlist = await Playlist.create({
      owner: ownerId,
      systemType,
      title,
      visibility: 'private',
      description: '',
    });
  }

  return playlist;
}

module.exports = { ensureSystemPlaylist };
