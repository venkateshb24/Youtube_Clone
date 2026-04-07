import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import HomePage from './pages/HomePage';
import WatchPage from './pages/WatchPage';
import LibraryPage from './pages/LibraryPage';
import StudioPage from './pages/StudioPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />} path="/">
        <Route element={<HomePage />} index />
        <Route element={<WatchPage />} path="watch/:videoId" />
        <Route element={<LibraryPage />} path="library" />
        <Route element={<StudioPage />} path="studio" />
      </Route>
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}
