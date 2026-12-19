import { useEffect, useState } from "react";

// 簡單的 hash 路由：#/作品名稱 → 作品頁；其他 → 首頁
function read() {
  const m = location.hash.match(/^#\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

export function useHashRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export const workHref = (name) => `#/${encodeURIComponent(name)}`;
