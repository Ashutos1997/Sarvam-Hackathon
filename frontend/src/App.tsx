import {
  ArrowLeft,
  CaretDown,
  Check,
  Copy,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  Microphone,
  Pause,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  WarningCircle,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { Thappa } from './components/Thappa';
import {
  CreditCardIcon,
  HealthInsuranceIcon,
  PrivacyLockIcon,
  RentHouseIcon,
  RwaBuildingIcon,
  UploadPaperIcon,
  VoiceMicIcon,
} from './components/ThappaIcons';
import { Button, ChecklistItem, NiptaraLogo, ScrollFadeArea, StampBadge, StepRow } from './components/UI';
import { VoiceWaveScrubber } from './components/VoiceWaveScrubber';
import { playCheckTick, playStampThump } from './lib/stampSound';
import type { ApiErrorDetail, ChecklistStep, DocRecord, ParentsSummary } from './types';

const EXTRA_INDIC_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600&family=Noto+Sans+Gujarati:wght@400;500;600&family=Noto+Sans+Gurmukhi:wght@400;500;600&family=Noto+Sans+Kannada:wght@400;500;600&family=Noto+Sans+Malayalam:wght@400;500;600&family=Noto+Sans+Oriya:wght@400;500;600&family=Noto+Sans+Tamil:wght@400;500;600&family=Noto+Sans+Telugu:wght@400;500;600&display=swap';

function loadExtraIndicFonts() {
  if (document.getElementById('niptara-indic-fonts')) return;
  const link = document.createElement('link');
  link.id = 'niptara-indic-fonts';
  link.rel = 'stylesheet';
  link.href = EXTRA_INDIC_FONTS_HREF;
  document.head.appendChild(link);
}

/** Resize oversized phone photos (>2000px) to keep mobile uploads fast & light. */
async function compressImageIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  if (file.size < 900 * 1024) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 2000;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      if (scale === 1 && file.size < 2 * 1024 * 1024) {
        resolve(file);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.85,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function renderHighlightedText(text: string, query?: string) {
  const q = (query || '').trim();
  if (q.length < 8) return text;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-transparent font-semibold text-[#0F172A] underline decoration-[#1B4332]/50 decoration-[1.5px] underline-offset-4">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function SampleIcon({ id }: { id: string }) {
  if (id.includes('insurance')) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-dispute-br)] bg-[var(--color-dispute-bg)]">
        <HealthInsuranceIcon size={18} />
      </span>
    );
  }
  if (id.includes('card') || id.includes('penalty')) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-action-br)] bg-[var(--color-action-bg)]">
        <CreditCardIcon size={18} />
      </span>
    );
  }
  if (id.includes('rwa') || id.includes('hindi')) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)]">
        <RwaBuildingIcon size={18} />
      </span>
    );
  }
  if (id.includes('rent') || id.includes('deposit')) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-line)] bg-[var(--color-tray)]">
        <RentHouseIcon size={18} />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-line)] bg-[var(--color-tray)] text-[var(--color-ink-muted)]">
      <FileText size={14} weight="regular" />
    </span>
  );
}

type Screen = 'landing' | 'scanning' | 'verdict';
type ReplyTone = 'polite' | 'firm' | 'whatsapp';

const LANGUAGES = [
  { code: 'hi-IN', label: 'हिन्दी', name: 'Hindi' },
  { code: 'ta-IN', label: 'தமிழ்', name: 'Tamil' },
  { code: 'te-IN', label: 'తెలుగు', name: 'Telugu' },
  { code: 'mr-IN', label: 'मराठी', name: 'Marathi' },
  { code: 'bn-IN', label: 'বাংলা', name: 'Bengali' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ', name: 'Kannada' },
  { code: 'ml-IN', label: 'മലയാളം', name: 'Malayalam' },
  { code: 'gu-IN', label: 'ગુજરાતી', name: 'Gujarati' },
  { code: 'pa-IN', label: 'ਪੰਜਾਬੀ', name: 'Punjabi' },
  { code: 'od-IN', label: 'ଓଡ଼ିଆ', name: 'Odia' },
];

function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

// Instant 0ms card stubs matching backend/fixtures.py so S1 never jumps during serverless cold start
const SAMPLE_STUBS = [
  { id: 'insurance-rejection', title: 'Claim rejection notice', tag: 'HEALTH INSURANCE', meta: '₹14,200', filename: 'claim_denial_p1.pdf', subtitle: 'Waiting-period denial letter' },
  { id: 'credit-card-fee', title: 'Penalty & fee statement', tag: 'CREDIT CARD', meta: '₹1,450', filename: 'card_statement_nov.pdf', subtitle: 'Late fee after failed auto-debit' },
  { id: 'hindi-rwa-circular', title: 'Maintenance circular', tag: 'HINDI RWA', meta: 'FYI', filename: 'rwa_circular_dec.jpg', subtitle: 'Society notice in Devanagari' },
  { id: 'rent-deposit-deduction', title: 'Deduction breakdown', tag: 'RENT DEPOSIT', meta: '₹18,000', filename: 'exit_deposit_note.jpg', subtitle: 'Painting & wear-and-tear claim' },
] as unknown as DocRecord[];

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [samples, setSamples] = useState<DocRecord[]>(SAMPLE_STUBS);
  const [doc, setDoc] = useState<DocRecord | null>(null);
  const [checklist, setChecklist] = useState<ChecklistStep[]>([]);
  const [replyTone, setReplyTone] = useState<ReplyTone>('firm');
  const [copied, setCopied] = useState<'reply' | 'wa' | 'ocr' | null>(null);
  const [sourceTab, setSourceTab] = useState<'original' | 'text'>('original');
  const [mobileTab, setMobileTab] = useState<'verdict' | 'original'>('verdict');
  const [currentPage, setCurrentPage] = useState(1);
  const [escalationOpen, setEscalationOpen] = useState(false);
  const [showReplyOnFyi, setShowReplyOnFyi] = useState(false);
  const [highlightActive, setHighlightActive] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(() => {
    try {
      return window.localStorage.getItem('niptara:sfx') === '1';
    } catch {
      return false;
    }
  });
  const toggleSfx = () => {
    setSfxEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('niptara:sfx', next ? '1' : '0');
      } catch {}
      if (next) playStampThump();
      return next;
    });
  };
  const [citePulseKey, setCitePulseKey] = useState(0);
  const [scanStep, setScanStep] = useState(0);
  const [, setPendingName] = useState('');
  const [inlineError, setInlineError] = useState<ApiErrorDetail | null>(null);
  const [overlayError, setOverlayError] = useState<ApiErrorDetail | null>(null);
  const [errorClosing, setErrorClosing] = useState(false);
  const errorCloseTimerRef = useRef<number | null>(null);

  const closeOverlayError = (onAfter?: () => void) => {
    if (!overlayError || errorClosing) return;
    onAfter?.();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setOverlayError(null);
      setErrorClosing(false);
      setScreen('landing');
      return;
    }
    setErrorClosing(true);
    const delay = window.innerWidth < 640 ? 260 : 240;
    if (errorCloseTimerRef.current) window.clearTimeout(errorCloseTimerRef.current);
    errorCloseTimerRef.current = window.setTimeout(() => {
      setOverlayError(null);
      setErrorClosing(false);
      setScreen('landing');
      errorCloseTimerRef.current = null;
    }, delay);
  };

  useEffect(() => {
    return () => {
      if (errorCloseTimerRef.current) window.clearTimeout(errorCloseTimerRef.current);
    };
  }, []);
  const [dragOver, setDragOver] = useState(false);

  // Share with Parents sheet state
  const [parentsOpen, setParentsOpen] = useState(false);
  const [parentsClosing, setParentsClosing] = useState(false);
  const parentsCloseTimerRef = useRef<number | null>(null);
  const s4ScrollRef = useRef<HTMLDivElement | null>(null);
  const [s4Fade, setS4Fade] = useState({ top: false, bottom: false });

  const updateS4ScrollFade = () => {
    const el = s4ScrollRef.current;
    if (!el) return;
    const top = el.scrollTop > 4;
    const bottom = el.scrollHeight - el.clientHeight - el.scrollTop > 4;
    setS4Fade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  };

  const closeParents = () => {
    if (!parentsOpen || parentsClosing) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setParentsOpen(false);
      setParentsClosing(false);
      return;
    }
    setParentsClosing(true);
    const delay = window.innerWidth < 640 ? 260 : 240;
    if (parentsCloseTimerRef.current) window.clearTimeout(parentsCloseTimerRef.current);
    parentsCloseTimerRef.current = window.setTimeout(() => {
      setParentsOpen(false);
      setParentsClosing(false);
      parentsCloseTimerRef.current = null;
    }, delay);
  };

  useEffect(() => {
    return () => {
      if (parentsCloseTimerRef.current) window.clearTimeout(parentsCloseTimerRef.current);
    };
  }, []);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyClosing, setPrivacyClosing] = useState(false);
  const privacyCloseTimerRef = useRef<number | null>(null);

  const closePrivacy = () => {
    if (!privacyOpen || privacyClosing) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPrivacyOpen(false);
      setPrivacyClosing(false);
      return;
    }
    setPrivacyClosing(true);
    const delay = window.innerWidth < 640 ? 260 : 240;
    if (privacyCloseTimerRef.current) window.clearTimeout(privacyCloseTimerRef.current);
    privacyCloseTimerRef.current = window.setTimeout(() => {
      setPrivacyOpen(false);
      setPrivacyClosing(false);
      privacyCloseTimerRef.current = null;
    }, delay);
  };

  useEffect(() => {
    return () => {
      if (privacyCloseTimerRef.current) window.clearTimeout(privacyCloseTimerRef.current);
    };
  }, []);
  const [lang, setLang] = useState('hi-IN');
  const [parentsData, setParentsData] = useState<ParentsSummary | null>(null);
  const [parentsLoading, setParentsLoading] = useState(false);
  const [parentsError, setParentsError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(20);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceAnswer, setVoiceAnswer] = useState<{ transcript: string; answer: string } | null>(null);

  useEffect(() => {
    if (!parentsOpen) {
      setS4Fade({ top: false, bottom: false });
      return;
    }
    const raf = window.requestAnimationFrame(updateS4ScrollFade);
    const el = s4ScrollRef.current;
    const ro = typeof ResizeObserver !== 'undefined' && el ? new ResizeObserver(updateS4ScrollFade) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', updateS4ScrollFade);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', updateS4ScrollFade);
    };
  }, [parentsOpen, lang, parentsData, parentsLoading, voiceAnswer, voiceError, audioUrl]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<number | null>(null);
  const voiceTickRef = useRef<number | null>(null);
  const errorDialogRef = useRef<HTMLDivElement | null>(null);
  const parentsDialogRef = useRef<HTMLDivElement | null>(null);
  const privacyDialogRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [localPreviews, setLocalPreviews] = useState<{ url: string; type: string; name: string }[]>([]);
  const prevPreviewsRef = useRef<{ url: string; type: string; name: string }[]>([]);

  useEffect(() => {
    prevPreviewsRef.current = localPreviews;
  }, [localPreviews]);

  useEffect(() => {
    return () => {
      prevPreviewsRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const clearPreviews = () => {
    prevPreviewsRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    prevPreviewsRef.current = [];
    setLocalPreviews([]);
  };
  const dragStartY = useRef<number | null>(null);
  const [sheetDragY, setSheetDragY] = useState(0);

  // Lock background scroll while a bottom sheet / modal is open
  useEffect(() => {
    const anyOpen = parentsOpen || privacyOpen || Boolean(screen === 'scanning' && overlayError);
    if (!anyOpen) {
      setSheetDragY(0);
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [parentsOpen, privacyOpen, overlayError, screen]);

  const makeHandleProps = (onClose: () => void) => ({
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      dragStartY.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragStartY.current === null) return;
      const delta = Math.max(0, e.clientY - dragStartY.current);
      setSheetDragY(delta);
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragStartY.current === null) return;
      const delta = e.clientY - dragStartY.current;
      dragStartY.current = null;
      if (delta > 80) {
        setSheetDragY(0);
        onClose();
      } else {
        setSheetDragY(0);
      }
    },
    onPointerCancel: () => {
      dragStartY.current = null;
      setSheetDragY(0);
    },
  });

  useEffect(() => {
    fetch('/api/samples')
      .then((r) => r.json())
      .then((data) => setSamples(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (privacyOpen) {
        closePrivacy();
      } else if (parentsOpen) {
        closeParents();
      } else if (overlayError) {
        closeOverlayError();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [privacyOpen, parentsOpen, overlayError]);

  // Modal focus management, Tab/Shift+Tab focus trap, and focus restoration
  const activeDialog = privacyOpen
    ? 'privacy'
    : parentsOpen
      ? 'parents'
      : screen === 'scanning' && overlayError
        ? 'error'
        : null;

  useEffect(() => {
    if (!activeDialog) return;
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const container =
      activeDialog === 'privacy'
        ? privacyDialogRef.current
        : activeDialog === 'parents'
          ? parentsDialogRef.current
          : errorDialogRef.current;

    const getFocusable = () => {
      if (!container) return [] as HTMLElement[];
      return Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
    };

    const focusTimer = window.setTimeout(() => {
      const items = getFocusable();
      if (items.length > 0) items[0].focus();
      else container?.focus();
    }, 0);

    const onTrapKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !container) return;
      const items = getFocusable();
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (!container.contains(active) || active === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (!container.contains(active) || active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onTrapKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onTrapKeyDown);
      prevFocusRef.current?.focus?.();
      prevFocusRef.current = null;
    };
  }, [activeDialog]);

  // Clean up voice recording timers & mic stream if S4 closes or unmounts while recording
  useEffect(() => {
    const cleanupVoice = () => {
      if (voiceTimerRef.current) {
        window.clearTimeout(voiceTimerRef.current);
        voiceTimerRef.current = null;
      }
      if (voiceTickRef.current) {
        window.clearInterval(voiceTickRef.current);
        voiceTickRef.current = null;
      }
      const recorder = mediaRecorderRef.current;
      if (recorder) {
        recorder.onstop = null;
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop();
          } catch {
            /* ignore already-stopped recorder */
          }
        }
        mediaRecorderRef.current = null;
      }
      if (voiceStreamRef.current) {
        voiceStreamRef.current.getTracks().forEach((t) => t.stop());
        voiceStreamRef.current = null;
      }
      setVoiceRecording(false);
    };
    if (!parentsOpen) cleanupVoice();
    return cleanupVoice;
  }, [parentsOpen]);

  const openDoc = (record: DocRecord, keepPreviews = false) => {
    if (!keepPreviews) clearPreviews();
    setDoc(record);
    setChecklist(record.verdict.checklist.map((c) => ({ ...c })));
    setReplyTone('firm');
    setSourceTab('original');
    setMobileTab('verdict');
    const pages = record.verdict.pages || [];
    const hl = (record.verdict.highlight_text || '').trim().toLowerCase();
    const matchedIdx =
      hl.length >= 8 ? pages.findIndex((p) => p.toLowerCase().includes(hl)) : -1;
    setCurrentPage(matchedIdx >= 0 ? matchedIdx + 1 : 1);
    setEscalationOpen(false);
    setShowReplyOnFyi(false);
    setHighlightActive(true);
    setParentsOpen(false);
    setParentsData(null);
    setAudioUrl(null);
    setAudioPlaying(false);
    setAudioProgress(0);
    setScreen('verdict');
  };

  useEffect(() => {
    if (citePulseKey === 0) return;
    const t = window.setTimeout(() => {
      document.getElementById('niptara-highlight')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
    return () => window.clearTimeout(t);
  }, [citePulseKey]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setInlineError(null);
    setOverlayError(null);
    const files = Array.from(fileList);

    if (files.length > 5) {
      setInlineError({
        code: 'too_many_pages',
        title: 'Too many pages',
        body: 'Niptara handles up to 5 pages right now. Upload just the main notice or bill page.',
      });
      return;
    }

    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (files.some((f) => !allowed.includes(f.type))) {
      setInlineError({
        code: 'unsupported',
        title: 'Unsupported file type',
        body: 'Please upload a PDF, JPG, or PNG file.',
      });
      return;
    }

    if (files.some((f) => f.type === 'application/pdf' && f.size > 4 * 1024 * 1024)) {
      setInlineError({
        code: 'too_large',
        title: 'File is too large',
        body: 'Keep PDFs under 4 MB, or upload clear phone photos instead (compressed automatically).',
      });
      return;
    }

    if (files.some((f) => f.type === 'application/pdf') && files.length > 1) {
      setInlineError({
        code: 'mixed_types',
        title: 'Pick PDF or photos',
        body: 'Upload either one PDF (up to 5 pages) or up to 5 photos of the same document.',
      });
      return;
    }

    setPendingName(files[0].name);
    setScanStep(0);
    setScreen('scanning');

    try {
      const compressed = await Promise.all(files.map(compressImageIfNeeded));
      const totalSize = compressed.reduce((sum, f) => sum + f.size, 0);
      if (totalSize > 4.2 * 1024 * 1024) {
        setScreen('landing');
        setInlineError({
          code: 'too_large',
          title: 'Files are too large',
          body: 'Keep the total upload under 4 MB. Try fewer pages or smaller screenshots.',
        });
        return;
      }
      clearPreviews();
      const nextPreviews = files.map((f) => ({
        url: URL.createObjectURL(f),
        type: f.type,
        name: f.name,
      }));
      setLocalPreviews(nextPreviews);
      const form = new FormData();
      compressed.forEach((f) => form.append('files', f));
      const res = await fetch('/api/analyze/stream', { method: 'POST', body: form });
      if (res.status === 413) {
        setScreen('landing');
        setInlineError({
          code: 'too_large',
          title: 'File is too large',
          body: 'Keep the total upload under 4 MB. Try uploading clear phone photos instead.',
        });
        return;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const rawText = await res.text();
        let data: any = null;
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
        const detail = data?.detail || {
          code: 'parse_failed',
          title: "Couldn't read that clearly",
          body: 'Try taking the photo on a flat surface in good light, cropped close to the text.',
        };
        if (['rate_limit', 'too_many_pages', 'too_large', 'unsupported', 'mixed_types'].includes(detail.code)) {
          setScreen('landing');
          setInlineError(detail);
        } else {
          setOverlayError(detail);
        }
        return;
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let finalDoc: DocRecord | null = null;
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const evt of events) {
            const line = evt.split('\n').find((l) => l.startsWith('data: '));
            if (!line) continue;
            try {
              const payload = JSON.parse(line.slice(6));
              if (payload.stage === 'parse') setScanStep(0);
              else if (payload.stage === 'prism') setScanStep(1);
              else if (payload.stage === 'decode') setScanStep(2);
              else if (payload.stage === 'error') {
                setOverlayError(payload.detail || {
                  code: 'parse_failed',
                  title: "Couldn't read that clearly",
                  body: 'Try taking the photo on a flat surface in good light.',
                });
                return;
              } else if (payload.stage === 'done' && payload.data) {
                finalDoc = payload.data as DocRecord;
              }
            } catch {
              /* ignore malformed chunk */
            }
          }
        }
        if (finalDoc) {
          openDoc(finalDoc, true);
          return;
        }
        setOverlayError({
          code: 'timeout',
          title: 'Taking longer than usual',
          body: "Your document didn't finish decoding in time. Please try again.",
        });
        return;
      }

      const data = await res.json();
      openDoc(data, true);
    } catch {
      if (!navigator.onLine) {
        setOverlayError({
          code: 'offline',
          title: "You're offline",
          body: 'Check your internet connection and try uploading again.',
        });
      } else {
        setOverlayError({
          code: 'timeout',
          title: 'Taking longer than usual',
          body: "Your document didn't finish decoding in time. Please try again.",
        });
      }
    }
  };

  const loadParents = async (targetLang: string) => {
    if (!doc) return;
    setLang(targetLang);
    setParentsError(null);
    setAudioUrl(null);
    setAudioPlaying(false);
    setAudioProgress(0);
    setVoiceError(null);
    setVoiceAnswer(null);

    if (targetLang === 'hi-IN' && doc.verdict.parents_hi) {
      setParentsData(doc.verdict.parents_hi);
      return;
    }

    const base = doc.verdict.parents_hi || doc.verdict.parents_en || {
      status_pill: 'Wait — review first',
      what_it_is: doc.verdict.headline,
      next_steps: checklist.slice(0, 2).map((c) => c.label),
      voice_script: doc.verdict.headline,
    };

    setParentsLoading(true);
    try {
      const res = await fetch('/api/parents/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doc_id: doc.id,
          language_code: targetLang,
          status_pill: base.status_pill,
          what_it_is: base.what_it_is,
          next_steps: base.next_steps,
          voice_script: base.voice_script || '',
        }),
      });
      if (!res.ok) throw new Error('Translation failed');
      const data = await res.json();
      setParentsData(data);
    } catch {
      setParentsError("Your English summary is safe. Try this language again in a moment.");
    } finally {
      setParentsLoading(false);
    }
  };

  const openParentsSheet = () => {
    loadExtraIndicFonts();
    setParentsOpen(true);
    if (!parentsData) loadParents('hi-IN');
  };

  const playVoiceNote = async () => {
    if (audioUrl && audioRef.current) {
      if (audioPlaying) {
        audioRef.current.pause();
        setAudioPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setAudioPlaying(true);
        } catch {
          setAudioPlaying(false);
          setParentsError("Couldn't play voice note right now. Your summary is safe.");
        }
      }
      return;
    }
    if (!doc || !effectiveParentsData) return;
    setAudioLoading(true);
    setParentsError(null);
    try {
      const script =
        effectiveParentsData.voice_script ||
        `${effectiveParentsData.what_it_is} ${effectiveParentsData.next_steps.join(' ')}`;
      const res = await fetch('/api/parents/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc_id: doc.id, language_code: lang, text: script }),
      });
      if (!res.ok) throw new Error('Audio failed');
      const data = await res.json();
      const src = `data:${data.mime};base64,${data.audio_base64}`;
      setAudioUrl(src);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().catch(() => {});
          setAudioPlaying(true);
        }
      }, 60);
    } catch {
      setParentsError("Couldn't load voice note right now. Your summary is safe.");
    } finally {
      setAudioLoading(false);
    }
  };

  const seekVoiceNote = (percent: number) => {
    const clamped = Math.max(0, Math.min(100, percent));
    setAudioProgress(clamped);
    const el = audioRef.current;
    if (el && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = (clamped / 100) * el.duration;
    }
  };

  const copyText = async (text: string, which: 'reply' | 'wa' | 'ocr') => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(which);
      setTimeout(() => setCopied(null), 1800);
    }
  };

  const doneItems = checklist.filter((c) => c.done);
  const remainingItems = checklist.filter((c) => !c.done);
  const doneCount = doneItems.length;
  const allDone = checklist.length > 0 && doneCount === checklist.length;

  // Allow pasting a bill/notice screenshot directly on S1 (Cmd+V / Ctrl+V)
  useEffect(() => {
    if (screen !== 'landing' || privacyOpen || parentsOpen || overlayError) return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        if (it.kind === 'file' && (it.type.startsWith('image/') || it.type === 'application/pdf')) {
          const f = it.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        handleFiles(files as unknown as FileList);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const baseReply = doc?.verdict.replies?.[replyTone] || '';
  const syncNote = (() => {
    if (!baseReply || doneCount === 0) return '';
    const doneList = doneItems.map((i) => i.label).join('; ');
    const leftList = remainingItems.map((i) => i.label).join('; ');
    if (allDone) {
      return replyTone === 'whatsapp'
        ? 'Update: I have completed all follow-up steps on my end. Please share final written confirmation.'
        : `Update: I have completed all listed steps (${doneList}). Kindly share final written confirmation so we can close this.`;
    }
    return replyTone === 'whatsapp'
      ? `Already done: ${doneList}.`
      : `Progress so far: I have completed ${doneList}. Next on my end: ${leftList}.`;
  })();
  const replyText = syncNote ? `${baseReply}\n\n${syncNote}` : baseReply;
  const replyWordCount = replyText.trim() ? replyText.trim().split(/\s+/).length : 0;

  const scamFlags = (() => {
    if (!doc) return [] as string[];
    if (Array.isArray(doc.verdict.scam_flags)) return doc.verdict.scam_flags;
    const text = (doc.verdict.extracted_markdown || '').replace(/\s+/g, ' ');
    const found: string[] = [];
    if (/\b(share|send|enter|confirm|verify|tell|provide)\b.{0,35}\b(otp|one[- ]time password|upi pin|atm pin|cvv|mpin|password)\b/i.test(text)) {
      found.push('Asks for an OTP, PIN, or CVV');
    }
    if (/\b(personal account|personal upi|google pay|phonepe|paytm)\b.{0,45}\b(urgent|immediately|today|within \d+ hour|pay|transfer|send)\b|\b(pay|transfer|send)\b.{0,45}\b(personal account|personal upi|gift card|crypto)\b/i.test(text)) {
      found.push('Requests urgent payment to a personal account or UPI ID');
    }
    if (/\b(digital arrest|warrant issued|arrest warrant|sim (?:will be )?block|connection (?:will be )?(?:cut|disconnected) (?:tonight|today|in \d+ hour)|police action within \d+)\b/i.test(text)) {
      found.push('Threatens immediate arrest, SIM block, or disconnection');
    }
    if (/(bit\.ly\/|tinyurl\.com\/|rb\.gy\/|t\.ly\/|\.apk\b)/i.test(text)) {
      found.push('Contains a suspicious shortened link or APK download');
    }
    if (/\b(kyc (?:will expire|suspended|blocked)|won a (?:prize|lottery|jackpot)|claim your reward)\b/i.test(text)) {
      found.push('Pushes an urgent KYC update or unexpected prize link');
    }
    return found;
  })();

  const replyFactCheck = (() => {
    if (!doc || !baseReply) return { checked: 0, matched: 0, unverified: [] as string[] };
    const fromApi = doc.verdict.reply_fact_check?.[replyTone];
    if (fromApi) return fromApi;
    const srcText = doc.verdict.extracted_markdown || '';
    const srcUpper = srcText.toUpperCase();
    const srcDigits = srcText.replace(/,/g, '');
    const seen = new Set<string>();
    const unverified: string[] = [];
    let checked = 0;

    const amtRe = /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/gi;
    let m: RegExpExecArray | null;
    while ((m = amtRe.exec(baseReply)) !== null) {
      const rawNum = m[1].replace(/,/g, '');
      if (!rawNum || rawNum === '0' || rawNum === '0.00') continue;
      const norm = rawNum.includes('.') ? rawNum.replace(/\.?0+$/, '') : rawNum;
      const key = `amt:${norm}`;
      if (seen.has(key)) continue;
      seen.add(key);
      checked += 1;
      const rx = new RegExp(`(?<!\\d)${norm.replace(/\./g, '\\.')}(?!\\d)`);
      if (!rx.test(srcDigits)) unverified.push(m[0].trim());
    }

    const idRe = /\b[A-Z]{2,6}[-/]\d{2,6}(?:[-/]\d{2,8})+\b/g;
    while ((m = idRe.exec(baseReply)) !== null) {
      const val = m[0].trim();
      const key = `id:${val.toUpperCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      checked += 1;
      if (!srcUpper.includes(val.toUpperCase())) unverified.push(val);
    }

    return { checked, matched: checked - unverified.length, unverified };
  })();

  const effectiveParentsData = (() => {
    if (!parentsData) return null;
    if (doneCount === 0) return parentsData;
    const L: Record<string, { allPill: string; allStep: string; allTail: string; donePill: string; done: string; left: string; partTail: (d: number, t: number, l: string) => string }> = {
      'hi-IN': { allPill: 'सब पूरा हो गया ✓', allStep: 'सारे ज़रूरी कदम पूरे हो गए हैं — अब घबराने या कुछ pay करने की ज़रूरत नहीं है।', allTail: 'खुशखबरी — सारे ज़रूरी कदम पूरे हो गए हैं। अब घबराने या कुछ pay करने की ज़रूरत नहीं है।', donePill: `${doneCount}/${checklist.length} कदम पूरे`, done: 'हो गया', left: 'बाकी', partTail: (d, _t, l) => `${d} कदम पूरे हो चुके हैं। अब बस यह बाकी है: ${l}।` },
      'mr-IN': { allPill: 'सर्व पूर्ण झाले ✓', allStep: 'सर्व आवश्यक पायऱ्या पूर्ण झाल्या आहेत — आता काळजी किंवा काही भरण्याची गरज नाही.', allTail: 'आनंदाची बातमी — सर्व पायऱ्या पूर्ण झाल्या आहेत. आता काळजी करू नका.', donePill: `${doneCount}/${checklist.length} पायऱ्या पूर्ण`, done: 'झाले', left: 'बाकी', partTail: (d, t, l) => `${t} पैकी ${d} पायऱ्या पूर्ण झाल्या आहेत. फक्त हे बाकी आहे: ${l}.` },
      'ta-IN': { allPill: 'எல்லாம் முடிந்தது ✓', allStep: 'அனைத்து படிகளும் முடிந்துவிட்டன — இனி கவலைப்படவோ பணம் செலுத்தவோ தேவையில்லை.', allTail: 'நல்ல செய்தி — அனைத்து படிகளும் முடிந்துவிட்டன. இனி கவலை வேண்டாம்.', donePill: `${doneCount}/${checklist.length} முடிந்தது`, done: 'முடிந்தது', left: 'மீதி', partTail: (d, t, l) => `${t}-இல் ${d} படிகள் முடிந்துவிட்டன. மீதி இருப்பது: ${l}.` },
      'te-IN': { allPill: 'అన్నీ పూర్తయ్యాయి ✓', allStep: 'అన్ని దశలు పూర్తయ్యాయి — ఇక ఆందోళన పడాల్సిన లేదా చెల్లించాల్సిన అవసరం లేదు.', allTail: 'మంచి వార్త — అన్ని దశలు పూర్తయ్యాయి. ఇక చింతించకండి.', donePill: `${doneCount}/${checklist.length} పూర్తయ్యాయి`, done: 'పూర్తి', left: 'మిగిలినవి', partTail: (d, t, l) => `${t} లో ${d} దశలు పూర్తయ్యాయి. ఇక మిగిలింది: ${l}.` },
      'bn-IN': { allPill: 'সব সম্পন্ন হয়েছে ✓', allStep: 'সব জরুরি ধাপ সম্পন্ন হয়েছে — এখন আর চিন্তা বা কিছু পে করার দরকার নেই।', allTail: 'সুখবর — সব ধাপ সম্পন্ন হয়েছে। এখন আর চিন্তা করবেন না।', donePill: `${doneCount}/${checklist.length}টি ধাপ সম্পূর্ণ`, done: 'হয়েছে', left: 'বাকি', partTail: (d, t, l) => `${t}টির মধ্যে ${d}টি ধাপ সম্পূর্ণ হয়েছে। শুধু এটি বাকি: ${l}।` },
      'kn-IN': { allPill: 'ಎಲ್ಲಾ ಮುಗಿದಿದೆ ✓', allStep: 'ಎಲ್ಲಾ ಹಂತಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ — ಇನ್ನು ಚಿಂತೆ ಮಾಡುವ ಅಥವಾ ಪಾವತಿಸುವ ಅಗತ್ಯವಿಲ್ಲ.', allTail: 'ಶುಭ ಸುದ್ದಿ — ಎಲ್ಲಾ ಹಂತಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ. ಇನ್ನು ಚಿಂತೆ ಬೇಡ.', donePill: `${doneCount}/${checklist.length} ಪೂರ್ಣ`, done: 'ಮುಗಿದಿದೆ', left: 'ಬಾಕಿ', partTail: (d, t, l) => `${t} ರಲ್ಲಿ ${d} ಹಂತಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ. ಬಾಕಿ ಇರುವುದು: ${l}.` },
      'ml-IN': { allPill: 'എല്ലാം പൂർത്തിയായി ✓', allStep: 'എല്ലാ ഘട്ടങ്ങളും പൂർത്തിയായി — ഇനി വിഷമിക്കാനോ പണം അടയ്ക്കാനോ ഇല്ല.', allTail: 'സന്തോഷവാർത്ത — എല്ലാ ഘട്ടങ്ങളും പൂർത്തിയായി. ഇനി പേടിക്കേണ്ട.', donePill: `${doneCount}/${checklist.length} പൂർത്തിയായി`, done: 'പൂർത്തിയായി', left: 'ബാക്കി', partTail: (d, t, l) => `${t}-ൽ ${d} ഘട്ടങ്ങൾ പൂർത്തിയായി. ബാക്കിയുള്ളത്: ${l}.` },
      'gu-IN': { allPill: 'બધું પૂર્ણ થયું ✓', allStep: 'બધા જરૂરી પગલાં પૂર્ણ થયા છે — હવે ચિંતા કરવાની કે કંઈ ચૂકવવાની જરૂર નથી.', allTail: 'સારા સમાચાર — બધા પગલાં પૂર્ણ થયા છે. હવે ચિંતા ના કરો.', donePill: `${doneCount}/${checklist.length} પૂર્ણ`, done: 'થઈ ગયું', left: 'બાકી', partTail: (d, t, l) => `${t} માંથી ${d} પગલાં પૂર્ણ થયા છે. હવે ફક્ત આ બાકી છે: ${l}.` },
      'pa-IN': { allPill: 'ਸਭ ਪੂਰਾ ਹੋ ਗਿਆ ✓', allStep: 'ਸਾਰੇ ਜ਼ਰੂਰੀ ਕਦਮ ਪੂਰੇ ਹੋ ਗਏ ਹਨ — ਹੁਣ ਚਿੰਤਾ ਜਾਂ ਕੁਝ ਭਰਨ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ।', allTail: 'ਖੁਸ਼ਖਬਰੀ — ਸਾਰੇ ਕਦਮ ਪੂਰੇ ਹੋ ਗਏ ਹਨ। ਹੁਣ ਚਿੰਤਾ ਨਾ ਕਰੋ।', donePill: `${doneCount}/${checklist.length} ਪੂਰੇ`, done: 'ਹੋ ਗਿਆ', left: 'ਬਾਕੀ', partTail: (d, t, l) => `${t} ਵਿੱਚੋਂ ${d} ਕਦਮ ਪੂਰੇ ਹੋ ਗਏ ਹਨ। ਸਿਰਫ਼ ਇਹ ਬਾਕੀ ਹੈ: ${l}।` },
      'od-IN': { allPill: 'ସବୁ ସରିଗଲା ✓', allStep: 'ସବୁ ଜରୁରୀ ପଦକ୍ଷେପ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି — ଆଉ ଚିନ୍ତା କିମ୍ବା କିଛି ଦେବାର ଦରକାର ନାହିଁ।', allTail: 'ଭଲ ଖବର — ସବୁ ପଦକ୍ଷେପ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି। ଆଉ ଚିନ୍ତା କରନ୍ତୁ ନାହିଁ।', donePill: `${doneCount}/${checklist.length} ସମ୍ପୂର୍ଣ୍ଣ`, done: 'ସରିଛି', left: 'ବାକି', partTail: (d, t, l) => `${t} ରୁ ${d} ଟି ପଦକ୍ଷେପ ସରିଛି। କେବଳ ଏହା ବାକି ଅଛି: ${l}।` },
    };
    const loc = L[lang];
    if (allDone) {
      return {
        ...parentsData,
        status_pill: loc ? loc.allPill : 'All settled ✓',
        next_steps: [loc ? loc.allStep : 'All steps are completed — nothing left to pay or worry about.'],
        voice_script: loc
          ? `${parentsData.what_it_is} ${loc.allTail}`
          : `${parentsData.what_it_is} Good news — all steps are taken care of. Nothing left to pay or worry about.`,
      };
    }
    const leftSummary = remainingItems.map((i) => i.label).join(', ');
    const doneSummary = doneItems.map((i) => i.label).join(', ');
    return {
      ...parentsData,
      status_pill: loc ? loc.donePill : `${doneCount} of ${checklist.length} done`,
      next_steps: [
        loc
          ? `${loc.done}: ${doneSummary}. ${loc.left}: ${leftSummary}.`
          : `Done: ${doneSummary}. Still left: ${leftSummary}.`,
      ],
      voice_script: loc
        ? `${parentsData.what_it_is} ${loc.partTail(doneCount, checklist.length, leftSummary)}`
        : `${parentsData.what_it_is} ${doneCount} of ${checklist.length} steps are already done. Only this is left: ${leftSummary}.`,
    };
  })();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-desk)] text-[var(--color-ink)] md:h-screen md:overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Minimal logo-free utility bar (S3 only — S1 is headerless, S2 Cancel lives inline) */}
      {screen === 'verdict' && doc && (
        <header className="flex shrink-0 items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-desk)] px-5 py-3 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen('landing')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[14px] font-medium text-[var(--color-ink)] hover:text-[var(--color-ink-muted)]"
            >
              <ArrowLeft size={15} /> New paper
            </button>
            <span className="font-mono-num hidden truncate text-[12.5px] text-[var(--color-ink-subtle)] sm:inline">
              {doc.filename}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <span
              className={`hidden text-[13px] font-medium sm:inline ${
                allDone ? 'text-[var(--color-settled)]' : 'text-[var(--color-ink-subtle)]'
              }`}
            >
              {allDone ? 'Settled' : 'Pending'}
            </span>
            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={sfxEnabled ? 'Mute stamp sound effects' : 'Enable stamp sound effects'}
              title={sfxEnabled ? 'Sound effects on (tap to mute)' : 'Enable subtle stamp sound effects'}
              className={`inline-flex h-[32px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border px-2 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-brand)] sm:h-[34px] sm:px-2.5 ${
                sfxEnabled
                  ? 'border-[var(--color-settled-br)] bg-[var(--color-settled-bg)] text-[var(--color-settled)]'
                  : 'border-[var(--color-line-strong)] bg-white text-[var(--color-ink-muted)] hover:bg-[var(--color-tray)] hover:text-[var(--color-ink)]'
              }`}
            >
              {sfxEnabled ? <SpeakerHigh size={14} weight="regular" /> : <SpeakerSlash size={14} weight="regular" />}
              <span className="font-mono-num hidden sm:inline">SFX</span>
            </button>
            <Button variant="secondary" size="sm" onClick={openParentsSheet} aria-label="Share with parents in 10 Indian languages">
              <Microphone size={14} weight="regular" />
              <span className="hidden sm:inline">Share with parents</span>
              <span className="inline-flex items-center gap-1 leading-none sm:hidden">
                <span className="font-indic translate-y-[1px] leading-none">हिन्दी</span>
                <span>· Share</span>
              </span>
            </Button>
          </div>
        </header>
      )}

      {/* S1 · Landing Desk (Centered 680px editorial stack · fits any laptop height with zero scroll) */}
      {screen === 'landing' && (
        <div className="animate-fade-rise desk-grid relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-5 py-6 md:px-6 md:py-4">
          {/* Subtle Luma-style flowing wash along bottom & side edges (S1 only, stays calm & low-contrast) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="animate-ambient-a absolute -bottom-[28%] -left-[12%] h-[68vw] max-h-[680px] w-[68vw] max-w-[680px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(27, 67, 50, 0.085) 0%, rgba(27, 67, 50, 0) 68%)' }}
            />
            <div
              className="animate-ambient-b absolute -bottom-[30%] -right-[10%] h-[66vw] max-h-[660px] w-[66vw] max-w-[660px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.075) 0%, rgba(16, 185, 129, 0) 68%)' }}
            />
            <div
              className="animate-ambient-c absolute -bottom-[36%] left-[22%] h-[58vw] max-h-[580px] w-[58vw] max-w-[580px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(253, 230, 138, 0.16) 0%, rgba(253, 230, 138, 0) 66%)' }}
            />
          </div>
          <main className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col md:items-center">
            {/* Hero cluster */}
            <div className="animate-fade-rise stagger-1 flex w-full flex-col gap-2.5 pb-5 md:items-center md:pb-6 md:text-center">
              <button type="button" onClick={() => setScreen('landing')} className="w-fit cursor-pointer">
                <NiptaraLogo size={26} />
              </button>
              <span aria-hidden="true" className="h-px w-8 bg-[var(--color-line-strong)]" />

              <h1 className="font-serif-display text-balance text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)] md:text-[46px] md:leading-[50px]">
                Stop putting off scary paperwork.
              </h1>
              <p className="text-[15px] leading-[22px] text-[var(--color-ink-muted)] md:text-[15.5px] md:leading-[22px]">
                Upload a bill, notice, or receipt. We explain it, list next steps &amp; draft your reply.
              </p>

              {inlineError && (
                <div role="alert" className="mt-1 flex w-full items-start gap-3 rounded-[12px] border border-[var(--color-action-br)] bg-[var(--color-action-bg)] px-4 py-3 text-left text-[13px]">
                  <WarningCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--color-action)]" />
                  <div className="flex-1">
                    <div className="font-semibold text-[var(--color-action)]">{inlineError.title}</div>
                    <div className="text-[var(--color-ink)]">{inlineError.body}</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss error"
                    onClick={() => setInlineError(null)}
                    className="cursor-pointer rounded-[4px] p-0.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-[var(--color-brand)]"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Mobile dropzone */}
            <div className="flex w-full flex-col items-center gap-2.5 md:hidden">
              <div className="relative flex w-full flex-col items-center gap-3 rounded-[16px] border border-dashed border-[#CBD5E1] bg-white px-[18px] py-[22px] text-center shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.035)]">
                <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 rounded-tl-[3px] border-t-[1.5px] border-l-[1.5px] border-[#94A3B8]" />
                <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 rounded-tr-[3px] border-t-[1.5px] border-r-[1.5px] border-[#94A3B8]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 rounded-bl-[3px] border-b-[1.5px] border-l-[1.5px] border-[#94A3B8]" />
                <span aria-hidden="true" className="pointer-events-none absolute right-2.5 bottom-2.5 h-3 w-3 rounded-br-[3px] border-r-[1.5px] border-b-[1.5px] border-[#94A3B8]" />
                <Button variant="primary" fullWidth onClick={() => cameraInputRef.current?.click()}>
                  Take a photo
                </Button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer text-[13.5px] font-medium text-[var(--color-ink)] underline"
                >
                  Upload PDF or gallery image
                </button>
                <span className="font-mono-num text-[11.5px] text-[var(--color-ink-subtle)]">
                  Up to 5 pages · 4 MB max
                </span>
              </div>
            </div>

            {/* Desktop crisp white dropzone (matches Paper 1:1, compact for 720–900px laptops) */}
            <div className="animate-fade-rise stagger-2 hidden w-full flex-col items-center md:flex">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`group relative flex h-[206px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[16px] border border-dashed px-8 text-center ring-1 ring-inset ring-black/[0.02] shadow-[0_1px_2px_rgba(15,23,42,0.03),0_12px_32px_rgba(15,23,42,0.05)] transition-all duration-200 ${
                  dragOver
                    ? 'scale-[1.01] border-[var(--color-brand)] bg-[#ECFDF5]'
                    : 'border-[#CBD5E1] bg-white hover:border-[var(--color-brand)]/60 hover:shadow-[0_14px_34px_rgba(15,23,42,0.06)]'
                }`}
              >
                <span aria-hidden="true" className={`pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 rounded-tl-[3px] border-t-[1.5px] border-l-[1.5px] transition-all duration-200 ${dragOver ? 'translate-x-1.5 translate-y-1.5 border-[var(--color-brand)]' : 'border-[#94A3B8] group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:border-[var(--color-brand)]'}`} />
                <span aria-hidden="true" className={`pointer-events-none absolute top-3 right-3 h-3.5 w-3.5 rounded-tr-[3px] border-t-[1.5px] border-r-[1.5px] transition-all duration-200 ${dragOver ? '-translate-x-1.5 translate-y-1.5 border-[var(--color-brand)]' : 'border-[#94A3B8] group-hover:-translate-x-0.5 group-hover:translate-y-0.5 group-hover:border-[var(--color-brand)]'}`} />
                <span aria-hidden="true" className={`pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 rounded-bl-[3px] border-b-[1.5px] border-l-[1.5px] transition-all duration-200 ${dragOver ? 'translate-x-1.5 -translate-y-1.5 border-[var(--color-brand)]' : 'border-[#94A3B8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[var(--color-brand)]'}`} />
                <span aria-hidden="true" className={`pointer-events-none absolute right-3 bottom-3 h-3.5 w-3.5 rounded-br-[3px] border-r-[1.5px] border-b-[1.5px] transition-all duration-200 ${dragOver ? '-translate-x-1.5 -translate-y-1.5 border-[var(--color-brand)]' : 'border-[#94A3B8] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[var(--color-brand)]'}`} />
                <div className="relative flex h-12 w-12 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[12px] border border-[var(--color-line)] bg-[#F1F5F9] transition-transform duration-200 ${
                      dragOver
                        ? '-translate-x-2 -translate-y-1 -rotate-12'
                        : 'rotate-[-4deg] group-hover:-translate-x-1.5 group-hover:-rotate-8'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[12px] border border-[var(--color-line)] bg-[#E2E8F0] transition-transform duration-200 ${
                      dragOver
                        ? 'translate-x-2 -translate-y-1 rotate-12'
                        : 'rotate-[4deg] group-hover:translate-x-1.5 group-hover:rotate-8'
                    }`}
                  />
                  <div
                    className={`relative flex h-12 w-12 items-center justify-center rounded-[12px] border border-[var(--color-line)] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] transition-transform duration-200 ${
                      dragOver ? '-translate-y-1.5 -rotate-3 scale-105' : 'group-hover:-translate-y-0.5'
                    }`}
                  >
                    <UploadPaperIcon size={26} />
                  </div>
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
                    Drop your PDF or photos
                  </span>
                  <span className="text-[12.5px] text-[var(--color-ink-subtle)]">
                    PDF, JPG, or PNG · Up to 5 pages · 4 MB max · or paste (⌘V)
                  </span>
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <Button variant="primary" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Choose files
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pb-6 pt-2.5 text-[12px] text-[var(--color-ink-subtle)]">
                <PrivacyLockIcon size={15} />
                <span>Deleted right after decoding. Nothing is stored.</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="cursor-pointer font-medium text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
                >
                  How it works
                </button>
              </div>
            </div>

            {/* Samples: stacked on mobile, 2x2 grid on desktop */}
            <section id="samples" className="animate-fade-rise stagger-3 flex w-full flex-col gap-2.5 pt-5 md:pt-0">
              <span className="text-[12px] font-semibold text-[var(--color-ink-subtle)]">
                Try a sample
              </span>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-2.5">
                {samples.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (s.verdict) {
                        setInlineError(null);
                        openDoc(s);
                      } else {
                        setInlineError(null);
                        fetch(`/api/samples/${s.id}`)
                          .then((r) => {
                            if (!r.ok) throw new Error('Sample fetch failed');
                            return r.json();
                          })
                          .then((full) => openDoc(full))
                          .catch(() => {
                            setInlineError({
                              code: 'sample_load_failed',
                              title: "Couldn't load that sample",
                              body: !navigator.onLine
                                ? 'You appear to be offline. Check your connection and try again.'
                                : 'Please try clicking the sample again in a moment.',
                            });
                          });
                      }
                    }}
                    className="group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[12px] border border-[var(--color-line)] bg-white px-3.5 py-2.5 text-left transition-all duration-150 hover:-translate-y-[1px] hover:border-[var(--color-brand)]/45 hover:shadow-[0_6px_18px_rgba(15,23,42,0.045)] active:translate-y-0 active:scale-[0.99]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <SampleIcon id={s.id} />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="line-clamp-2 break-words text-[13px] font-semibold leading-snug text-[var(--color-ink)]">
                          {s.title || s.filename}
                        </span>
                        <span className="line-clamp-1 break-words text-[11.5px] text-[var(--color-ink-subtle)]">
                          {s.tag
                            ? (s.tag.charAt(0) + s.tag.slice(1).toLowerCase()).replace(/\b(rwa|irdai|rbi|gst|kyc|fyi)\b/gi, (m) => m.toUpperCase())
                            : s.subtitle}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`font-mono-num shrink-0 text-[12px] font-medium ${
                        s.meta === 'FYI' ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink)]'
                      }`}
                    >
                      {s.meta}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Centered attribution — always visible on laptop, desktop & mobile */}
            <footer className="flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-6 text-[12px] text-[var(--color-ink-subtle)]">
              <span className="hidden sm:inline">Informational guide, not legal or financial advice.</span>
              <span className="sm:hidden">Not stored after decode</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="cursor-pointer rounded-[4px] underline decoration-[#CBD5E1] underline-offset-2 transition-colors hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"
              >
                Privacy
              </button>
              <span aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5">
                <span>Powered by</span>
                <a
                  href="https://www.sarvam.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Sarvam AI"
                  className="inline-flex items-center rounded-[4px] opacity-85 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"
                >
                  <img src="/sarvam_wordmark.svg" alt="Sarvam AI" className="h-[11.5px] w-auto" />
                </a>
              </div>
            </footer>
          </main>
        </div>
      )}

      {/* S2 · Scanning State */}
      {screen === 'scanning' && (
        <main className="animate-fade-rise desk-grid relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-12">
          {/* Matching whisper-soft ambient wash behind the floating doc_scan animation */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="animate-ambient-a absolute -bottom-[28%] -left-[12%] h-[68vw] max-h-[680px] w-[68vw] max-w-[680px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(27, 67, 50, 0.085) 0%, rgba(27, 67, 50, 0) 68%)' }}
            />
            <div
              className="animate-ambient-b absolute -bottom-[30%] -right-[10%] h-[66vw] max-h-[660px] w-[66vw] max-w-[660px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.075) 0%, rgba(16, 185, 129, 0) 68%)' }}
            />
            <div
              className="animate-ambient-c absolute -bottom-[36%] left-[22%] h-[58vw] max-h-[580px] w-[58vw] max-w-[580px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(253, 230, 138, 0.16) 0%, rgba(253, 230, 138, 0) 66%)' }}
            />
          </div>
          <div className="relative z-10 flex w-full max-w-[460px] flex-col items-center gap-8">
            {/* Stacked paper doc-scan animation (ported 1:1 from Rive doc_scan artboard) */}
            <div className="animate-doc-float relative flex h-[148px] w-[204px] items-center justify-center">
              {/* Breathing scanner crop marks */}
              <div className="animate-crop-breath pointer-events-none absolute -inset-1">
                <span className="absolute left-0 top-0 h-3.5 w-3.5 rounded-tl-[4px] border-l-[2.5px] border-t-[2.5px] border-[var(--color-brand)]" />
                <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-tr-[4px] border-r-[2.5px] border-t-[2.5px] border-[var(--color-brand)]" />
                <span className="absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl-[4px] border-b-[2.5px] border-l-[2.5px] border-[var(--color-brand)]" />
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-br-[4px] border-b-[2.5px] border-r-[2.5px] border-[var(--color-brand)]" />
              </div>

              {/* Offset back sheet */}
              <div className="absolute inset-x-3 bottom-1.5 top-3 translate-x-1.5 translate-y-1.5 rounded-[12px] border border-[var(--color-line)] bg-[#E2E8F0]" />

              {/* Front scanning sheet */}
              <div className="relative flex h-[126px] w-[180px] flex-col gap-2.5 overflow-hidden rounded-[12px] border border-[var(--color-line)] bg-white px-4 py-3.5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
                <div className="flex items-center justify-between">
                  <span className="h-2 w-14 rounded-full bg-[var(--color-ink)] opacity-85" />
                  <span className="rounded-full bg-[#E2E8F0] px-2 py-0.5 font-mono-num text-[11px] font-medium text-[var(--color-ink-muted)]">
                    DOC
                  </span>
                </div>

                {/* Skeleton lines with sequential OCR light-up overlays */}
                <div className="relative h-1.5 w-[92%] overflow-hidden rounded-full bg-[#CBD5E1]">
                  <div className="animate-doc-read-1 absolute inset-0 rounded-full bg-[var(--color-brand)]" />
                </div>
                <div className="relative h-1.5 w-[74%] overflow-hidden rounded-full bg-[#CBD5E1]">
                  <div className="animate-doc-read-2 absolute inset-0 rounded-full bg-[var(--color-brand)]" />
                </div>
                <div className="relative h-1.5 w-[84%] overflow-hidden rounded-full bg-[#CBD5E1]">
                  <div className="animate-doc-read-3 absolute inset-0 rounded-full bg-[var(--color-brand)]" />
                </div>
                <div className="relative mx-auto h-1.5 w-[64%] overflow-hidden rounded-full bg-[#CBD5E1]">
                  <div className="animate-doc-read-4 absolute inset-0 rounded-full bg-[#34D399]" />
                </div>

                {/* Dual-layer pine scan beam */}
                <div className="animate-scan-line pointer-events-none absolute left-0 right-0 top-2 flex flex-col">
                  <div className="h-4 w-full bg-gradient-to-t from-[var(--color-brand)]/20 to-transparent" />
                  <div className="h-[2.5px] w-full bg-[var(--color-brand)] shadow-[0_0_10px_rgba(27,67,50,0.45)]" />
                </div>

                <div className="mt-auto h-1.5 w-[52%] rounded-full bg-[#E2E8F0]" />
              </div>
            </div>

            <div className="flex w-full flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                <Thappa mood="scanning" size={40} className="shrink-0" />
                <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[var(--color-ink)]">Reading your paper…</h1>
              </div>
              <div
                aria-live="polite"
                className="flex w-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-line)] bg-white shadow-[0_1px_3px_rgba(22,32,56,0.04)]"
              >
                <StepRow status={scanStep > 0 ? 'done' : 'active'} label="Reading text and tables" meta={scanStep > 0 ? 'Done' : 'Vision'} />
                <StepRow status={scanStep > 1 ? 'done' : scanStep === 1 ? 'active' : 'pending'} label="Checking urgency & risk" meta={scanStep > 1 ? 'Done' : 'Prism'} />
                <StepRow status={scanStep === 2 ? 'active' : 'pending'} label="Writing summary & reply" meta="105B" />
              </div>
              <div className="flex flex-col items-center gap-3 pt-1">
                <span className="text-[13px] text-[var(--color-ink-muted)]">Usually takes 8–12 seconds.</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOverlayError(null);
                    setScreen('landing');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* S2b · Error Overlay Modal (rendered outside transformed <main> so fixed viewport bottom-sheet works on mobile) */}
      {screen === 'scanning' && overlayError && (
        <div
          ref={errorDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="scan-error-title"
          style={
            errorClosing
              ? undefined
              : {
                  backgroundColor: `rgba(15, 23, 42, ${Math.max(0.1, 0.42 - sheetDragY / 600)})`,
                }
          }
          className={`${errorClosing ? 'animate-backdrop-exit bg-[#0F172A]/[0.42] ' : sheetDragY > 0 ? '' : 'animate-backdrop '}fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-[2px] sm:items-center sm:p-6`}
          onClick={() => closeOverlayError()}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              errorClosing
                ? undefined
                : sheetDragY > 0
                  ? { transform: `translateY(${sheetDragY}px)`, transition: 'none' }
                  : { transition: 'transform 180ms ease-out' }
            }
            className={`${errorClosing ? 'animate-sheet-exit ' : sheetDragY > 0 ? '' : 'animate-sheet '}paper-sheet flex w-full max-w-[480px] flex-col gap-5 rounded-t-[16px] border border-[var(--color-line)] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_12px_36px_rgba(15,23,42,0.18)] sm:rounded-[16px] sm:p-8`}
          >
            <div
              {...makeHandleProps(() => closeOverlayError())}
              aria-hidden="true"
              className="mx-auto flex w-full cursor-grab touch-none items-center justify-center py-2 active:cursor-grabbing sm:hidden"
            >
              <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#CBD5E1]" />
            </div>
            {(() => {
              const isNotNotice = overlayError.code === 'not_a_notice';
              return (
                <>
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-[52px] w-[52px] items-center justify-center rounded-[12px] ${
                        isNotNotice ? 'bg-[var(--color-action-bg)]' : 'bg-[var(--color-dispute-bg)]'
                      }`}
                    >
                      <Thappa mood={isNotNotice ? 'idle' : 'error'} size={42} />
                    </div>
                    <button
                      type="button"
                      aria-label="Close error dialog"
                      onClick={() => closeOverlayError()}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[var(--color-tray)] text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-[var(--color-brand)]"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h2 id="scan-error-title" className="text-[22px] font-bold tracking-[-0.025em] text-[var(--color-ink)]">
                      {overlayError.title}
                    </h2>
                    <p className="text-[14px] leading-[22px] text-[var(--color-ink-muted)]">{overlayError.body}</p>
                  </div>
                  <div
                    className={`flex flex-col gap-1 rounded-[12px] px-4 py-3 ${
                      isNotNotice ? 'bg-[var(--color-action-bg)]' : 'bg-[var(--color-dispute-bg)]'
                    }`}
                  >
                    <span
                      className={`text-[12.5px] font-semibold ${
                        isNotNotice ? 'text-[var(--color-action)]' : 'text-[var(--color-dispute)]'
                      }`}
                    >
                      {isNotNotice ? 'What works best' : 'Quick tips'}
                    </span>
                    <span className="text-[13px] leading-[20px] text-[var(--color-ink-muted)]">
                      {isNotNotice
                        ? 'Insurance claims · Card statements · Rent notices · Society circulars · Utility bills'
                        : 'Place the page on a flat surface · Avoid glare · Crop close to the text'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <Button
                      variant="primary"
                      fullWidth
                      onClick={() => closeOverlayError(() => { if (isNotNotice) fileInputRef.current?.click(); })}
                    >
                      {isNotNotice ? 'Upload another' : 'Retake photo'}
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full shrink-0 whitespace-nowrap sm:w-fit"
                      onClick={() => closeOverlayError(() => { if (!isNotNotice) fileInputRef.current?.click(); })}
                    >
                      {isNotNotice ? (
                        'Try a sample'
                      ) : (
                        <>
                          <span className="sm:hidden">Upload PDF instead</span>
                          <span className="hidden sm:inline">Upload PDF</span>
                        </>
                      )}
                    </Button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* S3 · Verdict & Closure Split-Desk */}
      {screen === 'verdict' && doc && (
        <main className="animate-fade-rise flex min-h-0 flex-1 flex-col bg-[var(--color-desk)] md:overflow-hidden">
          {/* Mobile segmented tabs */}
          <div className="border-b border-[var(--color-line)] px-4 py-2.5 md:hidden">
            <div className="flex gap-1 rounded-[8px] bg-[var(--color-tray)] p-1">
              <button
                type="button"
                onClick={() => setMobileTab('verdict')}
                className={`flex-1 rounded-[4px] py-1.5 text-[13px] font-semibold ${
                  mobileTab === 'verdict' ? 'bg-white text-[var(--color-ink)] shadow-xs' : 'text-[var(--color-ink-muted)]'
                }`}
              >
                Verdict
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('original')}
                className={`flex-1 rounded-[4px] py-1.5 text-[13px] font-semibold ${
                  mobileTab === 'original' ? 'bg-white text-[var(--color-ink)] shadow-xs' : 'text-[var(--color-ink-muted)]'
                }`}
              >
                Original
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            {/* Left Source Paper Tray */}
            <section
              className={`w-full shrink-0 flex-col gap-3 border-r border-[var(--color-line)] bg-[var(--color-tray)] px-5 py-4 md:flex md:w-[42%] md:max-w-[600px] md:overflow-y-auto md:px-7 ${
                mobileTab === 'original' ? 'flex' : 'hidden'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 rounded-[8px] bg-[#E2E8F0] p-1">
                  <button
                    type="button"
                    onClick={() => setSourceTab('original')}
                    className={`cursor-pointer rounded-[4px] px-3 py-[5px] text-[12px] font-semibold transition-colors ${
                      sourceTab === 'original'
                        ? 'bg-white text-[var(--color-ink)] shadow-[0_1px_2px_rgba(22,32,56,0.06)]'
                        : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    Original
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceTab('text')}
                    className={`cursor-pointer rounded-[4px] px-3 py-[5px] text-[12px] font-semibold transition-colors ${
                      sourceTab === 'text'
                        ? 'bg-white text-[var(--color-ink)] shadow-[0_1px_2px_rgba(22,32,56,0.06)]'
                        : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    Extracted text
                  </button>
                </div>
                <span className="font-mono-num text-[11px] text-[var(--color-ink-subtle)]">
                  {doc.filename.toLowerCase().endsWith('.pdf') ? 'PDF' : 'Image'} · {doc.page_count}{' '}
                  {doc.page_count === 1 ? 'page' : 'pages'}
                </span>
              </div>

              {sourceTab === 'original' ? (
                <ScrollFadeArea
                  fade="white"
                  className="notice-paper rounded-[8px] border border-[var(--color-line-strong)]"
                  innerClassName="gap-3 p-5"
                >
                  {localPreviews.length > 0 ? (() => {
                    const activePreview =
                      localPreviews.length === 1
                        ? localPreviews[0]
                        : localPreviews[Math.min(currentPage - 1, localPreviews.length - 1)];
                    if (activePreview.type === 'application/pdf') {
                      return (
                        <iframe
                          key={`${activePreview.url}#page=${currentPage}`}
                          src={`${activePreview.url}#page=${currentPage}&view=FitH`}
                          title={activePreview.name}
                          className="min-h-[460px] w-full flex-1 rounded-[4px] border border-[var(--color-line)] bg-white"
                        />
                      );
                    }
                    return (
                      <div className="flex flex-1 items-start justify-center overflow-auto">
                        <img
                          src={activePreview.url}
                          alt={activePreview.name}
                          className="max-h-[600px] w-full rounded-[4px] border border-[var(--color-line)] object-contain"
                        />
                      </div>
                    );
                  })() : doc.verdict.source_header ? (
                    <>
                      <div className="flex items-start justify-between border-b border-[var(--color-line)] pb-3.5">
                        <div>
                          <div className="font-mono-num text-[13px] font-semibold tracking-[0.02em] text-[var(--color-ink)]">
                            {doc.verdict.source_header.org}
                          </div>
                          <div className="text-[12px] text-[var(--color-ink-muted)]">{doc.verdict.source_header.dept}</div>
                        </div>
                        <span className="font-mono-num text-[11px] text-[var(--color-ink-muted)]">
                          {doc.verdict.source_header.date}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        {doc.verdict.source_header.meta_lines.map((line) => (
                          <span key={line} className="font-mono-num text-[11px] text-[var(--color-ink-muted)]">
                            {line}
                          </span>
                        ))}
                        <div className="pt-2 text-[13px] font-semibold text-[var(--color-ink)]">
                          {doc.verdict.source_header.subject}
                        </div>
                      </div>
                      <p className="text-[12.5px] leading-[20px] text-[var(--color-ink-muted)]">
                        {doc.verdict.source_header.body_before}
                      </p>
                      <div
                        id="niptara-highlight"
                        key={citePulseKey}
                        className={`relative flex flex-col gap-2 rounded-[6px] border-y px-3 py-3 transition-colors ${
                          citePulseKey > 0 ? 'animate-cite-pulse ' : ''
                        }${
                          highlightActive
                            ? 'border-[var(--color-line-strong)] bg-[var(--color-desk)]/60'
                            : 'border-[var(--color-line)]'
                        }`}
                      >
                        <span aria-hidden="true" className="pointer-events-none absolute left-1 top-1 h-[6px] w-[6px] border-l border-t border-[#94A3B8]/55" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-1 top-1 h-[6px] w-[6px] border-r border-t border-[#94A3B8]/55" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1 h-[6px] w-[6px] border-b border-l border-[#94A3B8]/55" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-1 right-1 h-[6px] w-[6px] border-b border-r border-[#94A3B8]/55" />
                        <p className="text-[12.5px] font-medium leading-[23px] text-[var(--color-ink)]">
                          <span
                            className={
                              highlightActive
                                ? `marker-swipe ${
                                    doc.verdict.stamp_tone === 'settled'
                                      ? 'marker-swipe-settled'
                                      : doc.verdict.stamp_tone === 'action'
                                        ? 'marker-swipe-action'
                                        : ''
                                  }`
                                : 'underline decoration-[#94A3B8] underline-offset-4'
                            }
                          >
                            {doc.verdict.source_header.highlight_text}
                          </span>
                        </p>
                        <span className="font-mono-num inline-flex w-fit items-center gap-1 rounded-full border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-settled)]">
                          ✓ Verified on page {currentPage} · Line 4
                        </span>
                      </div>
                      <p className="text-[12.5px] leading-[20px] text-[var(--color-ink-muted)]">
                        {doc.verdict.source_header.body_after}
                      </p>
                      <div className="mt-auto border-t border-[#F0F3F7] pt-3">
                        {doc.verdict.source_header.footer_lines.map((line) => (
                          <div key={line} className="font-mono-num text-[11px] text-[var(--color-ink-subtle)]">
                            {line}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                </ScrollFadeArea>
              ) : (() => {
                const rawPageText =
                  doc.verdict.pages && doc.verdict.pages.length > 0
                    ? doc.verdict.pages[Math.min(currentPage - 1, doc.verdict.pages.length - 1)]
                    : doc.verdict.extracted_markdown;
                const lines = rawPageText.split('\n');
                const wordCount = rawPageText.trim() ? rawPageText.trim().split(/\s+/).length : 0;
                const hlLower = (doc.verdict.highlight_text || '').trim().toLowerCase();
                return (
                  <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[8px] border border-[var(--color-line)] bg-[var(--color-desk)]">
                    <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-tray)] px-3.5 py-2">
                      <span className="font-mono-num text-[11px] text-[var(--color-ink-muted)]">
                        {wordCount} words · {lines.length} lines
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(rawPageText, 'ocr')}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-line-strong)] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[var(--color-ink)] hover:bg-[var(--color-desk)]"
                      >
                        {copied === 'ocr' ? <Check size={12} weight="bold" /> : <Copy size={12} />}
                        <span>{copied === 'ocr' ? 'Copied' : 'Copy text'}</span>
                      </button>
                    </div>
                    <ScrollFadeArea fade="white" innerClassName="px-3 py-3">
                      {lines.map((line, idx) => {
                        const isMatch =
                          highlightActive &&
                          hlLower.length >= 8 &&
                          line.toLowerCase().includes(hlLower.slice(0, Math.min(28, hlLower.length)));
                        return (
                          <div
                            key={idx}
                            id={isMatch ? 'niptara-highlight' : undefined}
                            className={`flex gap-3 py-[2px] ${isMatch ? 'rounded-[4px] bg-white px-1.5' : ''}`}
                          >
                            <span
                              className={`font-mono-num w-6 shrink-0 select-none text-right text-[11px] ${
                                isMatch ? 'font-bold text-[var(--color-brand)]' : 'text-[#94A3B8]'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`font-mono-num min-w-0 flex-1 whitespace-pre-wrap break-words text-[11.5px] leading-[19px] text-[var(--color-ink)] ${
                                isMatch ? 'font-semibold underline decoration-[var(--color-brand)]/60 underline-offset-3' : ''
                              }`}
                            >
                              {line || ' '}
                            </span>
                          </div>
                        );
                      })}
                    </ScrollFadeArea>
                  </div>
                );
              })()}

              {(() => {
                const totalPages = Math.max(doc.page_count, doc.verdict.pages?.length || 1);
                const canPrev = currentPage > 1;
                const canNext = currentPage < totalPages;
                return (
                  <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-line)] pt-2.5">
                    <button
                      type="button"
                      disabled={!canPrev}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className={`text-[12px] font-medium transition-colors ${
                        canPrev
                          ? 'cursor-pointer text-[var(--color-ink)] hover:text-[var(--color-brand)]'
                          : 'cursor-not-allowed text-[#9BA9BF]'
                      }`}
                    >
                      ‹ Previous
                    </button>
                    <span className="font-mono-num text-[12px] font-medium text-[var(--color-ink)]">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={!canNext}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className={`text-[12px] font-semibold transition-colors ${
                        canNext
                          ? 'cursor-pointer text-[var(--color-ink)] hover:text-[var(--color-brand)]'
                          : 'cursor-not-allowed text-[#9BA9BF]'
                      }`}
                    >
                      Next ›
                    </button>
                  </div>
                );
              })()}
            </section>

            {/* Right Verdict & Closure Pane */}
            <ScrollFadeArea
              fade="desk"
              className={`bg-[var(--color-desk)] md:flex ${
                mobileTab === 'verdict' ? 'flex' : 'hidden'
              }`}
              innerClassName="gap-3.5 px-5 py-4 md:px-9 md:py-5"
            >
              {/* Verdict Bar */}
              <div className="flex flex-col gap-2 border-b border-[var(--color-line)] pb-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <StampBadge tone={doc.verdict.stamp_tone} label={doc.verdict.stamp_label} stamped />
                  <span className="text-[13px] text-[var(--color-ink-muted)]">
                    {doc.verdict.category}
                  </span>
                </div>
                <h1 className="font-serif-display text-balance text-[22px] font-medium leading-[1.22] tracking-[-0.015em] text-[var(--color-ink)] md:text-[26px] md:leading-[1.2]">
                  {doc.verdict.headline}
                </h1>
              </div>

              {/* Possible scam signs card (plain-code check, Desktop + Mobile) */}
              {scamFlags.length > 0 && (
                <div
                  role="alert"
                  className="flex flex-col gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 sm:px-4 sm:py-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#991B1B] sm:text-[14px]">
                      Possible scam signs
                    </span>
                    <span className="rounded-full border border-[#FECACA] bg-white px-2 py-0.5 text-[11px] font-medium text-[#991B1B]">
                      {scamFlags.length} {scamFlags.length === 1 ? 'sign found' : 'signs found'}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-1 text-[12.5px] leading-[1.45] text-[#7F1D1D] sm:text-[13px]">
                    {scamFlags.map((flag) => (
                      <li key={flag}>· {flag}</li>
                    ))}
                  </ul>
                  <span className="border-t border-[#FEE2E2] pt-2 text-[12px] leading-[1.4] text-[var(--color-ink-muted)] sm:text-[12.5px]">
                    Don&apos;t share codes or send money. Verify on the official website or app first.
                  </span>
                </div>
              )}

              {/* 3-Column Visual Key-Fact Strip (with inline citations on desktop, 2nd line on mobile) */}
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSourceTab('original');
                    setMobileTab('original');
                    setHighlightActive(true);
                    setCitePulseKey((k) => k + 1);
                  }}
                  className="flex cursor-pointer flex-col gap-0.5 rounded-[12px] border border-[var(--color-line)] bg-white px-2.5 py-2.5 text-left transition-all duration-150 hover:-translate-y-[1px] hover:border-[#94A3B8] hover:shadow-[0_4px_12px_rgba(15,23,42,0.05)] active:translate-y-0 sm:px-3.5"
                >
                  <span
                    className={`font-mono-num line-clamp-2 text-[12.5px] font-semibold leading-tight tracking-[-0.02em] sm:text-[15.5px] ${
                      doc.verdict.stamp_tone === 'settled'
                        ? 'text-[var(--color-settled)]'
                        : doc.verdict.stamp_tone === 'action'
                          ? 'text-[var(--color-action)]'
                          : 'text-[var(--color-dispute)]'
                    }`}
                  >
                    {doc.meta || doc.verdict.category}
                  </span>
                  <span className="text-[11px] leading-[15px] text-[var(--color-ink-subtle)] sm:text-[11.5px]">
                    {doc.meta && doc.meta.includes('₹') ? 'At stake' : 'Notice'}
                    {doc.verdict.summary[0]?.cite && (
                      <>
                        <span className="hidden sm:inline"> · </span>
                        <br className="sm:hidden" />
                        <span className="underline underline-offset-2">{doc.verdict.summary[0].cite}</span>
                      </>
                    )}
                  </span>
                </button>
                <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--color-line)] bg-white px-2.5 py-2.5 text-left sm:px-3.5">
                  <span className="font-mono-num break-words text-[13.5px] font-semibold leading-tight tracking-[-0.02em] text-[var(--color-ink)] sm:text-[16px]">
                    {doc.verdict.urgency}/5
                  </span>
                  <span className="text-[11px] leading-[15px] text-[var(--color-ink-subtle)] sm:text-[11.5px]">
                    Urgency
                    {doc.verdict.summary[1]?.cite && (
                      <>
                        <span className="hidden sm:inline"> · </span>
                        <br className="sm:hidden" />
                        <span className="underline underline-offset-2">{doc.verdict.summary[1].cite}</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--color-line)] bg-white px-2.5 py-2.5 text-left sm:px-3.5">
                  <span className="font-mono-num break-words text-[13.5px] font-semibold leading-tight tracking-[-0.02em] text-[var(--color-action)] sm:text-[16px]">
                    {doc.verdict.due.replace(/^Due\s+/i, '')}
                  </span>
                  <span className="text-[11px] leading-[15px] text-[var(--color-ink-subtle)] sm:text-[11.5px]">
                    Deadline
                    {doc.verdict.summary[2]?.cite && (
                      <>
                        <span className="hidden sm:inline"> · </span>
                        <br className="sm:hidden" />
                        <span className="underline underline-offset-2">{doc.verdict.summary[2].cite}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Checklist + Closure Banner */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[var(--color-ink-muted)]">
                    Next steps
                  </span>
                  <span className="text-[12.5px] font-medium text-[var(--color-ink-subtle)]">
                    · {doneCount} of {checklist.length}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  {checklist.map((item) => (
                    <ChecklistItem
                      key={item.id}
                      checked={item.done}
                      label={item.label}
                      onToggle={() => {
                        setChecklist((prev) => {
                          const next = prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x));
                          if (sfxEnabled) {
                            const turnedOn = next.find((x) => x.id === item.id)?.done;
                            const nowAllDone = next.length > 0 && next.every((x) => x.done);
                            if (turnedOn && nowAllDone) playStampThump();
                            else if (turnedOn) playCheckTick();
                          }
                          return next;
                        });
                        setAudioUrl(null);
                        setAudioPlaying(false);
                        setAudioProgress(0);
                      }}
                    />
                  ))}
                </div>
                {allDone && (
                  <div className="animate-sheet flex flex-col items-start gap-3 rounded-[12px] border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-settled-br)] bg-white">
                        <Thappa mood="settled" size={32} />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[14.5px] font-bold leading-snug text-[var(--color-settled)]">
                          All steps cleared. That's off your desk.
                        </span>
                        <span className="text-[12.5px] leading-snug text-[var(--color-ink-muted)]">
                          Stamped &amp; settled — ready to share a calm update with parents.
                        </span>
                      </div>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => setScreen('landing')} className="shrink-0 self-end sm:self-auto">
                      Settle another
                    </Button>
                  </div>
                )}
                {doc.verdict.escalation && (() => {
                  const steps = doc.verdict.escalation.split(/\s*(?:→|->)\s*/).filter(Boolean);
                  if (steps.length === 0) return null;
                  return (
                    <div className="overflow-hidden rounded-[8px] border border-[var(--color-line)] bg-white">
                      <button
                        type="button"
                        aria-expanded={escalationOpen}
                        onClick={() => setEscalationOpen((o) => !o)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 bg-[var(--color-desk)] px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--color-tray)] focus-visible:outline-2 focus-visible:outline-[var(--color-brand)]"
                      >
                        <span className="text-[12.5px] font-semibold text-[var(--color-ink)]">
                          If they ignore you · {steps.length} {steps.length === 1 ? 'step' : 'backup steps'}
                        </span>
                        <span className="shrink-0 text-[12px] font-medium text-[var(--color-ink-muted)]">
                          {escalationOpen ? 'Hide ▴' : 'Show ▾'}
                        </span>
                      </button>
                      {escalationOpen && (
                        <div className="flex flex-col gap-2 border-t border-[var(--color-line)] px-3.5 py-2.5">
                          {steps.map((step, i) => {
                            const timing = i === 0 ? 'Start here' : i === 1 ? 'After 15 days' : 'If unresolved';
                            return (
                              <div key={step} className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className={`font-mono-num flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                                      i === 0
                                        ? 'bg-[var(--color-ink)] text-white'
                                        : 'bg-[var(--color-tray)] text-[var(--color-ink-muted)]'
                                    }`}
                                  >
                                    {i + 1}
                                  </span>
                                  <span
                                    className={`break-words text-[12.5px] leading-snug text-[var(--color-ink)] ${
                                      i === 0 ? 'font-semibold' : 'font-medium'
                                    }`}
                                  >
                                    {step}
                                  </span>
                                </div>
                                <span
                                  className={`font-mono-num shrink-0 text-[11px] ${
                                    i === 0
                                      ? 'font-medium text-[var(--color-ink)]'
                                      : 'text-[var(--color-ink-subtle)]'
                                  }`}
                                >
                                  {timing}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Smart Bottom Card: Calm closure on FYI/pay_now, Quick Action on non-dispute action_needed, full Reply Composer on disputes */}
              {(() => {
                const mode =
                  doc.verdict.recommended_mode ??
                  (doc.verdict as { prism_raw?: { recommended_mode?: string } }).prism_raw?.recommended_mode;
                const collapseReply =
                  (doc.verdict.stamp_tone === 'settled' ||
                    (doc.verdict.stamp_tone === 'action' && mode !== 'dispute_reply') ||
                    mode === 'pay_now') &&
                  !showReplyOnFyi;
                return collapseReply ? (
                <div className="flex shrink-0 flex-col gap-3">
                  {doc.verdict.stamp_tone === 'settled' ? (
                    <div className="animate-sheet flex flex-col gap-3 rounded-[12px] border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <Thappa mood="settled" size={38} className="shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[14px] font-semibold text-[var(--color-settled)]">
                            All clear — nothing to send.
                          </span>
                          <span className="text-[12.5px] text-[var(--color-ink-muted)]">
                            No dispute or email reply needed for this notice.
                          </span>
                        </div>
                      </div>
                      <Button variant="primary" size="sm" onClick={() => setScreen('landing')} className="w-full sm:w-fit">
                        Settle another
                      </Button>
                    </div>
                  ) : mode === 'pay_now' ? (
                    <div className="animate-sheet flex flex-col gap-3 rounded-[12px] border border-[var(--color-action-br)] bg-[var(--color-action-bg)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <Thappa mood="idle" size={38} className="shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[14px] font-semibold text-[var(--color-action)]">
                            No reply needed — just pay if pending.
                          </span>
                          <span className="text-[12.5px] text-[var(--color-ink-muted)]">
                            This looks like a routine bill with nothing to dispute.
                          </span>
                        </div>
                      </div>
                      <Button variant="primary" size="sm" onClick={() => setScreen('landing')} className="w-full sm:w-fit">
                        Settle another
                      </Button>
                    </div>
                  ) : (
                    <div className="animate-sheet flex flex-col gap-3 rounded-[12px] border border-[var(--color-action-br)] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <div className="flex shrink-0 flex-col gap-0.5 rounded-[8px] border border-[var(--color-action-br)] bg-[var(--color-action-bg)] px-3 py-1.5">
                          <span className="font-mono-num text-[14px] font-bold text-[var(--color-action)]">
                            {doc.meta || 'Action'}
                          </span>
                          <span className="text-[11px] text-[var(--color-action)]">
                            {doc.verdict.due}
                          </span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[14px] font-semibold text-[var(--color-ink)]">
                            Quick action — handle before the due date.
                          </span>
                          <span className="text-[12.5px] text-[var(--color-ink-muted)]">
                            Complete the steps above or send a short follow-up.
                          </span>
                        </div>
                      </div>
                      <Button variant="primary" size="sm" onClick={() => setChecklist((prev) => prev.map((c) => ({ ...c, done: true })))} className="w-full sm:w-fit">
                        Mark handled
                      </Button>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--color-ink-subtle)]">
                    <span>Informational guide, not legal or financial advice.</span>
                    {baseReply && (
                      <button
                        type="button"
                        onClick={() => setShowReplyOnFyi(true)}
                        className="cursor-pointer font-medium text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
                      >
                        Need to write a reply anyway? Show
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Reply Composer v2 (3-zone card, live sync strip, channel-smart actions) */}
                  <div className="flex shrink-0 flex-col overflow-hidden rounded-[12px] border border-[var(--color-line)] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    {/* Header Zone */}
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--color-tray)] px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13.5px] font-semibold text-[var(--color-ink)]">
                          Reply
                        </span>
                        {doneCount > 0 ? (
                          <span className="text-[11px] font-medium text-[var(--color-brand)]">
                            {allDone ? 'Synced · All done' : `Synced · ${doneCount}/${checklist.length} done`}
                          </span>
                        ) : (
                          <span className="text-[11px] text-[var(--color-ink-subtle)]">
                            Ready to send
                          </span>
                        )}
                      </div>
                      <div className="flex gap-0.5 rounded-[8px] bg-[#E2E8F0] p-[3px]" role="group" aria-label="Reply tone">
                        {(['polite', 'firm', 'whatsapp'] as ReplyTone[]).map((t) => (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={replyTone === t}
                            onClick={() => setReplyTone(t)}
                            className={`cursor-pointer rounded-[4px] px-2.5 py-1 text-[11.5px] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-brand)] sm:text-[12px] ${
                              replyTone === t
                                ? 'bg-white font-semibold text-[var(--color-ink)] shadow-[0_1px_2px_rgba(22,32,56,0.06)]'
                                : 'font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                            }`}
                          >
                            {t === 'whatsapp' ? 'WhatsApp' : t === 'polite' ? 'Polite' : 'Firm'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Body Zone */}
                    <div className="flex flex-col gap-2.5 bg-[var(--color-desk)] px-4 py-3">
                      <p className="whitespace-pre-line break-words text-[13px] leading-[20px] text-[var(--color-ink)]">
                        {baseReply}
                      </p>
                      {syncNote && (
                        <div className="rounded-[6px] border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)] px-2.5 py-1.5">
                          <span className="break-words text-[12px] leading-[17px] text-[var(--color-settled)]">
                            {syncNote}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Footer Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-line)] bg-white px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button variant="primary" size="sm" onClick={() => copyText(replyText, 'reply')}>
                          {copied === 'reply' ? (
                            <Check size={14} weight="bold" className="animate-check-pop" />
                          ) : (
                            <Copy size={14} />
                          )}
                          <span>{copied === 'reply' ? 'Copied' : 'Copy reply'}</span>
                        </Button>
                        {replyTone === 'whatsapp' ? (
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(replyText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--color-line)] bg-white px-3 py-2 text-[13px] font-medium text-[var(--color-ink)] transition-all duration-150 hover:bg-[var(--color-tray)] active:scale-[0.98]"
                          >
                            <WhatsappLogo size={14} />
                            <span className="hidden sm:inline">Open WhatsApp</span>
                            <span className="sm:hidden">WhatsApp</span>
                          </a>
                        ) : (
                          doc.verdict.recipient_email && (
                            <a
                              href={`mailto:${doc.verdict.recipient_email}?subject=${encodeURIComponent(
                                doc.verdict.reply_subject || ''
                              )}&body=${encodeURIComponent(replyText)}`}
                              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--color-line)] bg-white px-3 py-2 text-[13px] font-medium text-[var(--color-ink)] transition-all duration-150 hover:bg-[var(--color-tray)] active:scale-[0.98]"
                            >
                              <EnvelopeSimple size={14} />
                              <span className="hidden sm:inline">Open in email</span>
                              <span className="sm:hidden">Email</span>
                            </a>
                          )
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {replyFactCheck.checked > 0 &&
                          (replyFactCheck.unverified.length === 0 ? (
                            <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-medium text-[#047857]">
                              ✓ Facts checked
                              <span className="hidden sm:inline">
                                {' '}· {replyFactCheck.matched}/{replyFactCheck.checked} match
                              </span>
                            </span>
                          ) : (
                            <span
                              title={`Not found in paper: ${replyFactCheck.unverified.join(', ')}`}
                              className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-medium text-[#9A3412]"
                            >
                              {replyFactCheck.unverified.length}{' '}
                              {replyFactCheck.unverified.length === 1 ? 'detail to check' : 'details to check'}
                            </span>
                          ))}
                        <span className="font-mono-num text-[11px] text-[var(--color-ink-subtle)]">
                          {replyWordCount} words
                          <span className="hidden sm:inline">
                            {replyFactCheck.unverified.length === 0 ? ' · Ready' : ''}
                          </span>
                        </span>
                      </div>
                    </div>
                    {replyFactCheck.unverified.length > 0 && (
                      <div className="border-t border-[#FED7AA] bg-[#FFF7ED] px-4 py-2 text-[12px] text-[#9A3412]">
                        Not found in paper:{' '}
                        <span className="font-mono-num font-medium">
                          {replyFactCheck.unverified.join(', ')}
                        </span>
                        . Double-check before sending.
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--color-ink-subtle)]">
                    <span>Informational guide, not legal or financial advice.</span>
                    {(doc.verdict.stamp_tone === 'settled' ||
                      (doc.verdict.stamp_tone === 'action' && mode !== 'dispute_reply') ||
                      mode === 'pay_now') && (
                      <button
                        type="button"
                        onClick={() => setShowReplyOnFyi(false)}
                        className="cursor-pointer font-medium text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
                      >
                        Hide reply
                      </button>
                    )}
                  </div>
                </>
              );
              })()}
            </ScrollFadeArea>
          </div>
        </main>
      )}

      {/* S4 · Share with Parents Sheet (bottom sheet on mobile, centered modal on desktop) */}
      {parentsOpen && doc && (
        <div
          ref={parentsDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="parents-sheet-title"
          style={
            parentsClosing
              ? undefined
              : {
                  backgroundColor: `rgba(15, 23, 42, ${Math.max(0.1, 0.42 - sheetDragY / 600)})`,
                }
          }
          className={`${parentsClosing ? 'animate-backdrop-exit bg-[#0F172A]/[0.42] ' : sheetDragY > 0 ? '' : 'animate-backdrop '}fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-[2px] sm:items-center sm:p-6`}
          onClick={closeParents}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              parentsClosing
                ? undefined
                : sheetDragY > 0
                  ? { transform: `translateY(${sheetDragY}px)`, transition: 'none' }
                  : { transition: 'transform 180ms ease-out' }
            }
            className={`${parentsClosing ? 'animate-sheet-exit ' : sheetDragY > 0 ? '' : 'animate-sheet '}paper-sheet flex max-h-[90dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-t-[16px] border border-[var(--color-line-strong)] shadow-[0_12px_36px_rgba(15,23,42,0.18)] sm:max-h-[88dvh] sm:rounded-[16px]`}
          >
            {/* Pinned header (drag handle + title + close) */}
            <div className="shrink-0 px-5 pb-2 pt-2 sm:px-6 sm:pb-3 sm:pt-5">
              <div
                {...makeHandleProps(closeParents)}
                aria-hidden="true"
                className="mx-auto flex w-full cursor-grab touch-none items-center justify-center py-1.5 active:cursor-grabbing sm:hidden"
              >
                <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#CBD5E1]" />
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="parents-sheet-title" className="text-[20px] font-bold tracking-[-0.025em] text-[var(--color-ink)] sm:text-[22px]">
                    Share with parents
                  </h2>
                  <p className="text-[13px] text-[var(--color-ink-muted)] sm:text-[13.5px]">
                    Simple, everyday explanation — ready to play aloud or send on WhatsApp.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close share with parents dialog"
                  onClick={closeParents}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[var(--color-tray)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-[var(--color-brand)]"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Scrollable body with dynamic edge fade (only visible when scrollable) */}
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              <div
                aria-hidden="true"
                className={`fade-blur-top pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-white via-white/88 to-transparent backdrop-blur-[4px] transition-opacity duration-200 ${
                  s4Fade.top ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <div
                ref={s4ScrollRef}
                onScroll={updateS4ScrollFade}
                className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pb-4 pt-2 sm:gap-3.5 sm:px-6 sm:pb-4 sm:pt-2.5"
              >

            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="niptara-lang-select"
                className="shrink-0 text-[13px] font-medium text-[var(--color-ink-muted)]"
              >
                Language
              </label>
              <div className="relative flex-1 sm:max-w-[260px]">
                <select
                  id="niptara-lang-select"
                  value={lang}
                  onChange={(e) => loadParents(e.target.value)}
                  className="font-indic w-full cursor-pointer appearance-none rounded-[10px] border border-[var(--color-line)] bg-[var(--color-tray)] py-2 pl-3.5 pr-9 text-[13.5px] font-medium text-[var(--color-ink)] transition-colors hover:border-[#94A3B8] focus:border-[var(--color-brand)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/15"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label} — {l.name}
                    </option>
                  ))}
                </select>
                <CaretDown
                  size={15}
                  weight="bold"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)]"
                />
              </div>
            </div>

            {parentsError && (
              <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--color-action-br)] bg-[var(--color-action-bg)] px-4 py-3 text-[13px] text-[var(--color-action)]">
                <span>{parentsError}</span>
                <button type="button" onClick={() => loadParents(lang)} className="cursor-pointer font-semibold underline">
                  Retry
                </button>
              </div>
            )}

            {/* Audio-First Voice Note Player Capsule */}
            <div className="flex w-full items-center gap-3.5 rounded-full border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)] px-3.5 py-2.5">
              <button
                type="button"
                aria-label={audioPlaying ? 'Pause voice note' : 'Play voice note'}
                disabled={audioLoading || !parentsData}
                onClick={playVoiceNote}
                className={`flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-full border-b-[3px] border-b-[#0B2118] bg-[var(--color-brand)] text-white shadow-[0_3px_8px_-2px_rgba(27,67,50,0.35)] transition-all active:translate-y-[2px] active:border-b active:shadow-none focus-visible:outline-2 focus-visible:outline-[var(--color-brand)] focus-visible:outline-offset-2 disabled:opacity-50 ${
                  audioPlaying ? 'shadow-[0_0_0_5px_rgba(27,67,50,0.16)]' : ''
                }`}
              >
                {audioLoading ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : audioPlaying ? (
                  <Pause size={15} weight="fill" />
                ) : (
                  <Play size={15} weight="fill" />
                )}
              </button>
              <VoiceWaveScrubber
                progress={audioProgress}
                isPlaying={audioPlaying}
                onSeek={seekVoiceNote}
                audioRef={audioRef}
                disabled={audioLoading || !parentsData || !audioUrl}
              />
              <span className="font-mono-num shrink-0 pr-1 text-[12px] font-semibold text-[#162038]">
                {formatTime((audioProgress / 100) * audioDuration)} / {formatTime(audioDuration)}
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--color-line)] bg-[var(--color-desk)] p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[11px] font-semibold text-[var(--color-ink-subtle)]">
                  WhatsApp preview
                </span>
                <span className="font-mono-num text-[11px] text-[var(--color-settled)]">
                  {LANGUAGES.find((l) => l.code === lang)?.label || 'हिन्दी'} · Ready
                </span>
              </div>
              <div className="relative flex flex-col gap-1.5 rounded-[10px] border border-[var(--color-line)] bg-white p-3.5">
                <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 h-[6px] w-[6px] border-l border-t border-[#94A3B8]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 h-[6px] w-[6px] border-r border-t border-[#94A3B8]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-[6px] w-[6px] border-b border-l border-[#94A3B8]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 h-[6px] w-[6px] border-b border-r border-[#94A3B8]/60" />
                {parentsLoading || !effectiveParentsData ? (
                  <div className="py-4 text-center text-[14px] text-[var(--color-ink-muted)]">
                    Translating in everyday language…
                  </div>
                ) : (
                  <>
                    <div className="font-indic break-words text-[17px] font-bold text-[var(--color-action)]">
                      {effectiveParentsData.status_pill}
                    </div>
                    <p className="font-indic break-words text-[15px] leading-[24px] text-[var(--color-ink)]">
                      {effectiveParentsData.what_it_is}
                    </p>
                    {effectiveParentsData.next_steps[0] && (
                      <p className="font-indic break-words text-[13.5px] leading-[21px] text-[var(--color-ink-muted)]">
                        {effectiveParentsData.next_steps[0]}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onLoadedMetadata={(e) => {
                  const el = e.currentTarget;
                  if (Number.isFinite(el.duration) && el.duration > 0) setAudioDuration(el.duration);
                }}
                onTimeUpdate={(e) => {
                  const el = e.currentTarget;
                  if (el.duration) setAudioProgress((el.currentTime / el.duration) * 100);
                }}
                onEnded={() => {
                  setAudioPlaying(false);
                  setAudioProgress(100);
                }}
              />
            )}

            {/* Ask a follow-up question by voice (Saaras v3 STT + 105B, warm Thappa states, Desktop + Mobile) */}
            <div
              className={`flex flex-col gap-2 rounded-[10px] border px-3.5 py-2.5 transition-colors ${
                voiceRecording || voiceError
                  ? 'border-[#FECACA] bg-[#FEF2F2]'
                  : 'border-[var(--color-line)] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Thappa
                    mood={voiceRecording || voiceBusy ? 'scanning' : voiceError ? 'error' : voiceAnswer ? 'settled' : 'idle'}
                    size={26}
                    className="shrink-0"
                  />
                  {voiceRecording ? (
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#DC2626]" />
                      <span className="text-[12.5px] font-semibold text-[#7F1D1D]">
                        Listening…
                      </span>
                      <span className="font-mono-num text-[11.5px] font-medium text-[#991B1B]">
                        0:{String(voiceSeconds).padStart(2, '0')} / 0:15
                      </span>
                    </div>
                  ) : voiceBusy ? (
                    <span className="text-[12.5px] font-medium text-[var(--color-ink)]">
                      Checking this notice for your answer…
                    </span>
                  ) : voiceError ? (
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[12.5px] font-semibold text-[#991B1B]">
                        Couldn&apos;t hear that clearly
                      </span>
                      <span className="text-[11px] leading-snug text-[#7F1D1D]">
                        {voiceError}
                      </span>
                    </div>
                  ) : voiceAnswer ? (
                    <span className="text-[11.5px] font-semibold text-[#047857]">
                      <span className="hidden sm:inline">Thappa answered from this notice</span>
                      <span className="sm:hidden">Thappa answered</span>
                    </span>
                  ) : (
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[12.5px] font-semibold text-[var(--color-ink)]">
                        <span className="hidden sm:inline">Have a question about this paper?</span>
                        <span className="sm:hidden">Have a question?</span>
                      </span>
                      <span className="text-[11px] text-[var(--color-ink-subtle)]">
                        <span className="hidden sm:inline">Speak in any of 10 languages · Powered by Saaras</span>
                        <span className="sm:hidden">Speak aloud · Saaras</span>
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  disabled={voiceBusy}
                  onClick={async () => {
                    if (voiceRecording && mediaRecorderRef.current) {
                      if (voiceTimerRef.current) {
                        window.clearTimeout(voiceTimerRef.current);
                        voiceTimerRef.current = null;
                      }
                      if (voiceTickRef.current) {
                        window.clearInterval(voiceTickRef.current);
                        voiceTickRef.current = null;
                      }
                      mediaRecorderRef.current.stop();
                      setVoiceRecording(false);
                      return;
                    }
                    setVoiceError(null);
                    setVoiceAnswer(null);
                    setVoiceSeconds(0);
                    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
                      setVoiceError('Microphone recording is not supported on this browser.');
                      return;
                    }
                    try {
                      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                      voiceStreamRef.current = stream;
                      const recorder = new MediaRecorder(stream);
                      voiceChunksRef.current = [];
                      recorder.ondataavailable = (ev) => {
                        if (ev.data.size > 0) voiceChunksRef.current.push(ev.data);
                      };
                      recorder.onstop = async () => {
                        stream.getTracks().forEach((t) => t.stop());
                        if (voiceStreamRef.current === stream) voiceStreamRef.current = null;
                        if (voiceTickRef.current) {
                          window.clearInterval(voiceTickRef.current);
                          voiceTickRef.current = null;
                        }
                        const cleanMime = (recorder.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
                        const blob = new Blob(voiceChunksRef.current, { type: cleanMime });
                        if (blob.size < 400) {
                          setVoiceError('Recording was too short. Try speaking for 2–3 seconds.');
                          return;
                        }
                        setVoiceBusy(true);
                        try {
                          const fd = new FormData();
                          const ext = cleanMime.includes('mp4') ? 'm4a' : cleanMime.includes('ogg') ? 'ogg' : 'webm';
                          fd.append('audio', blob, `question.${ext}`);
                          fd.append('language_code', lang);
                          const ctx = [
                            doc.verdict.headline,
                            doc.verdict.due,
                            doc.verdict.extracted_markdown.slice(0, 1800),
                          ]
                            .filter(Boolean)
                            .join('\n');
                          fd.append('doc_context', ctx);
                          const res = await fetch('/api/parents/ask', { method: 'POST', body: fd });
                          const data = await res.json().catch(() => null);
                          if (!res.ok || !data) {
                            const msg = data?.detail?.body || 'Could not process voice question right now.';
                            setVoiceError(msg);
                          } else {
                            setVoiceAnswer({ transcript: data.transcript, answer: data.answer });
                          }
                        } catch {
                          setVoiceError('Network error while checking your question. Try again.');
                        } finally {
                          setVoiceBusy(false);
                        }
                      };
                      mediaRecorderRef.current = recorder;
                      recorder.start();
                      setVoiceRecording(true);
                      voiceTickRef.current = window.setInterval(() => {
                        setVoiceSeconds((s) => Math.min(15, s + 1));
                      }, 1000);
                      voiceTimerRef.current = window.setTimeout(() => {
                        if (recorder.state === 'recording') {
                          recorder.stop();
                          setVoiceRecording(false);
                        }
                      }, 15000);
                    } catch {
                      setVoiceError('Allow microphone access to ask a question by voice.');
                    }
                  }}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-all active:scale-[0.97] disabled:opacity-60 ${
                    voiceRecording
                      ? 'border-[#FCA5A5] bg-white text-[#991B1B] hover:bg-[#FEF2F2]'
                      : 'border-[var(--color-line-strong)] bg-white text-[var(--color-brand)] hover:border-[var(--color-brand)]'
                  }`}
                >
                  {voiceRecording ? (
                    <>
                      <span className="h-2 w-2 rounded-[2px] bg-[#991B1B]" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <VoiceMicIcon size={15} active={voiceRecording} />
                      <span>
                        {voiceBusy ? 'Thinking…' : voiceError ? 'Try again' : voiceAnswer ? 'Ask again' : (
                          <>
                            <span className="hidden sm:inline">Ask by voice</span>
                            <span className="sm:hidden">Ask</span>
                          </>
                        )}
                      </span>
                    </>
                  )}
                </button>
              </div>
              {voiceAnswer && (
                <div className="flex flex-col gap-1 border-t border-[var(--color-line)] pt-2">
                  <span className="font-indic text-[11.5px] text-[var(--color-ink-subtle)]">
                    “{voiceAnswer.transcript}”
                  </span>
                  <span className="font-indic text-[13px] leading-[19px] text-[var(--color-ink)]">
                    {voiceAnswer.answer}
                  </span>
                </div>
              )}
            </div>
              </div>
              <div
                aria-hidden="true"
                className={`fade-blur-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-white via-white/88 to-transparent backdrop-blur-[4px] transition-opacity duration-200 ${
                  s4Fade.bottom ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            {/* Pinned footer CTA */}
            <div className="flex shrink-0 flex-col gap-2.5 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2.5 sm:flex-row sm:px-6 sm:pb-5">
              <Button
                variant="primary"
                fullWidth
                disabled={!effectiveParentsData}
                onClick={() => {
                  if (!effectiveParentsData) return;
                  const msg = `*${effectiveParentsData.status_pill}*\n\n${effectiveParentsData.what_it_is}\n\n${effectiveParentsData.next_steps
                    .map((s, i) => `${i + 1}. ${s}`)
                    .join('\n')}`;
                  copyText(msg, 'wa');
                }}
              >
                {copied === 'wa' ? <Check size={15} weight="bold" /> : <WhatsappLogo size={16} />}
                <span>{copied === 'wa' ? 'Copied for WhatsApp ✓' : 'Copy for WhatsApp'}</span>
              </Button>
              {audioUrl && (
                <a
                  href={audioUrl}
                  download={`niptara-${lang}.mp3`}
                  className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-[8px] border border-[var(--color-line-strong)] bg-white px-4 py-[11px] text-[14px] font-medium text-[var(--color-ink)] hover:bg-[var(--color-tray)] sm:w-fit"
                >
                  <DownloadSimple size={15} />
                  <span>Save MP3</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {privacyOpen && (
        <div
          ref={privacyDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-dialog-title"
          style={
            privacyClosing
              ? undefined
              : {
                  backgroundColor: `rgba(15, 23, 42, ${Math.max(0.1, 0.42 - sheetDragY / 600)})`,
                }
          }
          className={`${privacyClosing ? 'animate-backdrop-exit bg-[#0F172A]/[0.42] ' : sheetDragY > 0 ? '' : 'animate-backdrop '}fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-[2px] sm:items-center sm:p-6`}
          onClick={closePrivacy}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              privacyClosing
                ? undefined
                : sheetDragY > 0
                  ? { transform: `translateY(${sheetDragY}px)`, transition: 'none' }
                  : { transition: 'transform 180ms ease-out' }
            }
            className={`${privacyClosing ? 'animate-sheet-exit ' : sheetDragY > 0 ? '' : 'animate-sheet '}paper-sheet flex w-full max-w-[460px] flex-col gap-4 rounded-t-[16px] border border-[var(--color-line-strong)] bg-white px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_12px_36px_rgba(15,23,42,0.18)] sm:rounded-[16px] sm:p-6`}
          >
            <div
              {...makeHandleProps(closePrivacy)}
              aria-hidden="true"
              className="mx-auto flex w-full cursor-grab touch-none items-center justify-center py-1.5 active:cursor-grabbing sm:hidden"
            >
              <span className="h-1 w-10 rounded-full bg-[#CBD5E1]" />
            </div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-settled-br)] bg-[var(--color-settled-bg)]">
                  <PrivacyLockIcon size={18} />
                </span>
                <h2 id="privacy-dialog-title" className="text-[17px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
                  How your paper is handled
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close privacy info"
                onClick={closePrivacy}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[var(--color-tray)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
              <div className="flex items-start gap-3 py-3">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  aria-hidden="true"
                  className="mt-[3px] shrink-0 text-[var(--color-brand)]"
                >
                  <circle cx="7" cy="7" r="5.5" fill="currentColor" />
                </svg>
                <div className="min-w-0 flex-1 text-[13px] leading-[19px]">
                  <div className="font-semibold text-[var(--color-ink)]">On its own</div>
                  <p className="mt-0.5 text-[var(--color-ink-muted)]">
                    Reads your paper in memory over HTTPS, explains it in plain language, verifies cited facts, and drafts your reply.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 py-3">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  aria-hidden="true"
                  className="mt-[3px] shrink-0 text-[var(--color-brand)]"
                >
                  <circle cx="7" cy="7" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
                  <path d="M7 1.75 A5.25 5.25 0 0 0 7 12.25 Z" fill="currentColor" />
                </svg>
                <div className="min-w-0 flex-1 text-[13px] leading-[19px]">
                  <div className="font-semibold text-[var(--color-ink)]">When you approve</div>
                  <p className="mt-0.5 text-[var(--color-ink-muted)]">
                    Creates a family voice note or translation, copies a draft, or opens your email app. You always press send.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 py-3">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  aria-hidden="true"
                  className="mt-[3px] shrink-0 text-[var(--color-ink-subtle)]"
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="5.25"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeDasharray="2 2.2"
                  />
                </svg>
                <div className="min-w-0 flex-1 text-[13px] leading-[19px]">
                  <div className="font-semibold text-[var(--color-ink)]">Never</div>
                  <p className="mt-0.5 text-[var(--color-ink-muted)]">
                    Saves a copy, requires an account, files anything for you, or replaces legal, medical, or financial advice.
                  </p>
                </div>
              </div>
            </div>
            <p className="text-[12px] leading-[17px] text-[var(--color-ink-subtle)]">
              No database · Sent over HTTPS to Sarvam AI APIs (Document AI, Prism, 105B, Translate, Saaras, latest TTS model). Review amounts and dates before sending.
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <span className="text-center text-[11.5px] leading-[16px] text-[var(--color-ink-subtle)] sm:text-left">
                Updated Dec 2026 ·{' '}
                <a
                  href="https://www.sarvam.ai/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-[var(--color-ink)]"
                >
                  Sarvam AI privacy
                </a>
                {' · '}
                <a
                  href="mailto:ashutos1997@gmail.com"
                  className="underline underline-offset-2 hover:text-[var(--color-ink)]"
                >
                  Contact
                </a>
              </span>
              <Button variant="primary" size="md" onClick={closePrivacy} className="w-full sm:w-fit sm:px-4 sm:py-2 sm:text-[13px]">
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
