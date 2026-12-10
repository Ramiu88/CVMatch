import { useI18n } from '../i18n';

export default function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      {['fr', 'en'].map((l) => (
        <button key={l} className={lang === l ? 'active' : ''} onClick={(e) => { e.stopPropagation(); setLang(l); }}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
