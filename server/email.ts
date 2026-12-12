import { Resend } from 'resend';

let resendClient: Resend | null = null;

export function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export const EMAIL_CONFIG = {
  get from() {
    return process.env.RESEND_FROM_EMAIL || 'Signature Turkey Tours <onboarding@resend.dev>';
  },
  get adminEmail() {
    return process.env.ADMIN_NOTIFICATION_EMAIL || process.env.RESEND_TO_EMAIL || 'tolgakinas@gmail.com';
  },
  isConfigured() {
    return Boolean(process.env.RESEND_API_KEY);
  }
};

/**
 * 1. Booking Inquiry Confirmation Email (sent to Guest)
 */
export function buildGuestInquiryEmail(data: {
  fullName: string;
  inquiryId: string;
  tourName: string;
  travelDate?: string;
  durationDays?: number;
  travelersCount?: number;
  accommodationTier?: string;
  specialRequests?: string;
  balloonAddon?: boolean;
  bosphorusYachtAddon?: boolean;
}) {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Turkey Journey Inquiry</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0c0a09; color: #f5f5f4; margin: 0; padding: 20px 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #1c1917; border: 1px solid #44403c; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1c1917 0%, #292524 100%); border-bottom: 2px solid #d97706; padding: 32px 24px; text-align: center; }
    .gold-title { color: #f59e0b; font-size: 22px; font-weight: 700; letter-spacing: 1px; margin: 0 0 6px 0; text-transform: uppercase; }
    .subtitle { color: #a8a29e; font-size: 13px; margin: 0; }
    .content { padding: 32px 24px; font-size: 15px; line-height: 1.6; color: #e7e5e4; }
    .lead-box { background-color: #292524; border: 1px solid #57534e; border-radius: 12px; padding: 20px; margin: 24px 0; }
    .spec-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #44403c; font-size: 14px; }
    .spec-row:last-child { border-bottom: none; }
    .spec-label { color: #a8a29e; }
    .spec-value { font-weight: 600; color: #fbbf24; text-align: right; }
    .badge { display: inline-block; background-color: #78350f; color: #fef3c7; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: bold; }
    .btn { display: inline-block; background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: bold; font-size: 15px; margin: 16px 0; text-align: center; }
    .btn-wa { display: inline-block; background-color: #059669; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; font-size: 14px; margin-top: 10px; }
    .footer { background-color: #0c0a09; padding: 24px; text-align: center; font-size: 12px; color: #78716c; border-top: 1px solid #292524; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: inline-block; background-color: #ffffff; padding: 8px 18px; border-radius: 10px; margin-bottom: 12px;">
        <img src="https://signatureturkeytours.com/assets/aistudio/Signature_Turkey_Tours_logo_c030145f.png" alt="Signature Turkey Tours" style="height: 88px; width: auto; display: block;" />
      </div>
      <h1 class="gold-title">Signature Turkey Tours</h1>
      <p class="subtitle">Bespoke Private Journeys & VIP Experiences</p>
    </div>

    <div class="content">
      <p>Dear <strong>${data.fullName}</strong>,</p>
      
      <p>Thank you for trusting <strong>Signature Turkey Tours</strong> with your upcoming travel to Türkiye. We have received your bespoke journey inquiry and our Senior Travel Specialists are already preparing your customized proposal.</p>

      <div class="lead-box">
        <div style="text-align: center; margin-bottom: 14px;">
          <span class="badge">Inquiry Reference: #${data.inquiryId}</span>
        </div>
        
        <div class="spec-row">
          <span class="spec-label">Requested Tour:</span>
          <span class="spec-value">${data.tourName}</span>
        </div>
        ${data.travelDate ? `
        <div class="spec-row">
          <span class="spec-label">Estimated Date:</span>
          <span class="spec-value">${data.travelDate} ${data.durationDays ? `(${data.durationDays} Days)` : ''}</span>
        </div>` : ''}
        ${data.travelersCount ? `
        <div class="spec-row">
          <span class="spec-label">Travelers:</span>
          <span class="spec-value">${data.travelersCount} Guests</span>
        </div>` : ''}
        ${data.accommodationTier ? `
        <div class="spec-row">
          <span class="spec-label">Accommodation Tier:</span>
          <span class="spec-value" style="text-transform: capitalize;">${data.accommodationTier}</span>
        </div>` : ''}
        ${data.balloonAddon ? `
        <div class="spec-row">
          <span class="spec-label">Cappadocia Balloon:</span>
          <span class="spec-value">✓ VIP Flight Included</span>
        </div>` : ''}
        ${data.bosphorusYachtAddon ? `
        <div class="spec-row">
          <span class="spec-label">Bosphorus Cruise:</span>
          <span class="spec-value">✓ Private Yacht Included</span>
        </div>` : ''}
      </div>

      ${data.specialRequests ? `
      <div style="background-color: #292524; border-left: 3px solid #d97706; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; color: #d6d3d1;">
        <strong>Your Special Notes:</strong> "${data.specialRequests}"
      </div>` : ''}

      <h3 style="color: #fbbf24; font-size: 16px; margin-top: 24px; margin-bottom: 8px;">What Happens Next?</h3>
      <ul style="padding-left: 20px; color: #d6d3d1; font-size: 14px;">
        <li>A dedicated Travel Specialist is reviewing your dates and VIP logistics.</li>
        <li>You will receive a day-by-day itemized itinerary and proposal within <strong>2 hours</strong>.</li>
        <li>We coordinate all domestic flights, private Mercedes transfers, and top historian guides.</li>
      </ul>

      <div style="text-align: center; margin: 28px 0 10px 0;">
        <a href="https://wa.me/905448362845?text=Hello%20Signature%20Turkey%20Tours,%20I%20am%20inquiring%20about%20reference%20%23${data.inquiryId}" class="btn-wa" target="_blank">
          💬 Connect on WhatsApp Concierge (+90 544 836 28 45)
        </a>
      </div>
    </div>

    <div class="footer">
      <p style="margin: 0 0 6px 0;"><strong>Signature Turkey Tours</strong> &bull; TÜRSAB License No: 15764-A</p>
      <p style="margin: 0 0 6px 0;">Sultanahmet & Nişantaşı, Istanbul &bull; Göreme, Cappadocia</p>
      <p style="margin: 0;">24/7 VIP Travel Desk &bull; info@signatureturkeytours.com</p>
    </div>
  </div>
</body>
</html>
  `;
  return {
    subject: `✨ Your Bespoke Turkey Journey Request [#${data.inquiryId}] – Signature Turkey Tours`,
    html,
  };
}

/**
 * 2. Admin / Specialist Notification Email (alerting the operations team)
 */
export function buildAdminLeadAlertEmail(data: {
  fullName: string;
  email: string;
  phoneOrWhatsApp?: string;
  country?: string;
  inquiryId: string;
  tourName: string;
  travelDate?: string;
  durationDays?: number;
  travelersCount?: number;
  accommodationTier?: string;
  estimatedBudgetPerPerson?: number;
  specialRequests?: string;
}) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .alert-header { background: #0f172a; color: #ffffff; padding: 16px; border-radius: 8px; margin-bottom: 20px; }
    .badge { background: #d97706; color: #ffffff; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
    .field-group { margin-bottom: 12px; }
    .field-label { font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase; }
    .field-value { font-size: 15px; font-weight: 600; color: #0f172a; }
  </style>
</head>
<body>
  <div class="card">
    <div class="alert-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0; font-size: 18px;">🚨 New VIP Booking Inquiry</h2>
        <span class="badge">#${data.inquiryId}</span>
      </div>
      <p style="margin: 4px 0 0 0; font-size: 12px; color: #cbd5e1;">Received from online booking portal</p>
    </div>

    <div class="field-group">
      <div class="field-label">Guest Full Name</div>
      <div class="field-value">${data.fullName} (${data.country || 'International'})</div>
    </div>

    <div class="field-group">
      <div class="field-label">Contact Details</div>
      <div class="field-value">
        <a href="mailto:${data.email}">${data.email}</a> | 
        <a href="https://wa.me/${data.phoneOrWhatsApp?.replace(/[^0-9]/g, '')}">${data.phoneOrWhatsApp || 'No phone'}</a>
      </div>
    </div>

    <div class="field-group">
      <div class="field-label">Tour & Duration</div>
      <div class="field-value">${data.tourName} (${data.durationDays || 7} Days)</div>
    </div>

    <div class="field-group">
      <div class="field-label">Travel Date & Party</div>
      <div class="field-value">${data.travelDate || 'Flexible'} &bull; ${data.travelersCount || 2} Pax (${data.accommodationTier || 'Luxury'})</div>
    </div>

    ${data.estimatedBudgetPerPerson ? `
    <div class="field-group">
      <div class="field-label">Estimated Budget / Person</div>
      <div class="field-value" style="color: #059669;">$${data.estimatedBudgetPerPerson.toLocaleString()} USD</div>
    </div>` : ''}

    ${data.specialRequests ? `
    <div class="field-group" style="background: #fffbeb; padding: 12px; border-radius: 8px; border: 1px solid #fef3c7;">
      <div class="field-label" style="color: #92400e;">Special Requests / Notes</div>
      <div style="font-size: 13px; color: #78350f; margin-top: 4px;">"${data.specialRequests}"</div>
    </div>` : ''}

    <div style="margin-top: 24px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px;">
      <a href="https://signatureturkeytours.com/admin" style="background: #0f172a; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; font-size: 13px; display: inline-block;">
        Open Admin Portal & Respond
      </a>
    </div>
  </div>
</body>
</html>
  `;
  return {
    subject: `🚨 New VIP Lead: ${data.fullName} (${data.country || 'Guest'}) – #${data.inquiryId}`,
    html,
  };
}

/**
 * 3. Formal Quotation & Itinerary Dispatch Email (Admin to Guest)
 */
export function buildFormalQuotationEmail(data: {
  guestName: string;
  inquiryId: string;
  tourName: string;
  travelDate?: string;
  durationDays?: number;
  travelersCount?: number;
  accommodationTier?: string;
  totalQuoteUSD: number;
  depositRequiredUSD?: number;
  assignedAgent?: string;
  customNotes?: string;
}) {
  const deposit = data.depositRequiredUSD || Math.round(data.totalQuoteUSD * 0.3);
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0c0a09; color: #f5f5f4; margin: 0; padding: 24px 0; }
    .container { max-width: 620px; margin: 0 auto; background-color: #1c1917; border: 1px solid #44403c; border-radius: 16px; overflow: hidden; }
    .header { background: #1c1917; border-bottom: 2px solid #d97706; padding: 32px 24px; text-align: center; }
    .content { padding: 32px 24px; font-size: 15px; color: #e7e5e4; line-height: 1.6; }
    .price-box { background: linear-gradient(135deg, #292524 0%, #1c1917 100%); border: 1px solid #d97706; border-radius: 14px; padding: 24px; text-align: center; margin: 24px 0; }
    .price-val { font-size: 32px; font-weight: 800; color: #fbbf24; }
    .btn { display: inline-block; background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: bold; font-size: 15px; margin: 12px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: inline-block; background-color: #ffffff; padding: 8px 18px; border-radius: 10px; margin-bottom: 10px;">
        <img src="https://signatureturkeytours.com/assets/aistudio/Signature_Turkey_Tours_logo_c030145f.png" alt="Signature Turkey Tours" style="height: 84px; width: auto; display: block;" />
      </div>
      <h1 style="color: #f59e0b; margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 1px;">Signature Turkey Tours</h1>
      <p style="color: #a8a29e; margin: 4px 0 0 0; font-size: 13px;">Official Tailored Journey Quotation &bull; #${data.inquiryId}</p>
    </div>

    <div class="content">
      <p>Dear <strong>${data.guestName}</strong>,</p>
      
      <p>We are delighted to present your bespoke proposal for <strong>${data.tourName}</strong>. Every detail has been curated by our private travel specialists to ensure absolute comfort, historic depth, and flawless logistics.</p>

      <div class="price-box">
        <div style="color: #a8a29e; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Total Private Journey Quotation</div>
        <div class="price-val">$${data.totalQuoteUSD.toLocaleString()} USD</div>
        <div style="color: #78716c; font-size: 13px; margin-top: 4px;">Includes all private guiding, VIP chauffeured Sprinter, 5★ luxury stays, and museum entries for ${data.travelersCount || 2} guests.</div>
        <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid #44403c; font-size: 13px; color: #cbd5e1;">
          Initial 30% Deposit to Secure Dates: <strong style="color: #34d399;">$${deposit.toLocaleString()} USD</strong>
        </div>
      </div>

      ${data.customNotes ? `
      <div style="background-color: #292524; border-radius: 10px; padding: 16px; margin-bottom: 20px; font-size: 13px; color: #d6d3d1;">
        <strong style="color: #fbbf24;">Specialist Notes:</strong><br/>
        ${data.customNotes}
      </div>` : ''}

      <div style="background-color: #292524; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <h4 style="color: #fbbf24; margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase;">Included In Your Signature Journey:</h4>
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #d6d3d1; line-height: 1.8;">
          <li>Exclusive Mercedes-Benz VIP Sprinter with private professional chauffeur throughout.</li>
          <li>Top-tier Ministry-licensed English Historian Private Guide.</li>
          <li>Handpicked 5-Star Luxury &amp; Historic Cave/Bosphorus Boutique Accommodations.</li>
          <li>Skip-the-line VIP entry passes for all historical sites &amp; museums.</li>
          <li>24/7 Dedicated Concierge &amp; Operations Support throughout Türkiye.</li>
        </ul>
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <a href="https://wa.me/905448362845?text=Hello%20${encodeURIComponent(data.assignedAgent || 'Specialist')},%20I%20received%20quote%20%23${data.inquiryId}%20for%20$${data.totalQuoteUSD}%20and%20would%20like%20to%20proceed." class="btn" target="_blank">
          💬 Confirm &amp; Finalize on WhatsApp
        </a>
      </div>

      <p style="font-size: 13px; color: #a8a29e; text-align: center;">
        Prepared by <strong>${data.assignedAgent || 'Aylin Demir (Senior Travel Specialist)'}</strong> &bull; TÜRSAB License: 15764-A
      </p>
    </div>
  </div>
</body>
</html>
  `;
  return {
    subject: `🇹🇷 Your Tailored Itinerary Proposal & Quotation [#${data.inquiryId}] – Signature Turkey Tours`,
    html,
  };
}

/**
 * 4. Lookbook Delivery Email
 */
export function buildLookbookEmail(email: string) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0c0a09; color: #f5f5f4; margin: 0; padding: 20px 0; }
    .container { max-width: 580px; margin: 0 auto; background: #1c1917; border: 1px solid #44403c; border-radius: 16px; overflow: hidden; }
    .header { padding: 32px 24px; text-align: center; border-bottom: 2px solid #d97706; }
    .content { padding: 28px 24px; font-size: 14px; line-height: 1.6; color: #e7e5e4; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: inline-block; background-color: #ffffff; padding: 8px 18px; border-radius: 10px; margin-bottom: 10px;">
        <img src="https://signatureturkeytours.com/assets/aistudio/Signature_Turkey_Tours_logo_c030145f.png" alt="Signature Turkey Tours" style="height: 84px; width: auto; display: block;" />
      </div>
      <h1 style="color: #f59e0b; font-size: 20px; text-transform: uppercase; margin: 0;">2026 Turkey Private Travel Lookbook</h1>
      <p style="color: #a8a29e; font-size: 12px; margin: 4px 0 0 0;">Signature Turkey Tours &bull; TÜRSAB #15764-A</p>
    </div>
    <div class="content">
      <p>Thank you for requesting our <strong>2026 Turkey Private Travel Lookbook</strong>.</p>
      <p>Inside, you will discover hand-curated routes through Istanbul, Cappadocia's lunar valleys, ancient Ephesus, and the Turquoise Coast gulet waters.</p>
      <div style="text-align: center; margin: 24px 0;">
        <a href="https://signatureturkeytours.com" style="display: inline-block; background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
          Explore Signature Itineraries
        </a>
      </div>
      <p style="font-size: 12px; color: #78716c; text-align: center;">Need custom itinerary curation? WhatsApp our 24/7 concierge at +90 544 836 28 45.</p>
    </div>
  </div>
</body>
</html>
  `;
  return {
    subject: `📖 Complimentary 2026 Turkey Private Travel Lookbook – Signature Turkey Tours`,
    html,
  };
}

/**
 * 5. Test Email to verify Resend setup
 */
export function buildTestEmail(recipient: string) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; }
    .box { max-width: 520px; margin: 0 auto; background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 24px; }
  </style>
</head>
<body>
  <div class="box">
    <div style="color: #38bdf8; font-size: 24px; margin-bottom: 8px;">🚀</div>
    <h2 style="color: #38bdf8; margin: 0 0 8px 0;">Resend Email Integration Active!</h2>
    <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6;">
      This test message confirms that your <strong>Resend API</strong> connection for <strong>Signature Turkey Tours</strong> is working successfully.
    </p>
    <div style="background: #0f172a; padding: 12px; border-radius: 8px; font-size: 12px; font-family: monospace; color: #94a3b8; margin: 16px 0;">
      <div>Status: 200 OK</div>
      <div>Recipient: ${recipient}</div>
      <div>Timestamp: ${new Date().toISOString()}</div>
      <div>Sender: ${EMAIL_CONFIG.from}</div>
    </div>
    <p style="font-size: 12px; color: #64748b; margin: 0;">
      All client inquiries and admin booking proposals will now dispatch cleanly via Resend.
    </p>
  </div>
</body>
</html>
  `;
  return {
    subject: `✅ Resend Connection Verified – Signature Turkey Tours`,
    html,
  };
}
