import type { Locale } from '../types/analytics';

const campusProperties = [
  ['sede', 'Barranquilla'],
  ['talento', 'Tech'],
  ['impacto', 'Colombia'],
] as const;

function WindowBar() {
  return <div className="hero-window-bar"><i /><i /><i /></div>;
}

export default function HeroDecorations({ locale }: { locale: Locale }) {
  const lines = locale === 'es'
    ? ['Sede encontrada', 'Espacios cargados', 'Recorrido listo']
    : ['Campus found', 'Spaces loaded', 'Tour ready'];

  return (
    <div aria-hidden="true" className="hero-decor">
      <span className="hero-aura" />
      <span className="hero-platform-light" />
      <div className="hero-window hero-code">
        <WindowBar />
        <code>
          <span><b>const</b> <strong>riwi</strong> = {'{'}</span>
          {campusProperties.map(([key, value]) => (
            <span key={key}>{'  '}<em>{key}</em>: <i>"{value}"</i>,</span>
          ))}
          <span>{'};'}</span>
        </code>
      </div>
      <div className="hero-window hero-terminal">
        <WindowBar />
        <code>
          <span>&gt; npm run explore</span>
          {lines.map((line) => <span key={line} className="hero-terminal-line">✓ {line}</span>)}
          <span className="hero-command-cursor">▍</span>
        </code>
      </div>
    </div>
  );
}
