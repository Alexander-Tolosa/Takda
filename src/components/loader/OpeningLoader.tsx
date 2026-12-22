"use client";
// FEATURE: preloader | OWNER: Deghne | STATUS: built
// Holds the hero's map area while the city drawing downloads. The headline card stays above it.
import { useEffect, useState } from "react";
import { LoaderCover } from "./TakdaLoader";

export function OpeningLoader() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    let left = false;
    const layers = [...document.querySelectorAll<HTMLImageElement>(".lp-hero .lp-layer")];
    // A layer that fails to load ends the wait too: the page works without it.
    const settled = layers.map((layer) =>
      layer.complete
        ? Promise.resolve()
        : new Promise<void>((done) => {
            layer.addEventListener("load", () => done(), { once: true });
            layer.addEventListener("error", () => done(), { once: true });
          }),
    );
    void Promise.all(settled).then(() => {
      if (!left) setOn(false);
    });
    return () => {
      left = true;
    };
  }, []);
  return <LoaderCover on={on} className="loader-opening" />;
}
