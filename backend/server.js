
/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import 'dotenv/config';
import express from 'express';
import { GoogleAuth } from 'google-auth-library';
import fetch from 'node-fetch';
import rateLimit from 'express-rate-limit';
import { WebSocketServer, WebSocket } from 'ws';

import { 
  safeDbQuery, 
  faultToleranceHeaderMiddleware, 
  dbPool, 
  EmergencyWalManager, 
  fallbackCache 
} from './fault_tolerance_middleware.js';
import { runWalRecoveryProcess } from './recover_wal.js';
import { handleWhatsAppVoiceBooking, SAMPLE_VOICE_NOTES } from './whatsapp_voice_ai.js';
import { 
  handleCalculateMicroInsurance, 
  handleIssueCropInsurance, 
  handleTriggerParametricPayout 
} from './crop_micro_insurance.js';
import {
  handleMandiPriceOptimizer,
  handleGetAgmarknetPrices
} from './mandi_price_optimizer.js';
import {
  handleCalculateCarbonOffset,
  handleIssueEsgCertificate
} from './transit_carbon_estimator.js';
import {
  handleAdvisorySubmit,
  handleGetQuarantineQueue,
  handleGetSenderReputation
} from './anti_misinformation_shield.js';

const app = express();
app.use(express.json({limit: process?.env?.API_PAYLOAD_MAX_SIZE || "7mb"}));
app.use(faultToleranceHeaderMiddleware);

const PORT = process?.env?.API_BACKEND_PORT || 5000;
const API_BACKEND_HOST = process?.env?.API_BACKEND_HOST || "127.0.0.1";

const GOOGLE_CLOUD_LOCATION = process?.env?.GOOGLE_CLOUD_LOCATION;
const GOOGLE_CLOUD_PROJECT = process?.env?.GOOGLE_CLOUD_PROJECT;
if (!GOOGLE_CLOUD_PROJECT || !GOOGLE_CLOUD_LOCATION) {
  console.error("Error: Environment variables GOOGLE_CLOUD_PROJECT and GOOGLE_CLOUD_LOCATION must be set.");
  process.exit(1);
}
const PROXY_HEADER = process?.env?.PROXY_HEADER;
if (!PROXY_HEADER) {
  console.error("Error: Environment variables PROXY_HEADER must be set.");
  process.exit(1);
}

app.set('trust proxy', 1 /* number of proxies between user and server */);

// IMPORTANT: Vertex AI Studio Rate Limiting
// This rate limiting configuration protects your backend APIs from abuse.
// Removing it exposes your service to DoS attacks and unexpected costs.
const proxyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Set ratelimit window at 15min (in ms)
    max: 100, // Limit each IP to 100 requests per window 
    standardHeaders: true, // Return rate limit info in the "RateLimit-*" headers
    legacyHeaders: false, // no "X-RateLimit-*" headers
    message: {
      error: 'Too many requests',
      message: 'You have exceed the request limit, please try again later.'
    },
});
// Apply the rate limiter to the /api-proxy route before the main proxy logic
app.use('/api-proxy', proxyLimiter);

// In-Memory Storage for Vision Processing Traffic Updates
let latestTrafficStatus = {
  road_congestion_index: 3.8,
  vehicle_counts: { car: 4, truck: 2, bus: 1, motorbike: 3, tractor: 1 },
  average_velocity_px: 14.5,
  timestamp: new Date().toISOString()
};

app.post('/api/traffic-update', (req, res) => {
  const { road_congestion_index, vehicle_counts, average_velocity_px, timestamp } = req.body;
  latestTrafficStatus = {
    road_congestion_index: parseFloat(road_congestion_index) || 1.0,
    vehicle_counts: vehicle_counts || {},
    average_velocity_px: parseFloat(average_velocity_px) || 0.0,
    timestamp: timestamp || new Date().toISOString()
  };
  console.log(`[Vision API Update] Congestion Index: ${latestTrafficStatus.road_congestion_index} | Vehicles:`, latestTrafficStatus.vehicle_counts);
  res.json({ success: true, data: latestTrafficStatus });
});

app.get('/api/traffic-status', (req, res) => {
  res.json(latestTrafficStatus);
});

// In-Memory Storage for Bus Conductor Luggage-Hold PWA Space Estimation
let busLuggageHold = {
  busId: 'MH-15-ST-4821',
  route: 'Kopargaon → Rahata → Sangamner',
  occupancyPercent: 50,
  totalCapacityKg: 500,
  availableCapacityKg: 250,
  conductorName: 'Ramesh Patil (ST Conductor)',
  updatedAt: new Date().toISOString()
};

app.post('/api/bus-luggage-update', (req, res) => {
  const { busId, occupancyPercent, totalCapacityKg, route, conductorName } = req.body;
  const occ = parseInt(occupancyPercent) ?? 50;
  const total = parseInt(totalCapacityKg) || 500;
  const avail = Math.max(0, Math.round(total * (1 - occ / 100)));
  
  busLuggageHold = {
    busId: busId || 'MH-15-ST-4821',
    route: route || 'Kopargaon → Rahata → Sangamner',
    occupancyPercent: occ,
    totalCapacityKg: total,
    availableCapacityKg: avail,
    conductorName: conductorName || 'Ramesh Patil (ST Conductor)',
    updatedAt: new Date().toISOString()
  };

  console.log(`[PWA Conductor Sync] Bus ${busLuggageHold.busId} Occupancy: ${occ}% | Available: ${avail} kg`);
  res.json({ success: true, data: busLuggageHold });
});

app.get('/api/bus-luggage-status', (req, res) => {
  res.json(busLuggageHold);
});

// --- ZERO-DOWNTIME FAULT-TOLERANT DATABASE & TRANSACTION ENDPOINTS ---

/**
 * @route POST /api/resilient-booking
 * @desc Accepts transit booking. Executes via safeDbQuery wrapper.
 *       If primary PostgreSQL DB is wiped/corrupted mid-flight, appends to local WAL log & returns 200 OK.
 */
app.post('/api/resilient-booking', async (req, res) => {
  const { farmerId, farmerName, crop, weightKg, assignedVehicle, fare } = req.body || {};
  const bookingPayload = {
    farmerId: farmerId || 'FAR-8821',
    farmerName: farmerName || 'Ramesh Shinde',
    crop: crop || 'Tomatoes & Vegetables',
    weightKg: parseFloat(weightKg) || 650,
    assignedVehicle: assignedVehicle || 'MH-15-CX-9921',
    fare: parseFloat(fare) || 1420.50,
    timestamp: new Date().toISOString()
  };

  const cacheKey = `booking:${bookingPayload.farmerId}`;
  const sql = `INSERT INTO transit_bookings (farmer_id, crop, weight_kg, vehicle, fare) VALUES ($1, $2, $3, $4, $5)`;

  const queryResult = await safeDbQuery(sql, [bookingPayload], cacheKey);
  res.json(queryResult);
});

/**
 * @route GET /api/resilient-booking/:farmerId
 * @desc Fetches booking details. If primary DB is corrupted, automatically serves from in-memory fallback cache.
 */
app.get('/api/resilient-booking/:farmerId', async (req, res) => {
  const { farmerId } = req.params;
  const cacheKey = `booking:${farmerId}`;
  const sql = `SELECT * FROM transit_bookings WHERE farmer_id = $1`;

  const queryResult = await safeDbQuery(sql, [farmerId], cacheKey);
  res.json(queryResult);
});

/**
 * @route POST /api/simulate-db-corruption
 * @desc Simulates sudden mid-flight DB corruption / storage wipe / connection drop.
 */
app.post('/api/simulate-db-corruption', (req, res) => {
  dbPool.simulateCatastrophicFailure();
  res.json({
    success: true,
    message: "💥 [DATABASE CORRUPTED/WIPED] Primary PostgreSQL DB tables dropped mid-flight!",
    storage_status: "CORRUPTED_WIPED_RECOVERED_LIVE",
    data_source_used: "emergency_wal_logged",
    faultModeActive: true,
    zero_downtime_active: true
  });
});

/**
 * @route POST /api/restore-db
 * @desc Restores primary database connection & triggers WAL replay recovery.
 */
app.post('/api/restore-db', async (req, res) => {
  dbPool.restoreDatabase();
  const pendingLogs = EmergencyWalManager.getPendingLogsCount();
  
  // Trigger DBRE WAL Recovery Agent
  await runWalRecoveryProcess();

  res.json({
    success: true,
    message: `✅ PostgreSQL Primary DB Restored. Replayed ${pendingLogs} pending WAL log transactions!`,
    storage_status: "HEALTHY_PRIMARY_ONLINE",
    data_source_used: "primary_postgresql",
    pending_wal_logs_replayed: pendingLogs,
    wal_archived: true
  });
});

/**
 * @route GET /api/db-survival-health
 * @desc Returns real-time system survival status, DB health, WAL log entry count, and cache stats.
 */
app.get('/api/db-survival-health', (req, res) => {
  const pendingWalLogs = EmergencyWalManager.getPendingLogsCount();
  const isHealthy = !dbPool.isCorruptedOrWiped;

  res.json({
    primary_db_online: isHealthy,
    storage_status: isHealthy ? "HEALTHY_PRIMARY_ONLINE" : "CORRUPTED_WIPED_RECOVERED_LIVE",
    data_fallback_active: !isHealthy,
    data_source_used: isHealthy ? "primary_postgresql" : "memory_cache_fallback",
    pending_emergency_wal_logs: pendingWalLogs,
    wal_file_path: EmergencyWalManager.getWalLogPath(),
    memory_cache_entries: fallbackCache.cache.size,
    zero_downtime_guarantee: "100% SLA ACTIVE",
  });
});

// --- WHATSAPP & VOICE AI ASSISTANT MULTILINGUAL CARGO BOOKING ENDPOINTS ---
app.post('/api/whatsapp-voice-booking', handleWhatsAppVoiceBooking);
app.get('/api/whatsapp-sample-voices', (req, res) => {
  res.json({ success: true, samples: SAMPLE_VOICE_NOTES });
});

// --- AUTOMATED CROP TRANSIT MICRO-INSURANCE ENDPOINTS ---
app.post('/api/calculate-micro-insurance', handleCalculateMicroInsurance);
app.post('/api/issue-crop-insurance-policy', handleIssueCropInsurance);
app.post('/api/trigger-parametric-payout', handleTriggerParametricPayout);

// --- GOVERNMENT APMC MANDI PRICE & TRANSIT OPTIMIZER ENDPOINTS ---
app.post('/api/mandi-price-optimizer', handleMandiPriceOptimizer);
app.get('/api/agmarknet-live-prices', handleGetAgmarknetPrices);

// --- TRANSIT CARBON CREDIT & ESG OFFSET ESTIMATOR ENDPOINTS ---
app.post('/api/calculate-transit-carbon-offset', handleCalculateCarbonOffset);
app.post('/api/issue-esg-carbon-certificate', handleIssueEsgCertificate);

// --- ANTI-MISINFORMATION & CONTENT QUARANTINE SHIELD ENDPOINTS ---
app.post('/api/v1/advisories/submit', handleAdvisorySubmit);
app.get('/api/v1/advisories/quarantine', handleGetQuarantineQueue);
app.get('/api/v1/advisories/reputation/:senderId', handleGetSenderReputation);

const API_CLIENT_MAP = [
 {
    name: "VertexGenAi:generateContent",
    patternForProxy: "https://aiplatform.googleapis.com/{{version}}/publishers/google/models/{{model}}:generateContent",
    getApiEndpoint: (context, params) => {
      return `https://aiplatform.clients6.google.com/${params['version']}/projects/${context.projectId}/locations/${context.region}/publishers/google/models/${params['model']}:generateContent`;
    },
    isStreaming: false,
    transformFn: null,
  },
 {
    name: "VertexGenAi:predict",
    patternForProxy: "https://aiplatform.googleapis.com/{{version}}/publishers/google/models/{{model}}:predict",
    getApiEndpoint: (context, params) => {
      return `https://aiplatform.clients6.google.com/${params['version']}/projects/${context.projectId}/locations/${context.region}/publishers/google/models/${params['model']}:predict`;
    },
    isStreaming: false,
    transformFn: null,
  },
 {
    name: "VertexGenAi:streamGenerateContent",
    patternForProxy: "https://aiplatform.googleapis.com/{{version}}/publishers/google/models/{{model}}:streamGenerateContent",
    getApiEndpoint: (context, params) => {
      return `https://aiplatform.clients6.google.com/${params['version']}/projects/${context.projectId}/locations/${context.region}/publishers/google/models/${params['model']}:streamGenerateContent`;
    },
    isStreaming: true,
    transformFn: (response) => {
        let normalizedResponse = response.trim();
        while (normalizedResponse.startsWith(',') || normalizedResponse.startsWith('[')) {
          normalizedResponse = normalizedResponse.substring(1).trim();
        }
        while (normalizedResponse.endsWith(',') || normalizedResponse.endsWith(']')) {
          normalizedResponse = normalizedResponse.substring(0, normalizedResponse.length - 1).trim();
        }

        if (!normalizedResponse.length) {
          return {result: null, inProgress: false};
        }

        if (!normalizedResponse.endsWith('}')) {
          return {result: normalizedResponse, inProgress: true};
        }

        try {
          const parsedResponse = JSON.parse(`${normalizedResponse}`);
          const transformedResponse = `data: ${JSON.stringify(parsedResponse)}\n\n`;
          return {result: transformedResponse, inProgress: false};
        } catch (error) {
          throw new Error(`Failed to parse response: ${error}.`);
        }
    },
  },
].map((client) => ({ ...client, patternInfo: parsePattern(client.patternForProxy) }));

// IMPORTANT: Vertex AI Studio SSRF Protection
// The set below is the exhaustive allow-list of upstream hostnames this
// proxy may forward authenticated requests to. It is sourced at code
// generation time from the RestApiClient.getAllowedUpstreamHosts() of every
// client embedded in API_CLIENT_MAP. Removing, weakening, or widening this
// check (for example, by adding wildcards or computing entries from request
// data) re-introduces the SSRF vulnerability that allows the deployed
// service account's OAuth access token to be exfiltrated to an
// attacker-controlled host.
const ALLOWED_UPSTREAM_HOSTS = new Set([
  "aiplatform.clients6.google.com",
]);

// Uses Google Application Default Credentials (ADC).
// Users need to run "gcloud auth application-default login" in order to use the proxy.
const auth = new GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/cloud-platform'],
});

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePattern(pattern) {
  const paramRegex = /\{\{(.*?)\}\}/g;
  const params = [];
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = paramRegex.exec(pattern)) !== null) {
    params.push(match[1]);
    const literalPart = pattern.substring(lastIndex, match.index);
    parts.push(escapeRegex(literalPart));
    parts.push(`(?<${match[1]}>[^/]+)`);
    lastIndex = paramRegex.lastIndex;
  }
  parts.push(escapeRegex(pattern.substring(lastIndex)));
  const regexString = parts.join('');

  return {regex: new RegExp(`^${regexString}$`), params};
}

function extractParams(patternInfo, url) {
  const match = url.match(patternInfo.regex);
  if (!match) return null;
  const params = {};
  patternInfo.params.forEach((paramName, index) => {
    params[paramName] = match[index + 1];
  });
  return params;
}

async function getAccessToken(res) {
  try {
    const authClient = await auth.getClient();
    const token = await authClient.getAccessToken();
    return token.token;
  } catch (error) {
    console.error('[Node Proxy] Authentication error:', error);
    if (!res) return null;
    if (error.code === 'ERR_GCLOUD_NOT_LOGGED_IN' || (error.message && error.message.includes('Could not load the default credentials'))) {
      res.status(401).json({
        error: 'Authentication Required',
        message: 'Google Cloud Application Default Credentials not found or invalid. Please run "gcloud auth application-default login" and try again.',
      });
    } else {
      res.status(500).json({ error: `Authentication failed: ${error.message}` });
    }
    return null;
  }
}

function getRequestHeaders(accessToken) {
  return {
    'Authorization': `Bearer ${accessToken}`,
    'X-Goog-User-Project': GOOGLE_CLOUD_PROJECT,
    'Content-Type': 'application/json',
  };
}

// --- Proxy Endpoint ---
app.post('/api-proxy', async (req, res) => {

  // Check for the custom header added by the shim
  if (req.headers['x-app-proxy'] !== PROXY_HEADER) {
    return res.status(403).send('Forbidden: Request must originate from the Vertex App shim.');
  }

  const { originalUrl, method, headers, body } = req.body;
  if (!originalUrl) {
    return res.status(400).send('Bad Request: originalUrl is required.');
  }

  // 1. Find the matching API client
  const apiClient = API_CLIENT_MAP.find(p => {
    // We store extractedParams on req for use later if needed, though getVertexUrl takes it as arg.
    req.extractedParams = extractParams(p.patternInfo, originalUrl);
    return req.extractedParams !== null;
  });

  if (!apiClient) {
    console.error(`[Node Proxy] No API client handler found for URL: ${originalUrl}`);
    return res.status(404).json({ error: `No proxy handler found for URL: ${originalUrl}` });
  }

  const extractedParams = req.extractedParams;
  console.log(`[Node Proxy] Matched API client: ${apiClient.name}`);
  try {
    // 2. Get authenticated access token
    const accessToken = await getAccessToken(res);
    if (!accessToken) return;

    // 3. Construct the full API URL using env-set GOOGLE_CLOUD_PROJECT/LOCATION and extracted params
    const context = {projectId: GOOGLE_CLOUD_PROJECT, region: GOOGLE_CLOUD_LOCATION};
    const apiUrl = apiClient.getApiEndpoint(context, extractedParams);

    // IMPORTANT: Vertex AI Studio SSRF Protection
    // Parse the constructed apiUrl with the standard URL parser (not a
    // regex) and require the resulting hostname to be in the hardcoded
    // ALLOWED_UPSTREAM_HOSTS set. This neutralizes attacks that smuggle a
    // URL-grammar delimiter (e.g. '#') into a pattern parameter to redirect
    // the authenticated upstream request to an attacker-controlled host.
    let parsedApiUrl;
    try {
      parsedApiUrl = new URL(apiUrl);
    } catch (e) {
      console.error(`[Node Proxy] Invalid API URL: ${apiUrl}`);
      return res.status(400).json({ error: 'Invalid API URL.' });
    }
    if (!ALLOWED_UPSTREAM_HOSTS.has(parsedApiUrl.hostname.toLowerCase())) {
      console.error(`[Node Proxy] Upstream host not allowed: ${parsedApiUrl.hostname}`);
      return res.status(400).json({ error: 'Upstream host not allowed.' });
    }
    console.log(`[Node Proxy] Forwarding to Vertex API: ${apiUrl}`);

    // 4. Prepare headers for the API call
    const apiHeaders = getRequestHeaders(accessToken);

    const apiFetchOptions = {
      method: method || 'POST',
      headers: {...apiHeaders, ...headers},
      body: body ? body : undefined,
    };

    // 5. Make the call to the API
    const apiResponse = await fetch(apiUrl, apiFetchOptions);

    // 6. Respond to the client based on stream type
    if (apiClient.isStreaming) {
      console.log(`[Node Proxy] Sending STREAMING response for ${apiClient.name}`);
      // Set headers for a streaming JSON response
      res.writeHead(apiResponse.status, {
        'Content-Type': 'text/event-stream',
        'Transfer-Encoding': 'chunked',
        'Connection': 'keep-alive',
      });
      // Immediately send headers
      res.flushHeaders();

      if (!apiResponse.body) {
        console.error('[Node Proxy] Streaming response has no body.');
        return res.end(JSON.stringify({ error: 'Streaming response body is null' }));
      }

      const decoder = new TextDecoder();
      let deltaChunk = '';
      apiResponse.body.on('data', (encodedChunk) => {
        if (res.writableEnded) return; // Prevent writing after res.end()

        try {
          if (!apiClient.transformFn) {
            res.write(encodedChunk);
          } else {
            const decodedChunk = decoder.decode(encodedChunk, { stream: true });
            deltaChunk = deltaChunk + decodedChunk;

            const {result, inProgress} = apiClient.transformFn(deltaChunk);
            if (result && !inProgress) {
              deltaChunk = '';
              res.write(new TextEncoder().encode(result));
            }
          }
        } catch (error) {
          console.error(`[Node Proxy] Error processing streaming response for ${apiClient.name}`);
          console.error(error);
          deltaChunk = '';
        }
      });

      apiResponse.body.on('end', () => {
        deltaChunk = '';
        console.log(`[Node Proxy] Vertex stream finished and all data processed for ${apiClient.name}`);
        res.end();
      });

      apiResponse.body.on('error', (streamError) => {
        console.error('[Node Proxy] Error from Vertex stream:', streamError);
        if (!res.writableEnded) {
          res.end(JSON.stringify({ proxyError: 'Stream error from Vertex AI', details: streamError.message }));
        }
      });

      res.on('error', (resError) => {
        console.error('[Node Proxy] Error writing to client response:', resError);
        // The source stream might need to be destroyed if an error occurs here.
        if (apiResponse.body && typeof apiResponse.body.destroy === 'function') {
             apiResponse.body.destroy(resError);
        }
      });
    } else {
      // Non-streaming response handling
      console.log(`[Node Proxy] Sending JSON response for ${apiClient.name}`);
      const data = await apiResponse.json();
      res.status(apiResponse.status).json(data);
    }
  } catch (error) {
    console.error(`[Node Proxy] Error proxying request for ${apiClient?.name || 'unknown'}`);
    console.error(error);
    res.status(500).json({ error: error?.message || String(error) });
  }
});

const server = app.listen(PORT, API_BACKEND_HOST, () => {
  console.log(`Vertex AI Backend listening at http://localhost:${PORT}`);
});


const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', async (request, socket, head) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === '/ws-proxy') {
    
    let targetUrl = url.searchParams.get('target');
    if (!targetUrl) {
      console.log('[Node Proxy] Missing target URL');
      socket.destroy();
      return;
    }

    if (targetUrl === 'wss://aiplatform.googleapis.com//ws/google.cloud.aiplatform.v1beta1.LlmBidiService/BidiGenerateContent' ||
        targetUrl === 'wss://aiplatform.googleapis.com/ws/google.cloud.aiplatform.v1beta1.LlmBidiService/BidiGenerateContent') {
      const location = GOOGLE_CLOUD_LOCATION === 'global' ? 'us-central1' : GOOGLE_CLOUD_LOCATION;
      targetUrl = `wss://${location}-aiplatform.googleapis.com/ws/google.cloud.aiplatform.v1beta1.LlmBidiService/BidiGenerateContent`;
    } else {
      console.log('[Node Proxy] Invalid target URL');
      socket.destroy();
      return;
    }

    let accessToken;

    try {
      accessToken = await getAccessToken();
      if (!accessToken) throw new Error('No token');
    } catch (err) {
      console.log('[Node Proxy] Authentication failed');
      socket.destroy();
      return;
    }

    console.log(`[Node Proxy] Initiating upstream connection to: ${targetUrl}`);

    let upstreamWs;

    try {
      upstreamWs = new WebSocket(targetUrl, {
        headers: getRequestHeaders(accessToken)
      });
    } catch (e) {
      console.error('[Node Proxy] Invalid Upstream URL');
      socket.destroy();
      return;
    }

    const initialErrorHandler = (error) => {
      console.error('[Node Proxy] Upstream connection failed:', error);
      upstreamWs.removeEventListener('open', onUpstreamOpen);

      if (socket.writable) {
        socket.write('HTTP/1.1 502 Bad Gateway\r\n\r\n');
        socket.destroy();
      }
    };

    upstreamWs.once('error', initialErrorHandler);

    // 5. Handle Successful Upstream Connection
    const onUpstreamOpen = () => {
      // Remove the "bootstrapping" error handler
      upstreamWs.removeListener('error', initialErrorHandler);

      // Perform the HTTP -> WebSocket upgrade for the Client
      wss.handleUpgrade(request, socket, head, (ws) => {

        upstreamWs.on('message', (data, isBinary) => {
          const logMsg = isBinary ? '<Binary Data>' : data.toString();
          console.log(`[Upstream -> Client] [${new Date().toISOString()}]: ${logMsg}`);

          if (ws.readyState === WebSocket.OPEN) {
            if (data === undefined || data === null) {
              console.warn('[Node Proxy] Attempted to send undefined/null data to client');
              return;
            }
            ws.send(data, { binary: isBinary });
          }
        });

        ws.on('message', (data, isBinary) => {
          const logMsg = isBinary ? '<Binary Data>' : data.toString();

          let dataJson = {};
          try {
            dataJson = JSON.parse(data.toString());
          } catch (error) {
            console.error('[Node Proxy] Failed to parse message from client:', error);
            ws.close(1011, 'Failed to parse message');
          }

          if (dataJson['setup']) {
            dataJson['setup']['model'] = `projects/${GOOGLE_CLOUD_PROJECT}/locations/${GOOGLE_CLOUD_LOCATION}/${dataJson['setup']['model']}`;
          }

          if (upstreamWs.readyState === WebSocket.OPEN) {
            upstreamWs.send(JSON.stringify(dataJson), { binary: false });
          }
        });

        upstreamWs.on('error', (error) => {
          console.error('[Node Proxy] Upstream error:', error);
          ws.close(1011, error.message);
        });

        upstreamWs.on('close', (code, reason) => {
          console.log(`[Node Proxy] Upstream closed: ${code} ${reason}`);
          if (ws.readyState === WebSocket.OPEN) {
            ws.close(code, reason);
          }
        });

        ws.on('error', (error) => {
          console.error('[Node Proxy] Client error:', error);
          upstreamWs.close(1011, error.message);
        });

        ws.on('close', (code, reason) => {
          console.log(`[Node Proxy] Client closed: ${code} ${reason}`);
          if (upstreamWs.readyState === WebSocket.OPEN) {
            upstreamWs.close(1000, reason);
          }
        });

        wss.emit('connection', ws, request);
      });
    };

    upstreamWs.once('open', onUpstreamOpen);

  } else {
    // Path did not match
    socket.destroy();
  }
});


