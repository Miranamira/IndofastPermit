import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_HERO_OFFSETS, DEFAULT_SITE_CONTENT } from '../data/services';
import type { HeroOffsets, OffsetXY, ServiceDetail, SiteContent } from '../types/content';

const STORAGE_KEY = 'toonhub_site_content_v1';

function normalizeOffsets(raw?: Partial<HeroOffsets>): HeroOffsets {
  return {
    brand: { ...DEFAULT_HERO_OFFSETS.brand, ...(raw?.brand ?? {}) },
    ghost: { ...DEFAULT_HERO_OFFSETS.ghost, ...(raw?.ghost ?? {}) },
    copy: { ...DEFAULT_HERO_OFFSETS.copy, ...(raw?.copy ?? {}) },
    discover: { ...DEFAULT_HERO_OFFSETS.discover, ...(raw?.discover ?? {}) },
  };
}

function loadInitialContent(): SiteContent {
  if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    if (!parsed || !Array.isArray(parsed.services) || parsed.services.length === 0) {
      return DEFAULT_SITE_CONTENT;
    }
    return {
      ...DEFAULT_SITE_CONTENT,
      ...parsed,
      heroOffsets: normalizeOffsets(parsed.heroOffsets),
      services: parsed.services,
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export type ServiceListKey = 'deliverables' | 'steps' | 'idealFor';

function renumberSteps(steps: ServiceDetail['steps']): ServiceDetail['steps'] {
  return steps.map((step, idx) => ({
    ...step,
    number: String(idx + 1).padStart(2, '0'),
  }));
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(loadInitialContent);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [content]);

  const updateGlobalField = useCallback(
    <K extends keyof Omit<SiteContent, 'services' | 'heroOffsets'>>(
      key: K,
      value: SiteContent[K]
    ) => {
      setContent((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateHeroOffset = useCallback((key: keyof HeroOffsets, offset: OffsetXY) => {
    setContent((prev) => ({
      ...prev,
      heroOffsets: {
        ...prev.heroOffsets,
        [key]: offset,
      },
    }));
  }, []);

  const resetHeroOffsets = useCallback(() => {
    setContent((prev) => ({
      ...prev,
      heroGhostFontSize: null,
      heroOffsets: DEFAULT_HERO_OFFSETS,
      services: prev.services.map((svc) => ({ ...svc, imageScale: 1 })),
    }));
  }, []);

  const updateService = useCallback(
    (slug: string, patch: Partial<ServiceDetail>) => {
      setContent((prev) => ({
        ...prev,
        services: prev.services.map((svc) =>
          svc.slug === slug ? { ...svc, ...patch } : svc
        ),
      }));
    },
    []
  );

  const reorderServices = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    setContent((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.services.length ||
        toIndex >= prev.services.length
      ) {
        return prev;
      }
      const next = [...prev.services];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, services: next };
    });
  }, []);

  const reorderServiceList = useCallback(
    (slug: string, field: ServiceListKey, fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      setContent((prev) => ({
        ...prev,
        services: prev.services.map((svc) => {
          if (svc.slug !== slug) return svc;
          const items = [...svc[field]] as unknown[];
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= items.length ||
            toIndex >= items.length
          ) {
            return svc;
          }
          const [moved] = items.splice(fromIndex, 1);
          items.splice(toIndex, 0, moved);
          if (field === 'steps') {
            return { ...svc, steps: renumberSteps(items as ServiceDetail['steps']) };
          }
          return { ...svc, [field]: items };
        }),
      }));
    },
    []
  );

  const updateServiceListItem = useCallback(
    (
      slug: string,
      field: ServiceListKey,
      index: number,
      patch: Record<string, string>
    ) => {
      setContent((prev) => ({
        ...prev,
        services: prev.services.map((svc) => {
          if (svc.slug !== slug) return svc;
          const list = svc[field].map((item, idx) =>
            idx === index ? { ...item, ...patch } : item
          );
          return { ...svc, [field]: list };
        }),
      }));
    },
    []
  );

  const addServiceListItem = useCallback((slug: string, field: ServiceListKey) => {
    setContent((prev) => ({
      ...prev,
      services: prev.services.map((svc) => {
        if (svc.slug !== slug) return svc;
        if (field === 'deliverables') {
          return {
            ...svc,
            deliverables: [
              ...svc.deliverables,
              { label: 'New Feature', detail: 'Click to describe what is included.' },
            ],
          };
        }
        if (field === 'steps') {
          const nextSteps = renumberSteps([
            ...svc.steps,
            {
              number: String(svc.steps.length + 1).padStart(2, '0'),
              title: 'New Step',
              detail: 'Click to describe this step.',
            },
          ]);
          return { ...svc, steps: nextSteps };
        }
        return {
          ...svc,
          idealFor: [
            ...svc.idealFor,
            { title: 'New Occasion', detail: 'Click to describe who this is perfect for.' },
          ],
        };
      }),
    }));
  }, []);

  const removeServiceListItem = useCallback(
    (slug: string, field: ServiceListKey, index: number) => {
      setContent((prev) => ({
        ...prev,
        services: prev.services.map((svc) => {
          if (svc.slug !== slug || svc[field].length <= 1) return svc;
          const nextList = svc[field].filter((_, idx) => idx !== index);
          if (field === 'steps') {
            return { ...svc, steps: renumberSteps(nextList as ServiceDetail['steps']) };
          }
          return { ...svc, [field]: nextList };
        }),
      }));
    },
    []
  );

  const resetToDefaults = useCallback(() => {
    setContent(DEFAULT_SITE_CONTENT);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }, []);

  const exportContent = useCallback(() => {
    return JSON.stringify(content, null, 2);
  }, [content]);

  const importContent = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SiteContent>;
      if (!parsed || !Array.isArray(parsed.services) || parsed.services.length === 0) {
        return { ok: false, error: 'File must contain a valid services list.' };
      }
      setContent({
        ...DEFAULT_SITE_CONTENT,
        ...parsed,
        heroOffsets: normalizeOffsets(parsed.heroOffsets),
        services: parsed.services,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not read that JSON file.' };
    }
  }, []);

  return {
    content,
    updateGlobalField,
    updateHeroOffset,
    resetHeroOffsets,
    updateService,
    reorderServices,
    reorderServiceList,
    updateServiceListItem,
    addServiceListItem,
    removeServiceListItem,
    resetToDefaults,
    exportContent,
    importContent,
  };
}
