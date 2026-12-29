import { useCallback, useEffect, useRef, useState } from "react";
import { platforms } from "./config/site";
import "./App.css";
import logoImage from "../imagens/logo.png";
import avatarImage from "../imagens/lpfp.jpg";
import twitchIcon from "./assets/social/twitch.svg";
import youtubeIcon from "./assets/social/youtube.svg";
import xIcon from "./assets/social/x.svg";
import steamIcon from "./assets/social/steam.svg";
import ygpIcon from "./assets/social/ygp.png";
import githubIcon from "./assets/social/github.svg";

const icons: Record<string, string> = {
  Twitch: twitchIcon,
  YouTube: youtubeIcon,
  Twitter: xIcon,
  Steam: steamIcon,
  YGP: ygpIcon,
  GitHub: githubIcon,
};

function App() {
  const [note, setNote] = useState(false);
  const [visits, setVisits] = useState(0);
  const [hovered, setHovered] = useState("");
  const audioRef = useRef<AudioContext | null>(null);
  const play = useCallback((kind: "hover" | "click" | "secret" = "click") => {
    try {
      const ctx = audioRef.current ?? new AudioContext();
      audioRef.current = ctx;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
        return;
      }
      if (ctx.state !== "running") return;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(
        kind === "hover" ? 440 : kind === "secret" ? 330 : 570,
        now,
      );
      if (kind === "secret")
        oscillator.frequency.exponentialRampToValueAtTime(660, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.125, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (kind === "secret" ? 0.25 : 0.09),
      );
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + (kind === "secret" ? 0.26 : 0.1));
    } catch {

    }
  }, []);
  useEffect(() => {
    const unlockAudio = () => {
      try {
        const ctx = audioRef.current ?? new AudioContext();
        audioRef.current = ctx;
        if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      } catch {
        // Audio is unavailable in this browser.
      }
    };
    window.addEventListener("pointerdown", unlockAudio, true);
    window.addEventListener("keydown", unlockAudio, true);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio, true);
      window.removeEventListener("keydown", unlockAudio, true);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNote(false);
      if (
        event.key.toLowerCase() === "p" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !(event.target instanceof HTMLInputElement)
      ) {
        setNote(true);
        play("secret");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (audioRef.current) {
        void audioRef.current.close();
        audioRef.current = null;
      }
    };
  }, [play]);
  const examine = () => {
    const next = visits + 1;
    setVisits(next);
    play(next >= 3 ? "secret" : "click");
    if (next >= 3) setNote(true);
  };
  return (
    <main className="scene">
      <div className="scene-grid" aria-hidden="true" />
      <header className="top">
        <a href="#inicio" className="logo">
          pixelbarz<span>.cc</span>
        </a>
      </header>
      <div className="stage" id="inicio">
        <div className="floating-note note-left" aria-hidden="true">
          ? <span>O Secreto</span>
        </div>
        <div className="floating-note note-right" aria-hidden="true">
          ★
        </div>
        <article className="profile" aria-labelledby="profile-title">
          <div className="profile-top">
            <span>PIXELBARZ / PLAYER PROFILE</span>
            <span aria-hidden="true">■ ■ ■</span>
          </div>
          <div className="profile-body">
            <div className="portrait-area">
              <span className="corner-mark" aria-hidden="true">
                +
              </span>
              <button
                className="portrait-button"
                onClick={examine}
                aria-label="Examinar retrato"
                title="Examinar"
              >
                <span className="portrait-frame">
                  <img
                    className="avatar"
                    src={avatarImage}
                    alt="Avatar de PixelBarz"
                  />
                </span>
              </button>
              <span className="star" aria-hidden="true">
                ✦
              </span>
            </div>
            <div className="profile-info">
              <div className="label">
                <span className="square" /> minhas coisa{" "}
                <span className="serial">PB.067</span>
              </div>
              <h1 id="profile-title" className="brand-image">
                <img src={logoImage} alt="PixelBarz" />
              </h1>
              <p className="subtitle">
                minhas lives, reviews, joguinhos &amp; outras coisas
                <span className="blink">_</span>
              </p>
              <div className="divider">
                <span>meus links aqui</span>
                <span aria-hidden="true">✦</span>
              </div>
              <div className="socials" aria-label="Redes sociais">
                {platforms.map((item) =>
                  item.url ? (
                    <a
                      key={item.name}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        item.name === "Twitch"
                          ? "social social-primary"
                          : "social"
                      }
                      onMouseEnter={() => {
                        setHovered(item.name);
                        play("hover");
                      }}
                      onMouseLeave={() => setHovered("")}
                      onFocus={() => setHovered(item.name)}
                      onBlur={() => setHovered("")}
                      onClick={() => play()}
                      aria-label={item.name}
                    >
                      <img
                        className={
                          item.name === "YGP"
                            ? "social-icon ygp-icon"
                            : "social-icon"
                        }
                        src={icons[item.name]}
                        alt=""
                        aria-hidden="true"
                      />
                      {item.name === "Twitch" && <small>Twitch</small>}
                    </a>
                  ) : (
                    <span
                      key={item.name}
                      className="social disabled"
                      title={`${item.name}: link não configurado`}
                      aria-label={`${item.name}: link não configurado`}
                    >
                      <img
                        className={
                          item.name === "YGP"
                            ? "social-icon ygp-icon"
                            : "social-icon"
                        }
                        src={icons[item.name]}
                        alt=""
                        aria-hidden="true"
                      />
                    </span>
                  ),
                )}
              </div>
              <div className="social-caption" aria-live="polite">
                {hovered || " "}
              </div>
              <div className="profile-bottom">
                <span>PLAYER 42</span>
                <span>EST. PIXELBARZ</span>
                <span>■</span>
              </div>
            </div>
          </div>
        </article>
        <div className="under-card">
          <span>
            site fofinho :3 <span aria-hidden="true">↗</span>
          </span>
        </div>
      </div>
      <footer>
        <span className="footer-mark" aria-hidden="true">
          * * *
        </span>
        <span>APERTE START_</span>
      </footer>
      {note && (
        <div className="secret" role="status">
          <span aria-hidden="true">✦</span>
          <div>
            <strong>você encontrou um secreto.</strong>
            <br />
            <small>SHHHHH nao conta pra ninguem isso.</small>
          </div>
          <button aria-label="Fechar nota" onClick={() => setNote(false)}>
            ×
          </button>
        </div>
      )}
    </main>
  );
}
export default App;
