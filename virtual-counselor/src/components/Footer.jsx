import { useCallback, useState } from 'react';
import { SITE } from '../config/site';
import ContactDialog from './footer/ContactDialog';
import PrivacyTermsDialog from './footer/PrivacyTermsDialog';

const linkClass =
  'inline-flex items-center rounded py-1.5 font-medium text-gray-700 underline-offset-4 transition-colors ' +
  'hover:text-wsu-crimson hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'focus-visible:outline-wsu-crimson dark:text-gray-200 dark:hover:text-red-300 dark:focus-visible:outline-red-300';

function copyrightYears() {
  const now = new Date().getFullYear();
  return now > SITE.copyrightYear ? `${SITE.copyrightYear}–${now}` : `${SITE.copyrightYear}`;
}

export default function Footer() {
  const [openDialog, setOpenDialog] = useState(null); // null | 'contact' | 'privacy'
  const closeDialog = useCallback(() => setOpenDialog(null), []);

  return (
    <footer className="safe-area-pb border-t border-gray-200 text-sm text-gray-600 transition-colors duration-300 dark:border-gray-700 dark:text-gray-400">
      {/* Right padding keeps the text clear of the floating chat button. */}
      <div className="container-custom py-6 pr-24">
        <div className="flex flex-col gap-x-8 gap-y-2 sm:flex-row sm:items-center">
          <p>&copy; {copyrightYears()} by {SITE.author}</p>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              <li>
                <a href={SITE.repoUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <button type="button" onClick={() => setOpenDialog('contact')} className={linkClass}>
                  Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setOpenDialog('privacy')} className={linkClass}>
                  Privacy &amp; Terms
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <p className="mt-3 max-w-3xl text-xs leading-relaxed">
          Virtual Counselor is an independent project. It is not affiliated with, endorsed by, or
          sponsored by Washington State University. It is a planning aid, not official academic
          advising, so confirm your plan with your WSU advisor.
        </p>
      </div>

      <ContactDialog open={openDialog === 'contact'} onClose={closeDialog} />
      <PrivacyTermsDialog open={openDialog === 'privacy'} onClose={closeDialog} />
    </footer>
  );
}
