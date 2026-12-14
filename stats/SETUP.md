# Visitor stats + skill voting – set-up (one time, about 10 min)

PURPOSE: count visits and repeat visitors, let visitors rate your skills, email you (and Maude's desk) when someone comes back 3 times.
COST: free (your Google account). AUDIENCE: Blake.

NOTE: Until step 14, nothing changes on the live card. Stats stay OFF while `stats.url` is empty.
NOTE: Stored: time, random visitor ID, visit number, design, phone/computer, time zone, language, referring website, votes. No IP, name or email. Google Apps Script cannot see IP addresses.

## A. Make the sheet (PC, Chrome, signed in to blokenamedblake@gmail.com)
- [ ] 1. Open https://sheets.new
- [ ] 2. Name it **b.seven card stats** (top left).
- [ ] 3. Menu **Extensions > Apps Script**. A code tab opens.
- [ ] 4. Delete everything in `Code.gs`.
- [ ] 5. Open https://github.com/blokenamedblake/card/blob/main/stats/Code.gs. Click the **copy** icon (top right of the code).
- [ ] 6. Paste into `Code.gs`. Press **Ctrl+S**.

## B. Run set-up once
- [ ] 7. In the toolbar function list, pick **setup**. Click **Run**.
- [ ] 8. Click **Review permissions** > pick your account.
- [ ] 9. "Google hasn't verified this app": click **Advanced** > **Go to … (unsafe)** > **Allow**.
  NOTE: This warning is normal. It is your own script. It asks for: this sheet, and sending email to you.
- [ ] 10. **Check:** the sheet now has tabs **Visits**, **Votes**, **Summary**.

## C. Put it online
- [ ] 11. Click **Deploy > New deployment**. Gear icon > **Web app**.
- [ ] 12. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy**.
  CAUTION: "Anyone" is needed, or phones can't send visits. Nobody can read your sheet.
- [ ] 13. Copy the **Web app URL** (ends in `/exec`).
- [ ] 14. Open https://blokenamedblake.github.io/card/admin.html > **Visitor stats** box > paste into **url** > **Publish**.

## D. Test (2 min)
- [ ] 15. Paste the URL from step 13 into a browser, add `?action=avg`. **Check:** you see `{"ok":true,"skills":{}}`.
- [ ] 16. On your phone, open the card once with `?me=1` on the end (https://blokenamedblake.github.io/card/?me=1). That phone is now never counted.
- [ ] 17. On another device (or a private tab), open the card. **Check:** a new row in **Visits** within 10 s.
- [ ] 18. Tap **⭐ Rate my skills**, move a slider, **Send**. **Check:** rows in **Votes**.

## Settings (admin page > Visitor stats)
| Setting | What it does |
|---|---|
| url | Blank = all stats OFF |
| voting | Show the Rate my skills button |
| showAverage | Show "👥 Visitors say 74 (12 votes)" under each skill |
| minVotes | Hide an average until this many people voted (default 3) |
| privacyNote | The small line under the button. Keep one. |

## Alerts and Maude
- Visit 3 and visit 10 by the same visitor: email to you, subject **"b.seven card: visitor back for visit 3"**.
- Maude's desk already shows new Gmail senders and subjects, so the alert appears there. No Maude change needed.
- Change the numbers: `ALERT_AT = [3, 10]` at the top of `Code.gs`. `[]` = no emails.
- NOTE: The visitor is anonymous. The alert says someone is keen, not who.

## If you change Code.gs later
1. Paste the new code. Ctrl+S.
2. **Deploy > Manage deployments** > pencil > Version: **New version** > **Deploy**. The URL stays the same.

## Where to look
- **Summary** tab: total visits, different visitors, repeat visitors, last 7 days, skill averages.
- Clear test rows: delete rows in **Visits** / **Votes** (keep row 1).
