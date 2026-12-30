"use client";

import {createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode} from "react";
import {defaultPreferences, validatePreferences, type Preferences} from "@/lib/preferences";

const key = "techpulse-radar-v1";
const changed = "techpulse-preferences";
let fallback: string | null = null;

function read() {
  if (fallback !== null) return fallback;
  try { return localStorage.getItem(key); } catch { return null; }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changed, listener);
  };
}

function parse(raw: string | null) {
  if (!raw) return defaultPreferences;
  try { return validatePreferences(JSON.parse(raw)) ?? defaultPreferences; }
  catch { return defaultPreferences; }
}

type Settings = {prefs: Preferences; update: (changes: Partial<Preferences>) => void};
const Context = createContext<Settings | null>(null);

export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing preferences provider");
  return value;
}

export function PreferencesProvider({children}: {children: ReactNode}) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const prefs = useMemo(() => parse(raw), [raw]);
  const [notice, setNotice] = useState("");

  function update(changes: Partial<Preferences>) {
    const next = validatePreferences({...parse(read()), ...changes});
    if (!next) {
      setNotice("Check your entries. Your previous preferences are unchanged.");
      return;
    }
    const value = JSON.stringify(next);
    try {
      localStorage.setItem(key, value);
      fallback = null;
      setNotice("");
    } catch {
      fallback = value;
      setNotice("Browser storage unavailable. Changes will last until you reload.");
    }
    window.dispatchEvent(new Event(changed));
  }

  return <Context.Provider value={{prefs, update}}>
    {notice && <div className="notice" role="alert">{notice}</div>}
    {children}
  </Context.Provider>;
}
