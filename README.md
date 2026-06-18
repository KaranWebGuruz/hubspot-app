# HubSpot App Documentation

## Overview

This application is a Node.js and Express web app that lets a user sign in, connect a HubSpot account, and run bulk record associations inside HubSpot based on matching property values.

It also stores association run history in MongoDB so users can review past runs, inspect results, and filter reports by date or name.

## What It Does

The app is built around three main workflows:

1. User authentication with local sign up, sign in, and sign out.
2. HubSpot OAuth connection and token refresh handling.
3. Bulk association creation and reporting for HubSpot CRM objects.

Once connected, a user can choose two HubSpot object types, load their properties, select the fields to match on, choose an association label, and run the association process. The app compares property values across records and creates the matching associations in HubSpot.

## Main Features

### Authentication

- Register a new account with name, email, and password.
- Sign in with Passport local authentication.
- Sign out from the session.
- Session data is stored in MongoDB with `connect-mongo`.

### HubSpot Integration

- Connect a HubSpot account through OAuth.
- Store access token, refresh token, portal ID, portal domain, and HubSpot user details in MongoDB.
- Automatically refresh expired HubSpot tokens when needed.
- Disconnect the HubSpot account from the dashboard.

### Association Builder

- Choose from and to objects from the supported CRM types:
  - contacts
  - companies
  - deals
  - tickets
- Load available HubSpot properties for both object types.
- Load association labels for the selected object pair.
- Match records by comparing property values.
- Create labeled associations in HubSpot through the CRM v4 API.
- Save a full run summary plus each result row for later review.

### Reporting and History

- View a list of past association runs.
- Filter reports by association name, from date, and to date.
- Open a run to see detailed results.
- Filter the detailed log by status:
  - all rows
  - associated
  - not matched
  - failed
- See summary counts for associated, skipped, and failed rows.

## Screens

Use this section to add screenshots later. Replace the placeholder paths with your actual image files.

### 1. Login Page

![Login page screenshot](./docs/screenshots/login.png)

### 2. Dashboard

![Dashboard screenshot](./docs/screenshots/dashboard.png)

### 3. HubSpot Connection State

![HubSpot connection screenshot](./docs/screenshots/hubspot-connection.png)

### 4. Association Builder - Step 1

![Association builder step 1 screenshot](./docs/screenshots/associate-step-1.png)

### 5. Association Builder - Step 2

![Association builder step 2 screenshot](./docs/screenshots/associate-step-2.png)

### 6. Association Results

![Association results screenshot](./docs/screenshots/associate-results.png)

### 7. Reports Page

![Reports page screenshot](./docs/screenshots/reports.png)

## Application Flow

1. The user opens the login page and either registers or signs in.
2. After authentication, the dashboard shows whether HubSpot is connected.
3. The user connects HubSpot through OAuth.
4. The association builder loads HubSpot object properties and available labels.
5. The user selects matching fields and runs the association job.
6. The app creates associations in HubSpot and stores the run summary plus individual row results.
7. The user can review run history and filtered reports later.

## Data Stored in MongoDB

### User

Each user record stores:

- name
- email
- password hash
- HubSpot token data and portal details

### Association Log

Each association run stores:

- user ID
- source object
- target object
- association name
- matching property pair
- association label
- total matched count
- total failed count
- total skipped count

### Log Records

Each result row stores:

- source record ID and name
- target record ID and name
- matched value
- status
- failure reason, if any

## Tech Stack

- Node.js
- Express
- EJS
- MongoDB and Mongoose
- Passport.js
- express-session
- connect-mongo
- Axios
- HubSpot API client

## Project Structure

- `index.js` - application entry point
- `config/` - database and Passport configuration
- `models/` - MongoDB models for users, logs, and log records
- `routes/` - authentication, dashboard, HubSpot, and association routes
- `services/` - HubSpot API and token refresh helpers
- `views/` - EJS pages for login, dashboard, association builder, and reports

## Environment Variables

The app expects the following environment variables:

- `PORT`
- `MONGO_URI`
- `SESSION_SECRET`
- `HUBSPOT_CLIENT_ID`
- `HUBSPOT_CLIENT_SECRET`
- `HUBSPOT_REDIRECT_URI`

## Running Locally

1. Install dependencies.
2. Create a `.env` file with the environment variables above.
3. Start MongoDB.
4. Run the app with `npm start` or `npm run dev`.
5. Open the app in your browser and sign in.

## Notes

- HubSpot access must be connected before the association tools are available.
- The app automatically refreshes expired HubSpot tokens when possible.
- Association history is saved so reports remain available after the app restarts.
