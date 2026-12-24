import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False on the server and in the first render, then true. For anything that only a browser has. */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
