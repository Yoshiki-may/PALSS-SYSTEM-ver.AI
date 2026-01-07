
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeAppContainer } from "./core/main/di/appContainer";

// エラーハンドリングを追加
try {
  initializeAppContainer();
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element not found");
  }
  
  const root = createRoot(rootElement);
  root.render(<App />);
} catch (error) {
  console.error("Failed to render app:", error);
  document.body.innerHTML = `
    <div style="padding: 20px; font-family: sans-serif;">
      <h1>エラーが発生しました</h1>
      <pre style="background: #f5f5f5; padding: 10px; border-radius: 4px;">${error instanceof Error ? error.message : String(error)}</pre>
      <p>ブラウザのコンソールを確認してください。</p>
    </div>
  `;
}
  
