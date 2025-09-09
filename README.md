# Fault-Tolerant Task Manager

This project is a **full-stack, fault-tolerant task manager** built as part of the _Full-Stack Home Assignment_.  
It demonstrates an **event-driven architecture** using **AWS Serverless services** and an **Angular frontend**.

---

## 📂 Repository Structure

- **backend/** → Node.js service deployed via Serverless Framework  
- **frontend/** → Angular application (planned with NGXS for state management, but NGXS is not implemented yet)

---

## 🚀 Backend Setup

1. Clone the repo and navigate to the backend folder:
   ```bash
   git clone <repo-url>
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Deploy using Serverless:
   ```bash
   npx serverless deploy --stage dev --region us-east-1
   ```

4. After deployment, note the output values (especially the **API Gateway URL**).  
   Example:
   ```
   Service Information
   endpoint: https://xxxxxx.execute-api.us-east-1.amazonaws.com/dev
   ```

---

## 🌐 Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update the **API Base URL** in the frontend environment file with the backend endpoint:  
   Edit `src/environments/environment.ts`:
   ```ts
   export const environment = {
     production: false,
     apiBase: 'https://xxxxxx.execute-api.us-east-1.amazonaws.com/dev'
   };
   ```

4. Run the Angular application:
   ```bash
   ng serve
   ```

   The app will be available at:  
   [http://localhost:4200](http://localhost:4200)

---

## 📊 Features

- **Task Submission** form (answer + generated taskId).  
- **Task Status Dashboard** showing:
  - Task ID
  - Answer
  - Status (Pending, Processed, Failed)
  - Retries
  - Error Message  
- **Backend processing** with retries + exponential backoff.  
- **Dead Letter Queue (DLQ)** integration with logging in CloudWatch.  

⚠️ **Note**: The NGXS state management layer is not implemented yet. The frontend currently handles state without NGXS.

---

## 🏗️ Architecture

High-level architecture:

```
Frontend (Angular) → API Gateway → Lambda (SubmitTask)
                               ↘ SQS Queue → Lambda (ProcessTask)
                                               ↘ DynamoDB
                                               ↘ DLQ (failed tasks)
DLQ Lambda → CloudWatch Logs
```

---

## 🧪 Testing Instructions

- Submit a task using the form.  
- Refresh the dashboard to see updated statuses.  
- Failures are randomly simulated (30% failure rate).  
- After 2 retries, failed tasks are pushed to the **DLQ**.  
- Check **CloudWatch Logs** for DLQ Lambda events.

---

## 📌 Assumptions & Challenges

- Assumed AWS account and IAM permissions are properly configured for deployment.  
- Simulated random failures in processing.  
- State management with NGXS was planned but left unimplemented due to time constraints.  
