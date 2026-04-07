import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Discover' },
  { to: '/library', label: 'Library' },
  { to: '/studio', label: 'Studio' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-card">
        <p className="eyebrow">Navigation</p>
        <nav>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              to={item.to}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-card ambient-card">
        <p className="eyebrow">Pulse picks</p>
        <h3>Build a channel people remember.</h3>
        <p>
          Publish crisp thumbnails, keep descriptions sharp, and use tags that match how people
          really search.
        </p>
      </div>
    </aside>
  );
}
