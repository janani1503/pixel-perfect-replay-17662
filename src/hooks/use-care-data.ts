import { useEffect, useState } from "react";

import { emptyVoiceCareData, readVoiceCareData, writeVoiceCareData, type VoiceCareData } from "@/lib/voicecare-data";

export function useCareData() {
  const [data, setData] = useState<VoiceCareData>(() => emptyVoiceCareData());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(readVoiceCareData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeVoiceCareData(data);
  }, [data, ready]);

  return { data, setData, ready };
}