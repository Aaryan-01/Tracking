/*
 * Food Diary Google Sheets API
 *
 * Setup:
 * 1. Create a Google Sheet.
 * 2. Open Extensions > Apps Script.
 * 3. Paste this whole file into Code.gs.
 * 4. Optional: set APP_TOKEN to a private string and copy the same value into app-config.js.
 * 5. Deploy > New deployment > Web app.
 *    Execute as: Me
 *    Who has access: Anyone
 * 6. Copy the Web app URL into app-config.js.
 */

const APP_TOKEN = '';
const STATE_SHEET_NAME = 'FoodDiaryState';

function doGet(e) {
  const action = String(e.parameter.action || 'getState');
  if (!isAuthorized_(e.parameter.token || '')) {
    return json_({ ok: false, error: 'Unauthorized' });
  }

  if (action === 'health') {
    return json_({ ok: true, message: 'Food Diary API is running' });
  }

  if (action === 'getState') {
    return json_({ ok: true, state: getState_() });
  }

  return json_({ ok: false, error: 'Unknown action' });
}

function doPost(e) {
  let payload = {};
  try {
    payload = JSON.parse(e.postData && e.postData.contents ? e.postData.contents : '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Invalid JSON' });
  }

  if (!isAuthorized_(payload.token || '')) {
    return json_({ ok: false, error: 'Unauthorized' });
  }

  if (payload.action === 'saveState') {
    saveState_(payload.state || {});
    return json_({ ok: true, savedAt: new Date().toISOString() });
  }

  return json_({ ok: false, error: 'Unknown action' });
}

function isAuthorized_(token) {
  return !APP_TOKEN || token === APP_TOKEN;
}

function getState_() {
  const sheet = getStateSheet_();
  const values = sheet.getDataRange().getValues();
  const state = {};

  for (let i = 1; i < values.length; i += 1) {
    const key = values[i][0];
    const json = values[i][1];
    if (!key || !json) continue;

    try {
      state[key] = JSON.parse(json);
    } catch (err) {
      state[key] = null;
    }
  }

  return state;
}

function saveState_(state) {
  const sheet = getStateSheet_();
  const allowedKeys = ['logEntries', 'customFoods', 'foodOverrides', 'mealDefs'];
  const now = new Date().toISOString();
  const rows = [['key', 'json', 'updatedAt']];

  allowedKeys.forEach(function(key) {
    rows.push([key, JSON.stringify(state[key] || (key === 'foodOverrides' ? {} : [])), now]);
  });

  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
}

function getStateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(STATE_SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(STATE_SHEET_NAME);
    sheet.getRange(1, 1, 1, 3).setValues([['key', 'json', 'updatedAt']]);
  }

  return sheet;
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
