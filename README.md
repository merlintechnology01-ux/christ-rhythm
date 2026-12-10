# Christ Rhythm – 2,000 Song Auto-Import Starter Folder

This package prepares an import template for:
- Tamil: 500 entries
- Hindi: 500 entries
- Malayalam: 500 entries
- Telugu: 500 entries

## Important
This is an import-ready DATA TEMPLATE, not a collection of 2,000 completed songs.
Song titles, lyrics, singer details and audio URLs are intentionally blank. Add only
lyrics and original recordings that you own, wrote, commissioned, or have permission
to publish. Do not upload copyrighted lyrics or recordings without permission.

## Files
- `data/all_songs.json` – combined JSON database (2,000 blank records)
- `data/<Language>/songs.json` – 500 records per language
- `data/songs_import_template.csv` – spreadsheet-friendly import template
- `scripts/validate-and-preview.js` – checks the data and previews counts

## Fields
- `id`: unique record ID
- `language`, `language_code`: language name and code
- `title`: song title
- `singer`: singer / artist
- `lyrics`: lyrics text (only content you are authorized to publish)
- `audio_type`: set to `original`
- `audio_url`: URL to your authorized original audio file (optional if lyrics-only)
- `copyright_status`: keep `verify_before_publish` until rights are checked
- `source_or_permission`: note ownership, licence, or written permission
- `published`: set true only after review

## Next step for your website
Upload your existing website source ZIP so its actual framework and database can be checked.
The import adapter must be connected to your site's existing storage/API before this package
can automatically populate the live website. This generic template does not deploy or modify
your Vercel site by itself.
