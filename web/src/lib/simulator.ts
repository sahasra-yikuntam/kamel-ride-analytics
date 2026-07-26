import { KamelAnalytics } from "../sdk/track";
import { API_BASE_URL } from "./api";

const ZONES = ["Downtown", "Al Waha", "Marina", "Old Souq", "Airport", "Riverside"];
const CANCEL_REASONS = ["rider_cancelled", "driver_unavailable", "eta_too_long"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Simulates concurrent riders and drivers by running independent "trip"
 * lifecycles, each on its own KamelAnalytics instance (so each gets its own
 * sessionId, matching how separate app installs would behave).
 */
export class TrafficSimulator {
  private running = false;
  private activeTrips = 0;

  get isRunning() {
    return this.running;
  }

  start(tripsPerMinute = 12) {
    if (this.running) return;
    this.running = true;
    this.loop(tripsPerMinute);
  }

  stop() {
    this.running = false;
  }

  private async loop(tripsPerMinute: number) {
    const gapMs = 60_000 / tripsPerMinute;
    while (this.running) {
      this.runTrip();
      await wait(gapMs * (0.5 + Math.random()));
    }
  }

  private async runTrip() {
    this.activeTrips += 1;
    const analytics = new KamelAnalytics({ endpoint: API_BASE_URL, batchSize: 1, flushIntervalMs: 500 });
    const driverId = `driver_${Math.floor(Math.random() * 40)}`;
    const riderId = `rider_${Math.floor(Math.random() * 400)}`;
    const pickupZone = pick(ZONES);
    const dropoffZone = pick(ZONES.filter((z) => z !== pickupZone));

    try {
      analytics.identify(riderId);
      analytics.track("driver_online", { driverId });
      await wait(200 + Math.random() * 500);

      analytics.track("ride_requested", { pickupZone, dropoffZone, riderId });
      await wait(400 + Math.random() * 1200);

      // ~8% of requests never get accepted (no drivers nearby).
      if (Math.random() < 0.08) {
        analytics.track("ride_cancelled", { reason: "no_drivers_available", pickupZone });
        return;
      }

      analytics.track("ride_accepted", { driverId, etaMinutes: 2 + Math.floor(Math.random() * 8) });
      await wait(500 + Math.random() * 1000);

      // ~10% cancel between accept and start.
      if (Math.random() < 0.1) {
        analytics.track("ride_cancelled", { reason: pick(CANCEL_REASONS), driverId });
        return;
      }

      analytics.track("ride_started", { driverId, pickupZone });
      await wait(600 + Math.random() * 1400);

      const fare = Math.round((8 + Math.random() * 42) * 100) / 100;
      analytics.track("ride_completed", { driverId, dropoffZone, fareUsd: fare, distanceKm: Math.round(Math.random() * 18 * 10) / 10 });
      await wait(150 + Math.random() * 350);

      analytics.track("payment_completed", { amountUsd: fare, method: pick(["card", "wallet", "cash"]) });
    } finally {
      await analytics.flush();
      analytics.destroy();
      this.activeTrips -= 1;
    }
  }
}

export const simulator = new TrafficSimulator();
