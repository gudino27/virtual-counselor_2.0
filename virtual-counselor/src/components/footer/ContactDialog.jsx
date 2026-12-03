import { useEffect, useId, useRef, useState } from 'react';
import FooterDialog from './FooterDialog';
import { SITE } from '../../config/site';
import { fetchSiteConfig } from '../../utils/api';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

const fieldClass =
  'block w-full min-h-12 rounded-lg border border-gray-400 bg-white px-3 py-2 text-base text-gray-900 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wsu-crimson ' +
  'user-invalid:border-red-600 dark:border-gray-500 dark:bg-gray-900 dark:text-gray-100 ' +
  'dark:focus-visible:outline-red-300 dark:user-invalid:border-red-400';

const labelClass = 'mb-1 block text-sm font-medium text-gray-800 dark:text-gray-200';

function RequiredMark() {
  return <span aria-hidden="true" className="text-red-700 dark:text-red-300"> *</span>;
}

export default function ContactDialog({ open, onClose }) {
  const nameRef = useRef(null);
  const keyRequested = useRef(false);
  // null while loading, '' when the key could not be loaded or is not set.
  const [accessKey, setAccessKey] = useState(null);
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const id = useId();

  // The key lives in the API's environment, so ask for it the first time the
  // dialog opens. A failed request is retried on the next open.
  useEffect(() => {
    if (!open || keyRequested.current) return;
    keyRequested.current = true;
    fetchSiteConfig()
      .then((config) => setAccessKey(config.web3formsAccessKey || ''))
      .catch(() => {
        keyRequested.current = false;
        setAccessKey('');
      });
  }, [open]);

  // Start in the first field once the form is on screen.
  useEffect(() => {
    if (open && accessKey) nameRef.current?.focus();
  }, [open, accessKey]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));

    // Honeypot: the checkbox is hidden, so only a bot ticks it. Drop the
    // message without telling the sender.
    if (fields.botcheck) {
      form.reset();
      setStatus({ state: 'sent', message: 'Thanks, your message was sent.' });
      return;
    }

    setStatus({ state: 'sending', message: 'Sending…' });
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.body?.message ?? result.message ?? `The form service returned ${res.status}`);
      }
      form.reset();
      setStatus({ state: 'sent', message: 'Thanks, your message was sent.' });
    } catch (err) {
      // fetch rejects with a TypeError when the request never reaches the service.
      const reason = err instanceof TypeError
        ? 'the form service could not be reached'
        : err.message.replace(/[.!\s]+$/, '');
      setStatus({ state: 'error', message: `Your message was not sent (${reason}). Your text is still here, so you can try again.` });
    }
  };

  let body;
  if (accessKey === null) {
    body = <p role="status" className="text-sm text-gray-700 dark:text-gray-200">Loading the contact form…</p>;
  } else if (!accessKey) {
    body = (
      <p className="text-sm text-gray-700 dark:text-gray-200">
        The contact form is unavailable right now. You can{' '}
        <a
          href={`${SITE.repoUrl}/issues`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-wsu-crimson underline underline-offset-2 dark:text-red-300"
        >
          open an issue on GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        instead.
      </p>
    );
  } else {
    body = (
      <form action={WEB3FORMS_ENDPOINT} method="post" onSubmit={handleSubmit} className="space-y-5">
        <input type="hidden" name="access_key" value={accessKey} />
        <input type="hidden" name="subject" value="Virtual Counselor contact form" />
        <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" autoComplete="off" className="hidden" />

        <p className="text-sm text-gray-600 dark:text-gray-300">
          Found a bug, wrong course data, or have a suggestion? Send a note. Fields marked
          <RequiredMark /> are required.
        </p>

        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>Name<RequiredMark /></label>
          <input
            ref={nameRef}
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor={`${id}-email`} className={labelClass}>Email<RequiredMark /></label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={254}
            required
            aria-describedby={`${id}-email-hint`}
            className={fieldClass}
          />
          <p id={`${id}-email-hint`} className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            Only used to reply to you.
          </p>
        </div>

        <div>
          <label htmlFor={`${id}-message`} className={labelClass}>Message<RequiredMark /></label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={5}
            maxLength={5000}
            required
            className={`${fieldClass} resize-y`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="submit"
            disabled={status.state === 'sending'}
            className="btn-primary min-h-12 disabled:cursor-wait disabled:opacity-60"
          >
            Send message
          </button>
          <p
            role="status"
            className={`text-sm ${
              status.state === 'error' ? 'text-red-700 dark:text-red-300' : 'text-gray-700 dark:text-gray-200'
            }`}
          >
            {status.message}
          </p>
        </div>

        <p className="border-t border-gray-200 pt-4 text-xs text-gray-600 dark:border-gray-700 dark:text-gray-400">
          Your name, email, and message are delivered to the developer by email through Web3Forms.
        </p>
      </form>
    );
  }

  return (
    <FooterDialog open={open} onClose={onClose} title="Contact">
      {body}
    </FooterDialog>
  );
}
