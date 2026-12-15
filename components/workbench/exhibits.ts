export const exhibits = [
  {
    id: "device",
    number: "01",
    title: "Device",
    signal: "ESP32 / SENSORS",
    description: "An ESP32 reads motor speed and temperature, then sends the measurements over LoRa to a second ESP32.",
    href: "https://github.com/FireFlyDeveloper/Power-Monitoring-Arduino",
  },
  {
    id: "network",
    number: "02",
    title: "Network & backend",
    signal: "LORA / MQTT / POSTGRESQL",
    description: "The receiving ESP32 adds voltage and current readings and publishes over MQTT. A Bun and Hono backend stores the readings in PostgreSQL and streams them to the dashboard.",
    href: "https://github.com/FireFlyDeveloper/Power-Monitoring-Backend",
  },
  {
    id: "dashboard",
    number: "03",
    title: "Dashboard",
    signal: "NEXT.JS / OPENAI",
    description: "The Next.js dashboard shows live and historical energy readings, with AI-powered reports that help explain consumption patterns.",
    href: "https://github.com/FireFlyDeveloper/Power-Monitoring",
  },
] as const;

export type ExhibitId = (typeof exhibits)[number]["id"];
