# Google OAuth Setup Instructions

## 1. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" in the left sidebar
5. Click "Create Credentials" > "OAuth 2.0 Client IDs"
6. Set application type to "Web application"
7. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (for development)
   - `https://yourdomain.com/api/auth/callback/google` (for production)
8. Copy the Client ID and Client Secret

## 2. Environment Variables

Add these to your `.env.local` file:

```env
# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

## 3. Database Schema Update

The Google OAuth integration requires these tables in your database:

```sql
-- NextAuth.js required tables
CREATE TABLE accounts (
  id SERIAL PRIMARY KEY,
  userId INTEGER NOT NULL,
  type VARCHAR(255) NOT NULL,
  provider VARCHAR(255) NOT NULL,
  providerAccountId VARCHAR(255) NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type VARCHAR(255),
  scope VARCHAR(255),
  id_token TEXT,
  session_state VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  sessionToken VARCHAR(255) UNIQUE NOT NULL,
  userId INTEGER NOT NULL,
  expires TIMESTAMP NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE verification_tokens (
  identifier VARCHAR(255) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires TIMESTAMP NOT NULL,
  PRIMARY KEY (identifier, token)
);
```

## 4. Features Implemented

### Student Signup (`/signup`)
- ✅ Google OAuth integration
- ✅ Automatic user creation with STUDENT role
- ✅ Redirect to student dashboard after successful authentication

### Tutor Signup (`/tutor/signup`)
- ✅ Google OAuth integration
- ✅ Automatic user creation with TUTOR role
- ✅ Automatic tutor profile creation
- ✅ Redirect to tutor dashboard after successful authentication

### Signin (`/signin`)
- ✅ Google OAuth integration
- ✅ Automatic role detection and redirect

## 5. How It Works

1. User clicks "Continue with Google" button
2. Google OAuth popup opens
3. User authenticates with Google
4. Google returns user information (email, name, picture)
5. System checks if user exists in database
6. If new user: creates account with appropriate role
7. If existing user: logs them in
8. User is redirected to appropriate dashboard

## 6. Security Features

- ✅ JWT token-based authentication
- ✅ Role-based access control
- ✅ Secure password hashing for Google users
- ✅ Email verification for Google accounts
- ✅ Session management

## 7. Testing

1. Start the development server: `npm run dev`
2. Navigate to `/signup` or `/tutor/signup`
3. Click "Continue with Google"
4. Complete Google authentication
5. Verify redirect to appropriate dashboard

## 8. Troubleshooting

### Common Issues:

1. **"Invalid client" error**: Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
2. **Redirect URI mismatch**: Ensure redirect URIs match exactly in Google Console
3. **CORS errors**: Make sure NEXTAUTH_URL is set correctly
4. **Database errors**: Ensure NextAuth tables are created

### Debug Mode:

Enable debug logging by adding to `.env.local`:
```env
NEXTAUTH_DEBUG=true
```
