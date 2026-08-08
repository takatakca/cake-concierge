import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Search, Loader2, X, Square } from "lucide-react";
import { isEnabled, voiceSearchSupported } from "@/lib/feature-flags";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  busy?: boolean;
  autoFocus?: boolean;
  placeholder?: string;
};

type SpeechCtor = new () => SpeechRecognitionLike;
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type VoiceState = "idle" | "listening" | "denied" | "error" | "unsupported";

const NOTICE_KEY = "sucre:mic-notice";

/**
 * Intelligent search bar with optional voice input.
 * Voice is a layer on top of normal search: if the microphone is refused or
 * unavailable, typing keeps working exactly the same.
 */
export function SmartSearchBar({ value, onChange, onSubmit, busy, autoFocus, placeholder }: Props) {
  const [voice, setVoice] = useState<VoiceState>("idle");
  const [notice, setNotice] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const voiceOn = isEnabled("VOICE_SEARCH_ENABLED");

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => () => recRef.current?.stop(), []);

  const startVoice = useCallback(() => {
    if (!voiceSearchSupported()) {
      setVoice("unsupported");
      return;
    }
    if (typeof window !== "undefined" && !localStorage.getItem(NOTICE_KEY)) {
      localStorage.setItem(NOTICE_KEY, "1");
      setNotice(true);
    }
    const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setVoice("unsupported");
      return;
    }
    const rec = new Ctor();
    rec.lang = navigator.language?.startsWith("en") ? "en-CA" : "fr-CA";
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      onChange(text);
    };
    rec.onerror = (e) => setVoice(e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : "error");
    rec.onend = () => setVoice((s) => (s === "listening" ? "idle" : s));
    recRef.current = rec;
    setVoice("listening");
    try {
      rec.start();
    } catch {
      setVoice("error");
    }
  }, [onChange]);

  const stopVoice = useCallback(() => {
    recRef.current?.stop();
    setVoice("idle");
  }, []);

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(value);
        }}
        role="search"
        className="flex items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-card focus-within:border-primary"
      >
        <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "De quoi avez-vous envie aujourd'hui?"}
          aria-label="Recherche de produits"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Effacer la recherche"
            className="rounded-full p-2 text-muted-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {voiceOn && (
          <button
            type="button"
            onClick={voice === "listening" ? stopVoice : startVoice}
            aria-label={voice === "listening" ? "Arrêter l'écoute du microphone" : "Rechercher avec le microphone"}
            aria-pressed={voice === "listening"}
            className={
              "grid h-10 w-10 shrink-0 place-items-center rounded-full transition " +
              (voice === "listening"
                ? "bg-primary text-primary-foreground animate-pulse"
                : "border border-border text-muted-foreground hover:text-foreground")
            }
          >
            {voice === "listening" ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="hidden sm:inline">Rechercher</span>
        </button>
      </form>

      <div aria-live="polite" className="mt-2 min-h-5 px-2 text-xs text-muted-foreground">
        {notice && "Le microphone est utilisé uniquement pour transcrire votre recherche. Aucun enregistrement n'est conservé."}
        {!notice && voice === "listening" && "Écoute… parlez, puis vérifiez la transcription avant de lancer la recherche."}
        {!notice && voice === "denied" && "Microphone refusé. La recherche écrite fonctionne normalement."}
        {!notice && voice === "unsupported" && "La recherche vocale n'est pas disponible sur ce navigateur."}
        {!notice && voice === "error" && "Le microphone n'a pas pu démarrer. Essayez la recherche écrite."}
      </div>
    </div>
  );
}
