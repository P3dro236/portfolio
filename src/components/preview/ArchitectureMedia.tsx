export function ArchitectureHeroPlate() {
  return (
    <svg
      viewBox="0 0 480 320"
      className="kova-plate-graphic"
      role="img"
      aria-label="Estudo volumétrico do Pavilhão de Concreto Kova"
    >
      <rect width="480" height="320" fill="#DDD7CB" />
      <rect x="0" y="236" width="480" height="84" fill="#C7BFA9" />
      {/* Sunlight diagonal cast */}
      <polygon points="90,32 320,32 230,236 45,236" fill="#EAE4D8" opacity="0.7" />
      {/* Main concrete cantilever */}
      <rect x="58" y="88" width="290" height="38" fill="#46433E" />
      <rect x="58" y="126" width="256" height="10" fill="#2A2825" />
      {/* Vertical travertine core */}
      <rect x="195" y="136" width="112" height="100" fill="#8B5E3C" />
      <rect x="214" y="152" width="42" height="84" fill="#23211E" />
      {/* Left glazed pavilion */}
      <rect x="92" y="136" width="90" height="100" fill="#5D5A53" />
      <line x1="122" y1="136" x2="122" y2="236" stroke="#DDD7CB" strokeWidth="2" />
      <line x1="152" y1="136" x2="152" y2="236" stroke="#DDD7CB" strokeWidth="2" />
      {/* Reflecting pool */}
      <rect x="58" y="248" width="250" height="24" fill="#9DA39E" />
      <line x1="58" y1="248" x2="308" y2="248" stroke="#6E746F" strokeWidth="1.5" />
    </svg>
  );
}

export function ArchitectureCardPlate({ variant }: { variant: 'concrete' | 'courtyard' | 'gallery' }) {
  if (variant === 'concrete') {
    return (
      <svg
        viewBox="0 0 320 200"
        className="kova-plate-graphic"
        role="img"
        aria-label="Residência Monólito"
      >
        <rect width="320" height="200" fill="#E3DDD1" />
        <rect x="30" y="54" width="210" height="96" fill="#4C4943" />
        <rect x="160" y="84" width="120" height="66" fill="#7A746A" />
        <rect x="64" y="92" width="68" height="58" fill="#1F1E1B" />
        <rect x="0" y="150" width="320" height="50" fill="#C9C1B2" />
      </svg>
    );
  }

  if (variant === 'courtyard') {
    return (
      <svg
        viewBox="0 0 320 200"
        className="kova-plate-graphic"
        role="img"
        aria-label="Casa Pátio Travertino"
      >
        <rect width="320" height="200" fill="#E8E2D5" />
        <rect x="44" y="48" width="110" height="104" fill="#9A7250" />
        <rect x="154" y="72" width="122" height="80" fill="#545049" />
        <rect x="180" y="96" width="54" height="56" fill="#EFECE5" />
        <rect x="0" y="152" width="320" height="48" fill="#CFC7B6" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 200"
      className="kova-plate-graphic"
      role="img"
      aria-label="Galeria Luz e Madeira"
    >
      <rect width="320" height="200" fill="#DFD9CC" />
      <polygon points="36,150 156,42 284,150" fill="#3C3935" />
      <rect x="92" y="96" width="136" height="54" fill="#8B5E3C" />
      <rect x="136" y="108" width="48" height="42" fill="#EAE4D8" />
      <rect x="0" y="150" width="320" height="50" fill="#C4BCAC" />
    </svg>
  );
}
