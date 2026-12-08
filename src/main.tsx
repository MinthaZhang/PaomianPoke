import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { useGame } from "./engine/store";
import { armBgmOnFirstGesture, bgm } from "./audio/music";

const el = document.getElementById("root");
if (el) {
  createRoot(el).render(<App />);
}

// BGM：浏览器要求先有用户手势，所以第一次点击/触摸时自动开始（可在界面里关掉）
armBgmOnFirstGesture();

// 开发期调试用：控制台里可以直接改状态（生产构建不会执行到这段判断里）
if (import.meta.env.DEV) {
  (window as unknown as { __game: typeof useGame }).__game = useGame;
  (window as unknown as { __bgm: typeof bgm }).__bgm = bgm;
}
