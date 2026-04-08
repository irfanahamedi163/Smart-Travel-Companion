# Google Sign-In setup

To enable "Sign in with Google" on the login page:

1. **Create a Google Cloud project** (or use an existing one)  
   - Go to [Google Cloud Console](https://console.cloud.google.com/)

2. **Enable the Google+ API / People API**  
   - In the console: **APIs & Services** → **Library**  
   - Search for **Google+ API** or **Google People API** and enable it (OAuth consent uses this)

3. **Create OAuth 2.0 credentials**  
   - **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID**  
   - If asked, configure the **OAuth consent screen** (External user type is fine for testing)  
   - Application type: **Web application**  
   - Add **Authorized JavaScript origins**, e.g.:
     - `http://localhost:8080` (for local dev)
     - Your production URL, e.g. `https://yourdomain.com`  
   - Add **Authorized redirect URIs** (for web app with popup you often don’t need a redirect URI; add one if you switch to redirect flow)  
   - Create the client and copy the **Client ID** (ends with `.apps.googleusercontent.com`)

4. **Add the Client ID to your app**  
   - In the project root, copy `.env.example` to `.env`  
   - Set:
     ```bash
     VITE_GOOGLE_CLIENT_ID=your_actual_client_id_here.apps.googleusercontent.com
     ```
   - Restart the dev server (`npm run dev`) so Vite picks up the new env variable

5. **Test**  
   - Open the app and go to the login page  
   - You should see an "or" divider and a **Continue with Google** button  
   - Sign in with a Google account; the app will use that account’s email and log you in (admin if the email is the configured admin email, otherwise user)

**Note:** The login page only shows the Google button when `VITE_GOOGLE_CLIENT_ID` is set. Without it, only the email/password form is shown.
