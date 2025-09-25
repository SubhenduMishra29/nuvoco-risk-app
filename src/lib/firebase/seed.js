const admin = require('firebase-admin');
const path = require('path');

// Construct the absolute path to your service account key file
const serviceAccountPath = path.resolve(process.cwd(), process.env.GOOGLE_APPLICATION_CREDENTIALS);
const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  // Add your databaseURL here if you are using Realtime Database
});

const db = admin.firestore();

// Mock data to seed
const users = [
    { id: 'user-1', name: 'Alice', email: 'alice@example.com', role: 'executive', avatarUrl: '/avatars/01.png' },
    { id: 'user-2', name: 'Bob', email: 'bob@example.com', role: 'manager', avatarUrl: '/avatars/02.png' },
    { id: 'user-3', name: 'Charlie', email: 'charlie@example.com', role: 'safety-officer', avatarUrl: '/avatars/03.png' },
];

const jobs = [
    {
      id: 'job-1',
      plantName: 'Chittor Cement Plant',
      unit: 'Unit-I',
      area: 'Kiln',
      jobType: 'Maintenance',
      jobDescription: 'Kiln Shell Replacement',
      assignedManagerId: 'user-2',
      assignedSafetyOfficerId: 'user-3',
      createdBy: 'user-1',
      status: 'OPEN',
      createdAt: new Date('2023-10-26T10:00:00Z'),
      updatedAt: new Date('2023-10-26T10:00:00Z'),
      workflowHistory: [
        {
          timestamp: new Date('2023-10-26T10:00:00Z'),
          userId: 'user-1',
          userName: 'Alice',
          userRole: 'executive',
          action: 'CREATED',
          remarks: 'Job created.',
        },
      ],
      flraForm: { details: 'Field Level Risk Assessment for kiln shell replacement...' },
      extraNotes: 'Requires special attention to safety protocols.',
    },
    {
      id: 'job-2',
      plantName: 'Ropar Thermal Plant',
      unit: 'Unit-II',
      area: 'Boiler',
      jobType: 'Inspection',
      jobDescription: 'Annual Boiler Inspection',
      assignedManagerId: 'user-2',
      assignedSafetyOfficerId: 'user-3',
      createdBy: 'user-1',
      status: 'IN_PROGRESS',
      createdAt: new Date('2023-10-25T09:00:00Z'),
      updatedAt: new Date('2023-10-27T11:00:00Z'),
      workflowHistory: [
        {
          timestamp: new Date('2023-10-25T09:00:00Z'),
          userId: 'user-1',
          userName: 'Alice',
          userRole: 'executive',
          action: 'CREATED',
          remarks: 'Job created.',
        },
        {
          timestamp: new Date('2023-10-26T14:00:00Z'),
          userId: 'user-2',
          userName: 'Bob',
          userRole: 'manager',
          action: 'APPROVED',
          remarks: 'Looks good to go.',
        },
        {
          timestamp: new Date('2023-10-27T11:00:00Z'),
          userId: 'user-3',
          userName: 'Charlie',
          userRole: 'safety-officer',
          action: 'APPROVED',
          remarks: 'All safety checks passed.',
        },
      ],
      flraForm: { details: 'FLRA for annual boiler inspection...' },
      observations: [
        { text: 'Initial check complete. Area secured.', timestamp: new Date('2023-10-28T10:00:00Z') }
      ]
    },
    {
        id: 'job-3',
        plantName: 'Baddi Grinding Unit',
        unit: 'Mill Section',
        area: 'Ball Mill',
        jobType: 'Repair',
        jobDescription: 'Repair of Ball Mill Gearbox',
        assignedManagerId: 'user-2',
        assignedSafetyOfficerId: 'user-3',
        createdBy: 'user-1',
        status: 'REJECTED',
        createdAt: new Date('2023-10-24T15:00:00Z'),
        updatedAt: new Date('2023-10-25T18:00:00Z'),
        workflowHistory: [
            {
              timestamp: new Date('2023-10-24T15:00:00Z'),
              userId: 'user-1',
              userName: 'Alice',
              userRole: 'executive',
              action: 'CREATED',
              remarks: 'Urgent repair needed.'
            },
            {
              timestamp: new Date('2023-10-25T18:00:00Z'),
              userId: 'user-2',
              userName: 'Bob',
              userRole: 'manager',
              action: 'REJECTED',
              remarks: 'Insufficient details in FLRA. Please provide a more detailed risk assessment.'
            }
        ],
        flraForm: { details: 'Repairing gearbox.' },
    },
    {
        id: 'job-4',
        plantName: 'Mehsana Cement Plant',
        unit: 'Packing Plant',
        area: 'Packing Machine 1',
        jobType: 'Cleaning',
        jobDescription: 'Scheduled Cleaning of Packing Machine',
        assignedManagerId: 'user-2',
        assignedSafetyOfficerId: 'user-3',
        createdBy: 'user-1',
        status: 'CLOSED',
        createdAt: new Date('2023-09-15T11:00:00Z'),
        updatedAt: new Date('2023-09-20T16:00:00Z'),
        pdfUrl: '#',
        workflowHistory: [
            {
                timestamp: new Date('2023-09-15T11:00:00Z'),
                userId: 'user-1',
                userName: 'Alice',
                userRole: 'executive',
                action: 'CREATED',
                remarks: 'Scheduled maintenance.'
            },
            {
                timestamp: new Date('2023-09-16T10:00:00Z'),
                userId: 'user-2',
                userName: 'Bob',
                userRole: 'manager',
                action: 'APPROVED',
                remarks: ''
            },
            {
                timestamp: new Date('2023-09-17T09:30:00Z'),
                userId: 'user-3',
                userName: 'Charlie',
                userRole: 'safety-officer',
                action: 'APPROVED',
                remarks: 'Safety plan is adequate.'
            },
            {
                timestamp: new Date('2023-09-20T16:00:00Z'),
                userId: 'user-1',
                userName: 'Alice',
                userRole: 'executive',
                action: 'CLOSED',
                remarks: 'Job completed successfully and report generated.'
            }
        ],
        flraForm: { details: 'Standard cleaning procedure FLRA.' },
    }
];

async function seedDatabase() {
  console.log('Starting to seed database...');

  // Seed users
  const usersCollection = db.collection('users');
  for (const user of users) {
    await usersCollection.doc(user.id).set(user);
    console.log(`Seeded user: ${user.name}`);
  }

  // Seed jobs
  const jobsCollection = db.collection('jobs');
  for (const job of jobs) {
    await jobsCollection.doc(job.id).set(job);
    console.log(`Seeded job: ${job.jobDescription}`);
  }

  console.log('Database seeding completed!');
  process.exit(0);
}

seedDatabase().catch((error) => {
  console.error('Error seeding database:', error);
  process.exit(1);
});
