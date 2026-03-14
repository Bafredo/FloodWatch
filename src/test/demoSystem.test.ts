import { describe, expect, it } from 'vitest';
import { createInitialSnapshot, registerUser, sendManualAlert } from '@/lib/demoSystem';

describe('demoSystem', () => {
  it('creates a seeded snapshot with stations, history, alerts, and users', () => {
    const snapshot = createInitialSnapshot();

    expect(snapshot.stationsData.length).toBeGreaterThan(0);
    expect(Object.keys(snapshot.history)).toHaveLength(snapshot.stationsData.length);
    expect(snapshot.alerts.length).toBeGreaterThan(0);
    expect(snapshot.users.length).toBeGreaterThan(0);
  });

  it('updates users and alerts through the mock workflow helpers', () => {
    const snapshot = createInitialSnapshot();
    const registered = registerUser(snapshot, {
      phone: '+254700000001',
      language: 'en',
      locationLabel: 'Demo Town',
      subscribedStations: [snapshot.stationsData[0].id],
    });

    expect(registered.users[0].phone).toBe('+254700000001');
    expect(registered.users[0].verified).toBe(true);

    const alerted = sendManualAlert(registered, {
      stationId: snapshot.stationsData[0].id,
      riskLevel: 'orange',
      message: 'Manual flood readiness test',
    });

    expect(alerted.alerts[0].message).toBe('Manual flood readiness test');
    expect(alerted.alerts[0].source).toBe('manual');
  });
});
