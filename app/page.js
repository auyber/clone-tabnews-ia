"use client";

import { useEffect, useRef, useState } from "react";

const UNLOCK_MS = 15000; // tempo até o "sim" se deixar alcançar
const NO_SPEED = 2.2; // px por frame do botão "não" seguindo o mouse
const YES_RADIUS_FAST = 160; // raio de fuga antes de liberar
const YES_RADIUS_SLOW = 120; // raio de fuga depois de liberar
const YES_SPEED_SLOW = 1.2; // px por frame fugindo devagar
const SAFE_GAP = 40; // distância mínima do cursor antes de liberar

export default function Home() {
  const slotRef = useRef(null);
  const yesRef = useRef(null);
  const noRef = useRef(null);
  const [victory, setVictory] = useState(false);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    const yes = { el: yesRef.current, x: 0, y: 0, w: 0, h: 0 };
    const no = { el: noRef.current, x: 0, y: 0, w: 0, h: 0 };

    let mouse = null; // posição do cursor (null até o primeiro movimento)
    let startTime = null; // começa a contar no primeiro movimento
    let finished = false;
    let frame;
    let toastTimer;

    function measure(b) {
      const r = b.el.getBoundingClientRect();
      b.w = r.width;
      b.h = r.height;
    }

    function render(b) {
      b.el.style.transform = `translate(${b.x}px, ${b.y}px)`;
    }

    function clamp(b) {
      b.x = Math.max(8, Math.min(window.innerWidth - b.w - 8, b.x));
      b.y = Math.max(8, Math.min(window.innerHeight - b.h - 8, b.y));
    }

    // Posição inicial: os dois lado a lado, centralizados abaixo do título
    function placeInitial() {
      measure(yes);
      measure(no);
      const s = slot.getBoundingClientRect();
      const gap = 16;
      const startX = (window.innerWidth - (yes.w + gap + no.w)) / 2;
      yes.x = startX;
      no.x = startX + yes.w + gap;
      yes.y = no.y = s.top + (s.height - yes.h) / 2;
      render(yes);
      render(no);
    }

    function unlocked() {
      return startTime !== null && performance.now() - startTime >= UNLOCK_MS;
    }

    // Distância do cursor até a borda do retângulo do botão
    function distToRect(b, p) {
      const dx = Math.max(b.x - p.x, 0, p.x - (b.x + b.w));
      const dy = Math.max(b.y - p.y, 0, p.y - (b.y + b.h));
      return Math.hypot(dx, dy);
    }

    // Teleporta o "sim" para um ponto aleatório longe do cursor
    function teleportYes() {
      let best = null;
      let bestDist = -1;
      for (let i = 0; i < 20; i++) {
        const x = 8 + Math.random() * (window.innerWidth - yes.w - 16);
        const y = 8 + Math.random() * (window.innerHeight - yes.h - 16);
        const d = Math.hypot(x + yes.w / 2 - mouse.x, y + yes.h / 2 - mouse.y);
        if (d > bestDist) {
          bestDist = d;
          best = { x, y };
        }
      }
      yes.x = best.x;
      yes.y = best.y;
      render(yes);
    }

    function guardYes() {
      if (!mouse || unlocked()) return;
      if (distToRect(yes, mouse) < SAFE_GAP) teleportYes();
    }

    function onPointerMove(e) {
      mouse = { x: e.clientX, y: e.clientY };
      if (startTime === null) startTime = performance.now();
      guardYes(); // checa já no evento, para movimentos rápidos não alcançarem o botão
    }

    // Toque/clique antes de liberar: o botão escapa
    function onYesPointerDown(e) {
      if (unlocked()) return;
      e.preventDefault();
      mouse = { x: e.clientX, y: e.clientY };
      if (startTime === null) startTime = performance.now();
      teleportYes();
    }

    function onYesClick(e) {
      if (!unlocked()) return e.preventDefault(); // nem pelo teclado antes da hora
      finished = true;
      setVictory(true);
    }

    function onNoClick() {
      setToast(true);
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => setToast(false), 2000);
    }

    function onResize() {
      measure(yes);
      measure(no);
      if (!mouse) return placeInitial();
      clamp(yes);
      clamp(no);
      render(yes);
      render(no);
    }

    function tick() {
      if (!finished && mouse) {
        // "não perderia meu tempo": segue o cursor, devagar
        const ndx = mouse.x - (no.x + no.w / 2);
        const ndy = mouse.y - (no.y + no.h / 2);
        const nd = Math.hypot(ndx, ndy);
        if (nd > 2) {
          const step = Math.min(NO_SPEED, nd);
          no.x += (ndx / nd) * step;
          no.y += (ndy / nd) * step;
          clamp(no);
          render(no);
        }

        // "sim": foge do cursor
        const ydx = yes.x + yes.w / 2 - mouse.x;
        const ydy = yes.y + yes.h / 2 - mouse.y;
        const yd = Math.hypot(ydx, ydy) || 0.01;
        const fast = !unlocked();
        const radius = fast ? YES_RADIUS_FAST : YES_RADIUS_SLOW;

        if (yd < radius) {
          const speed = fast ? (radius - yd) * 0.35 + 6 : YES_SPEED_SLOW;
          yes.x += (ydx / yd) * speed;
          yes.y += (ydy / yd) * speed;
          clamp(yes);
          render(yes);
          if (fast) guardYes(); // encurralado na parede? teleporta
        }
      }
      frame = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("resize", onResize);
    yes.el.addEventListener("pointerdown", onYesPointerDown);
    yes.el.addEventListener("click", onYesClick);
    no.el.addEventListener("click", onNoClick);

    document.fonts.ready.then(() => !mouse && placeInitial());
    placeInitial();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(toastTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      yes.el.removeEventListener("pointerdown", onYesPointerDown);
      yes.el.removeEventListener("click", onYesClick);
      no.el.removeEventListener("click", onNoClick);
    };
  }, []);

  return (
    <>
      <h1>Você gosta das obras do J. R. R. Tolkien?</h1>
      <div className="buttons-slot" ref={slotRef} />

      <button className="btn" id="btn-yes" ref={yesRef} hidden={victory}>
        sim
      </button>
      <button className="btn" id="btn-no" ref={noRef} hidden={victory}>
        não perderia meu tempo
      </button>

      <div id="toast" className={toast ? "show" : ""}>
        Hmm... acho que você quis dizer &quot;sim&quot;.
      </div>

      <div id="victory" className={victory ? "show" : ""}>
        <div className="card">
          <h2>⚒️ Parabéns, aventureiro da Terra Média! ⚒️</h2>
          <p>
            Durin, o Imortal, pai dos Anões e senhor de Khazad-dûm, tem orgulho
            de você ser seu descendente!
          </p>
        </div>
      </div>
    </>
  );
}
