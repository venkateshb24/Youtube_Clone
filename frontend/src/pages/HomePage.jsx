import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import VideoCard from '../components/VideoCard';
import { demoVideos } from '../utils/demoVideos';

const categories = ['all', 'music', 'gaming', 'education', 'technology', 'sports', 'news', 'lifestyle'];

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState('all');
  const [homeFeed, setHomeFeed] = useState([]);
  const [trending, setTrending] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemoFeed, setUsingDemoFeed] = useState(false);

  const query = searchParams.get('q');

  useEffect(() => {
    async function loadHome() {
      setLoading(true);
      try {
        if (query) {
          const response = await api.get('/search', { params: { q: query } });
          const results = response.data.videos || [];
          setSearchResults(results.length ? results : demoVideos.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())));
          setHomeFeed([]);
          setTrending([]);
          setUsingDemoFeed(!results.length);
        } else {
          const [homeResponse, trendingResponse] = await Promise.all([
            api.get('/feed/home', {
              params: category === 'all' ? {} : { category },
            }),
            api.get('/feed/trending'),
          ]);
          const homeItems = homeResponse.data.videos || [];
          const trendingItems = trendingResponse.data.videos || [];
          const categoryDemo = category === 'all' ? demoVideos : demoVideos.filter((item) => item.category === category);
          setHomeFeed(homeItems.length ? homeItems : categoryDemo);
          setTrending(trendingItems.length ? trendingItems : demoVideos.slice().reverse());
          setSearchResults([]);
          setUsingDemoFeed(!homeItems.length);
        }
      } catch (error) {
        const categoryDemo = category === 'all' ? demoVideos : demoVideos.filter((item) => item.category === category);
        setHomeFeed(query ? [] : categoryDemo);
        setTrending(query ? [] : demoVideos.slice().reverse());
        setSearchResults(query ? demoVideos.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())) : []);
        setUsingDemoFeed(true);
      } finally {
        setLoading(false);
      }
    }

    loadHome();
  }, [category, query]);

  const activeVideos = query ? searchResults : homeFeed;

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Modern creator platform</p>
          <h1>Broadcast your story with a sharper, studio-first YouTube clone.</h1>
          <p className="hero-copy">
            PulseTube combines a clean watch experience, a strong creator dashboard, and responsive
            content discovery without looking like another default dashboard clone.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => window.scrollTo({ top: 560, behavior: 'smooth' })} type="button">
              Explore feed
            </button>
            <div className="hero-note">
              <strong>{usingDemoFeed ? 'Demo feed active' : 'Live backend feed'}</strong>
              <span>{usingDemoFeed ? 'Showing built-in sample videos until your database has uploads.' : 'Pulling from your FastAPI backend.'}</span>
            </div>
          </div>
        </div>
        <div className="hero-stats">
          <article>
            <strong>{homeFeed.length || searchResults.length || trending.length}</strong>
            <span>Videos surfaced</span>
          </article>
          <article>
            <strong>360p-1080p</strong>
            <span>Adaptive qualities</span>
          </article>
          <article>
            <strong>MERN</strong>
            <span>Full-stack engine</span>
          </article>
        </div>
      </section>

      <section className="spotlight-grid">
        <article className="spotlight-card primary">
          <p className="eyebrow">This week</p>
          <h3>Studio uploads now flow into a cleaner creator experience.</h3>
          <p>Use the Studio page to publish real videos, then this homepage automatically replaces demo content with your own feed.</p>
        </article>
        <article className="spotlight-card">
          <p className="eyebrow">Quick start</p>
          <h3>Add your own videos</h3>
          <p>Open Studio, sign in, choose a video and thumbnail, and upload. No code change needed for real content.</p>
        </article>
        <article className="spotlight-card">
          <p className="eyebrow">Visual style</p>
          <h3>Premium, editorial, warm.</h3>
          <p>The interface now leans into a studio magazine feel instead of a generic dashboard clone.</p>
        </article>
      </section>

      {!query ? (
        <div className="pill-row">
          {categories.map((item) => (
            <button
              key={item}
              className={`pill${category === item ? ' active' : ''}`}
              onClick={() => setCategory(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{query ? 'Search results' : 'Recommended'}</p>
            <h2>{query ? `Results for "${query}"` : 'Fresh videos for your homepage'}</h2>
          </div>
        </div>

        {loading ? <p className="state-note">Loading content...</p> : null}
        {!loading && !activeVideos.length ? <p className="state-note">No videos found yet. Try a different search, or upload your first video in Studio.</p> : null}

        <div className="video-grid">
          {activeVideos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      </section>

      {!query ? (
        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Momentum</p>
              <h2>Trending right now</h2>
            </div>
          </div>

          <div className="video-grid compact-grid">
            {trending.map((video) => (
              <VideoCard key={video._id} compact video={video} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
