"use client";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { isNewAccount, track } from "@/lib/track";

/**
 * Counts clicks on anything marked `data-track="event_name"`, so server-rendered links need no
 * client code of their own, and new sign-ups. Umami's own `data-umami-event` is not used because it
 * holds a same-tab link (such as a phone call) back until the count has been sent.
 */
export function ActionCounter() {
  const { user } = useUser();
  const createdAt = user?.createdAt;
  const signUpCounted = useRef(false);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const name = event.target
        .closest("[data-track]")
        ?.getAttribute("data-track");
      if (name) track(name);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (signUpCounted.current || !isNewAccount(createdAt)) return;
    signUpCounted.current = true;
    track("sign_up");
  }, [createdAt]);

  return null;
}
