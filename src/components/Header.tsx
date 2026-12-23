import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Download, Menu, Smartphone, Volume2, VolumeX, X } from 'lucide-react';
import { Logo } from './Logo';
import { Modal } from './Modal';
import { useApp } from '../store/AppContext';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { playSound, unlockAudio } from '../lib/sound';

const NAV = [
  { to: '/#modes', label: 'Modes', hash: 'modes' },
  { to: '/categories', label: 'Word packs' },
  { to: '/how-to-play', label: 'How to play' },
  { to: '/stats', label: 'My stats' },
];

export function SoundToggle({ className = '' }: { className?: string }) {
  const { settings, updateSettings } = useApp();
  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      aria-label={settings.sound ? 'Mute sound effects' : 'Turn sound effects on'}
      aria-pressed={settings.sound}
      onClick={() => {
        unlockAudio();
        updateSettings({ sound: !settings.sound });
        if (!settings.sound) {
          window.setTimeout(() => playSound('toggle'), 20);
        }
      }}
      title={settings.sound ? 'Sound on' : 'Sound off'}
    >
      {settings.sound ? <Volume2 size={20} strokeWidth={2.4} /> : <VolumeX size={20} strokeWidth={2.4} />}
    </button>
  );
}

export function Header() {
  const location = useLocation();
  const { settings } = useApp();
  const install = useInstallPrompt();
  const [menuOpen, setMenuOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const handleInstallClick = async () => {
    if (install.canInstall) {
      const result = await install.promptInstall();
      if (result === 'accepted') setInstallOpen(false);
    } else {
      setInstallOpen(true);
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Logo />
          <nav className="desktop-nav" aria-label="Main navigation">
            {NAV.map((item) =>
              item.hash ? (
                <Link key={item.to} to={item.to} className="nav-link">
                  {item.label}
                </Link>
              ) : (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>
          <div className="header-actions">
            {!install.isStandalone ? (
              <button type="button" className="btn btn-sm btn-ink install-btn" onClick={handleInstallClick}>
                <Download size={16} strokeWidth={2.6} />
                <span>Install app</span>
              </button>
            ) : (
              <span className="installed-pill">
                <Smartphone size={14} /> Installed
              </span>
            )}
            <SoundToggle />
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={21} strokeWidth={2.5} /> : <Menu size={21} strokeWidth={2.5} />}
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
                {item.label}
              </Link>
            ))}
            <button type="button" className="btn btn-lime btn-block" onClick={handleInstallClick}>
              <Download size={17} /> Install Zinger
            </button>
          </nav>
        ) : null}
      </header>

      <Modal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
        title={install.isStandalone ? 'Zinger is installed!' : 'Put Zinger on your home screen'}
        size="md"
      >
        {install.isStandalone ? (
          <p>
            You’re running the installed app. Local modes work without a signal — open Zinger from your home screen,
            dock, or app list anytime.
          </p>
        ) : (
          <>
            <p className="modal-lead">
              Zinger is a progressive web app: it installs in a couple of taps, opens full-screen like a native app,
              and keeps every solo and pass-and-play mode working offline.
            </p>
            <div className="install-steps">
              <div className="install-step">
                <span className="step-num">1</span>
                <div>
                  <strong>On Chrome or Edge (computer / Android)</strong>
                  <p>
                    Open the browser menu (⋮) and choose <b>Install Zinger</b> or <b>Cast, save, and share → Install page as app</b>.
                    On Android, you can also tap <b>Add to Home screen</b>.
                  </p>
                </div>
              </div>
              <div className="install-step">
                <span className="step-num">2</span>
                <div>
                  <strong>On iPhone or iPad (Safari)</strong>
                  <p>
                    Tap the <b>Share</b> button, scroll down, and pick <b>Add to Home Screen</b>.
                  </p>
                </div>
              </div>
              <div className="install-step">
                <span className="step-num">3</span>
                <div>
                  <strong>You’re set</strong>
                  <p>Launch Zinger from its icon. Online rooms need a connection; everything else works offline.</p>
                </div>
              </div>
            </div>
            {install.canInstall ? (
              <button type="button" className="btn btn-lime btn-block" onClick={handleInstallClick}>
                <Download size={18} /> Install now
              </button>
            ) : null}
            <p className="fine-print">
              {settings.sound ? 'Sound effects' : 'Sound is muted'} and all preferences are stored on this device only.
            </p>
          </>
        )}
      </Modal>
    </>
  );
}
