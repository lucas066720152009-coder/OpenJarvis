import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { Menu } from 'lucide-react';
import { ApprovalBell } from './ApprovalBell';
import { Sidebar } from './Sidebar/Sidebar';
import { SystemPulse } from './SystemPulse';
import { useAppStore } from '../lib/store';
import { checkBackendConnection } from '../lib/api';

export function Layout() {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const apiUrl = useAppStore((s) => s.settings.apiUrl);
  const apiKey = useAppStore((s) => s.settings.apiKey);
  const [connection, setConnection] = useState<{
    connected: boolean | null;
    message?: string;
  }>({ connected: null });

  useEffect(() => {
    let active = true;
    const check = () => {
      void checkBackendConnection().then((status) => {
        if (active) setConnection(status);
      });
    };
    const initialCheck = window.setTimeout(check, 350);
    const interval = window.setInterval(check, 30000);
    const onFocus = () => check();
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.clearTimeout(initialCheck);
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [apiKey, apiUrl]);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)');
    const closeSidebarOnMobile = () => {
      if (mobile.matches) setSidebarOpen(false);
    };
    closeSidebarOnMobile();
    mobile.addEventListener('change', closeSidebarOnMobile);
    return () => mobile.removeEventListener('change', closeSidebarOnMobile);
  }, [setSidebarOpen]);

  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full w-full overflow-hidden relative app-shell" style={{ paddingTop: '3px' }}>
      <div className="hud-backdrop" aria-hidden="true" />
      <SystemPulse apiReachable={connection.connected} />
      <ApprovalBell />

      {/* Health check banner */}
      {connection.connected === false && (
        <div
          role="alert"
          className="flex items-center gap-3 px-4 py-2 text-sm shrink-0 connection-banner"
          style={{
            background: 'color-mix(in srgb, var(--color-error) 8%, transparent)',
            borderBottom: '1px solid color-mix(in srgb, var(--color-error) 15%, transparent)',
            color: 'var(--color-text)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: 'var(--color-error)' }}
          />
          <span className="min-w-0 flex-1 break-words">
            {connection.message || 'Cannot reach the OpenJarvis backend. Check the server status and API URL.'}
          </span>
          <button
            type="button"
            onClick={() => {
              void checkBackendConnection().then(setConnection);
            }}
            className="text-sm underline cursor-pointer shrink-0 mobile-touch-target"
            style={{ color: 'var(--color-accent)' }}
          >
            Retry
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="text-sm underline cursor-pointer shrink-0 mobile-touch-target"
            style={{ color: 'var(--color-accent)' }}
          >
            Settings
          </button>
        </div>
      )}

      <header className="flex md:hidden items-center gap-3 px-3 py-2 shrink-0 mobile-header">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          aria-expanded={sidebarOpen}
          aria-controls="openjarvis-sidebar"
          className="mobile-touch-target flex items-center justify-center rounded-lg"
          style={{ color: 'var(--color-text)', background: 'var(--color-bg-secondary)' }}
        >
          <Menu size={20} />
        </button>
        <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
          OpenJarvis
        </span>
        <span
          className="ml-auto text-xs truncate"
          style={{ color: connection.connected ? 'var(--color-success)' : 'var(--color-text-tertiary)' }}
        >
          {connection.connected === null ? 'Connecting…' : connection.connected ? 'Connected' : 'Offline'}
        </span>
      </header>

      <div className="flex flex-1 min-h-0 relative z-10">
        <Sidebar />
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/40 md:hidden"
            onClick={() => useAppStore.getState().setSidebarOpen(false)}
          />
        )}
        <main className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden" style={{ background: 'transparent' }}>
          <div className="flex-1 flex flex-col min-w-0 min-h-0 relative z-[2]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
