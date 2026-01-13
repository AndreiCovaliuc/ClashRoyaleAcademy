# Clash Royale API Setup Guide

This guide will help you set up the official Clash Royale API integration to get live card data with high-quality images.

## Getting Your API Key

1. **Visit the Developer Portal**
   - Go to https://developer.clashroyale.com/

2. **Create an Account**
   - Click "Sign Up" or "Log In"
   - Use your Supercell ID or create a new account

3. **Create an API Key**
   - Once logged in, click "Create New Key"
   - Fill in the details:
     - **Name**: Any name for your key (e.g., "Clash Academy Dev")
     - **Description**: Brief description of your project
     - **Allowed IP Addresses**: Add your IP addresses
       - For local development: `127.0.0.1` or your public IP
       - For production: Add your server's IP addresses
       - You can add multiple IPs separated by commas

4. **Copy Your API Key**
   - Once created, copy the API key (it looks like: `eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzUxMiIsImtpZCI6IjI4YT...`)
   - ⚠️ **Important**: Save this key securely! You won't be able to see it again.

## Configuring the Application

1. **Open `.env.local`**
   - Located at: `clash-royale-academy/.env.local`

2. **Add Your API Key**
   ```env
   CLASH_ROYALE_API_KEY=your_actual_api_key_here
   CLASH_ROYALE_API_URL=https://api.clashroyale.com/v1
   ```

3. **Restart the Development Server**
   ```bash
   npm run dev
   ```

## Features Enabled with API Integration

Once configured, the app will:

✅ Fetch real-time card data from Clash Royale
✅ Use official high-quality card images from Supercell
✅ Display card statistics (elixir cost, rarity, max level)
✅ Automatically cache data for 1 hour to avoid rate limits
✅ Fallback to static data if API is unavailable

## API Status Indicators

- **🟢 Live from API**: Successfully fetching from Clash Royale API
- **🟡 Fallback Mode**: Using local static data (API key not configured or API unavailable)

## Rate Limits

The Clash Royale API has rate limits:
- **Requests**: Limited per second/minute (check developer portal for current limits)
- **Caching**: Our app caches responses for 1 hour to minimize API calls

## Troubleshooting

### "Fallback Mode" showing instead of "Live from API"

**Possible causes:**
1. API key not configured in `.env.local`
2. Wrong IP address in API key settings
3. API key revoked or expired
4. Network/firewall blocking API requests

**Solutions:**
1. Check `.env.local` has correct API key
2. Verify IP address in Clash Royale developer portal matches your current IP
3. Check browser console for error messages
4. Restart dev server after changing `.env.local`

### Getting IP address errors

1. Go to https://whatismyipaddress.com/ to find your public IP
2. Add this IP to your API key settings in the developer portal
3. For local development, also add `127.0.0.1`

## Without API Key

The app works perfectly fine without an API key! It will:
- Use high-quality fallback images from RoyaleAPI CDN
- Display all cards with static data
- All features remain functional

The API integration is optional and primarily provides:
- Official Supercell images
- Real-time updates to new cards
- Additional card metadata

## Security Notes

⚠️ **Never commit `.env.local` to git**
- The file is already in `.gitignore`
- Never share your API key publicly
- Rotate keys if accidentally exposed

## Resources

- [Clash Royale API Documentation](https://developer.clashroyale.com/api-docs.html)
- [API Developer Portal](https://developer.clashroyale.com/)
- [Fan Content Policy](https://supercell.com/en/fan-content-policy/)
