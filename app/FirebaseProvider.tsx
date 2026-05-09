"use client";

import { analytics } from "@/lib/firebase";
import { useEffect } from "react";
 
export function FirebaseProvider() {
  useEffect(() => {
    analytics();
  }, []);

  return null;
}