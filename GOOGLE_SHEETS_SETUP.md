# Google Sheets Setup

This project uses GitHub Pages for the website and Google Apps Script as the API between the website and Google Sheets.

## Files

- `food-diary.html`: your app.
- `index.html`: GitHub Pages entry file that opens `food-diary.html`.
- `app-config.js`: where you paste your deployed Apps Script Web App URL.
- `google-apps-script.gs`: code to paste into Google Apps Script.

## What You Need From Google

You only need one value for the frontend:

```text
Google Apps Script Web App URL
```

It looks like:

```text
https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec
```

You do not need a Google Sheets API key for this setup.

## How To Get The Endpoint

1. Create a Google Sheet.
2. Open the sheet.
3. Go to `Extensions > Apps Script`.
4. Replace the default code with the contents of `google-apps-script.gs`.
5. Click `Save`.
6. Click `Deploy > New deployment`.
7. Select type `Web app`.
8. Set:

```text
Execute as: Me
Who has access: Anyone
```

9. Click `Deploy`.
10. Authorize the script when Google asks.
11. Copy the Web App URL.
12. Paste it into `app-config.js` as `GOOGLE_APPS_SCRIPT_URL`.

## Optional Token

You can add a simple shared token:

1. In `google-apps-script.gs`, set:

```js
const APP_TOKEN = 'your-secret-token';
```

2. In `app-config.js`, set the same value:

```js
APP_TOKEN: 'your-secret-token'
```

This is only light protection because GitHub Pages frontend code is public.

## Test The API

After deployment, open this in your browser. If you set `APP_TOKEN`, add `&token=your-secret-token` to the end:

```text
YOUR_WEB_APP_URL?action=health
```

If it works, you should see:

```json
{"ok":true,"message":"Food Diary API is running"}
```

## Data Stored In The Sheet

The script creates a sheet tab named:

```text
FoodDiaryState
```

It stores app state as JSON rows:

```text
logEntries
customFoods
foodOverrides
mealDefs
```

Your app still works offline using browser `localStorage`. When the Web App URL is configured, it syncs this state to Google Sheets.
