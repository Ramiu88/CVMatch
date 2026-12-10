import { useState } from 'react';
import { useI18n } from '../i18n';

/** Two-step inline confirmation (avoids blocking window.confirm dialogs). */
export default function ConfirmButton({ onConfirm, children, className = 'btn btn-danger-ghost btn-sm', confirmLabel }) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" className={className} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setAsking(true); }}>
        {children}
      </button>
    );
  return (
    <span className="confirm-inline" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
      <button type="button" className="btn btn-danger btn-sm" onClick={() => { setAsking(false); onConfirm(); }}>
        {confirmLabel || t('common.yes')}
      </button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAsking(false)}>
        {t('common.cancel')}
      </button>
    </span>
  );
}
