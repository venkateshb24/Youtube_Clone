import { Link } from 'react-router-dom';
import { formatCount, formatRelativeDate, normalizeStorageUrl } from '../utils/formatters';

export default function VideoCard({ video, compact = false }) {
  const thumbnail = normalizeStorageUrl(video.thumbnailPath);

  return (
    <Link className={`video-card${compact ? ' compact' : ''}`} to={`/watch/${video._id || video.id}`}>
      <div className="video-thumb">
        {thumbnail ? (
          <img alt={video.title} src={thumbnail} />
        ) : (
          <div className="thumbnail-fallback">
            <span>{video.category || 'video'}</span>
          </div>
        )}
      </div>
      <div className="video-meta">
        <h3>{video.title}</h3>
        <p>{video.owner?.channelName || 'Pulse creator'}</p>
        <span>
          {formatCount(video.views || 0)} views • {formatRelativeDate(video.createdAt)}
        </span>
      </div>
    </Link>
  );
}
