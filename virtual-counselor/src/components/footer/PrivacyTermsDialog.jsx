import FooterDialog from './FooterDialog';
import { SITE } from '../../config/site';

// Keep this in step with what the code does: the chat and transcript routes in
// server-sqlite.js, prompt-search/scripts/advice.py (the Anthropic and NVIDIA
// calls), the request logger in logger.js, and the contact form.
const LAST_UPDATED = 'December 2, 2026';

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}

function Term({ children }) {
  return <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>;
}

export default function PrivacyTermsDialog({ open, onClose }) {
  return (
    <FooterDialog open={open} onClose={onClose} title="Privacy & Terms">
      <div className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
        <p className="text-xs text-gray-600 dark:text-gray-400">Last updated {LAST_UPDATED}</p>

        <p className="mt-3">
          Virtual Counselor is an independent project built by {SITE.author}. There are no accounts,
          ads, or analytics trackers, and the app itself sets no cookies. A few features do send
          information off your device. This page says what is sent and where it goes.
        </p>

        <Section title="What stays in your browser">
          <p>
            Your degree plan, grades, saved schedules, grade calculator entries, chat history, and
            theme setting are saved in your browser&rsquo;s local storage on this device. They are
            not kept on the server, and clearing this site&rsquo;s data in your browser erases them.
          </p>
        </Section>

        <Section title="What is sent when you use a feature">
          <p>
            <Term>Advisor chat.</Term> Your question is sent to the server together with your major,
            completed courses, and credit total from your plan. It is answered by an AI model
            running on the project&rsquo;s own server when that model is available. When it is not,
            your question and those plan details are sent to Anthropic&rsquo;s Claude API to write
            the answer, and the question text is sent to NVIDIA&rsquo;s API to rank matching catalog
            entries. Answers may be cached on the server so repeated questions return faster.
          </p>
          <p>
            <Term>Transcript import.</Term> If you import a transcript PDF, the file is uploaded to
            the server and its text, including your name, student ID, courses, and grades, is sent
            to Anthropic&rsquo;s Claude API to be turned into a course list. The PDF is read in
            memory and is not saved on the server.
          </p>
          <p>
            <Term>Contact form.</Term> The name, email address, and message you submit are delivered
            to the developer by email through Web3Forms and are used only to reply to you.
          </p>
        </Section>

        <Section title="Server logs">
          <p>
            Like most websites, the server keeps routine request logs: the page or API path
            requested, the time, the response status, your browser type, and a network address,
            which can include your IP address. The site is delivered through Cloudflare, which
            handles the same kind of connection data. Chat questions that the topic filter rejects
            are also written to the log. Logs are used only to keep the service running and to
            prevent abuse.
          </p>
        </Section>

        <Section title="What is not done with your information">
          <p>
            It is not sold, used for advertising, or used to build a profile of you. Anthropic,
            NVIDIA, Web3Forms, and Cloudflare handle the data described above under their own
            privacy policies.
          </p>
        </Section>

        <Section title="Terms of use">
          <p>
            <Term>Not affiliated with WSU.</Term> Virtual Counselor is not affiliated with, endorsed
            by, or sponsored by Washington State University. WSU names and marks belong to the
            university and appear here only to describe what the tool is for.
          </p>
          <p>
            <Term>Not official advising.</Term> Course data, degree requirements, and AI answers can
            be incomplete, out of date, or wrong. Treat this as a planning aid, and confirm
            everything with your academic advisor, the official WSU catalog, and myWSU before you
            register or make a decision.
          </p>
          <p>
            <Term>No warranty.</Term> The site is free and provided as is, with no guarantee of
            accuracy or availability. You use it at your own risk.
          </p>
          <p>
            <Term>Fair use.</Term> Automated or excessive requests are rate limited and may be
            blocked.
          </p>
        </Section>

        <Section title="Questions">
          <p>Use the Contact link in the footer.</p>
        </Section>
      </div>
    </FooterDialog>
  );
}
