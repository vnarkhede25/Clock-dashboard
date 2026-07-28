import { useEffect, useMemo, useState } from 'react';

const timeZoneOptions = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Africa/Johannesburg',
];

const initialAlarms = [
  { id: 1, label: 'Morning Briefing', time: '09:00', enabled: true },
  { id: 2, label: 'Design Review', time: '14:30', enabled: true },
];

function getTimeParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const partValue = (type) => Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    hour: partValue('hour'),
    minute: partValue('minute'),
    second: partValue('second'),
  };
}

function formatTime(date, timeZone, { is24Hour, showSeconds }) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !is24Hour,
  });

  return formatter.format(date);
}

function formatDate(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return formatter.format(date);
}

function formatZoneName(zone) {
  return zone.replace(/_/g, ' ');
}

export default function App() {
  const [now, setNow] = useState(new Date());
  const [primaryZone, setPrimaryZone] = useState('Asia/Kolkata');
  const [selectedZones, setSelectedZones] = useState(['America/New_York', 'Europe/London', 'Asia/Tokyo']);
  const [showSeconds, setShowSeconds] = useState(true);
  const [is24Hour, setIs24Hour] = useState(true);
  const [theme, setTheme] = useState('dark');
  const [size, setSize] = useState(1);
  const [isAnimating, setIsAnimating] = useState(true);
  const [zoneInput, setZoneInput] = useState('Europe/Paris');
  const [alarms, setAlarms] = useState(initialAlarms);
  const [newAlarm, setNewAlarm] = useState({ label: '', time: '07:30' });
  const [activeAlarm, setActiveAlarm] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!now) return;

    const currentMinute = now.getHours() * 60 + now.getMinutes();
    const currentSecond = now.getSeconds();

    alarms.forEach((alarm) => {
      if (!alarm.enabled || activeAlarm === alarm.id || currentSecond !== 0) return;

      const [hour, minute] = alarm.time.split(':').map(Number);
      const alarmMinute = hour * 60 + minute;

      if (currentMinute === alarmMinute) {
        setActiveAlarm(alarm.id);
      }
    });
  }, [activeAlarm, alarms, now]);

  const primaryParts = useMemo(() => getTimeParts(now, primaryZone), [now, primaryZone]);
  const primaryTime = useMemo(
    () => formatTime(now, primaryZone, { is24Hour, showSeconds }),
    [now, primaryZone, is24Hour, showSeconds]
  );
  const primaryDate = useMemo(() => formatDate(now, primaryZone), [now, primaryZone]);

  const zoneCards = useMemo(
    () =>
      selectedZones.map((zone) => ({
        zone,
        label: formatZoneName(zone),
        time: formatTime(now, zone, { is24Hour, showSeconds }),
        date: formatDate(now, zone),
      })),
    [now, selectedZones, is24Hour, showSeconds]
  );

  const addZone = (event) => {
    event.preventDefault();
    if (zoneInput && !selectedZones.includes(zoneInput)) {
      setSelectedZones((current) => [...current, zoneInput]);
    }
    setZoneInput('');
  };

  const removeZone = (zone) => {
    setSelectedZones((current) => current.filter((item) => item !== zone));
  };

  const addAlarm = (event) => {
    event.preventDefault();
    if (!newAlarm.label || !newAlarm.time) return;

    setAlarms((current) => [
      ...current,
      { id: Date.now(), label: newAlarm.label, time: newAlarm.time, enabled: true },
    ]);
    setNewAlarm({ label: '', time: '07:30' });
  };

  const toggleAlarm = (id) => {
    setAlarms((current) => current.map((alarm) => (alarm.id === id ? { ...alarm, enabled: !alarm.enabled } : alarm)));
  };

  const deleteAlarm = (id) => {
    setAlarms((current) => current.filter((alarm) => alarm.id !== id));
    if (activeAlarm === id) setActiveAlarm(null);
  };

  const dismissAlarm = () => setActiveAlarm(null);

  const activeAlarmDetails = alarms.find((alarm) => alarm.id === activeAlarm);

  return (
    <div className={`app-shell ${theme}`}>
      <div className="dashboard">
        <header className="hero-header">
          <div>
            <p className="eyebrow">Multi-region world clock</p>
            <h1>Real-time clock dashboard</h1>
          </div>
          <div className="status-pill">Live · {primaryZone}</div>
        </header>

        <section className="hero-card">
          <div className="analog-panel">
            <div className="analog-clock" style={{ '--size': size }}>
              <div className="clock-face">
                <div className="tick tick-1" />
                <div className="tick tick-2" />
                <div className="tick tick-3" />
                <div className="tick tick-4" />
                <div
                  className="hand hour"
                  style={{ transform: `rotate(${(primaryParts.hour % 12) * 30 + primaryParts.minute / 2}deg)` }}
                />
                <div className="hand minute" style={{ transform: `rotate(${primaryParts.minute * 6}deg)` }} />
                <div className="hand second" style={{ transform: `rotate(${primaryParts.second * 6}deg)` }} />
                <div className="center-dot" />
              </div>
            </div>
          </div>

          <div className="hero-info">
            <p className="eyebrow">Primary time zone</p>
            <h2>{formatZoneName(primaryZone)}</h2>
            <div className={`digital-time ${isAnimating ? 'pulse' : ''}`}>{primaryTime}</div>
            <p className="date-line">{primaryDate}</p>

            <div className="control-row">
              <label className="switch-row">
                <input type="checkbox" checked={is24Hour} onChange={() => setIs24Hour((value) => !value)} />
                <span>24-hour mode</span>
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={showSeconds} onChange={() => setShowSeconds((value) => !value)} />
                <span>Show seconds</span>
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={isAnimating} onChange={() => setIsAnimating((value) => !value)} />
                <span>Animate</span>
              </label>
            </div>

            <div className="control-row compact">
              <label className="theme-toggle">
                <span>Theme</span>
                <button type="button" onClick={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}>
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
              </label>
              <label className="slider-row">
                <span>Scale</span>
                <input type="range" min="0.9" max="1.4" step="0.05" value={size} onChange={(event) => setSize(Number(event.target.value))} />
              </label>
            </div>
          </div>
        </section>

        <section className="zone-grid">
          {zoneCards.map((item) => (
            <article className="zone-card" key={item.zone}>
              <div className="zone-card-header">
                <h3>{item.label}</h3>
                <button type="button" onClick={() => setPrimaryZone(item.zone)}>
                  Focus
                </button>
              </div>
              <div className="zone-time">{item.time}</div>
              <p>{item.date}</p>
            </article>
          ))}
        </section>

        <section className="bottom-grid">
          <div className="panel">
            <div className="panel-header">
              <h3>Time zone manager</h3>
            </div>
            <form className="inline-form" onSubmit={addZone}>
              <select value={zoneInput} onChange={(event) => setZoneInput(event.target.value)}>
                {timeZoneOptions.map((zone) => (
                  <option key={zone} value={zone}>
                    {formatZoneName(zone)}
                  </option>
                ))}
              </select>
              <button type="submit">Add zone</button>
            </form>
            <ul className="chip-list">
              {selectedZones.map((zone) => (
                <li key={zone}>
                  <span>{formatZoneName(zone)}</span>
                  <button type="button" onClick={() => removeZone(zone)}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Alarm center</h3>
            </div>
            {activeAlarmDetails ? (
              <div className="alert-banner">
                <strong>Alarm ringing:</strong> {activeAlarmDetails.label} at {activeAlarmDetails.time}
                <button type="button" onClick={dismissAlarm}>
                  Dismiss
                </button>
              </div>
            ) : null}
            <form className="inline-form" onSubmit={addAlarm}>
              <input
                type="text"
                placeholder="Alarm name"
                value={newAlarm.label}
                onChange={(event) => setNewAlarm((value) => ({ ...value, label: event.target.value }))}
              />
              <input
                type="time"
                value={newAlarm.time}
                onChange={(event) => setNewAlarm((value) => ({ ...value, time: event.target.value }))}
              />
              <button type="submit">Save</button>
            </form>
            <ul className="alarm-list">
              {alarms.map((alarm) => (
                <li key={alarm.id}>
                  <div>
                    <strong>{alarm.label}</strong>
                    <p>{alarm.time}</p>
                  </div>
                  <div className="alarm-actions">
                    <button type="button" onClick={() => toggleAlarm(alarm.id)}>
                      {alarm.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button type="button" onClick={() => deleteAlarm(alarm.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
