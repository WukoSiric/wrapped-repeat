import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { DEFAULT_SLIDE_INPUT } from "../helpers/slideHelper";
import type { SlideConfiguration } from "../types/PresentationConfiguration";
import type { ResultRequest, ResultResponse } from "../types/WorkerMessage";
import { usePresentationConfiguration } from "./usePresentationConfiguration";
import { useStreamingHistory } from "./useStreamingHistory";

type SlideContextValue = {
  selectedSlideId: string | null;
  currentSlideConfiguration: SlideConfiguration | undefined;
  code: string;
  result: unknown;
  isValid: boolean | null;
  error: string | null;
  isExecuting: boolean;
  selectSlide: (slideId: string) => void;
  updateCode: (code: string) => void;
  updateDescription: (description: string) => void;
};

const SlideContext = createContext<SlideContextValue | null>(null);

export const SlideProvider = ({ children }: { children: ReactNode }) => {
  const { presentationConfiguration, patchConfiguration } =
    usePresentationConfiguration();
  const { globalVariables, streamingHistory } = useStreamingHistory();
  const slides = presentationConfiguration.slides;
  const [activeSlideId, setActiveSlideId] = useState<string | null>(
    slides[0]?.id ?? null,
  );
  const currentSlideConfiguration =
    slides.find((slide) => slide.id === activeSlideId) ?? slides[0];
  const selectedSlideId = currentSlideConfiguration?.id ?? null;
  const code =
    currentSlideConfiguration?.code ??
    (currentSlideConfiguration?.type === "transition"
      ? ""
      : DEFAULT_SLIDE_INPUT);

  const [result, setResult] = useState<unknown>({});
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const latestRequestIdRef = useRef(0);

  useEffect(() => {
    const worker = new Worker(
      new URL("../workers/transformWorker.ts", import.meta.url),
      { type: "module" },
    );
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<ResultResponse>) => {
      if (event.data.requestId !== latestRequestIdRef.current) {
        return;
      }

      setResult(event.data.result ?? {});
      setIsValid(event.data.isValid);
      setError(event.data.error ?? null);
      setIsExecuting(false);
    };

    worker.onerror = (event: ErrorEvent) => {
      event.stopPropagation();
      setError(event.message || "Code execution failed");
      setIsExecuting(false);
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const selectSlide = useCallback(
    (slideId: string) => {
      if (slides.some((slide) => slide.id === slideId)) {
        setActiveSlideId(slideId);
      }
    },
    [slides],
  );

  const updateCode = useCallback(
    (nextCode: string) => {
      if (
        !currentSlideConfiguration ||
        currentSlideConfiguration.type === "transition"
      ) {
        return;
      }

      const slideIndex = slides.findIndex(
        (slide) => slide.id === currentSlideConfiguration.id,
      );
      if (slideIndex >= 0) {
        patchConfiguration(`slides.${slideIndex}.code`, nextCode);
      }
    },
    [currentSlideConfiguration, patchConfiguration, slides],
  );

  const updateDescription = useCallback(
    (description: string) => {
      if (!currentSlideConfiguration) {
        return;
      }

      const slideIndex = slides.findIndex(
        (slide) => slide.id === currentSlideConfiguration.id,
      );
      if (slideIndex >= 0) {
        patchConfiguration(`slides.${slideIndex}.description`, description);
      }
    },
    [currentSlideConfiguration, patchConfiguration, slides],
  );

  useEffect(() => {
    const requestId = latestRequestIdRef.current + 1;
    latestRequestIdRef.current = requestId;

    if (
      !currentSlideConfiguration ||
      currentSlideConfiguration.type === "transition"
    ) {
      setResult({});
      setIsValid(null);
      setError(null);
      setIsExecuting(false);
      return;
    }

    if (!code.trim()) {
      setResult({});
      setIsValid(null);
      setError(null);
      setIsExecuting(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const worker = workerRef.current;
      if (!worker) {
        return;
      }

      setIsExecuting(true);
      setIsValid(null);
      setError(null);

      const request: ResultRequest = {
        requestId,
        code,
        globalVariables,
        streamingHistory,
      };
      worker.postMessage(request);
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [code, currentSlideConfiguration, globalVariables, streamingHistory]);

  const value = useMemo(
    () => ({
      selectedSlideId,
      currentSlideConfiguration,
      code,
      result,
      isValid,
      error,
      isExecuting,
      selectSlide,
      updateCode,
      updateDescription,
    }),
    [
      selectedSlideId,
      currentSlideConfiguration,
      code,
      result,
      isValid,
      error,
      isExecuting,
      selectSlide,
      updateCode,
      updateDescription,
    ],
  );

  return (
    <SlideContext.Provider value={value}>{children}</SlideContext.Provider>
  );
};

export const useSlide = () => {
  const context = useContext(SlideContext);

  if (!context) {
    throw new Error("useSlide must be used within a SlideProvider");
  }

  return context;
};
