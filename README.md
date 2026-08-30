# Vertex AI Studio Frontend App with Node.js Backend

This repository contains a frontend and a Node.js backend, designed to run together.
The backend acts as a proxy, handling Google Cloud API calls.

This project is intended for demonstration and prototyping purposes only.
It is not intended for use in a production environment.

## Prerequisites

To run this application locally, you need:

*   **[Google Cloud SDK / gcloud CLI](https://cloud.google.com/sdk/docs/install)**: Follow the instructions to install the SDK.

*   **gcloud Initialization**:
    *   Initialize the gcloud CLI:
        ```bash
        gcloud init
        ```
    *   Authenticate for Application Default Credentials (needed to call Google Cloud APIs):
        ```bash
        gcloud auth application-default login
        ```

*   **Node.js and npm**: Ensure you have Node.js and its package manager, `npm`, installed on your machine.

## Project Structure

The project is organized into two main directories:

*   `frontend/`: Contains the Frontend application code.
*   `backend/`: Contains the Node.js/Express server code to proxy Google Cloud API calls.

## Backend Environment Variables

The `backend/.env.local` file is automatically generated when you download this application.
It contains essential Google Cloud environment variables pre-configured based on your project settings at the time of download.

The variables set in `backend/.env.local` are:
*   `API_BACKEND_PORT`: The port the backend API server listens on (e.g., `5000`).
*   `API_PAYLOAD_MAX_SIZE`: The maximum size of the request payload accepted by the backend server (e.g., `5mb`).
*   `GOOGLE_CLOUD_LOCATION`: The Google Cloud region associated with your project.
*   `GOOGLE_CLOUD_PROJECT`: Your Google Cloud Project ID.

**Note:** These variables are automatically populated during the download process.
You can modify the values in `backend/.env.local` if you need to change them.

## Installation and Running the App

To install dependencies and run your Google Cloud Vertex AI Studio App locally, execute the following command:

```bash
npm install && npm run dev
```

---

## 🔒 SECURITY AUDIT & SECRET ROTATION DIRECTIVE

> [!WARNING]
> **CRITICAL SECURITY NOTICE FOR PRODUCTION DEPLOYMENT:**
> A full security pass has been completed across this codebase. All previously hardcoded tokens and API keys have been moved to environment variable definitions (`.env.local` / `.env`).
> 
> Because hardcoded secrets were previously present in commit history or draft files, **YOU MUST ROTATE ALL PREVIOUSLY EXPOSED KEYS IMMEDIATELY**:
> 1. **NVIDIA NIM API Key**: Rotate `NVIDIA_API_KEY` via your [NVIDIA Build API Portal](https://build.nvidia.com).
> 2. **Backend Proxy Header Secret**: Generate a new random secret string for `PROXY_HEADER` and update both backend and frontend environment configs.
> 3. **Google Cloud ADC Credentials**: Ensure production deployments utilize IAM Service Account Application Default Credentials (ADC) or Workload Identity Federation rather than static service account keys.
> 4. **Supabase / PostgreSQL Connections**: Ensure Row Level Security (RLS) is enabled on all tables if using client-side anon keys. Never expose service-role keys.
