// ============================================================================
// FORM SETTINGS
// ----------------------------------------------------------------------------
// Static sites cannot send email by themselves, so the tip and contact forms
// submit to a free form service that catches the message and forwards it to
// your inbox. We use Web3Forms (web3forms.com), which is free, needs no
// account beyond an email, and gives you a single "access key".
//
// TO TURN ON THE FORMS:
//   1. Go to web3forms.com and enter the email you want tips sent to.
//   2. They email you an access key (a long code). Put it in .env:
//        PUBLIC_WEB3FORMS_KEY=your-access-key-here
//   3. Rebuild. Both forms now deliver to your inbox.
//
// Until you set the key, the forms show a friendly note explaining they are
// not yet connected, instead of pretending to send. Nothing breaks.
//
// PUBLIC_ is required for values used in the browser. A Web3Forms access key
// is designed to be public (it only lets people SEND you messages, not read
// anything), so this is safe.
// ============================================================================

// The official Kilode News address for tips, contact and advertising. It is
// shown on the tip, contact and advertise pages and in the footer. Until a
// Web3Forms key is set, the tip and contact forms open the reader's email app
// with their message addressed here instead.
export const CONTACT_EMAIL = "kilodenews247@gmail.com";

export const WEB3FORMS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY || "";
export const FORMS_READY = Boolean(WEB3FORMS_KEY);
