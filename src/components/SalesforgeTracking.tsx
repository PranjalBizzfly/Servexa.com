"use client";
import { useEffect } from "react";
import { captureUtm } from "@/lib/salesforge-tracking";

export default function SalesforgeTracking() {
  useEffect(captureUtm, []);
  return null;
}
