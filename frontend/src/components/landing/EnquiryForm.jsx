import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { createEnquiry } from '../../services/enquiryService';
import { getErrorMessage } from '../../services/api';

const PRIORITIES = [
  'Reduce owner dependence',
  'Improve cash flow & profitability',
  'Build processes & accountability',
  'Prepare for growth',
  'Plan succession or exit',
  'Discuss another challenge',
];
const LIMITS = { name: 100, business: 150, challenge: 2000 };
const INITIAL = { name: '', business: '', priority: PRIORITIES[0], challenge: '' };

// Same message format as the original page.
function buildWhatsAppUrl(v) {
  const msg =
    'Hello Anil ji, I would like to discuss business transformation with NextGen.\n\nName: ' + v.name +
    '\nBusiness: ' + v.business +
    '\nPriority: ' + v.priority +
    '\nChallenge: ' + v.challenge;
  const text = encodeURIComponent(msg);
  const digits = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[\s()+-]/g, '');
  // With a configured number WhatsApp opens that chat; otherwise the original recipient picker is used.
  return /^\d{8,15}$/.test(digits)
    ? `https://wa.me/${digits}?text=${text}`
    : `https://api.whatsapp.com/send?text=${text}`;
}

function validate(v) {
  if (!v.name) return 'Please enter your name.';
  if (v.name.length > LIMITS.name) return `Name must be ${LIMITS.name} characters or fewer.`;
  if (!v.business) return 'Please enter your business name.';
  if (v.business.length > LIMITS.business) return `Business name must be ${LIMITS.business} characters or fewer.`;
  if (!PRIORITIES.includes(v.priority)) return 'Please choose what you would like to work on.';
  if (v.challenge.length > LIMITS.challenge) return `Challenge must be ${LIMITS.challenge} characters or fewer.`;
  return '';
}

export default function EnquiryForm() {
  const [values, setValues] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text }
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const inFlight = useRef(false); // blocks double submits even before state re-renders

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (inFlight.current) return;

    const clean = {
      name: values.name.trim(),
      business: values.business.trim(),
      priority: values.priority,
      challenge: values.challenge.trim(),
    };
    const problem = validate(clean);
    if (problem) {
      setWhatsAppUrl('');
      setFeedback({ type: 'error', text: problem });
      return;
    }

    inFlight.current = true;
    setLoading(true);
    setFeedback(null);
    setWhatsAppUrl('');
    try {
      await createEnquiry(clean); // WhatsApp is only touched after the enquiry is saved
      const url = buildWhatsAppUrl(clean);
      setWhatsAppUrl(url);
      setFeedback({
        type: 'success',
        text: 'Your enquiry has been saved. Select Anil Kumar / NextGen in WhatsApp to send your message.',
      });
      toast.success('Enquiry saved. Thank you!');
      setValues(INITIAL);
      // Browsers may block this window; the "Continue to WhatsApp" link below is the fallback.
      const win = window.open(url, '_blank');
      if (win) win.opener = null;
    } catch (err) {
      const text = getErrorMessage(err, 'We could not save your enquiry. Please try again.');
      setFeedback({ type: 'error', text });
      toast.error(text);
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="dark" id="connect">
      <div className="wrap section contact">
        <div>
          <div className="eyebrow">Let’s start with your business</div>
          <h2>What’s holding<br />your next chapter back?</h2>
          <p>
            Tell us a little about your business and the change you want to make. Prepare an enquiry and share it with Anil Kumar / NextGen on WhatsApp.
          </p>
          <p style={{ fontSize: '13px' }}>
            Advisory · Transformation roadmap · Execution support<br />Fractional CXO · Ongoing retainers
          </p>
        </div>
        <form id="enquiry" onSubmit={handleSubmit}>
          <label htmlFor="name">Your name *</label>
          <input id="name" required placeholder="Your full name" autoComplete="name" maxLength={LIMITS.name} value={values.name} onChange={set('name')} />
          <label htmlFor="business">Business name *</label>
          <input id="business" required placeholder="Your company" autoComplete="organization" maxLength={LIMITS.business} value={values.business} onChange={set('business')} />
          <label htmlFor="priority">What would you like to work on?</label>
          <select id="priority" value={values.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <label htmlFor="challenge">A little more about your challenge</label>
          <textarea id="challenge" placeholder="What would you like to change?" maxLength={LIMITS.challenge} value={values.challenge} onChange={set('challenge')} />
          <button className="button light" type="submit" disabled={loading} aria-busy={loading}>
            {loading ? 'Saving your enquiry…' : 'Prepare WhatsApp enquiry'} <span>↗</span>
          </button>
          <p className="micro">
            Your enquiry details will be securely saved by NextGen to manage and respond to your request. You can also continue to WhatsApp to share your enquiry directly.
          </p>
          <div className={`status${feedback && feedback.type === 'error' ? ' error' : ''}`} id="status" role="status" aria-live="polite">
            {feedback && feedback.text}
            {whatsAppUrl && (
              <>
                {' '}
                <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer">Continue to WhatsApp ↗</a>
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
