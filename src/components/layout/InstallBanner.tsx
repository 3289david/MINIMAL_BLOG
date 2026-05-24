'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallBanner() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // Already installed as PWA
    if (window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as { standalone?: boolean }).standalone === true) {
      setIsStandalone(true);
      return;
    }

    // Previously dismissed
    const dismissed = localStorage.getItem('pwa-banner-dismissed');
    if (dismissed && Date.now() - Number(dismissed) < 7 * 24 * 60 * 60 * 1000) return;

    // iOS detection (Safari — no beforeinstallprompt)
    const ua = window.navigator.userAgent;
    const iosDetected = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua);
    setIsIOS(iosDetected);

    if (iosDetected) {
      // Show iOS install guide after 3s
      const t = setTimeout(() => setShow(true), 3000);
      return () => clearTimeout(t);
    }

    // Android / Chrome: listen for beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setTimeout(() => setShow(true), 2000);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const dismiss = () => {
    setShow(false);
    localStorage.setItem('pwa-banner-dismissed', String(Date.now()));
  };

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      setIsStandalone(true);
    }
    setShow(false);
  };

  if (isStandalone || !show) return null;

  if (isIOS && showIOSGuide) {
    return (
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        background: 'var(--color-canvas)',
        borderTop: '1px solid var(--color-hairline)',
        padding: '20px 24px',
        boxShadow: 'var(--shadow-2)',
        borderRadius: '16px 16px 0 0',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <p style={{ fontWeight: 500, fontSize: 15, marginBottom: 4 }}>Install Inklet</p>
            <p style={{ fontSize: 13, color: 'var(--color-ink-mute)' }}>Add to your home screen</p>
          </div>
          <button onClick={dismiss} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-ink-mute)', padding: 4 }}>✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { step: '1', text: 'Tap the Share button (⎙) at the bottom of Safari' },
            { step: '2', text: 'Scroll down and tap "Add to Home Screen"' },
            { step: '3', text: 'Tap "Add" — Inklet is now on your home screen!' },
          ].map(({ step, text }) => (
            <div key={step} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--color-primary)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 500, flexShrink: 0,
              }}>{step}</div>
              <p style={{ fontSize: 14, color: 'var(--color-ink)', lineHeight: 1.4 }}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 'calc(env(safe-area-inset-bottom, 0px) + 72px)',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 90,
      width: 'calc(100% - 32px)',
      maxWidth: 400,
      background: 'var(--color-canvas)',
      border: '1px solid var(--color-hairline)',
      borderRadius: 14,
      boxShadow: 'var(--shadow-2)',
      padding: '14px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      animation: 'slideUpBanner 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
    }}>
      {/* App icon */}
      <div style={{
        width: 44, height: 44, borderRadius: 10, flexShrink: 0,
        background: 'var(--color-primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M7 8h10M7 12h7M7 16h5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-ink)', marginBottom: 1 }}>
          Install Inklet
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-ink-mute)', lineHeight: 1.3 }}>
          {isIOS ? 'Add to home screen for quick access' : 'Fast access, works offline'}
        </p>
      </div>

      {isIOS ? (
        <button
          onClick={() => setShowIOSGuide(true)}
          className="btn-primary"
          style={{ flexShrink: 0, padding: '6px 12px', fontSize: 13, minHeight: 34 }}
        >
          How to
        </button>
      ) : (
        <button
          onClick={install}
          className="btn-primary"
          style={{ flexShrink: 0, padding: '6px 12px', fontSize: 13, minHeight: 34 }}
        >
          Install
        </button>
      )}

      <button
        onClick={dismiss}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--color-ink-mute)', padding: '4px', fontSize: 16, lineHeight: 1,
          flexShrink: 0,
        }}
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  );
}
