// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useVoiceInput } from "../useVoiceInput";

describe("useVoiceInput", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  });

  it("sets voiceError when SpeechRecognition is unavailable", () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() => useVoiceInput("en", onTranscript));

    act(() => {
      result.current.toggleListening();
    });

    expect(result.current.isListening).toBe(false);
    expect(result.current.voiceError).toBe(
      "Voice input not supported in this browser."
    );
  });

  it("configures hi-IN for Hindi and forwards transcript", () => {
    const onTranscript = vi.fn();
    const holder: { instance: MockSpeechRecognition | null } = {
      instance: null,
    };

    class MockSpeechRecognition {
      lang = "";
      interimResults = false;
      maxAlternatives = 1;
      onstart: (() => void) | null = null;
      onresult: ((e: unknown) => void) | null = null;
      onerror: (() => void) | null = null;
      onend: (() => void) | null = null;
      start = () => {
        this.onstart?.();
      };
      stop = vi.fn();
      constructor() {
        holder.instance = this;
      }
    }

    (window as unknown as Record<string, unknown>).webkitSpeechRecognition =
      MockSpeechRecognition;

    const { result } = renderHook(() => useVoiceInput("hi", onTranscript));

    act(() => {
      result.current.toggleListening();
    });

    expect(holder.instance?.lang).toBe("hi-IN");
    expect(result.current.isListening).toBe(true);

    act(() => {
      holder.instance?.onresult?.({
        results: [[{ transcript: "Metro se jaana better hai?" }]],
      });
    });

    expect(onTranscript).toHaveBeenCalledWith("Metro se jaana better hai?");
  });
});
