import cron from 'node-cron';
import { prisma } from '../index.js';

// Ingest National Weather Service (NWS) Active Alerts
const ingestNWSAlerts = async (io) => {
  console.log('[DataIngestion] Fetching active NWS alerts...');
  try {
    const response = await fetch("https://api.weather.gov/alerts/active", {
      headers: { "User-Agent": "Aadhyapath Disaster App" }
    });

    if (!response.ok) {
      console.error('[DataIngestion] NWS API failed:', response.statusText);
      return;
    }

    const data = await response.json();
    const features = data.features || [];
    
    // We only process top 10 to avoid spamming the DB in one go
    const topFeatures = features.slice(0, 10);
    
    let newAlertsCount = 0;

    for (const feature of topFeatures) {
      const properties = feature.properties;
      const severity = properties.severity; // Extreme, Severe, Moderate, Minor, Unknown
      
      // Filter for significant severity if needed
      if (severity === 'Minor' || severity === 'Unknown') continue;

      const hazard = properties.event;
      const message = properties.headline || properties.description;
      const area = properties.areaDesc;
      
      // Check if this alert already exists (by headline/message) to prevent duplicates
      const existing = await prisma.alert.findFirst({
        where: { message: message }
      });

      if (!existing) {
        // Create new alert
        const newAlert = await prisma.alert.create({
          data: {
            hazard: hazard || "Weather Alert",
            severity: severity || "Moderate",
            message: message.substring(0, 500), // Ensure it fits string limit if any
            area: area.substring(0, 255),
            // NWS doesn't always give a single point, but we could extract centroids from geometry
            // For now, leave lat/lng null or default to US center if needed
            state: "USA",
          }
        });

        newAlertsCount++;

        // Emit to socket
        if (io) {
          io.emit('newAlert', newAlert);
        }
      }
    }

    console.log(`[DataIngestion] NWS fetch complete. Added ${newAlertsCount} new alerts.`);
  } catch (error) {
    console.error('[DataIngestion] Error fetching NWS alerts:', error.message);
  }
};

export const startDataIngestion = (io) => {
  console.log('[DataIngestion] Starting cron jobs for automated data ingestion...');

  // Run every 30 minutes
  cron.schedule('*/30 * * * *', () => {
    ingestNWSAlerts(io);
  });

  // Run once immediately on startup
  ingestNWSAlerts(io);
};
