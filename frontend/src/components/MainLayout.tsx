import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function MainLayout() {
  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main
        style={{
          width: '100%',
          minHeight: '100vh',
          background: 'var(--background)',
          padding: '24px 32px'
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
