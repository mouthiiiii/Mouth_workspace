import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const ALLOW = "fullscreen; autoplay; camera; microphone; clipboard-write; gamepad; accelerometer; gyroscope";
const SANDBOX =
  "allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads";

// 嵌入作品的舞台。
// - 有設定 size（works.config.json 的 width/height）：iframe 用原始尺寸渲染，再等比例縮放到可用空間
// - 沒有設定：iframe 直接填滿寬度
const Stage = forwardRef(function Stage({ src, title, size }, ref) {
  const box = useRef(null);
  const [avail, setAvail] = useState({ w: 0, h: 0 });
  const [actual, setActual] = useState(false); // 實際大小（不縮放）

  useImperativeHandle(ref, () => ({
    fullscreen: () => box.current?.requestFullscreen?.(),
  }));

  useEffect(() => {
    if (!size || !box.current) return;
    const measure = () => {
      const el = box.current;
      const isFull = document.fullscreenElement === el;
      const pad = isFull ? 0 : 32; // .stage-fixed 的上下左右 padding
      setAvail({
        w: el.clientWidth - pad,
        // 一般模式最多佔畫面高度 80%，全螢幕時用滿整個螢幕
        h: isFull ? window.innerHeight : Math.min(window.innerHeight * 0.8, 1100) - pad,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    document.addEventListener("fullscreenchange", measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      document.removeEventListener("fullscreenchange", measure);
      window.removeEventListener("resize", measure);
    };
  }, [size]);

  if (!size) {
    return (
      <div className="stage" ref={box}>
        <iframe className="stage-fluid" src={src} title={title} allow={ALLOW} allowFullScreen sandbox={SANDBOX} />
      </div>
    );
  }

  const fit = avail.w ? Math.min(avail.w / size.width, avail.h / size.height, 1) : 0;
  const scale = actual ? 1 : fit;

  return (
    <>
      <div className="stage-info">
        <span>
          {size.width} × {size.height}
          {scale > 0 && ` · 縮放 ${Math.round(scale * 100)}%`}
        </span>
        <button type="button" onClick={() => setActual((v) => !v)}>
          {actual ? "符合畫面" : "實際大小"}
        </button>
      </div>
      <div className={`stage stage-fixed${actual ? " is-actual" : ""}`} ref={box}>
        <div
          className="stage-viewport"
          style={{ width: size.width * scale, height: size.height * scale, visibility: scale ? "visible" : "hidden" }}
        >
          <iframe
            src={src}
            title={title}
            allow={ALLOW}
            allowFullScreen
            sandbox={SANDBOX}
            style={{ width: size.width, height: size.height, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </>
  );
});

export default Stage;
