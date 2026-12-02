import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

try {
  const root = createRoot(rootElement);
  root.render(<App />);
} catch (error) {
  console.error("FATAL ERROR rendering app:", error);
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="padding: 40px; text-align: center; font-family: system-ui; background: #fff; min-height: 100vh;">
        <h1 style="color: #ef4444; margin-bottom: 20px;">Erro ao Renderizar</h1>
        <p style="color: #666; margin-bottom: 10px;">${error instanceof Error ? error.message : 'Erro desconhecido'}</p>
        <button onclick="window.location.reload()" style="margin-top: 20px; padding: 12px 24px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
          Recarregar
        </button>
      </div>
    `;
  }
}
