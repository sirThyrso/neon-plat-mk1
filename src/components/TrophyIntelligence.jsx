import React, { useEffect, useRef, useState } from 'react';
import styles from './TrophyIntelligence.module.css';

const dialMarks = Array.from({ length: 72 }, (_, index) => ({
  angle: index * 5,
  major: index % 6 === 0,
}));

const SCAN_DURATION = 1960;

export default function TrophyIntelligence() {
  const panelRef = useRef(null);
  const stageRef = useRef(null);
  const scanTimer = useRef(null);
  const rateFrame = useRef(null);
  const playbackRate = useRef(1);
  const [scan, setScan] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(panelRef.current);
    return () => {
      observer.disconnect();
      clearTimeout(scanTimer.current);
      cancelAnimationFrame(rateFrame.current);
    };
  }, []);

  function changeSpeed(target) {
    cancelAnimationFrame(rateFrame.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...stageRef.current.querySelectorAll('[data-rotor]')]
      .flatMap(rotor => rotor.getAnimations());
    if (!animations.length) return;
    const from = playbackRate.current;
    const start = performance.now();
    function applyRate(now) {
      const progress = Math.min((now - start) / 380, 1);
      playbackRate.current = from + (target - from) * (1 - (1 - progress) ** 2);
      animations.forEach(animation => animation.updatePlaybackRate(playbackRate.current));
      if (progress < 1) rateFrame.current = requestAnimationFrame(applyRate);
    }
    rateFrame.current = requestAnimationFrame(applyRate);
  }

  function runScan() {
    if (scanTimer.current !== null) return;
    setScan(value => value + 1);
    setScanning(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scanTimer.current = setTimeout(() => {
      scanTimer.current = null;
      setScanning(false);
    }, reduced ? 500 : SCAN_DURATION);
  }

  return (
    <aside ref={panelRef} className={styles.panel} data-visible={visible} data-scanning={scanning} data-testid="plat-core-terminal-console" aria-label="Simulação visual de reconhecimento de troféu">
      <div className={styles.header}>
        <span>SCAN // 07</span>
        <span className={styles.system}>TROPHY INTELLIGENCE</span>
        <span className={styles.demo}>DEMO</span>
      </div>

      <button
        ref={stageRef}
        type="button"
        className={styles.stage}
        aria-label="Iniciar análise demonstrativa de platina"
        aria-disabled={scanning}
        onClick={runScan}
        onPointerEnter={event => { if (event.pointerType === 'mouse') changeSpeed(2); }}
        onPointerLeave={() => changeSpeed(1)}
      >
        <svg className={styles.dial} viewBox="0 0 360 300" fill="none" aria-hidden="true">
          <g className={styles.structure}>
            <path d="M20 48V24h24m272 0h24v24m0 204v24h-24m-272 0H20v-24" />
            <path d="M26 150h308M180 30v240" strokeDasharray="2 5" />
            <path d="M20 72h36l24 24m260 132h-36l-24-24" />
            <circle cx="20" cy="72" r="2" /><circle cx="340" cy="228" r="2" />
          </g>
          <g transform="translate(180 150)">
            <g className={styles.rings}>
              <circle r="116" />
              <g className={styles.outerRotor} data-rotor="">
                <circle r="101" strokeDasharray="61 9 20 16" />
                <circle cy="-101" r="1.5" fill="var(--green)" opacity=".48" stroke="none" />
              </g>
              <g className={styles.innerRotor} data-rotor="">
                <circle r="88" strokeDasharray="1 5" stroke="#424c52" />
                <circle cx="88" r="1.5" fill="var(--green)" opacity=".45" stroke="none" />
                <circle r="42" strokeDasharray="4 5" stroke="#424c52" />
              </g>
              <circle r="67" stroke="#424c52" />
              <path d="M-47-47-62-62m109 15 15-15m-15 109 15 15m-109-15-15 15" />
              {dialMarks.map(({ angle, major }) => (
                <line key={angle} y1="-115" y2={major ? -104 : -110} transform={`rotate(${angle})`} className={major ? styles.majorTick : undefined} />
              ))}
              <g className={styles.coordinates} textAnchor="middle">
                <text y="-125">000</text>
                <text x="133" y="3">090</text>
                <text y="132">180</text>
                <text x="-133" y="3">270</text>
              </g>
            </g>
            <g key={scan} className={scan ? styles.manualSweep : styles.sweep}>
              <path d="M0 0 0-97A97 97 0 0 0-37-90Z" fill="currentColor" opacity=".07" />
              <path d="M0-21v-76" stroke="currentColor" />
              <path d="M-18-95A97 97 0 0 1 0-97" stroke="currentColor" strokeWidth="2" />
            </g>
            <circle className={styles.reader} r="94" pathLength="100" strokeDasharray="3 97" />
            <g className={styles.recognition}>
              {scan > 0 && (
                <g key={scan} stroke="currentColor">
                  <circle className={styles.scanLight} r="42" opacity="0" />
                  <circle className={styles.scanLight} r="67" opacity="0" />
                  <circle className={styles.scanLight} r="101" opacity="0" />
                </g>
              )}
              <path d="M15-99a100 100 0 0 1 83 75m-119 122a100 100 0 0 1-77-80" stroke="currentColor" strokeWidth="2" />
              <path d="M24 96a99 99 0 0 0 47-27" className={styles.accent} strokeWidth="2" />
              <g className={styles.marker}>
                <path d="M0-17 17 0 0 17-17 0Z" stroke="currentColor" />
                <path d="M0-5 5 0 0 5-5 0Z" fill="currentColor" />
              </g>
              <path d="M-28 0h-9m65 0h9M0-28v-9m0 65v9" stroke="currentColor" />
              <circle cx="62" cy="-62" r="2.5" fill="currentColor" />
              <circle cx="-62" cy="62" r="2.5" fill="currentColor" />
            </g>
          </g>
        </svg>
      </button>

      <div className={styles.result} role="status" aria-atomic="true"><span aria-hidden="true" />{scanning ? 'SCANNING' : 'PLATINUM DETECTED'}</div>
      <dl className={styles.readouts}>
        <div><dt>TARGET</dt><dd>PLATINUM</dd></div>
        <div><dt>TROPHY CLASS</dt><dd>ULTRA RARE</dd></div>
        <div><dt>SCAN STATUS</dt><dd>{scanning ? 'SCANNING' : 'COMPLETE'}</dd></div>
        <div><dt>ANALYSIS</dt><dd>VERIFIED</dd></div>
      </dl>
    </aside>
  );
}
