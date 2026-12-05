import { useCallback, useEffect, useState } from 'react';

import { authService } from '../services/authService';
import { MetadataChoices } from '../types';

let cachedMetadata: MetadataChoices | null = null;

export function useMetadata() {
  const [metadata, setMetadata] = useState<MetadataChoices | null>(cachedMetadata);
  const [loading, setLoading] = useState(!cachedMetadata);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authService.getMetadataChoices();
      cachedMetadata = data;
      setMetadata(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cachedMetadata) {
      reload();
    }
  }, [reload]);

  return { metadata, loading, reload };
}
