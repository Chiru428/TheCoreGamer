'use client';

import { PenLine, Plus, Trash2 } from 'lucide-react';
import ArticleSearchSelect from '@/components/ui/ArticleSearchSelect';
import { cn } from '@/lib/utils';

export interface PollFormValues {
  question: string;
  options: { text: string; allowCustomInput: boolean }[];
  allowMultiple: boolean;
  homepageSlot: 2 | null; // 2 = the homepage poll
  articleId: string;
  expiresAt: string;
}

interface PollFormProps {
  values: PollFormValues;
  onChange: (values: PollFormValues) => void;
  /** Options and allowMultiple can't change once a poll already exists (votes depend on them) */
  locked?: boolean;
}

const LABEL = 'block text-sm font-semibold text-text-primary mb-1.5';
const FIELD =
  'w-full px-3 py-2 bg-bg-primary border border-border rounded-xl text-sm text-text-primary outline-none focus:border-accent transition-colors';

/** A setting with its explanation and an on/off switch. */
function ToggleRow({ title, hint, checked, disabled = false, onChange }: {
  title: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 px-3.5 py-3 text-left disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-text-primary">{title}</span>
        <span className="block text-xs text-text-muted mt-0.5">{hint}</span>
      </span>
      <span className={cn('flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors', checked ? 'bg-accent' : 'bg-border')}>
        <span className={cn('h-5 w-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
      </span>
    </button>
  );
}

export default function PollForm({ values, onChange, locked = false }: PollFormProps) {
  const set = <K extends keyof PollFormValues>(key: K, value: PollFormValues[K]) =>
    onChange({ ...values, [key]: value });

  const addOption = () => {
    if (values.options.length < 10) set('options', [...values.options, { text: '', allowCustomInput: false }]);
  };

  const removeOption = (i: number) => {
    if (values.options.length <= 2) return;
    set('options', values.options.filter((_, idx) => idx !== i));
  };

  const updateOptionText = (i: number, value: string) => {
    set('options', values.options.map((o, idx) => (idx === i ? { ...o, text: value } : o)));
  };

  const updateOptionCustomInput = (i: number, value: boolean) => {
    set('options', values.options.map((o, idx) => (idx === i ? { ...o, allowCustomInput: value } : o)));
  };

  return (
    <div className="space-y-6">
      {/* Question */}
      <div>
        <label htmlFor="poll-question" className={LABEL}>
          Question <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <textarea
            id="poll-question"
            value={values.question}
            onChange={(e) => set('question', e.target.value)}
            maxLength={200}
            rows={3}
            placeholder="What do you want to ask the community?"
            className={cn(FIELD, 'block resize-none pb-7')}
          />
          <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] text-text-muted">
            {values.question.length}/200
          </span>
        </div>
      </div>

      {/* Options */}
      <div>
        <div className="flex items-baseline justify-between gap-3 mb-1.5">
          <span className="text-sm font-semibold text-text-primary">
            Options <span className="text-red-400">*</span>
          </span>
          <span className="text-xs text-text-muted">
            {locked ? 'Cannot be changed after creation' : `${values.options.length} of 10`}
          </span>
        </div>

        <ul className="space-y-2">
          {values.options.map((opt, i) => (
            <li
              key={i}
              className={cn(
                'flex items-center gap-2 rounded-xl border border-border pl-2 pr-1.5 py-1.5 transition-colors',
                locked ? 'bg-bg-elevated' : 'bg-bg-primary focus-within:border-accent'
              )}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/15 text-xs font-bold text-accent">
                {String.fromCharCode(65 + i)}
              </span>
              {locked ? (
                <>
                  <span className="flex-1 min-w-0 truncate py-1 text-sm text-text-muted">{opt.text}</span>
                  {opt.allowCustomInput && <span className="shrink-0 pr-1.5 text-xs text-text-muted">Custom text</span>}
                </>
              ) : (
                <>
                  <input
                    value={opt.text}
                    onChange={(e) => updateOptionText(i, e.target.value)}
                    maxLength={100}
                    placeholder={`Option ${i + 1}`}
                    aria-label={`Option ${i + 1}`}
                    className="flex-1 min-w-0 bg-transparent py-1 text-sm text-text-primary outline-none"
                  />
                  <button
                    type="button"
                    aria-pressed={opt.allowCustomInput}
                    onClick={() => updateOptionCustomInput(i, !opt.allowCustomInput)}
                    title="Let voters type their own answer for this option"
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium transition-colors',
                      opt.allowCustomInput
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-border text-text-muted hover:border-accent hover:text-accent'
                    )}
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Custom text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    disabled={values.options.length <= 2}
                    className="shrink-0 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30 disabled:pointer-events-none"
                    title="Remove option"
                    aria-label={`Remove option ${i + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>

        {!locked && values.options.length < 10 && (
          <button
            type="button"
            onClick={addOption}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-sm font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/10"
          >
            <Plus className="w-4 h-4" /> Add option
          </button>
        )}
      </div>

      {/* Settings */}
      <div>
        <span className={LABEL}>Settings</span>
        <div className="divide-y divide-border rounded-xl border border-border bg-bg-primary">
          <ToggleRow
            title="Allow multiple answers"
            hint="Voters can pick more than one option."
            checked={values.allowMultiple}
            disabled={locked}
            onChange={(on) => set('allowMultiple', on)}
          />
          <ToggleRow
            title="Show on homepage"
            hint="Only one poll can be there. This replaces the previous one."
            checked={values.homepageSlot === 2}
            onChange={(on) => set('homepageSlot', on ? 2 : null)}
          />
        </div>
      </div>

      {/* Article (only settable at creation, the update API doesn't change it) and expiry */}
      <div className={cn('grid gap-4', !locked && 'sm:grid-cols-2')}>
        {!locked && (
          <div className="min-w-0">
            <span className={LABEL}>
              Attach to article <span className="font-normal text-text-muted">(optional)</span>
            </span>
            <ArticleSearchSelect value={values.articleId} onChange={(v) => set('articleId', v)} />
          </div>
        )}
        <div className="min-w-0">
          <label htmlFor="poll-expires" className={LABEL}>
            Close at <span className="font-normal text-text-muted">(optional)</span>
          </label>
          <input
            id="poll-expires"
            type="datetime-local"
            value={values.expiresAt}
            onChange={(e) => set('expiresAt', e.target.value)}
            className={FIELD}
          />
        </div>
      </div>
    </div>
  );
}
