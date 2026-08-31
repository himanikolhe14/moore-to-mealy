import React, { useState, useMemo } from "react";

const initialExample = {
  states: ["q0", "q1", "q2"],
  symbols: ["0", "1"],
  initialState: "q0",
  outputs: {
    q0: "0",
    q1: "1",
    q2: "0"
  },
  transitions: {
    q0: { "0": "q1", "1": "q2" },
    q1: { "0": "q0", "1": "q2" },
    q2: { "0": "q2", "1": "q1" }
  }
};

export default function App() {
  const [page, setPage] = useState("converter");

  return (
    <div className="app-shell">
      <Header page={page} setPage={setPage} />

      {page === "home" && <Home setPage={setPage} />}
      {page === "converter" && <Converter />}
      {page === "learn" && <Learn />}

      <footer className="footer-container">
        <div className="footer-pill">
          <span>💡 Tip: Destination Moore output becomes the Mealy edge output</span>
        </div>
      </footer>
    </div>
  );
}

/* =========================================
   HEADER / NAVBAR
   ========================================= */
function Header({ page, setPage }) {
  return (
    <header className="navbar">
      <div className="nav-brand" onClick={() => setPage("home")}>
        <div className="brand-logo-circle">M→M</div>
        <div className="brand-titles">
          <h2>Moore to Mealy</h2>
          <small>Automata & State Machine Studio</small>
        </div>
      </div>

      <nav className="nav-pill-menu">
        <button
          className={`nav-btn ${page === "home" ? "active" : ""}`}
          onClick={() => setPage("home")}
        >
          Overview
        </button>
        <button
          className={`nav-btn ${page === "converter" ? "active" : ""}`}
          onClick={() => setPage("converter")}
        >
          Converter & Graph
        </button>
        <button
          className={`nav-btn ${page === "learn" ? "active" : ""}`}
          onClick={() => setPage("learn")}
        >
          Theory & Proofs
        </button>
      </nav>

      <button className="primary-pill-btn" onClick={() => setPage("converter")}>
        Launch Studio →
      </button>
    </header>
  );
}

/* =========================================
   HOME PAGE
   ========================================= */
function Home({ setPage }) {
  return (
    <main className="home-container">
      <section className="hero-section">
        <div className="hero-text-side">
          <div className="sticker-chip gold-chip">📚 Visual Computing Suite</div>
          <h1 className="hero-heading">
            Learn state conversion <br />
            <span>wherever you are.</span>
          </h1>
          <p className="hero-subtext">
            Build custom Moore tables, configure transition functions in real-time, and watch both the equivalent Mealy machine and dynamic state transition graph construct automatically.
          </p>
          <div className="hero-cta-group">
            <button className="gold-pill-btn" onClick={() => setPage("converter")}>
              Start Converter Studio
            </button>
            <button className="hollow-btn" onClick={() => setPage("learn")}>
              Read Proofs
            </button>
          </div>
        </div>

        <div className="hero-art-side">
          <div className="hero-card-stack">
            <div className="sticker-bubble bubble-1">🎯 100% Deterministic</div>
            <div className="sticker-bubble bubble-2">📊 Live State Matrix</div>

            <div className="mock-canvas-card">
              <div className="mock-state-row">
                <div className="mock-node start">
                  <strong>q0</strong>
                  <span className="out-tag">λ=0</span>
                </div>
                <div className="mock-arrow">― 0/1 →</div>
                <div className="mock-node">
                  <strong>q1</strong>
                  <span className="out-tag">λ=1</span>
                </div>
              </div>
              <div className="mock-canvas-footer">
                <span className="badge-tag">Mealy Mapping: (State, In) → (Next, Out)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="metrics-banner">
        <div className="metric-box box-blue">
          <div className="metric-number">01.</div>
          <h3>Moore Input</h3>
          <p>Define states, initial entry, and state-locked outputs.</p>
        </div>
        <div className="metric-box box-yellow">
          <div className="metric-number">02.</div>
          <h3>Edge Synthesis</h3>
          <p>Outputs transfer into transition paths with zero loss.</p>
        </div>
        <div className="metric-box box-deep-blue">
          <div className="metric-number">03.</div>
          <h3>Vector Diagram</h3>
          <p>Inspect curved transitions, self-loops, and input tuples.</p>
        </div>
      </section>
    </main>
  );
}

/* =========================================
   CONVERTER & LIVE DIAGRAM ENGINE
   ========================================= */
function Converter() {
  const [machine, setMachine] = useState(initialExample);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState([]);

  const handleStatesChange = (val) => {
    const rawStates = val.split(",").map((s) => s.trim()).filter(Boolean);
    const newOutputs = {};
    const newTransitions = {};

    rawStates.forEach((st) => {
      newOutputs[st] = machine.outputs[st] ?? "";
      newTransitions[st] = machine.transitions[st] ?? {};
    });

    setMachine((prev) => ({
      ...prev,
      states: rawStates,
      outputs: newOutputs,
      transitions: newTransitions,
      initialState: rawStates.includes(prev.initialState) ? prev.initialState : rawStates[0] || ""
    }));
    setResult(null);
  };

  const handleSymbolsChange = (val) => {
    const rawSymbols = val.split(",").map((s) => s.trim()).filter(Boolean);
    setMachine((prev) => ({ ...prev, symbols: rawSymbols }));
    setResult(null);
  };

  const handleOutputChange = (state, val) => {
    setMachine((prev) => ({
      ...prev,
      outputs: { ...prev.outputs, [state]: val }
    }));
    setResult(null);
  };

  const handleTransitionChange = (state, symbol, val) => {
    setMachine((prev) => ({
      ...prev,
      transitions: {
        ...prev.transitions,
        [state]: {
          ...(prev.transitions[state] || {}),
          [symbol]: val.trim()
        }
      }
    }));
    setResult(null);
  };

  const validate = () => {
    const errs = [];
    if (machine.states.length === 0) errs.push("Add at least one state (e.g. q0, q1).");
    if (machine.symbols.length === 0) errs.push("Add at least one input symbol (e.g. 0, 1).");

    const duplicates = machine.states.filter((st, idx) => machine.states.indexOf(st) !== idx);
    if (duplicates.length > 0) errs.push(`Duplicate state name found: ${duplicates[0]}`);

    if (!machine.states.includes(machine.initialState)) {
      errs.push("Please designate a valid initial state from your list.");
    }

    machine.states.forEach((st) => {
      if (!machine.outputs[st] && machine.outputs[st] !== "0") {
        errs.push(`State '${st}' requires an output value.`);
      }
      machine.symbols.forEach((sym) => {
        const dest = machine.transitions[st]?.[sym];
        if (!dest) {
          errs.push(`Missing destination for state '${st}' on input '${sym}'.`);
        } else if (!machine.states.includes(dest)) {
          errs.push(`Transition from '${st}' on '${sym}' targets unknown state '${dest}'.`);
        }
      });
    });

    return errs;
  };

  const runConversion = () => {
    const validationErrors = validate();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setResult(null);
      return;
    }

    const mealy = {};
    const steps = [];

    machine.states.forEach((st) => {
      mealy[st] = {};
      machine.symbols.forEach((sym) => {
        const dest = machine.transitions[st][sym];
        const out = machine.outputs[dest];
        mealy[st][sym] = { destination: dest, output: out };
        steps.push({ from: st, symbol: sym, to: dest, output: out });
      });
    });

    setResult({ mealy, steps });
    setErrors([]);
  };

  const resetToDefault = () => {
    setMachine(initialExample);
    setResult(null);
    setErrors([]);
  };

  return (
    <main className="converter-layout">
      <section className="section-head">
        <div className="head-badge-row">
          <span className="sticker-chip blue-chip">⚡ Live Workspace</span>
          <span className="sticker-chip gold-chip">✏️ Custom Inputs Allowed</span>
        </div>
        <h2>Moore to Mealy Converter & Transition Graph</h2>
        <p>Edit states, outputs, and transitions in the table below. Conversion generates an exact Mealy transition table alongside an interactive SVG transition graph.</p>
      </section>

      <section className="card-plate">
        <div className="config-grid">
          <div className="input-field">
            <label>States (comma separated)</label>
            <input
              value={machine.states.join(", ")}
              onChange={(e) => handleStatesChange(e.target.value)}
              placeholder="q0, q1, q2"
            />
          </div>
          <div className="input-field">
            <label>Input Alphabet (comma separated)</label>
            <input
              value={machine.symbols.join(", ")}
              onChange={(e) => handleSymbolsChange(e.target.value)}
              placeholder="0, 1"
            />
          </div>
          <div className="input-field">
            <label>Start State</label>
            <select
              value={machine.initialState}
              onChange={(e) => setMachine((p) => ({ ...p, initialState: e.target.value }))}
            >
              {machine.states.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="theme-table">
            <thead>
              <tr>
                <th>State (q)</th>
                <th>Moore Output (λ)</th>
                {machine.symbols.map((sym) => (
                  <th key={sym}>Next State on ({sym})</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {machine.states.map((st) => (
                <tr key={st}>
                  <td>
                    <div className="state-cell">
                      <strong>{st}</strong>
                      {st === machine.initialState && <span className="start-tag">INITIAL</span>}
                    </div>
                  </td>
                  <td>
                    <input
                      className="cell-input output-color"
                      value={machine.outputs[st] ?? ""}
                      onChange={(e) => handleOutputChange(st, e.target.value)}
                      placeholder="e.g. 0"
                    />
                  </td>
                  {machine.symbols.map((sym) => (
                    <td key={sym}>
                      <input
                        className="cell-input"
                        value={machine.transitions[st]?.[sym] ?? ""}
                        onChange={(e) => handleTransitionChange(st, sym, e.target.value)}
                        placeholder={`Target state`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {errors.length > 0 && (
          <div className="validation-box">
            <h4>⚠️ Please check your configuration:</h4>
            <ul>
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="action-button-row">
          <button className="primary-pill-btn" onClick={runConversion}>
            Convert & Render Diagram →
          </button>
          <button className="hollow-btn" onClick={resetToDefault}>
            ↻ Reset Defaults
          </button>
        </div>
      </section>

      {result && (
        <>
          <section className="card-plate result-card">
            <div className="result-title-bar">
              <div>
                <span className="sticker-chip gold-chip">✅ Equivalent Mealy Model</span>
                <h3>Generated Mealy Transition Table</h3>
              </div>
            </div>

            <div className="table-responsive">
              <table className="theme-table mealy-table">
                <thead>
                  <tr>
                    <th rowSpan="2">Present State</th>
                    {machine.symbols.map((sym) => (
                      <th key={sym} colSpan="2">Input Symbol = {sym}</th>
                    ))}
                  </tr>
                  <tr>
                    {machine.symbols.map((sym) => (
                      <React.Fragment key={sym}>
                        <th>Next State (δ)</th>
                        <th>Output (λ')</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {machine.states.map((st) => (
                    <tr key={st}>
                      <td>
                        <div className="state-cell">
                          <strong>{st}</strong>
                          {st === machine.initialState && <span className="start-tag">INITIAL</span>}
                        </div>
                      </td>
                      {machine.symbols.map((sym) => {
                        const cell = result.mealy[st]?.[sym];
                        return (
                          <React.Fragment key={sym}>
                            <td className="center-bold">{cell?.destination || "-"}</td>
                            <td className="center-bold">
                              <span className="out-bubble">{cell?.output ?? "-"}</span>
                            </td>
                          </React.Fragment>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card-plate diagram-section">
            <div className="diagram-header">
              <span className="sticker-chip blue-chip">🗺️ Mealy State Diagram</span>
              <h3>Interactive State Transition Graph</h3>
              <p>Arrows display Mealy transitions in the formal <code>Input / Output</code> notation.</p>
            </div>

            <div className="svg-canvas-wrapper">
              <StateDiagramCanvas machine={machine} result={result} />
            </div>
          </section>
        </>
      )}
    </main>
  );
}

/* =========================================
   DYNAMIC SVG STATE DIAGRAM COMPONENT
   ========================================= */
function StateDiagramCanvas({ machine, result }) {
  const states = machine.states;
  const numStates = states.length;

  const radius = 170;
  const centerX = 350;
  const centerY = 230;

  const nodeCoords = useMemo(() => {
    const coords = {};
    states.forEach((st, i) => {
      const angle = (2 * Math.PI * i) / numStates - Math.PI / 2;
      coords[st] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      };
    });
    return coords;
  }, [states, numStates]);

  const edgeMap = useMemo(() => {
    const map = {};
    if (!result) return map;

    states.forEach((u) => {
      machine.symbols.forEach((sym) => {
        const v = result.mealy[u]?.[sym]?.destination;
        const out = result.mealy[u]?.[sym]?.output;
        if (v) {
          const key = `${u}->${v}`;
          if (!map[key]) {
            map[key] = { from: u, to: v, labels: [] };
          }
          map[key].labels.push(`${sym}/${out}`);
        }
      });
    });
    return Object.values(map);
  }, [machine, result, states]);

  const nodeRadius = 32;

  return (
    <svg className="state-svg" viewBox="0 0 700 460">
      <defs>
        <marker
          id="arrowhead"
          markerWidth="8"
          markerHeight="6"
          refX="7"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill="#3D5AFE" />
        </marker>
        <filter id="node-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="3" stdDeviation="3" floodColor="#1e293b" floodOpacity="0.15" />
        </filter>
      </defs>

      {edgeMap.map((edge, idx) => {
        const p1 = nodeCoords[edge.from];
        const p2 = nodeCoords[edge.to];
        if (!p1 || !p2) return null;

        const labelText = edge.labels.join(", ");

        if (edge.from === edge.to) {
          const loopRadius = 24;
          const loopX = p1.x;
          const loopY = p1.y - nodeRadius - 5;
          return (
            <g key={idx} className="diagram-edge">
              <path
                d={`M ${p1.x - 12} ${p1.y - nodeRadius + 3} 
                    C ${p1.x - loopRadius - 10} ${p1.y - nodeRadius - 45}, 
                      ${p1.x + loopRadius + 10} ${p1.y - nodeRadius - 45}, 
                      ${p1.x + 12} ${p1.y - nodeRadius + 3}`}
                fill="none"
                stroke="#3D5AFE"
                strokeWidth="2.5"
                markerEnd="url(#arrowhead)"
              />
              <rect
                x={loopX - 25}
                y={loopY - 45}
                width="50"
                height="20"
                rx="6"
                fill="#F6CA65"
                stroke="#2B3A67"
                strokeWidth="1"
              />
              <text
                x={loopX}
                y={loopY - 31}
                textAnchor="middle"
                fontSize="11"
                fontWeight="bold"
                fill="#1E293B"
              >
                {labelText}
              </text>
            </g>
          );
        }

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const ux = dx / dist;
        const uy = dy / dist;

        const startX = p1.x + ux * nodeRadius;
        const startY = p1.y + uy * nodeRadius;
        const endX = p2.x - ux * (nodeRadius + 6);
        const endY = p2.y - uy * (nodeRadius + 6);

        const midX = (startX + endX) / 2 - uy * 24;
        const midY = (startY + endY) / 2 + ux * 24;

        return (
          <g key={idx} className="diagram-edge">
            <path
              d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
              fill="none"
              stroke="#3D5AFE"
              strokeWidth="2.5"
              markerEnd="url(#arrowhead)"
            />
            <rect
              x={midX - 24}
              y={midY - 11}
              width="48"
              height="20"
              rx="6"
              fill="#FFFFFF"
              stroke="#3D5AFE"
              strokeWidth="1.5"
            />
            <text
              x={midX}
              y={midY + 3}
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill="#1E293B"
            >
              {labelText}
            </text>
          </g>
        );
      })}

      {states.map((st) => {
        const pt = nodeCoords[st];
        if (!pt) return null;
        const isInit = st === machine.initialState;

        return (
          <g key={st} className="diagram-node" filter="url(#node-shadow)">
            {isInit && (
              <g>
                <line
                  x1={pt.x - nodeRadius - 35}
                  y1={pt.y}
                  x2={pt.x - nodeRadius - 5}
                  y2={pt.y}
                  stroke="#ED6A5A"
                  strokeWidth="3"
                  markerEnd="url(#arrowhead)"
                />
                <rect
                  x={pt.x - nodeRadius - 70}
                  y={pt.y - 10}
                  width="38"
                  height="18"
                  rx="4"
                  fill="#ED6A5A"
                />
                <text
                  x={pt.x - nodeRadius - 51}
                  y={pt.y + 3}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9"
                  fontWeight="bold"
                >
                  START
                </text>
              </g>
            )}

            <circle
              cx={pt.x}
              cy={pt.y}
              r={nodeRadius}
              fill="#FFFFFF"
              stroke="#4A80F0"
              strokeWidth="3.5"
            />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={nodeRadius - 5}
              fill={isInit ? "#F3F7FD" : "#FFFFFF"}
            />
            <text
              x={pt.x}
              y={pt.y + 5}
              textAnchor="middle"
              fontSize="14"
              fontWeight="bold"
              fill="#2B3A67"
            >
              {st}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* =========================
   LEARN / THEORY VIEW
========================= */
function Learn() {
  return (
    <main className="learn-container">
      <div className="section-head">
        <span className="sticker-chip gold-chip">Automata 101</span>
        <h2>Moore vs. Mealy Machine Fundamentals</h2>
      </div>

      <div className="theory-card-row">
        <div className="theory-box">
          <span className="sticker-chip blue-chip">MOORE MODEL</span>
          <h3>Output depends solely on current State</h3>
          <p style={{ margin: "0.75rem 0", fontWeight: "bold" }}>
            Output = λ(State)
          </p>
          <p>
            The output length is typically <strong>N + 1</strong> for an input sequence of length <strong>N</strong> because the initial state emits an initial output before any transitions occur.
          </p>
        </div>

        <div className="theory-box">
          <span className="sticker-chip gold-chip">MEALY MODEL</span>
          <h3>Output depends on State + Input Symbol</h3>
          <p style={{ margin: "0.75rem 0", fontWeight: "bold" }}>
            Output = λ'(State, Input)
          </p>
          <p>
            The output is generated synchronously along transition edges. The output length is exactly equal to the input string length (<strong>N</strong>).
          </p>
        </div>
      </div>

      <div className="rule-banner">
        <h4>Conversion Transformation Rule:</h4>
        <p style={{ fontSize: "1.25rem", margin: "0.5rem 0", fontWeight: "bold" }}>
          λ'(q, a) = λ(δ(q, a))
        </p>
        <small>
          The output emitted on input symbol <em>a</em> from state <em>q</em> is directly mapped from the output of destination state <em>δ(q, a)</em>.
        </small>
      </div>
    </main>
  );
}