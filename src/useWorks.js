import { useEffect, useState } from "react";

// 讀取 public/data/works.json（由 GitHub Actions 自動產生）
export function useWorks() {
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/works.json`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then((data) => setState({ loading: false, error: null, data }))
      .catch((error) => setState({ loading: false, error, data: null }));
  }, []);

  return state;
}
