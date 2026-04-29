import { Outlet } from '@tanstack/react-router';

export function RootComponent() {
  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        maxWidth: 800,
        margin: '40px auto',
        padding: '0 16px',
      }}
    >
      <header style={{ borderBottom: '1px solid #eee', paddingBottom: 16, marginBottom: 32 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>GSD Learning Platform</h1>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
