# Setup Guide - Clash Royale Academy

This comprehensive guide will help you set up the database, authentication, and API integrations for your Clash Royale Academy application.

## Prerequisites

- **Node.js 18+** and npm installed
- **PostgreSQL** installed and running (local or hosted)
- **Google Cloud Console** account (for Google OAuth)
- **Supercell Developer** account (for Clash Royale API)
- **Resend** account (optional, for password reset emails)

## Step 1: Database Setup

### 1.1 Install PostgreSQL

**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- Run the installer and remember your postgres user password

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 1.2 Create the Database

Open PostgreSQL command line or use a GUI tool like pgAdmin:

```sql
CREATE DATABASE game_academy;
```

Or using command line:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE game_academy;

# Exit
\q
```

### 1.3 Configure Database URL

Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

Update the `DATABASE_URL` in `.env.local`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/game_academy?schema=public"
```

Replace `YOUR_PASSWORD` with your actual PostgreSQL password.

**Note**: If using a hosted database (e.g., Railway, Supabase, Neon), use the connection string provided by your hosting service.

### 1.4 Run Database Migrations

Install dependencies and run migrations:

```bash
# Install all project dependencies
npm install

# Run database migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate
```

This creates all necessary tables:
- `users` - User accounts with XP, level, streak
- `accounts` - OAuth account connections
- `sessions` - User sessions
- `user_progress` - Lesson completion tracking
- `forum_topics` - Forum posts
- `forum_replies` - Forum comments
- `forum_likes` / `forum_dislikes` - Voting system
- `player_profiles` - Cached Clash Royale player data
- `notifications` - User notifications

### 1.5 Verify Database Setup

Open Prisma Studio to view your database:

```bash
npx prisma studio
```

This opens a browser window at `http://localhost:5555` where you can see all tables and data.

## Step 2: NextAuth Configuration

### 2.1 Generate NextAuth Secret

Generate a secure random string:

**Linux/macOS:**
```bash
openssl rand -base64 32
```

**Windows (PowerShell):**
```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

### 2.2 Update Environment Variables

Add to `.env.local`:

```env
NEXTAUTH_SECRET="your-generated-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

For production, change `NEXTAUTH_URL` to your production domain.

## Step 3: Google OAuth Setup

### 3.1 Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. If prompted, configure the OAuth consent screen first:
   - User Type: External
   - App name: Clash Royale Academy
   - User support email: Your email
   - Developer contact: Your email
6. Choose **Web application**
7. Add **Authorized JavaScript origins**:
   - `http://localhost:3000`
8. Add **Authorized redirect URIs**:
   - `http://localhost:3000/api/auth/callback/google`
9. For production, add your production URLs:
   - `https://yourdomain.com`
   - `https://yourdomain.com/api/auth/callback/google`
10. Click **Create**
11. Copy the **Client ID** and **Client Secret**

### 3.2 Update .env.local

Add to `.env.local`:

```env
GOOGLE_CLIENT_ID="123456789-abcdefg.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your-secret-here"
```

## Step 4: Clash Royale API Setup

The Clash Royale API provides real-time player data, battle history, and game statistics.

### 4.1 Create API Key

1. Go to [Clash Royale Developer Portal](https://developer.clashroyale.com/)
2. Sign in with your Supercell ID (create one if needed)
3. Click **Create New Key**
4. **Important**: You must provide your current IP address
   - Find your IP at [whatismyip.com](https://www.whatismyip.com/) or [ipify.org](https://api.ipify.org/)
   - Enter this exact IP address when creating the key
5. Name your key (e.g., "Development Key")
6. Click **Create Key**
7. Copy the generated JWT token

### 4.2 Update .env.local

Add to `.env.local`:

```env
CLASH_ROYALE_API_KEY="eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzUxMiIs..."
CLASH_ROYALE_API_URL="https://api.clashroyale.com/v1"
```

### 4.3 Important: IP Address Restrictions

**The Clash Royale API key is IP-restricted and will only work from the IP address you specified.**

Common scenarios when you'll need a new key:
- Your home internet IP changes (most ISPs use dynamic IPs)
- You move to a different network (office, coffee shop, etc.)
- You restart your router
- Your ISP reassigns your IP address

**Symptoms of IP mismatch:**
- 403 Forbidden errors in the analytics tab
- "Failed to fetch player data" error messages
- Console errors showing "API responded with status: 403"

**Solution:**
1. Check your current IP: Visit [api.ipify.org](https://api.ipify.org/)
2. Create a new API key at [developer.clashroyale.com](https://developer.clashroyale.com/)
3. Update `CLASH_ROYALE_API_KEY` in `.env.local`
4. Restart your development server

## Step 5: Email Configuration (Optional)

For password reset functionality, you need to set up Resend.

### 5.1 Create Resend Account

1. Go to [resend.com](https://resend.com/)
2. Sign up for a free account
3. Navigate to **API Keys**
4. Create a new API key
5. Copy the key

### 5.2 Update .env.local

Add to `.env.local`:

```env
RESEND_API_KEY="re_123456789_abcdefg"
```

### 5.3 Configure Sender Email

In your Resend dashboard:
1. Add and verify your domain, or
2. Use the testing email: `onboarding@resend.dev` (limited to 100 emails/day)

## Step 6: Complete Environment Variables

Your complete `.env.local` file should look like this:

```env
# Database
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/game_academy?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-generated-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="123456789-abc.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your-secret"

# Resend (Email)
RESEND_API_KEY="re_your_key"

# Clash Royale API
CLASH_ROYALE_API_KEY="eyJ0eXAiOiJKV1QiLCJhbGc..."
CLASH_ROYALE_API_URL="https://api.clashroyale.com/v1"
```

**Note**: Apple OAuth fields are optional and can be left empty if you don't need Apple Sign In.

## Step 7: Start the Application

### 7.1 Install Dependencies

```bash
npm install
```

### 7.2 Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`

### 7.3 Test the Setup

1. **Database**: Visit `http://localhost:3000` - you should be redirected to the sign-in page
2. **Authentication**: Click "Continue with Google" and complete OAuth flow
3. **User Creation**: After signing in, check Prisma Studio to see your user in the database
4. **Lessons**: Complete a lesson to test progress tracking
5. **Analytics**: Go to the Analytics tab and search for a player tag (e.g., `#YourTag`)
6. **Forum**: Create a forum post to test forum functionality

## Step 8: Database Management

### View Database

```bash
npx prisma studio
```

Opens a GUI at `http://localhost:5555` to view and edit data.

### Check Database Status

```bash
npx prisma migrate status
```

Shows applied and pending migrations.

### Reset Database (Development Only)

**⚠️ Warning: This deletes all data!**

```bash
npx prisma migrate reset
```

This will:
1. Drop the database
2. Recreate it
3. Run all migrations
4. Run seed script (if configured)

### Create New Migration

After modifying `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name your_migration_name
```

### Update Prisma Client

After pulling changes that modify the schema:

```bash
npx prisma generate
```

## Troubleshooting

### Database Connection Issues

**Error: "Can't reach database server"**

Solutions:
- Verify PostgreSQL is running: `brew services list` (macOS) or check services (Windows)
- Check if port 5432 is in use: `lsof -i :5432` (Unix) or `netstat -ano | findstr :5432` (Windows)
- Try `127.0.0.1` instead of `localhost` in DATABASE_URL
- Verify your password is correct

**Error: "Authentication failed"**

Solutions:
- Double-check your PostgreSQL password
- Ensure the user has permissions to the database
- Try connecting with `psql` command line to verify credentials

### Google OAuth Issues

**Error: "redirect_uri_mismatch"**

Solutions:
- Ensure the redirect URI in Google Console exactly matches: `http://localhost:3000/api/auth/callback/google`
- Check for trailing slashes
- Verify you're using the correct port (3000)

**Error: "access_denied"**

Solutions:
- Check OAuth consent screen is configured
- Verify your email is added as a test user (if app is in testing mode)
- Ensure Google+ API is enabled (Legacy)

### Clash Royale API Issues

**Error: "API responded with status: 403"**

This is the most common error and means your IP address doesn't match the API key.

Solutions:
1. Check your current IP: `curl https://api.ipify.org`
2. Create a new API key at [developer.clashroyale.com](https://developer.clashroyale.com/) with your current IP
3. Update `CLASH_ROYALE_API_KEY` in `.env.local`
4. Restart the dev server: Kill the process and run `npm run dev` again

**Error: "Player not found (404)"**

Solutions:
- Verify the player tag is correct (remove the # symbol when entering)
- Ensure the player tag exists in Clash Royale
- Try a different player tag to test

**Error: "Rate limit exceeded (429)"**

Solutions:
- You've made too many requests
- Wait a few minutes before trying again
- Consider caching player data in your database (already implemented in the app)

### Build/Runtime Errors

**Error: "Module not found"**

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json .next
npm install
```

**Error: "Prisma Client not initialized"**

```bash
npx prisma generate
```

**Error: "Port 3000 already in use"**

Solutions:
- Kill the process using port 3000
- Use a different port: `PORT=3001 npm run dev`

**Windows:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -ti:3000 | xargs kill -9
```

## Production Deployment

### Environment Variables Checklist

Update these for production:

```env
# Update to your production domain
NEXTAUTH_URL="https://yourdomain.com"

# Use production database
DATABASE_URL="postgresql://user:pass@production-host:5432/db"

# Create production OAuth credentials
GOOGLE_CLIENT_ID="production-client-id"
GOOGLE_CLIENT_SECRET="production-secret"

# Use production API key (with your server's IP)
CLASH_ROYALE_API_KEY="production-key"

# Production email API key
RESEND_API_KEY="production-key"
```

### Deployment Steps

1. **Update OAuth Providers**:
   - Add production URLs to Google OAuth redirect URIs
   - Update authorized JavaScript origins

2. **Database Migration**:
   ```bash
   npx prisma migrate deploy
   ```

3. **Build Application**:
   ```bash
   npm run build
   ```

4. **Start Production Server**:
   ```bash
   npm start
   ```

### Recommended Hosting

- **Vercel**: Best for Next.js, automatic deployments
- **Railway**: Includes PostgreSQL database hosting
- **Render**: Easy full-stack deployment
- **DigitalOcean**: Complete infrastructure control

### Production Checklist

- [ ] All environment variables configured
- [ ] Database migrations run
- [ ] OAuth redirect URIs updated
- [ ] Clash Royale API key with server IP
- [ ] SSL/HTTPS enabled
- [ ] `.env.local` not committed to git
- [ ] Database connection uses SSL
- [ ] Error monitoring setup (optional: Sentry)
- [ ] Backups configured for database

## Security Best Practices

1. **Never commit `.env.local`** - It's already in `.gitignore`
2. **Use strong database passwords** - At least 16 characters
3. **Rotate API keys regularly** - Every 3-6 months
4. **Enable database SSL** - Required for production
5. **Keep dependencies updated** - Run `npm audit` regularly
6. **Use HTTPS in production** - Required for OAuth and Apple Sign In
7. **Limit API key permissions** - Only grant necessary scopes
8. **Monitor API usage** - Watch for unusual activity
9. **Backup database regularly** - Daily backups recommended
10. **Use environment variables** - Never hardcode secrets

## Getting Help

If you encounter issues not covered here:

1. **Check the console** - Look for error messages in browser and terminal
2. **Verify environment variables** - Ensure all required variables are set
3. **Test components individually** - Database, OAuth, API separately
4. **Check API status** - Visit [developer.clashroyale.com](https://developer.clashroyale.com/) for API status
5. **Review logs** - Check server logs for detailed error messages

## Next Steps

Once setup is complete:

- ✅ Create a test account
- ✅ Complete a lesson to test progress tracking
- ✅ Search for a player in Analytics
- ✅ Create a forum post
- ✅ Browse the card database
- ✅ Check the leaderboard
- ✅ Customize lessons and content
- ✅ Deploy to production

Happy coding! 🚀
