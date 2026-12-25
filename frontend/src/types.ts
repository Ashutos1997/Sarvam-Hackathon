export type Tone = 'dispute' | 'action' | 'settled' | 'neutral';

export interface SummaryBullet {
  text: string;
  cite: string;
  cite_tone: Tone;
}

export interface ChecklistStep {
  id: string;
  label: string;
  done: boolean;
}

export interface ParentsSummary {
  status_pill: string;
  what_it_is: string;
  next_steps: string[];
  voice_script?: string;
}

export interface SourceHeader {
  org: string;
  dept: string;
  date: string;
  meta_lines: string[];
  subject: string;
  body_before: string;
  highlight_label: string;
  highlight_text: string;
  body_after: string;
  footer_lines: string[];
}

export interface ReplyFactCheck {
  checked: number;
  matched: number;
  unverified: string[];
}

export interface Verdict {
  stamp_label: string;
  stamp_tone: Tone;
  recommended_mode?: string;
  urgency: number;
  due: string;
  category: string;
  headline: string;
  source_header?: SourceHeader;
  extracted_markdown: string;
  pages?: string[];
  highlight_text?: string;
  summary: SummaryBullet[];
  checklist: ChecklistStep[];
  escalation: string;
  replies: {
    polite: string;
    firm: string;
    whatsapp: string;
  };
  scam_flags?: string[];
  reply_fact_check?: {
    polite: ReplyFactCheck;
    firm: ReplyFactCheck;
    whatsapp: ReplyFactCheck;
  };
  recipient_email?: string;
  reply_subject?: string;
  parents_hi?: ParentsSummary;
  parents_en?: ParentsSummary;
}

export interface DocRecord {
  id: string;
  tag?: string;
  tone?: Tone;
  meta?: string;
  title?: string;
  subtitle?: string;
  filename: string;
  page_count: number;
  verdict: Verdict;
}

export interface ApiErrorDetail {
  code: string;
  title: string;
  body: string;
}
