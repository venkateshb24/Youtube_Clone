import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/VideoCard';
import { formatCount, normalizeStorageUrl } from '../utils/formatters';
import { demoComments, demoVideos, getDemoVideo } from '../utils/demoVideos';

export default function WatchPage() {
  const { videoId } = useParams();
  const { isAuthenticated } = useAuth();
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [related, setRelated] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [status, setStatus] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(false);

  async function loadVideo() {
    const demoVideo = getDemoVideo(videoId);
    if (demoVideo) {
      setVideo(demoVideo);
      setComments(demoComments);
      setRelated(demoVideos.filter((item) => item._id !== videoId));
      setIsDemoMode(true);
      return;
    }

    try {
      const [videoResponse, commentsResponse, relatedResponse] = await Promise.all([
        api.get(`/videos/${videoId}`),
        api.get(`/videos/${videoId}/comments`),
        api.get('/feed/trending'),
      ]);

      setVideo(videoResponse.data.video);
      setComments(commentsResponse.data.comments || []);
      setRelated((relatedResponse.data.videos || []).filter((item) => item._id !== videoId));
      setIsDemoMode(false);
    } catch (error) {
      setVideo(demoVideos[0]);
      setComments(demoComments);
      setRelated(demoVideos.slice(1));
      setIsDemoMode(true);
    }
  }

  useEffect(() => {
    loadVideo();
    if (!videoId.startsWith('demo-')) {
      api.post(`/videos/${videoId}/view`).catch(() => undefined);
      api.post(`/history/${videoId}`, { progress: 0 }).catch(() => undefined);
    }
  }, [videoId]);

  async function react(type) {
    if (isDemoMode) {
      setStatus('Demo videos are view-only. Upload a real video to use live reactions.');
      return;
    }
    if (!isAuthenticated) {
      setStatus('Sign in to react to videos.');
      return;
    }

    await api.post(`/videos/${videoId}/reaction`, { type });
    setStatus(type === 'like' ? 'Saved to liked videos.' : 'Reaction updated.');
    await loadVideo();
  }

  async function subscribe() {
    if (isDemoMode) {
      setStatus('Demo channels are static showcase content.');
      return;
    }
    if (!isAuthenticated || !video?.owner?._id) {
      setStatus('Sign in to subscribe.');
      return;
    }

    await api.post(`/channels/${video.owner._id}/subscribe`);
    setStatus('Subscribed successfully.');
    await loadVideo();
  }

  async function submitComment(event) {
    event.preventDefault();
    if (isDemoMode) {
      setStatus('Comments are disabled on demo videos. Upload real content to unlock live conversation.');
      return;
    }
    if (!isAuthenticated) {
      setStatus('Sign in to post comments.');
      return;
    }

    await api.post('/comments', { videoId, content: commentText });
    setCommentText('');
    await loadVideo();
  }

  if (!video) {
    return <p className="state-note">Loading watch page...</p>;
  }

  const streamSource =
    video.variants?.[0]?.path
      ? normalizeStorageUrl(video.variants[0].path)
      : normalizeStorageUrl(video.sourcePath);

  return (
    <div className="watch-layout">
      <section className="watch-main">
        <div className="player-frame">
          <video controls poster={normalizeStorageUrl(video.thumbnailPath)} src={streamSource} />
        </div>

        <div className="watch-meta-card">
          <p className="eyebrow">{video.category}</p>
          <h1>{video.title}</h1>
          <p className="watch-subtext">
            {formatCount(video.views)} views • {video.owner?.channelName}
          </p>
          <p>{video.description}</p>

          {isDemoMode ? (
            <div className="demo-banner">
              <strong>Demo video active</strong>
              <span>This sample is bundled into the frontend so the watch page looks complete before your real uploads are ready.</span>
            </div>
          ) : null}

          <div className="action-row">
            <button className="primary-button" onClick={() => react('like')} type="button">
              Like {formatCount(video.likesCount)}
            </button>
            <button className="ghost-button" onClick={() => react('dislike')} type="button">
              Dislike {formatCount(video.dislikesCount)}
            </button>
            <button className="ghost-button" onClick={subscribe} type="button">
              Subscribe
            </button>
          </div>

          {status ? <p className="state-note">{status}</p> : null}
        </div>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Conversation</p>
              <h2>Comments</h2>
            </div>
          </div>

          <form className="comment-form" onSubmit={submitComment}>
            <textarea
              placeholder={isDemoMode ? 'Demo comments are read-only' : 'Drop a thoughtful comment'}
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              disabled={isDemoMode}
            />
            <button className="primary-button" disabled={isDemoMode} type="submit">
              Post comment
            </button>
          </form>

          <div className="comment-list">
            {comments.map((comment) => (
              <article key={comment._id} className="comment-card">
                <strong>{comment.user?.channelName || 'Viewer'}</strong>
                <p>{comment.content}</p>
                {comment.replies?.length ? (
                  <div className="reply-list">
                    {comment.replies.map((reply) => (
                      <div key={reply._id} className="reply-item">
                        <strong>{reply.user?.channelName || 'Creator'}</strong>
                        <p>{reply.content}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      </section>

      <aside className="watch-sidebar">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Keep watching</p>
            <h2>More videos</h2>
          </div>
        </div>
        <div className="related-list">
          {related.slice(0, 6).map((item) => (
            <VideoCard key={item._id} compact video={item} />
          ))}
        </div>
      </aside>
    </div>
  );
}
