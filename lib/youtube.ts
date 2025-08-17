// This is the heart of our YouTube integration.
// It sets up the googleapis client with OAuth2 credentials.
// The refresh token is used to get a new access token automatically when the old one expires.
// This allows our server to make authenticated requests on your behalf indefinitely.

import { google } from 'googleapis';

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
    throw new Error("Missing Google OAuth credentials in .env.local");
}

const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  'https://developers.google.com/oauthplayground' // This must match the redirect URI in your Cloud project
);

oauth2Client.setCredentials({
  refresh_token: GOOGLE_REFRESH_TOKEN,
});

export const youtube = google.youtube({
  version: 'v3',
  auth: oauth2Client,
});