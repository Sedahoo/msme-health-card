import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Info } from 'lucide-react';

export default function InfoTip({ text }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const iconRef = useRef(null);

  const show = () => {
    if (iconRef.current) {
      const r = iconRef.current.getBoundingClientRect();
      setPos({
        top: r.top + window.scrollY - 8,
        left: r.left + r.width / 2 + window.scrollX,
      });
    }
    setVisible(true);
  };

  const hide = () => setVisible(false);

  const tooltip = visible ? ReactDOM.createPortal(
    <div className="info-tip-bubble" style={{ top: pos.top, left: pos.left, transform: 'translate(-50%, -100%)' }}>
      {text}
      <div className="info-tip-arrow" />
    </div>,
    document.body
  ) : null;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle' }}>
      <i
        ref={iconRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        tabIndex={0}
        role="button"
        aria-label="More information"
        className="info-tip-trigger"
      >
        <Info size={13} strokeWidth={2} />
      </i>
      {tooltip}
    </span>
  );
}
