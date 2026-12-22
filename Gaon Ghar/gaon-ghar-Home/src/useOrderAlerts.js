import { useCallback, useEffect, useRef, useState } from 'react';

// New-order alerts for the provider dashboard: a sound, a browser notification and a count in
// the tab title. They work while the dashboard is open (also in a background tab).

const PREF_KEY = 'gg_order_alerts';
const BASE_TITLE = document.title;

let audioCtx = null;

// Two short beeps made with the Web Audio API (no sound file needed).
function beep() {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  [0, 0.25].forEach((offset) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, t + offset);
    gain.gain.exponentialRampToValueAtTime(0.3, t + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.2);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t + offset);
    osc.stop(t + offset + 0.22);
  });
}

function notify(count, first) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const n = new Notification(count === 1 ? 'New order on Gaon Ghar' : `${count} new orders on Gaon Ghar`, {
    body: first ? `${first.name} · ${first.address}` : 'Open the dashboard to accept.',
    tag: 'gg-new-order', // replaces the previous alert instead of stacking
  });
  n.onclick = () => { window.focus(); n.close(); };
}

export function useOrderAlerts(openOrders) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(PREF_KEY) === 'on');
  const [permission, setPermission] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const seen = useRef(null); // ids of open orders we've already shown

  // Browsers only allow sound after a click, so the "Turn on" button also unlocks audio.
  const turnOn = useCallback(async () => {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      await audioCtx.resume();
      beep();
    } catch (e) { /* no audio support */ }
    if ('Notification' in window && Notification.permission === 'default') {
      setPermission(await Notification.requestPermission());
    }
    localStorage.setItem(PREF_KEY, 'on');
    setEnabled(true);
  }, []);

  const turnOff = useCallback(() => {
    localStorage.setItem(PREF_KEY, 'off');
    setEnabled(false);
  }, []);

  // After a page reload the sound is locked again until the next click anywhere on the page.
  useEffect(() => {
    if (!enabled || audioCtx) return undefined;
    const unlock = () => {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        audioCtx.resume();
      } catch (e) { /* no audio support */ }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [enabled]);

  useEffect(() => {
    if (!openOrders) return;
    const ids = openOrders.map((o) => o.id);
    document.title = ids.length ? `(${ids.length}) New orders · ${BASE_TITLE}` : BASE_TITLE;

    if (seen.current === null) {
      seen.current = new Set(ids); // first load: don't alert for orders already waiting
      return;
    }
    const fresh = openOrders.filter((o) => !seen.current.has(o.id));
    ids.forEach((id) => seen.current.add(id));
    if (fresh.length && enabled) {
      beep();
      notify(fresh.length, fresh[0]);
    }
  }, [openOrders, enabled]);

  useEffect(() => () => { document.title = BASE_TITLE; }, []);

  return { enabled, permission, turnOn, turnOff };
}
