import { useState } from "react";
import { sampleWatch } from "./watchDemo";

export function useWatch(_preview: boolean) {
  const [demo] = useState(sampleWatch);
  return { api: demo, demo };
}
