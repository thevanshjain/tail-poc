import { useState, useEffect } from 'react';
import './App.css';
import socket from "./main";

function App() {
  const [lines, setLines] = useState([]);
  const [input, setInput] = useState("10");

  useEffect(() => {
    const onWelcome = (message) => {
      setLines(message.split("\n").filter(Boolean));
    };
    socket.on("welcome", onWelcome);
    return () => socket.off("welcome", onWelcome);
  }, []);

  const apply = () => {
    const n = parseInt(input, 10);
    if (!isNaN(n)) socket.emit("setLines", n);
  };

  return (
    <>
      <div className="toolbar">
        <span className="title">tail -f</span>
        <label className="controls">
          <span>Lines</span>
          <input
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button onClick={apply}>Apply</button>
        </label>
      </div>
      <div className="log-pane">
        {lines.map((line, i) => (
          <div key={i} className="log-line">{line}</div>
        ))}
      </div>
    </>
  );
}

export default App;
