const { PrismaClient } = require("@prisma/client");
const { PrismaLibSql } = require("@prisma/adapter-libsql");
const bcrypt = require("bcryptjs");

const adapter = new PrismaLibSql({ url: "file:dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Delete existing records to prevent duplicates on re-runs
  await prisma.rewardTransaction.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.assignment.deleteMany({});
  await prisma.aIPrediction.deleteMany({});
  await prisma.report.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.workerMetric.deleteMany({});
  await prisma.challenge.deleteMany({});
  await prisma.user.deleteMany({});

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Create Users
  const users = [
    { email: "admin@cleancity.gov", name: "System Admin", role: "ADMIN" },
    { email: "officer@cleancity.gov", name: "Officer Sarah", role: "OFFICER" },
    { email: "worker@cleancity.gov", name: "Sanitation Worker Bob", role: "WORKER" },
    { email: "contractor@cleancity.gov", name: "Contractor CleanCorp", role: "CONTRACTOR" },
    { email: "citizen@cleancity.gov", name: "Citizen Jane", role: "CITIZEN" },
  ];

  const dbUsers = {};

  for (const u of users) {
    const user = await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        passwordHash,
        role: u.role,
      },
    });
    dbUsers[u.role] = user;
    console.log(`Created user: ${user.name} (${user.role})`);

    // Create Profile
    await prisma.profile.create({
      data: {
        userId: user.id,
        phone: "+15550199",
        ecoPoints: u.role === "CITIZEN" ? 250 : 0,
        level: u.role === "CITIZEN" ? 2 : 1,
        streak: u.role === "CITIZEN" ? 3 : 0,
        badges: JSON.stringify(u.role === "CITIZEN" ? ["first_report", "recycler_bronze"] : []),
      },
    });

    // Create Worker Metrics if Worker
    if (u.role === "WORKER") {
      await prisma.workerMetric.create({
        data: {
          workerId: user.id,
          jobsCompleted: 14,
          averageResolutionTime: 2.4,
          rating: 4.8,
        },
      });
    }
  }

  // 2. Create Challenges
  const challenges = [
    {
      title: "First Cleanup",
      description: "Submit your first report and get it resolved.",
      targetPoints: 100,
      status: "ACTIVE",
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Hazardous Hero",
      description: "Report a hazardous or medical waste incident for quick action.",
      targetPoints: 250,
      status: "ACTIVE",
      startDate: new Date(),
      endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Community Champion",
      description: "Accumulate 1000 Eco Points in community cleaning challenges.",
      targetPoints: 500,
      status: "ACTIVE",
      startDate: new Date(),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const c of challenges) {
    const challenge = await prisma.challenge.create({
      data: c,
    });
    console.log(`Created challenge: ${challenge.title}`);
  }

  // 3. Create Sample Reports (to display on Dashboard & Heatmap)
  const sampleReports = [
    {
      title: "Piles of plastic bottles in Central Park",
      description: "Overflown recycle bin and plastic bags strewn across the lawn.",
      category: "PLASTIC",
      status: "SUBMITTED",
      severity: "MEDIUM",
      volume: "MEDIUM",
      latitude: 40.785091,
      longitude: -73.968285,
      address: "Central Park Lawn, New York, NY",
      citizenId: dbUsers["CITIZEN"].id,
    },
    {
      title: "Electronic waste dumping behind mall",
      description: "Old computer monitors and TV screens dumped illegally in the back alley.",
      category: "ELECTRONIC",
      status: "ASSIGNED",
      severity: "HIGH",
      volume: "LARGE",
      latitude: 40.758896,
      longitude: -73.985130,
      address: "Alley behind Times Square Mall, New York, NY",
      citizenId: dbUsers["CITIZEN"].id,
      workerId: dbUsers["WORKER"].id,
    },
    {
      title: "Construction debris blocking sidewalk",
      description: "Concrete slabs and bricks left on the main walking pathway.",
      category: "CONSTRUCTION",
      status: "RESOLVED",
      severity: "HIGH",
      volume: "MASSIVE",
      latitude: 40.748440,
      longitude: -73.985656,
      address: "Near Empire State Building, New York, NY",
      citizenId: dbUsers["CITIZEN"].id,
      workerId: dbUsers["WORKER"].id,
    },
  ];

  for (const r of sampleReports) {
    const report = await prisma.report.create({
      data: r,
    });
    console.log(`Created sample report: ${report.title}`);

    // If report is assigned or resolved, create assignments and logs
    if (r.status === "ASSIGNED" || r.status === "RESOLVED") {
      const assignment = await prisma.assignment.create({
        data: {
          reportId: report.id,
          workerId: dbUsers["WORKER"].id,
          assignedById: dbUsers["OFFICER"].id,
          status: r.status,
          notes: "Priority cleanup requested.",
          scheduledFor: new Date(),
          startedAt: r.status === "RESOLVED" ? new Date(Date.now() - 4 * 3600000) : null,
          completedAt: r.status === "RESOLVED" ? new Date(Date.now() - 1 * 3600000) : null,
          beforeImageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=400&q=80",
          afterImageUrl: r.status === "RESOLVED" ? "https://images.unsplash.com/photo-1532996127001-02cf7f57c062?auto=format&fit=crop&w=400&q=80" : null,
        },
      });

      await prisma.auditLog.create({
        data: {
          reportId: report.id,
          userId: dbUsers["OFFICER"].id,
          action: "ASSIGN_REPORT",
          previousStatus: "SUBMITTED",
          newStatus: "ASSIGNED",
          remarks: "Assigned to worker.",
        },
      });

      if (r.status === "RESOLVED") {
        await prisma.auditLog.create({
          data: {
            reportId: report.id,
            userId: dbUsers["WORKER"].id,
            action: "RESOLVE_REPORT",
            previousStatus: "ASSIGNED",
            newStatus: "RESOLVED",
            remarks: "Dumping site cleaned and debris hauled.",
          },
        });
      }
    }

    // Add AI predictions for reports
    await prisma.aIPrediction.create({
      data: {
        reportId: report.id,
        predictedCategory: r.category,
        categoryConfidence: 0.94,
        predictedSeverity: r.severity,
        severityConfidence: 0.88,
        predictedVolume: r.volume,
        volumeConfidence: 0.82,
        isDuplicate: false,
        isIllegalDumping: r.category === "ELECTRONIC",
        recommendation: `Allocate ${r.volume === "MASSIVE" ? "heavy dump truck" : "standard collection crew"} to ${r.address}.`,
      },
    });
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
