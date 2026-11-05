# Social Media Backend API

A feature-rich Social Media Backend API built with **Node.js, Express.js, TypeScript, MongoDB, and Mongoose**.

This project is designed to provide the backend infrastructure for a social media platform, including authentication, posts, comments, friend requests, private messaging, and real-time communication using Socket.IO.

---

## 🚀 Tech Stack

- **Node.js**
- **Express.js**
- **TypeScript**
- **MongoDB**
- **Mongoose**
- **JWT Authentication**
- **Socket.IO**
- **Zod**
- **Cloudinary**
- **Multer**
- **Nodemailer**

---

## ✨ Features

### Authentication & Authorization

- User Registration
- Password Hashing
- Mongoose Hooks
- Email Verification using OTP
- Confirm Email
- Forget Password
- Reset Password
- Login
- Access & Refresh Tokens
- JWT Authentication Middleware
- Protected Routes

### Posts Management

- Create Post
- Get All Posts
- Get Single Post
- Get My Posts
- Update Post
- Delete Post
- Upload Multiple Post Images
- Toggle Post Like

### Comments Management

- Create Comment
- Get Post Comments
- Get Single Comment
- Update Comment
- Delete Comment

### Friends System

- Send Friend Request
- Get Received Friend Requests
- Get Sent Friend Requests
- Accept Friend Request
- Reject Friend Request
- Cancel Friend Request
- Remove Friend
- Automatic Acceptance of Reverse Friend Requests

### Real-Time Chat

- Socket.IO Integration
- JWT Socket Authentication
- Socket Connection & Disconnection
- Online / Offline User Status
- Direct Conversations Between Friends
- Conversation Rooms
- Real-Time Message Sending
- Real-Time Message Receiving
- Typing Indicators
- Message Delivery Status
- Message Seen Status
- Unread Messages Count
- Real-Time Message Deletion

### Messaging REST APIs

- Send Message
- Get Conversation Messages
- Delete Message
- Message Pagination
- Soft Delete Messages

### File Uploads

- Multer Memory Storage
- Single & Multiple Image Uploads
- Image Validation
- Cloudinary Integration
- Image Upload
- Image Replacement
- Image Deletion

## 🏗️ Architecture

The project follows a modular architecture using Express.js.

Each module is separated into its own directory and contains the files responsible for its functionality.

Typical module structure:

```text
src/
├── DB/
│   ├── Models/
│   └── connections/
│
├── Modules/
│   ├── Auth/
│   ├── Post/
│   ├── Comment/
│   ├── Friend/
│   ├── Conversation/
│   └── Message/
│
├── Middlewares/
│   ├── authentication.middleware.ts
│   ├── validation.middleware.ts
│   └── socket-authentication.middleware.ts
│
├── Utils/
│   ├── cloudinary/
│   ├── socket/
│   ├── response/
│   └── ...
│
├── config/
├── test/
└── app.controller.ts
```

Each module separates responsibilities into:

- Models
- Validation Schemas
- DTOs
- Services
- Controllers

---

## 🔐 Authentication Flow

The authentication system uses JWT with Access and Refresh Tokens.

```text
Signup
   |
   v
Email OTP Verification
   |
   v
Login
   |
   v
Access Token + Refresh Token
   |
   v
Authentication Middleware
   |
   v
Protected Routes
```

Password hashing and verification are handled through Mongoose hooks.

---

## 👥 Friends System

The platform uses a friend request system to manage relationships between users.

Friend request lifecycle:

```text
Send Friend Request
        |
        v
     PENDING
        |
        ├── Accept --> ACCEPTED
        |
        └── Reject --> REJECTED
```

Accepted friendships are stored in the users' `friends` arrays.

Only friends can create direct conversations and interact through the private chat system.

---

## 💬 Real-Time Chat Architecture

The chat system uses **REST APIs and Socket.IO together**.

- REST APIs handle conversation creation and message history.
- Socket.IO handles real-time communication.
- MongoDB stores conversations and messages.
- Each conversation has exactly two participants.
- A conversation is unique for each pair of friends.

### Chat Flow

```text
User A                  Server                  User B
  |                        |                       |
  |---- Connect ---------->|                       |
  |                        |<------ Connect -------|
  |                        |                       |
  |---- Join Room -------->|                       |
  |                        |<------ Join Room -----|
  |                        |                       |
  |---- Send Message ----->|                       |
  |                        |---- New Message ------>|
  |<--- Message Sent ------|                       |
  |                        |                       |
  |                        |<--- Mark As Seen -----|
  |<--- Messages Seen -----|                       |
```

### Socket Events

| Event                    | Description                       |
| ------------------------ | --------------------------------- |
| `joinConversation`       | Join a conversation room          |
| `sendMessage`            | Send a real-time message          |
| `newMessage`             | Receive a new message             |
| `messageSent`            | Confirm message sending           |
| `typing`                 | Notify that a user is typing      |
| `stopTyping`             | Notify that a user stopped typing |
| `userTyping`             | Receive typing status             |
| `userStopTyping`         | Receive stop typing status        |
| `messageDelivered`       | Notify message delivery           |
| `markMessagesSeen`       | Mark incoming messages as seen    |
| `messagesSeen`           | Notify that messages were seen    |
| `getUnreadMessagesCount` | Request unread messages count     |
| `unreadMessagesCount`    | Receive unread messages count     |
| `deleteMessage`          | Delete a message                  |
| `messageDeleted`         | Notify message deletion           |
| `socketError`            | Receive socket errors             |

---

## ☁️ Cloudinary Integration

Images are uploaded to Cloudinary instead of being stored directly on the application server.

The database stores image information in this format:

```json
{
  "secure_url": "https://res.cloudinary.com/...",
  "public_id": "folder/image-id"
}
```

This allows the application to upload, replace, and delete images while keeping only their references in MongoDB.

---

## ⚙️ Environment Variables

Create your environment configuration file and provide the required values.

Typical configuration includes:

```env
PORT=3000

MONGO_URI=your_mongodb_connection_string

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

MAIL_USER=your_email
MAIL_PASSWORD=your_email_app_password
```

Additional environment variables may be required depending on the configuration.

> Never commit your real environment variables or secrets to GitHub.

---

## 🛠️ Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd Social_Media
```

Install dependencies:

```bash
npm install
```

Create your environment configuration file.

Start the development server:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000
```

---

## 🧪 API Testing

The project uses Postman to test REST API endpoints.

Socket.IO events are tested using a dedicated HTML chat client.

Testing covers:

- Authentication APIs
- Posts APIs
- Comments APIs
- Friend Requests APIs
- Conversations APIs
- Messaging APIs
- Socket Authentication
- Real-Time Chat Events

---

## 📌 Current Status

The core backend modules have been implemented, including authentication, posts, comments, friend requests, conversations, and REST messaging APIs.

Real-time chat functionality is currently being implemented and tested.

The project is under active development, with additional features and security improvements planned.

---

## 👨‍💻 Author

**Wagih Ahmed**

Frontend / Full-Stack Developer

- React.js
- Next.js
- Node.js
- Express.js
- TypeScript
- MongoDB
- NestJS
