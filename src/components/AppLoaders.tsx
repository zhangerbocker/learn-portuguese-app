"use client";

import dynamic from "next/dynamic";
import { whenSynced } from "./sync";

// Uses today's date, so it renders only in the browser.
export const KeyExpiryNoticeLoader = dynamic(() => import("./KeyExpiryNotice").then((m) => m.KeyExpiryNotice), { ssr: false });

// Progress lives in localStorage (synced first), so the count renders only in the browser.
export const WordsKnownLoader = dynamic(() => whenSynced().then(() => import("./WordsKnown")).then((m) => m.WordsKnown), {
  ssr: false,
  loading: () => <p className="font-mono text-[11px] invisible">0 words known</p>,
});
