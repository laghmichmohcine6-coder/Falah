import type { ReactNode } from 'react';
import {
  BookOpen,
  CircleHelp,
  LoaderCircle,
  Send,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Symbol } from '../ui/Brand';
import { Notice } from '../ui/Foundations';

export function ChatMessage({
  kind,
  children,
}: {
  kind: 'user' | 'assistant';
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className={`chat-message chat-message-${kind}`}>
      <span className="message-label">{t(`chat.${kind}Label`)}</span>
      <p>{children}</p>
    </div>
  );
}

export function SourceReference() {
  const { t } = useTranslation();
  return (
    <div className="source-reference">
      <BookOpen size={21} strokeWidth={1.5} aria-hidden="true" />
      <div>
        <strong>{t('chat.sourceTitle')}</strong>
        <p>{t('chat.sourceBody')}</p>
      </div>
    </div>
  );
}

export function SuggestedQuestions({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const questions = t('chat.questions', { returnObjects: true }) as string[];
  return (
    <div className="suggested-questions">
      <p className="message-label">{t('chat.questionsLabel')}</p>
      <ul>
        {questions.slice(0, compact ? 2 : undefined).map((question) => (
          <li key={question}>
            <span aria-hidden="true">◇</span>
            {question}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AssistantState({
  state,
}: {
  state: 'loading' | 'error' | 'evidence';
}) {
  const { t } = useTranslation();
  const Icon =
    state === 'loading'
      ? LoaderCircle
      : state === 'error'
        ? TriangleAlert
        : CircleHelp;
  return (
    <div className={`assistant-state state-${state}`}>
      <Icon size={22} aria-hidden="true" />
      <div>
        <strong>{t(`chat.states.${state}.title`)}</strong>
        <p>{t(`chat.states.${state}.body`)}</p>
      </div>
    </div>
  );
}

export function AssistantPreview({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const questions = t('chat.questions', { returnObjects: true }) as string[];
  return (
    <div className={`assistant-preview ${compact ? 'is-compact' : ''}`}>
      <div className="assistant-header">
        <span className="assistant-emblem">
          <Symbol />
        </span>
        <div>
          <strong>{t('modules.knowledge-assistant.title')}</strong>
          <p>{t('assistant.preview')}</p>
        </div>
      </div>
      <div className="conversation-area">
        {!compact && (
          <div className="assistant-welcome">
            <span className="assistant-emblem">
              <Symbol />
            </span>
            <h2>{t('chat.welcome')}</h2>
            <p>{t('chat.welcomeBody')}</p>
          </div>
        )}
        <p className="preview-caption">{t('chat.conversationLabel')}</p>
        <ChatMessage kind="user">{questions[0]}</ChatMessage>
        <ChatMessage kind="assistant">
          {t('chat.responsePlaceholder')}
        </ChatMessage>
        <SourceReference />
        <SuggestedQuestions compact={compact} />
      </div>
      {!compact && (
        <div className="future-composer" aria-label={t('chat.composerLabel')}>
          <span>{t('chat.composerPlaceholder')}</span>
          <button
            className="icon-button"
            disabled
            aria-label={t('chat.sendDisabled')}
          >
            <Send size={19} aria-hidden="true" />
          </button>
        </div>
      )}
      <div className="assistant-preview-footer">
        <ShieldCheck size={18} aria-hidden="true" />
        <p>{t('chat.noCollection')}</p>
      </div>
    </div>
  );
}

export function AssistantStateGallery() {
  const { t } = useTranslation();
  return (
    <details className="state-gallery">
      <summary>{t('chat.statesLabel')}</summary>
      <p>{t('chat.statesNote')}</p>
      <AssistantState state="loading" />
      <AssistantState state="error" />
      <AssistantState state="evidence" />
      <Notice title={t('chat.important')}>{t('assistant.boundary')}</Notice>
    </details>
  );
}
