# **App Name**: Nuvoco Risk Manager

## Core Features:

- Secure Login: Email/Password login using Firebase Auth with forgot password and signup options.
- Job Creation: Logged-in users can create jobs with plant details, job type, FLRA form upload, notes, and attachments.
- Dynamic Assignment: Dropdown menus to assign Manager and Safety Officer, populated dynamically from the Firestore user list.
- Approval Workflow: Managers and Safety Officers can approve or reject jobs with remarks; sends notifications on each action. This feature acts as a tool to ensure only appropriate changes occur.
- Job Execution: Executive adds observations, comments, notices, and uploads images; sends notifications to all participants.
- Job Closure & PDF Report: Executive closes the job, generating a PDF report with details, history, and images, and sends it via push and email.
- Dynamic Dashboard: Dashboard displaying jobs relevant to the logged-in user with filtering options and dynamic action buttons.

## Style Guidelines:

- Primary color: Dark blue (#3F51B5) for a professional and reliable feel.
- Background color: Light gray (#F0F2F5) providing a clean and modern backdrop.
- Accent color: Teal (#009688) for interactive elements and highlights, ensuring visibility and engagement.
- Body and headline font: 'PT Sans' for a modern, readable, and accessible design.
- Material UI icons throughout the app for consistency and clarity.
- Responsive layout adapting to different screen sizes (desktop + mobile).
- Subtle transitions and animations for a smooth user experience.