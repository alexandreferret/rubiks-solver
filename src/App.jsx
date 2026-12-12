import { useEffect, useState } from 'react';

const STEPS = [
  {
    nav: 'Étape 2',
    title: 'Étape 2 · arêtes du milieu',
    tip: "Prends une arête du haut sans jaune. Tourne U jusqu'à ce que sa couleur de devant colle avec le centre, puis fais l'algo.",
    variants: [
      { name: 'Vers la droite', algorithm: "U R U' R' U' F' U F", diagram: 'edge-right' },
      { name: 'Vers la gauche', algorithm: "U' L' U L U F U' F'", diagram: 'edge-left' },
    ],
  },
  {
    nav: 'Croix jaune',
    title: 'Croix jaune (en haut)',
    tip: "Répète l'algo 1 à 3 fois. Le L se place derrière + à gauche, la ligne à l'horizontale.",
    variants: [
      { name: 'Point', algorithm: "F R U R' U' F'", diagram: 'point' },
      { name: 'L', algorithm: "F R U R' U' F'", diagram: 'yellow-l' },
      { name: 'Ligne', algorithm: "F R U R' U' F'", diagram: 'line' },
    ],
  },
  {
    nav: 'Arêtes jaunes',
    title: 'Arêtes jaunes alignées',
    tip: "Tourne U jusqu'à avoir 2 arêtes alignées avec leur centre, mets-les derrière + à droite, puis fais l'algo.",
    variants: [
      { name: '', algorithm: "R U R' U R U2 R' U", diagram: 'edges' },
    ],
  },
  {
    nav: 'Coins placés',
    title: 'Coins jaunes bien placés',
    tip: "Un coin déjà à sa place (même mal tourné) va devant à droite. Aucun : fais l'algo 1 fois, puis cherche à nouveau.",
    variants: [
      { name: '', algorithm: "U R U' L' U R' U' L", diagram: 'corners' },
    ],
  },
  {
    nav: 'Coins tournés',
    title: 'Coins jaunes tournés',
    tip: "Coin sans jaune en haut, devant à droite. Répète jusqu'à ce que le jaune soit en haut (2 ou 4 fois), puis un seul U pour le coin suivant.",
    variants: [
      { name: '', algorithm: "R' D' R D U", diagram: 'turn-corners', loop: [0, 3] },
    ],
  },
];

const MOVE_DESCRIPTIONS = {
  R: ["colonne de droite vers le haut", "colonne de droite vers le bas"],
  L: ["colonne de gauche vers le bas", "colonne de gauche vers le haut"],
  U: ["rangée du haut vers la gauche", "rangée du haut vers la droite"],
  D: ["rangée du bas vers la droite", "rangée du bas vers la gauche"],
  F: ["face de devant, sens horaire", "face de devant, sens antihoraire"],
};

function niceMove(move) {
  return move.replace("'", '’');
}

function moveDescription(move) {
  const letter = move[0];
  const description = MOVE_DESCRIPTIONS[letter]?.[move.includes("'") ? 1 : 0] || '';
  return description + (move.includes('2') ? ' (deux fois)' : '');
}

function MoveTile({ move }) {
  const letter = move[0];
  const highlighted = move.includes('F') || letter === 'R' || letter === 'L' || letter === 'U' || letter === 'D';
  const cells = Array.from({ length: 9 }, (_, index) => {
    const row = Math.floor(index / 3);
    const column = index % 3;
    const on =
      (letter === 'F') ||
      (letter === 'R' && column === 2) ||
      (letter === 'L' && column === 0) ||
      (letter === 'U' && row === 0) ||
      (letter === 'D' && row === 2);
    return (
      <rect
        key={index}
        x={column * 20}
        y={row * 20}
        width="20"
        height="20"
        fill={on ? 'var(--highlight)' : 'var(--card)'}
        stroke="var(--line)"
        strokeWidth="1.2"
      />
    );
  });

  return (
    <svg className="move-tile" viewBox="0 0 60 60" role="img" aria-label={niceMove(move)}>
      {cells}
      {highlighted && letter === 'F' ? (
        <path d="M 12 38 A 20 20 0 1 1 40 48" fill="none" stroke="var(--ink)" strokeWidth="3" />
      ) : (
        <path
          d={
            letter === 'R' ? 'M50 52 V8' :
            letter === 'L' ? 'M10 8 V52' :
            letter === 'U' ? 'M52 10 H8' :
            'M8 50 H52'
          }
          fill="none"
          stroke="var(--ink)"
          strokeWidth="3"
        />
      )}
      {move.includes('2') && <text x="48" y="12" className="times">×2</text>}
    </svg>
  );
}

function TopDiagram({ type }) {
  const grid = {
    point: ['ggg', 'gYg', 'ggg'],
    'yellow-l': ['gYg', 'YYg', 'ggg'],
    line: ['ggg', 'YYY', 'ggg'],
    edges: ['gYg', 'YYY', 'gYg'],
    corners: ['gYg', 'YYY', 'gYg'],
    'turn-corners': ['YYY', 'YYY', 'YYg'],
  }[type] || ['ggg', 'gYg', 'ggg'];

  const colors = { Y: '#ffd600', W: '#fff', g: '#bdbdbd', G: '#2e9e4f', B: '#1e6fd9', R: '#d32f2f', O: '#fb8c00' };
  return (
    <svg className="top-diagram" viewBox="-8 -8 46 46" role="img" aria-label="Schéma du dessus">
      {grid.map((row, r) =>
        [...row].map((color, c) => (
          <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="10" height="10" fill={colors[color]} stroke="#000" strokeWidth=".6" />
        )),
      )}
    </svg>
  );
}

function EdgeDiagram() {
  return (
    <svg className="edge-diagram" viewBox="-30 -32 60 64" role="img" aria-label="Cube isométrique">
      <polygon points="-17,3 0,-7 17,3 0,13" fill="#ffd600" stroke="#000" strokeWidth=".6" />
      <polygon points="-17,3 0,13 0,29 -17,19" fill="#bdbdbd" stroke="#000" strokeWidth=".6" />
      <polygon points="17,3 0,13 0,29 17,19" fill="#2e9e4f" stroke="#000" strokeWidth=".6" />
      <path d="M -17 19 L 0 29 L 17 19" fill="none" stroke="#e53935" strokeWidth="1.8" />
    </svg>
  );
}

function readDone() {
  try {
    const value = JSON.parse(localStorage.getItem('rbk-done') || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [stepIndex, setStepIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const [moveIndex, setMoveIndex] = useState(0);
  const [done, setDone] = useState(readDone);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('rbk-theme');
      if (saved) return saved;
    } catch {}
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const step = STEPS[stepIndex];
  const variant = step.variants[variantIndex];
  const moves = variant.algorithm.split(' ');
  const isLastMove = moveIndex >= moves.length - 1;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('rbk-theme', theme);
    } catch {}
  }, [theme]);

  function selectStep(index) {
    setStepIndex(index);
    setVariantIndex(0);
    setMoveIndex(0);
  }

  function finishStep() {
    const nextDone = done.includes(stepIndex) ? done : [...done, stepIndex];
    setDone(nextDone);
    try {
      localStorage.setItem('rbk-done', JSON.stringify(nextDone));
    } catch {}
    setMoveIndex(0);
    setVariantIndex(0);
    if (stepIndex < STEPS.length - 1) setStepIndex(stepIndex + 1);
  }

  function reset() {
    setStepIndex(0);
    setVariantIndex(0);
    setMoveIndex(0);
    setDone([]);
    try {
      localStorage.removeItem('rbk-done');
    } catch {}
  }

  return (
    <main>
      <header>
        <h1>Rubik's Cube 3x3 - étages 2 et 3</h1>
        <button
          className="theme-button"
          type="button"
          aria-label="Changer de thème"
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>

      <div className="chips" aria-label="Orientation du cube">
        <span><i className="yellow" />haut</span>
        <span><i className="white" />bas</span>
        <span><i className="green" />devant</span>
      </div>
      <div className="progress" aria-label={`${done.length} étapes terminées sur ${STEPS.length}`}>
        <i style={{ width: `${(done.length / STEPS.length) * 100}%` }} />
      </div>

      <nav aria-label="Étapes">
        {STEPS.map((item, index) => (
          <button
            key={item.nav}
            type="button"
            className={`${index === stepIndex ? 'active' : ''} ${done.includes(index) ? 'done' : ''}`}
            aria-current={index === stepIndex ? 'step' : undefined}
            onClick={() => selectStep(index)}
          >
            {item.nav}
          </button>
        ))}
      </nav>

      <section className="card" aria-labelledby="step-title">
        <h2 id="step-title">{step.title}</h2>
        <p className="tip">{step.tip}</p>

        {step.variants.length > 1 && (
          <div className="seg" aria-label="Cas">
            {step.variants.map((item, index) => (
              <button
                key={item.name}
                type="button"
                className={index === variantIndex ? 'active' : ''}
                onClick={() => {
                  setVariantIndex(index);
                  setMoveIndex(0);
                }}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}

        <div className="diag">
          {variant.diagram === 'edge-right' || variant.diagram === 'edge-left'
            ? <EdgeDiagram />
            : <TopDiagram type={variant.diagram} />}
        </div>

        <div className="big">
          <MoveTile move={moves[moveIndex]} />
          <div>
            <strong>{niceMove(moves[moveIndex])}</strong>
            <span>{moveDescription(moves[moveIndex])}</span>
          </div>
        </div>

        <div className={`move-row ${variant.loop ? 'has-loop' : ''}`}>
          {variant.loop && <div className="loop-label">jusqu'au jaune en haut</div>}
          {moves.map((move, index) => (
            <button
              key={`${move}-${index}`}
              type="button"
              className={`${index === moveIndex ? 'current' : ''} ${index < moveIndex ? 'past' : ''}`}
              aria-label={`Mouvement ${niceMove(move)} ${index + 1}`}
              onClick={() => setMoveIndex(index)}
            >
              <MoveTile move={move} />
              <em>{niceMove(move)}</em>
            </button>
          ))}
        </div>

        <div className="controls">
          <button type="button" disabled={moveIndex === 0} onClick={() => setMoveIndex(moveIndex - 1)}>
            ◀ Précédent
          </button>
          {isLastMove ? (
            <>
              <button type="button" onClick={() => setMoveIndex(0)}>↺ Recommencer</button>
              <button type="button" className="primary" onClick={finishStep}>Étape finie ✓</button>
            </>
          ) : (
            <button type="button" className="primary" onClick={() => setMoveIndex(moveIndex + 1)}>
              Suivant ▶
            </button>
          )}
        </div>
        <p className="count">Mouvement {moveIndex + 1} / {moves.length}</p>
      </section>

      <details>
        <summary>Légende des mouvements</summary>
        <div className="legend">
          {['R', "R'", 'L', 'U', 'D', 'F', "F'", 'R2'].map((move) => (
            <div key={move}><MoveTile move={move} /><b>{niceMove(move)}</b></div>
          ))}
        </div>
        <p>La zone orange tourne dans le sens de la flèche, vue de face.</p>
      </details>

      <button className="reset" type="button" onClick={reset}>Tout réinitialiser</button>
    </main>
  );
}
