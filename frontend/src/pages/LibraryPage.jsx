import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LibraryPage() {
  const { isAuthenticated } = useAuth();
  const [library, setLibrary] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    async function loadLibrary() {
      if (!isAuthenticated) {
        return;
      }
      const [libraryResponse, historyResponse] = await Promise.all([
        api.get('/users/me/library'),
        api.get('/users/me/history'),
      ]);
      setLibrary(libraryResponse.data.library);
      setHistory(historyResponse.data.history || []);
    }

    loadLibrary();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <p className="state-note">Sign in to see your library, watch later, liked videos, and history.</p>;
  }

  return (
    <div className="page-stack">
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Your library</p>
            <h1>Saved content and creator tools in one place</h1>
          </div>
        </div>

        <div className="library-grid">
          <article className="library-card">
            <h3>Watch later</h3>
            <strong>{library?.watchLater?.videos?.length || 0}</strong>
            <span>Saved videos ready for your next session</span>
          </article>
          <article className="library-card">
            <h3>Liked videos</h3>
            <strong>{library?.likedVideos?.videos?.length || 0}</strong>
            <span>Favorites collected from the watch page</span>
          </article>
          <article className="library-card">
            <h3>Custom playlists</h3>
            <strong>{library?.playlists?.length || 0}</strong>
            <span>Manual collections for mood, series, or topics</span>
          </article>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Watch history</p>
            <h2>Recently watched</h2>
          </div>
        </div>

        <div className="history-list">
          {history.map((item) => (
            <article key={item._id} className="history-card">
              <div>
                <strong>{item.video?.title}</strong>
                <p>{item.video?.owner?.channelName}</p>
              </div>
              <span>{item.progress}% watched</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
