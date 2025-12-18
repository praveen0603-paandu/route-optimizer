import { useState } from "react";

// Real cities and their approximate positions on SVG map
const cities = {
  Hyderabad: { x: 300, y: 350 },
  Bengaluru: { x: 400, y: 400 },
  Chennai: { x: 550, y: 450 },
  Pune: { x: 200, y: 250 },
  Mumbai: { x: 150, y: 200 },
  Delhi: { x: 400, y: 50 },
};

// Distance graph (in km, approximate road distances)
const graph = {
  Hyderabad: { Bengaluru: 570, Chennai: 630, Pune: 560 },
  Bengaluru: { Hyderabad: 570, Chennai: 350, Mumbai: 980 },
  Chennai: { Hyderabad: 630, Bengaluru: 350 },
  Pune: { Hyderabad: 560, Mumbai: 150, Delhi: 1450 },
  Mumbai: { Pune: 150, Bengaluru: 980, Delhi: 1400 },
  Delhi: { Pune: 1450, Mumbai: 1400 },
};

// Dijkstra algorithm for shortest path
function dijkstra(start, end) {
  const distances = {};
  const previous = {};
  const nodes = new Set(Object.keys(graph));

  Object.keys(graph).forEach((n) => {
    distances[n] = Infinity;
    previous[n] = null;
  });
  distances[start] = 0;

  while (nodes.size) {
    let minNode = null;
    nodes.forEach((n) => {
      if (minNode === null || distances[n] < distances[minNode]) {
        minNode = n;
      }
    });
    nodes.delete(minNode);

    if (minNode === end) break;

    for (let neighbor in graph[minNode]) {
      const alt = distances[minNode] + graph[minNode][neighbor];
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = minNode;
      }
    }
  }

  const path = [];
  let curr = end;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  return { path, distance: distances[end] };
}

export default function App() {
  const [source, setSource] = useState("Hyderabad");
  const [destination, setDestination] = useState("Delhi");
  const [result, setResult] = useState(null);

  const findRoute = () => setResult(dijkstra(source, destination));

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      {/* LEFT PANEL */}
      <div
        style={{
          width: "380px",
          background: "#020617",
          color: "white",
          padding: "30px",
        }}
      >
        <h2>🗺️ Route Optimization System</h2>

        <label>Source City</label>
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          style={{ width: "100%", padding: "10px", margin: "10px 0" }}
        >
          {Object.keys(cities).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <label>Destination City</label>
        <select
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
        >
          {Object.keys(cities).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <button
          onClick={findRoute}
          style={{
            width: "100%",
            padding: "12px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Find Optimized Route
        </button>

        {result && (
          <div
            style={{
              background: "#e5e7eb",
              color: "black",
              padding: "15px",
              borderRadius: "8px",
              marginTop: "20px",
            }}
          >
            <p>
              <b>Path:</b> {result.path.join(" → ")}
            </p>
            <p>
              <b>Total Distance:</b> {result.distance} km
            </p>
          </div>
        )}
      </div>

      {/* RIGHT MAP PANEL */}
      <div style={{ flex: 1, position: "relative", background: "#0f172a" }}>
        <svg width="100%" height="100%" viewBox="0 0 800 600">
          {/* Optional grid */}
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#1e293b"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Cities */}
          {Object.entries(cities).map(([name, { x, y }]) => (
            <g key={name}>
              <circle cx={x} cy={y} r="8" fill="#22c55e" />
              <text x={x + 12} y={y + 4} fill="white" fontSize="14">
                {name}
              </text>
            </g>
          ))}

          {/* Route lines */}
          {result && (
            <polyline
              points={result.path
                .map((city) => `${cities[city].x},${cities[city].y}`)
                .join(" ")}
              fill="none"
              stroke="#22c55e"
              strokeWidth="4"
              strokeDasharray="8 6"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
