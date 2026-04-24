export const MOCK_PLAYBOOK = {
  facility: {
    name: "Mercy Oklahoma City",
    department: "Sterile Processing Department",
    location: "Oklahoma City, OK",
    bedCount: 450,
    manager: "Sarah Johnson",
    email: "sjohnson@mercy.org",
    createdDate: "2026-04-24",
  },
  orgStructure: {
    shifts: [
      {
        name: "Day",
        roles: [
          { title: "Decon Tech", count: 4, notes: "" },
          { title: "Assembly Tech", count: 6, notes: "" },
          { title: "Sterilizer Operator", count: 2, notes: "" },
          { title: "Charge Supervisor", count: 1, notes: "" },
        ],
      },
      {
        name: "Evening",
        roles: [
          { title: "Decon Tech", count: 3, notes: "" },
          { title: "Assembly Tech", count: 4, notes: "" },
          { title: "Sterilizer Operator", count: 1, notes: "" },
        ],
      },
      {
        name: "Night",
        roles: [
          { title: "Decon Tech", count: 2, notes: "" },
          { title: "Assembly Tech", count: 2, notes: "" },
        ],
      },
    ],
    totalFTE: 25,
  },
  zones: [
    {
      name: "Decontamination",
      equipment: [
        { type: "Washer-Disinfector", count: 2, model: "Getinge X-ray" },
        { type: "Ultrasonic", count: 1, model: "L&R Quantrex" },
        { type: "Manual Soak Tank", count: 3, model: "" },
      ],
    },
    {
      name: "Assembly",
      equipment: [
        { type: "Work Station", count: 10, model: "Standard table" },
        { type: "Inspection Station", count: 2, model: "LED Magnifier" },
        { type: "Storage Cabinet", count: 4, model: "" },
      ],
    },
    {
      name: "Sterilization",
      equipment: [
        { type: "Steam Autoclave", count: 2, model: "Steris Amsco V-PRO" },
        { type: "Low-Temp Sterilizer", count: 1, model: "ASP STERRAD 100NX" },
      ],
    },
    {
      name: "Storage",
      equipment: [
        { type: "Shelving Unit", count: 12, model: "" },
        { type: "Climate Control", count: 1, model: "HVAC Zone 3" },
      ],
    },
  ],
  workflows: [
    {
      name: "Routine Instrument Reprocessing",
      description:
        "1. Receive soiled instruments at decon window\n2. Sort by tray and priority (routine vs. STAT)\n3. Load washers per load chart\n4. Post-wash inspection at inspection station\n5. Assemble trays per count sheets\n6. Load sterilizer per load config\n7. Release and transport to OR storage",
    },
    {
      name: "Emergency/Expedited Cases",
      description:
        "1. OR calls STAT request to SPD charge\n2. Charge notifies decon team to pull instrument set\n3. Manual clean if washer unavailable (ultrasonic + manual)\n4. Assembly expedited with charge supervisor verification\n5. Flash sterilize if needed (document per policy)\n6. Hand-deliver to OR scrub tech",
    },
    {
      name: "Equipment Malfunction Response",
      description:
        "1. Staff reports malfunction to charge\n2. Charge notifies facilities/biomed immediately\n3. Switch load to backup washer/autoclave\n4. Document downtime in equipment log\n5. Notify OR of potential delays >30 min\n6. Escalate to manager if repair >2 hours",
    },
    {
      name: "Quality Assurance / Audit",
      description:
        "Daily: Bowie-Dick test (first cycle), BI testing every load, chemical indicator check\nWeekly: Count sheet audit, equipment maintenance log review\nMonthly: Competency spot-checks, compliance report to director",
    },
    {
      name: "Staffing Contingencies",
      description:
        "1. Call-out: Charge contacts float pool first, then PRN list\n2. Cross-training matrix maintained for all SPD roles\n3. If <50% staffed: notify OR director and nursing supervisor\n4. Agency staff require 30-min orientation before independent work",
    },
  ],
  benchmarks: {
    decon: { loadsPerHour: 15, cycleTime_minutes: 45 },
    assembly: { traysPerHourPerPerson: 6, inspectionTimePerTray_minutes: 20 },
    sterilization: { loadsPerHourPerAutoclave: 8, cycleTime_minutes: 45 },
    costPerCase: { labor: 32, materials: 8, utilities: 2 },
  },
};

export const MOCK_LIVE_DATA = {
  date: "2026-04-24",
  shift: "Day",
  shiftStart: "07:00",
  shiftEnd: "15:30",
  staffing: {
    "Decon Tech":        { scheduled: 4, clocked_in: 4 },
    "Assembly Tech":     { scheduled: 6, clocked_in: 5 },
    "Sterilizer Op":     { scheduled: 2, clocked_in: 2 },
    "Charge Supervisor": { scheduled: 1, clocked_in: 1 },
  },
  throughput: {
    decon:         { current: 14, target: 15, unit: "loads/hr", timestamp: "10:35" },
    assembly:      { current: 18, target: 20, unit: "trays/hr", timestamp: "10:35" },
    sterilization: { current: 8,  target: 8,  unit: "loads/hr", timestamp: "10:35" },
  },
  equipment: {
    decon:         { active: 2, total: 3 },
    assembly:      { active: 8, total: 10 },
    sterilization: { active: 2, total: 3 },
  },
  costPerCase: {
    current: 42,
    target: 40,
    history: [
      { date: "04-01", value: 39 },
      { date: "04-03", value: 40 },
      { date: "04-07", value: 41 },
      { date: "04-10", value: 43 },
      { date: "04-14", value: 42 },
      { date: "04-17", value: 44 },
      { date: "04-21", value: 41 },
      { date: "04-24", value: 42 },
    ],
  },
  hourlyTimeline: [
    { hour: "7–8 AM",   deconRate: 10, assemblyTPH: 14, backlog: 280, notes: "Shift start" },
    { hour: "8–9 AM",   deconRate: 12, assemblyTPH: 16, backlog: 256, notes: "" },
    { hour: "9–10 AM",  deconRate: 15, assemblyTPH: 18, backlog: 220, notes: "" },
    { hour: "10–11 AM", deconRate: 14, assemblyTPH: 18, backlog: 198, notes: "1 tech on break" },
  ],
};

export const HSPA_DEFAULTS = {
  decon: { loadsPerHour: 15, cycleTime_minutes: 45 },
  assembly: { traysPerHourPerPerson: 6, inspectionTimePerTray_minutes: 20 },
  sterilization: { loadsPerHourPerAutoclave: 8, cycleTime_minutes: 45 },
  costPerCase: { labor: 32, materials: 8, utilities: 2 },
};

export const DEFAULT_ZONES = [
  "Decontamination",
  "Assembly",
  "Sterilization",
  "Storage",
  "Point-of-Use",
];

export const DEFAULT_ROLES = [
  "Decon Tech",
  "Assembly Tech",
  "Sterilizer Operator",
  "Charge Supervisor",
  "Instrument Specialist",
  "Lead Technician",
];
