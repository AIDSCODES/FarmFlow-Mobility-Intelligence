/**
 * @file anti_misinformation_shield.js
 * @description Anti-Misinformation & Content Quarantine Shield for Gram-Vision Platform
 * Detects, scores, and automatically quarantines malicious user submissions, fake scheme rumors, or harmful agricultural advice.
 */

import { safeDbQuery } from './fault_tolerance_middleware.js';

// 1. Verified Keyword Blacklists (Scams, Fake Schemes, Toxic Agri Recipes, Phishing)
const BLACKLIST_PATTERNS = [
  { pattern: /PM-Kisan\s+fee|processing\s+fee\s+for\s+PM\s+Kisan|₹\d+\s+fee\s+for\s+scheme/i, tag: 'FLAGGED_UNVERIFIED_SCHEME_RUMOR', penalty: 0.70, factCheck: '⚠️ FACT-CHECK ALERT: Official PM-Kisan Portal (pmkisan.gov.in) never requests processing fees or upfront cash transfers. Scheme registration is 100% FREE.' },
  { pattern: /guaranteed\s+500%|double\s+your\s+money\s+in\s+\d+\s+days|lottery\s+winner|crypto\s+investment/i, tag: 'FLAGGED_FINANCIAL_SCAM', penalty: 0.85, factCheck: '⚠️ FACT-CHECK ALERT: Guaranteed 500% returns or instant money doubling claims are fraudulent financial scams. Report to cybercrime.gov.in.' },
  { pattern: /mix\s+bleach\s+with\s+kerosene|spray\s+diesel\s+on\s+crops|salt\s+water\s+kills\s+all\s+pests|overdose\s+pesticide\s+10x/i, tag: 'FLAGGED_TOXIC_AGRI_ADVICE', penalty: 0.80, factCheck: '⚠️ FACT-CHECK ALERT: ICAR & KVK guidelines strictly prohibit spraying unapproved chemical mixtures (bleach, kerosene, diesel) on food crops. Use ICAR-approved bio-pesticides.' },
  { pattern: /http:\/\/[^\s]+|bit\.ly\/[^\s]+|whatsapp\.me\/[^\s]+|click\s+here\s+to\s+claim\s+subsidy/i, tag: 'FLAGGED_PHISHING_LINK', penalty: 0.65, factCheck: '⚠️ FACT-CHECK ALERT: Unverified shortlinks or external links claiming government subsidy claims are phishing hazards. Only trust official .gov.in domains.' },
  { pattern: /mandi\s+closing\s+permanently|shortage\s+of\s+food\s+panic|hoard\s+grain\s+now|government\s+seizing\s+land/i, tag: 'FLAGGED_PANIC_HOARDING', penalty: 0.75, factCheck: '⚠️ FACT-CHECK ALERT: APMC Mandi closure or grain shortage rumors are false. All government mandis in Kopargaon & Nashik operate as scheduled.' }
];

// 2. Official Whitelist Registries (Verified ICAR, PM-Kisan, APMC Govt Tags)
const WHITELIST_PATTERNS = [
  { pattern: /ICAR-[A-Z0-9-]+|pmkisan\.gov\.in|KVK-SHIRDI|APMC-KOPARGAON-OFFICIAL/i, bonus: 0.30 },
  { pattern: /Trichoderma\s+viride|Pseudomonas\s+fluorescens|Neem\s+Oil\s+10000\s+PPM|Azotobacter/i, bonus: 0.25 },
  { pattern: /MSRTC\s+Cargo\s+Schedule|Gram\s+Panchayat\s+Official\s+Notice/i, bonus: 0.20 }
];

// In-Memory Sender Reputation Store
const senderReputationMap = new Map();

/**
 * Get or initialize Sender Reputation Metadata
 */
export function getSenderReputation(senderId) {
  if (!senderReputationMap.has(senderId)) {
    senderReputationMap.set(senderId, {
      senderId,
      totalSubmissions: 0,
      quarantinedCount: 0,
      approvedCount: 0,
      accountAgeDays: 30, // Default 30 days
      isVerifiedProducer: false,
      reputationScore: 0.80 // Default baseline reputation (0.0 to 1.0)
    });
  }
  return senderReputationMap.get(senderId);
}

/**
 * 1. Trust & Verification Scoring Engine
 */
export function evaluateTrustScore(content = '', senderId = 'USER-GUEST', contentType = 'advisory') {
  const text = (content || '').trim();
  const sender = getSenderReputation(senderId);

  let trustScore = sender.reputationScore;
  const matchedFlags = [];
  let factCheckNotice = null;

  // A. Check Blacklist Patterns
  BLACKLIST_PATTERNS.forEach(b => {
    if (b.pattern.test(text)) {
      matchedFlags.push(b.tag);
      trustScore -= b.penalty;
      if (!factCheckNotice) factCheckNotice = b.factCheck;
    }
  });

  // B. Check Whitelist Patterns
  WHITELIST_PATTERNS.forEach(w => {
    if (w.pattern.test(text)) {
      trustScore += w.bonus;
    }
  });

  // C. Sender Reputation Adjustment
  if (sender.quarantinedCount > 2) {
    trustScore -= 0.25;
    matchedFlags.push('FLAGGED_REPEAT_OFFENDER_SENDER');
  }
  if (sender.isVerifiedProducer) {
    trustScore += 0.15;
  }

  // Normalize Trust Score range (0.00 to 1.00)
  const finalScore = parseFloat(Math.min(1.0, Math.max(0.0, trustScore)).toFixed(2));
  const isApproved = finalScore >= 0.50;

  return {
    content,
    senderId,
    contentType,
    trustScore: finalScore,
    status: isApproved ? 'APPROVED' : 'QUARANTINED',
    matchedFlags: matchedFlags.length > 0 ? matchedFlags : ['VERIFIED_CLEAN'],
    factCheckNotice,
    senderReputationScore: sender.reputationScore,
    evaluatedAt: new Date().toISOString()
  };
}

/**
 * 2. Automated Quarantine Mechanism
 */
export async function processSubmissionWithQuarantine(submissionPayload) {
  const { content, senderId = 'FAR-8821', contentType = 'advisory', title = 'User Advisory Tip' } = submissionPayload;
  
  const evaluation = evaluateTrustScore(content, senderId, contentType);
  const sender = getSenderReputation(senderId);

  sender.totalSubmissions += 1;

  if (evaluation.status === 'APPROVED') {
    sender.approvedCount += 1;
    sender.reputationScore = Math.min(1.0, sender.reputationScore + 0.02);

    const submissionId = 'SUB-' + Math.floor(100000 + Math.random() * 900000);
    const approvedRecord = {
      submissionId,
      title,
      content,
      senderId,
      status: 'APPROVED',
      trustScore: evaluation.trustScore,
      publishedAt: new Date().toISOString()
    };

    const sql = `INSERT INTO approved_advisories (submission_id, sender_id, title, content, trust_score) VALUES ($1, $2, $3, $4, $5)`;
    await safeDbQuery(sql, [submissionId, senderId, title, content, evaluation.trustScore], `approved:${submissionId}`);

    return {
      success: true,
      status: 'APPROVED',
      data: approvedRecord,
      evaluation
    };
  } else {
    // QUARANTINED! Stop publication instantly.
    sender.quarantinedCount += 1;
    sender.reputationScore = Math.max(0.1, sender.reputationScore - 0.20);

    const quarantineId = 'QUAR-' + Math.floor(100000 + Math.random() * 900000);
    const quarantinedRecord = {
      quarantineId,
      title,
      content,
      senderId,
      status: 'QUARANTINED',
      trustScore: evaluation.trustScore,
      warningTags: evaluation.matchedFlags,
      factCheckNotice: evaluation.factCheckNotice,
      quarantinedAt: new Date().toISOString(),
      reviewQueue: 'PENDING_EXPERT_VERIFICATION'
    };

    const sql = `INSERT INTO quarantined_advisories (quarantine_id, sender_id, title, content, trust_score, flags) VALUES ($1, $2, $3, $4, $5, $6)`;
    await safeDbQuery(sql, [quarantineId, senderId, title, content, evaluation.trustScore, JSON.stringify(evaluation.matchedFlags)], `quarantine:${quarantineId}`);

    return {
      success: false,
      status: 'QUARANTINED',
      error: 'Submission quarantined due to low trust score (< 0.50) or policy violation.',
      data: quarantinedRecord,
      evaluation,
      factCheckAlert: evaluation.factCheckNotice
    };
  }
}

/**
 * Express Controller Handlers
 */
export async function handleAdvisorySubmit(req, res) {
  const body = req.body || {};
  if (!body.content) {
    return res.status(400).json({ error: 'Missing content body for advisory submission.' });
  }

  const result = await processSubmissionWithQuarantine(body);
  const httpCode = result.status === 'APPROVED' ? 200 : 422;
  res.status(httpCode).json(result);
}

export async function handleGetQuarantineQueue(req, res) {
  const sql = `SELECT * FROM quarantined_advisories ORDER BY created_at DESC LIMIT 50`;
  const dbRes = await safeDbQuery(sql, [], 'get_quarantine_queue');

  res.json({
    success: true,
    quarantinedItems: dbRes.data || [],
    quarantinePolicy: 'Trust Score Threshold < 0.50 Automatically Quarantined',
    timestamp: new Date().toISOString()
  });
}

export async function handleGetSenderReputation(req, res) {
  const { senderId } = req.params;
  const reputation = getSenderReputation(senderId || 'FAR-8821');
  res.json({ success: true, reputation });
}
