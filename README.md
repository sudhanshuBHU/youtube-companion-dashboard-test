# YouTube Companion Dashboard

A dashboard for managing a single YouTube video's metadata, comments, and related notes. Built with Next.js, MongoDB, and the YouTube Data API v3. It's a tool.

## Philosophy

This project was built with a few core principles in mind:

1.  **Do It Right, Or Don't Do It At All:** The code is clean, typed, and modular. Configuration is separated from logic. Best practices aren't just a suggestion; they are a requirement.
2.  **Server-Centric Logic:** Most of the heavy lifting (API calls to YouTube, database interactions) is done on the server via Next.js API Routes. The client is responsible for rendering the UI and firing off requests. This is more secure and performant.
3.  **Authentication is Hard, So We'll Make It Simple:** YouTube API authentication for write actions (commenting, updating) requires OAuth2. Instead of a complex, multi-user login system, we use a long-lived `refresh_token` for the single user (you) that this dashboard is intended for. This is a standard and robust pattern for backend services acting on a user's behalf.

---

## Screenshots

Here are some example screenshots of the dashboard (see the `public/` directory):

| Dashboard Home |
|:--------------:|
| ![Dashboard Home](public/Screenshot%202025-08-17%20132554.png) |

| YouTube Home |
|:--------------:|
| ![YouTube Home](public/Screenshot%202025-08-17%20132625.png) |

These images provide a quick visual overview of the app's features and UI.

---

## Getting Started

Follow these steps precisely. Do not skip any.

### 1. Prerequisites

-   Node.js (v18.17 or later)
-   `pnpm` (or `npm`/`yarn`)
-   MongoDB Atlas account (or a local MongoDB instance)
-   A YouTube Channel with at least one uploaded video (can be Unlisted)

### 2. Google Cloud & YouTube API Setup

This is the most critical part.

1.  **Create a Google Cloud Project:** Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project.
2.  **Enable the YouTube Data API v3:** In your new project, navigate to "APIs & Services" -> "Library" and search for "YouTube Data API v3". Enable it.
3.  **Create OAuth 2.0 Credentials:**
    -   Go to "APIs & Services" -> "Credentials".
    -   Click "Create Credentials" -> "OAuth client ID".
    -   Select "Web application" for the application type.
    -   Under "Authorized redirect URIs", add `https://developers.google.com/oauthplayground`.
    -   Click "Create". Copy the **Client ID** and **Client Secret**.
4.  **Generate a Refresh Token:**
    -   Go to the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground).
    -   In the top-right settings gear, check "Use your own OAuth credentials" and paste your Client ID and Client Secret.
    -   In the "Select & authorize APIs" step, find "YouTube Data API v3" and select all scopes, especially `https://www.googleapis.com/auth/youtube.force-ssl`.
    -   Click "Authorize APIs". You will be prompted to sign in with the Google account that owns the YouTube channel.
    -   After authorizing, you will be on "Step 2". Click "Exchange authorization code for tokens".
    -   Copy the **Refresh token**. This is the key to the kingdom. Guard it carefully.

### 3. Project Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd youtube-companion-dashboard
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Set up environment variables:**
    -   Copy `.env.local.example` to a new file named `.env.local`.
    -   Fill in all the required values.

    ```env
    # .env.local

    # MongoDB
    MONGODB_URI="your_mongodb_connection_string"

    # YouTube
    # The ID of the unlisted video you want to manage.
    # Go to the video on YouTube, URL is youtube.com/watch?v=VIDEO_ID
    YOUTUBE_VIDEO_ID="YOUR_UNLISTED_VIDEO_ID"

    # Google Cloud Credentials (from Step 2)
    GOOGLE_CLIENT_ID="your_google_client_id"
    GOOGLE_CLIENT_SECRET="your_google_client_secret"
    GOOGLE_REFRESH_TOKEN="your_generated_refresh_token"
    ```

4.  **Run the development server:**
    ```bash
    pnpm dev
    ```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

---

## Database Schema (MongoDB)

All schemas include `createdAt` and `updatedAt` timestamps by default.

### `notes` Collection

Stores private notes for the video.

-   `videoId` (String, required): The YouTube video ID this note is associated with.
-   `text` (String, required): The content of the note.
-   `tags` ([String]): An array of tags for searching/filtering.

### `eventlogs` Collection

Stores a log of all significant events that occur in the application.

-   `event` (String, required): A descriptor for the event (e.g., `VIDEO_DETAILS_FETCH_SUCCESS`).
-   `level` (String, required, enum: `INFO`, `WARNING`, `ERROR`): The severity of the event.
-   `details` (Object): A flexible object containing relevant data about the event.

---

## API Endpoints

All endpoints are defined in `/app/api`.

### Video Management

-   **`GET /api/video`**
    -   Fetches combined data for the `YOUTUBE_VIDEO_ID`. This includes video details from the YouTube API, comments from the YouTube API, and notes from our MongoDB.
    -   This is the primary data-loading endpoint for the dashboard.

-   **`PUT /api/video`**
    -   Updates the video's title and description on YouTube.
    -   **Body:** `{ "title": "New Title", "description": "New Description" }`

-   **`POST /api/video/comment`**
    -   Adds a new top-level comment to the video.
    -   **Body:** `{ "text": "This is a new comment" }`

-   **`POST /api/video/reply`**
    -   Replies to an existing comment.
    -   **Body:** `{ "parentId": "comment_id_to_reply_to", "text": "This is a reply" }`

-   **`DELETE /api/video/comment`**
    -   Deletes a comment.
    -   **Body:** `{ "commentId": "comment_id_to_delete" }`

### Notes Management

-   **`POST /api/notes`**
    -   Creates a new note for the video.
    -   **Body:** `{ "text": "My brilliant video idea.", "tags": ["idea", "editing"] }`

-   **`DELETE /api/notes`**
    -   Deletes a note.
    -   **Body:** `{ "noteId": "mongodb_object_id_of_note" }`