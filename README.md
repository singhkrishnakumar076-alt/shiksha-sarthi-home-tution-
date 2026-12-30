# Shiksha Sarthi Home Tuition

React, Firebase Authentication, Cloud Firestore and Firebase Hosting. No default accounts or sample records. Students register with their own email addresses. The owner role is assigned in the Firebase Console. Passwords are handled by Firebase Authentication and never written to Firestore.

## Connect your project

1. Open https://console.firebase.google.com/ and select your project. Register a Web app in Project settings → General → Your apps.
2. Open Authentication → Sign-in method. Enable Email/Password. Set the minimum password length to 8 or more in the password policy. In Authentication → Settings → Authorized domains include your website domain. Add localhost only if needed for development. Review the verification and password reset templates.
3. Under Firestore Database create the (default) database in production mode. Review firestore.rules. Deploy these rules to a dedicated project or merge them into existing rules first. Deploying rules replaces the project's existing Firestore rules. Do not use test mode.
4. From the extracted project directory use Node 24.12 or newer, npm and the Firebase CLI. Run the following commands after replacing YOUR_PROJECT_ID with the project ID.

    npm ci
    npm run build
    npx firebase-tools login
    npx firebase-tools deploy --only firestore:rules,hosting --project YOUR_PROJECT_ID

The Hosting release serves dist. This assumes the project's default Hosting site is reserved for this website. The site reads the Firebase Web config from /__/firebase/init.json on Firebase Hosting. Confirm the deployed URL and sign up using a real email. Hosting deploys a publicly accessible website. Never put private files in public or dist.

## Other hosting or local development

Create .env.local beside package.json. Set VITE_FIREBASE_CONFIG to the single-line JSON object copied from the Web app settings. Use double-quoted JSON keys and values. Include apiKey, authDomain, projectId and appId. Never include a service account file, private key, account password or admin credentials. Run npm run dev or rebuild with npm run build for another host. Deploy the rules separately. Without configuration the public pages work and credential fields remain disabled.

## Assign the first owner

1. Sign up with the owner's email and verify it. In Firebase Console → Authentication → Users confirm the email and copy that user's UID.
2. In Firestore → Data create the collection owners and a document whose ID is that exact UID. Add a boolean field enabled set to true. Only an authorized console administrator should do this. Never accept an owner role from a registration form.
3. Sign out and use Owner login with that account. To revoke dashboard access set enabled to false. If the owner used student sign-up, their own student profile is hidden from their list.
4. The owner can edit enrolment date, class, fees, paid balance, test score and feedback. Student accounts are keyed by UID in students. Public content is stored in public/site. Use only public HTTPS links for learning resources. No passwords or personal student records should be included in public content.

## Launch checks

Check email delivery and spam folders, verification, login after refresh, password reset, owner assignment, saved fee totals and student access on a second device. Verify permissions with separate accounts before enrolment. Confirm teacher details, permission to share papers and parent contact practices. Never share login credentials. The private Sites preview is separate from Firebase Hosting.
