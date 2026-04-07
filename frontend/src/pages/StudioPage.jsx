import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCount } from '../utils/formatters';

const initialForm = {
  title: '',
  description: '',
  category: 'education',
  visibility: 'public',
  tags: 'mern,clone,creator',
};

export default function StudioPage() {
  const { isAuthenticated } = useAuth();
  const [overview, setOverview] = useState(null);
  const [videos, setVideos] = useState([]);
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState({ video: null, thumbnail: null });
  const [busy, setBusy] = useState(false);

  async function loadStudio() {
    if (!isAuthenticated) {
      return;
    }
    const [overviewResponse, videosResponse] = await Promise.all([
      api.get('/dashboard/overview'),
      api.get('/videos', { params: { mine: true } }),
    ]);

    setOverview(overviewResponse.data.overview);
    setVideos(videosResponse.data.videos || []);
  }

  useEffect(() => {
    loadStudio();
  }, [isAuthenticated]);

  async function handleUpload(event) {
    event.preventDefault();
    if (!files.video) {
      setStatus('Select a video file first.');
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    payload.append('video', files.video);
    if (files.thumbnail) {
      payload.append('thumbnail', files.thumbnail);
    }

    setBusy(true);
    setStatus('');

    try {
      await api.post('/videos', payload);
      setStatus('Upload started. Processing status will update after the backend finishes.');
      setForm(initialForm);
      setFiles({ video: null, thumbnail: null });
      await loadStudio();
    } catch (error) {
      setStatus(error.response?.data?.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  if (!isAuthenticated) {
    return <p className="state-note">Sign in to open the creator studio and upload videos.</p>;
  }

  return (
    <div className="page-stack">
      <section className="studio-banner">
        <div>
          <p className="eyebrow">Creator studio</p>
          <h1>Ship polished uploads and track momentum in real time.</h1>
        </div>
        <div className="hero-stats">
          <article>
            <strong>{overview?.totalVideos || 0}</strong>
            <span>Uploads</span>
          </article>
          <article>
            <strong>{formatCount(overview?.totalViews || 0)}</strong>
            <span>Views</span>
          </article>
          <article>
            <strong>{formatCount(overview?.subscriberCount || 0)}</strong>
            <span>Subscribers</span>
          </article>
        </div>
      </section>

      <div className="studio-grid">
        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Upload pipeline</p>
              <h2>Publish a new video</h2>
            </div>
          </div>

          <form className="upload-form" onSubmit={handleUpload}>
            <label>
              Title
              <input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
              />
            </label>
            <label>
              Tags
              <input
                value={form.tags}
                onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))}
              />
            </label>
            <div className="form-row">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, category: event.target.value }))
                  }
                >
                  <option value="education">Education</option>
                  <option value="technology">Technology</option>
                  <option value="gaming">Gaming</option>
                  <option value="music">Music</option>
                </select>
              </label>
              <label>
                Visibility
                <select
                  value={form.visibility}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, visibility: event.target.value }))
                  }
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="unlisted">Unlisted</option>
                </select>
              </label>
            </div>
            <label>
              Video file
              <input
                accept="video/*"
                onChange={(event) =>
                  setFiles((current) => ({ ...current, video: event.target.files?.[0] || null }))
                }
                type="file"
              />
            </label>
            <label>
              Thumbnail
              <input
                accept="image/*"
                onChange={(event) =>
                  setFiles((current) => ({ ...current, thumbnail: event.target.files?.[0] || null }))
                }
                type="file"
              />
            </label>
            {status ? <p className="state-note">{status}</p> : null}
            <button className="primary-button" disabled={busy} type="submit">
              {busy ? 'Uploading...' : 'Start upload'}
            </button>
          </form>
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Catalog</p>
              <h2>Your videos</h2>
            </div>
          </div>

          <div className="studio-list">
            {videos.map((video) => (
              <article key={video._id} className="studio-card">
                <div>
                  <strong>{video.title}</strong>
                  <p>{video.category}</p>
                </div>
                <div className="studio-chip-group">
                  <span className="status-chip">{video.processingStatus}</span>
                  <span className="status-chip">{video.visibility}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
