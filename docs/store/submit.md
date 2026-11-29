# Submit Quick Lookup

Uploads are made with `./ctl build store` on a committed tree. They land in
`dist/store/`:

- `quick-lookup-<version>-chromium.zip` for Chrome
- `quick-lookup-<version>-firefox.zip` for Firefox
- `quick-lookup-<version>-source.zip` for Firefox's source upload

## Before either store

1. Load `dist/chromium` unpacked and use it for a few minutes.
2. Load `dist/firefox` in `about:debugging`. Select a word. Save a test API key
   in Settings and accept Firefox's question. This build has not been run in
   Firefox by hand.
3. Make a spend-limited Anthropic API key for reviewers, or leave that line out
   of the notes and expect a question.

## Chrome Web Store

1. Register and pay the one-time fee: https://chrome.google.com/webstore/devconsole
   (https://developer.chrome.com/docs/webstore/register).
2. Turn on 2-Step Verification on that Google account; it is required to publish.
3. In Account, set the publisher name and verify the contact email
   (https://developer.chrome.com/docs/webstore/set-up-account). Answer the
   trader question as it applies to you; a free extension with no business
   behind it is the non-trader case.
4. Items > New item > upload the chromium zip.
5. Store listing tab: `listing.md` and `images/`.
6. Privacy tab: `review.md`, and the privacy policy URL from `listing.md`.
7. Distribution tab: free, public, all regions.
8. Test instructions tab: `review.md`.
9. Submit for review. https://developer.chrome.com/docs/webstore/publish

## Firefox Add-ons

1. Sign in or register with a Mozilla account:
   https://addons.mozilla.org/developers/
2. Submit a New Add-on > On this site:
   https://addons.mozilla.org/developers/addon/submit/distribution
3. Upload the firefox zip. Platforms: Firefox for desktop only. Leave Android
   unticked; it was not built or tested for it. The validator shows one warning
   about the Android minimum version, for the same reason.
4. "Do you need to submit source code?" Yes. Upload the source zip.
5. Fill the listing from `listing.md`; paste the privacy policy text from
   `privacy-policy.md`; paste the notes from `review.md`.
6. Submit Version. https://extensionworkshop.com/documentation/publish/submitting-an-add-on/

## Each later version

Raise `version` in `package.json`, commit, run `./ctl build store`, upload. Both
stores refuse a version number that is not higher than the last.
