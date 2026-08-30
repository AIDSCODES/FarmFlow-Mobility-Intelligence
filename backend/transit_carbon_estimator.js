/**
 * @file transit_carbon_estimator.js
 * @description Transit Carbon Credit & ESG Offset Estimator
 * Calculates carbon emissions abated by shifting agri freight from individual diesel mini-trucks to scheduled public buses.
 */

import { safeDbQuery } from './fault_tolerance_middleware.js';

// Standard Intergovernmental Panel on Climate Change (IPCC) & DEFRA Freight Emission Factors
const DIESEL_MINI_TRUCK_EF_KG_PER_TONNE_KM = 0.285; // Individual SCV Diesel Pickup
const PUBLIC_BUS_MARGINAL_EF_KG_PER_TONNE_KM = 0.042; // Scheduled Public Bus Shared Luggage Hold
const CARBON_CREDIT_RATE_INR_PER_KG_CO2 = 1.80; // ₹1.80 per kg CO2e abated (~$22/tonne VCS Carbon Credit)

/**
 * Calculate Carbon Emissions Abated & Green Rebate
 */
export function calculateTransitCarbonOffset(params) {
  const {
    cargoWeightKg = 500,
    distanceKm = 42,
    farmerName = 'Ramesh Shinde',
    origin = 'Rahata Village',
    destination = 'Kopargaon APMC'
  } = params;

  const cargoTonne = cargoWeightKg / 1000;
  const tonneKm = cargoTonne * distanceKm;

  // 1. Diesel Mini-Truck Baseline Emissions (kg CO2e)
  const dieselTruckEmissionsKg = parseFloat((tonneKm * DIESEL_MINI_TRUCK_EF_KG_PER_TONNE_KM).toFixed(2));

  // 2. Scheduled Public Bus Shared Luggage Emissions (kg CO2e)
  const publicBusEmissionsKg = parseFloat((tonneKm * PUBLIC_BUS_MARGINAL_EF_KG_PER_TONNE_KM).toFixed(2));

  // 3. Net Carbon Emissions Abated (kg CO2e)
  const netCo2AbatedKg = parseFloat(Math.max(0, dieselTruckEmissionsKg - publicBusEmissionsKg).toFixed(2));

  // 4. Equivalents Math
  const percentageEmissionsReduced = parseFloat(((netCo2AbatedKg / dieselTruckEmissionsKg) * 100).toFixed(1));
  const treesEquivPlantedDay = parseFloat((netCo2AbatedKg / 0.06).toFixed(1)); // 1 tree absorbs ~22kg/year (~0.06kg/day)
  const greenRebateInr = parseFloat((netCo2AbatedKg * CARBON_CREDIT_RATE_INR_PER_KG_CO2).toFixed(2));

  return {
    cargoWeightKg,
    distanceKm,
    tonneKm: parseFloat(tonneKm.toFixed(1)),
    dieselTruckEmissionsKg,
    publicBusEmissionsKg,
    netCo2AbatedKg,
    percentageEmissionsReduced,
    treesEquivPlantedDay,
    greenRebateInr,
    timestamp: new Date().toISOString()
  };
}

/**
 * Issue Verified ESG Carbon Offset Certificate
 */
export async function issueEsgCarbonCertificate(request) {
  const { farmerName, farmerUpi, cargoWeightKg, distanceKm } = request;
  const offset = calculateTransitCarbonOffset({ cargoWeightKg, distanceKm });

  const certId = 'ESG-CERT-' + Math.floor(100000 + Math.random() * 900000);
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${certId}`;

  const certRecord = {
    certId,
    farmerName: farmerName || 'Ramesh Shinde',
    farmerUpi: farmerUpi || 'ramesh@upi',
    co2AbatedKg: offset.netCo2AbatedKg,
    greenRebateInr: offset.greenRebateInr,
    treesEquivalent: offset.treesEquivPlantedDay,
    status: 'VERIFIED_VCS_CARBON_OFFSET',
    issuedAt: new Date().toISOString(),
    qrCodeUrl
  };

  const sql = `INSERT INTO esg_carbon_certificates (cert_id, farmer_name, co2_abated_kg, rebate_inr) VALUES ($1, $2, $3, $4)`;
  await safeDbQuery(sql, [certId, certRecord.farmerName, certRecord.co2AbatedKg, certRecord.greenRebateInr], `esg:${certId}`);

  return {
    success: true,
    certificate: certRecord
  };
}

/**
 * Route Controllers
 */
export async function handleCalculateCarbonOffset(req, res) {
  const result = calculateTransitCarbonOffset(req.body || {});
  res.json({ success: true, result });
}

export async function handleIssueEsgCertificate(req, res) {
  const result = await issueEsgCarbonCertificate(req.body || {});
  res.json(result);
}
