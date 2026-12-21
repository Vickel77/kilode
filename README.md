# Kilode News: Astro + Contentful

This is your Kilode News site, rebuilt as a real Astro project that loads its
articles from Contentful. It ships with sample stories so it runs and looks
complete **before** you connect Contentful, then switches to live Contentful
content the moment you add your keys.

This project pairs with the ebook **"Kilode on Contentful"**. The ebook explains
every concept in depth; this README is the practical, do-it-now walkthrough.
If you ever want the *why* behind a step, the ebook has it (see especially the
chapter "Deploying the Finished Kilode Project").

---

## Contents

1. Before you start (what to install)
2. Run it right now (no Contentful needed)
3. Connect Contentful
4. Put it live on the internet
5. How new stories go live (no rebuild needed)
6. Connect your own domain
7. The three blanks you fill in
8. Turn on the forms
9. Turn on advertising
10. The sitemap
11. Everyday use
12. Where things live
13. Troubleshooting

---

## 1. Before you start

Install two free things:

- **Node** (the LTS version) from https://nodejs.org: this runs the project.
- **VS Code** from https://code.visualstudio.com: this is where you open and
  edit the project.

To check Node installed: open a terminal and run `node --version`. A version
number means you are ready.

---

## 2. Run it right now (no Contentful needed)

1. Open this project folder in VS Code (File > Open Folder).
2. Open a terminal inside it (Terminal > New Terminal).
3. Run these two commands, one after the other:

   ```
   npm install
   npm run dev
   ```

4. Open the address it prints (usually http://localhost:4321).

You will see the whole Kilode site running on 37 sample stories: home,
sections, article pages, topic pages, search, and the news feed.

To stop it: click the terminal and press Control + C. To start again:
`npm run dev`. To build the finished site for hosting: `npm run build` (the
result appears in a `dist` folder).

---

## 3. Connect Contentful

This swaps the sample stories for your own, written in Contentful.

**a. Create the account and space.** Sign up at https://contentful.com. A space
(one project's store of content) is created for you.

**b. Build the Article content type.** In Content model, add a content type
named **Article**, then add these fields. The API identifier (the lowercase
name Contentful shows) must match exactly:

| Field       | Identifier   | Type                               |
|-------------|--------------|------------------------------------|
| Title       | `title`      | Short text                         |
| Slug        | `slug`       | Short text (optional; made from the title if empty) |
| Dek         | `dek`        | Short text                         |
| Section     | `section`    | Short text, **list** (one or more of News, Politics, Business & Finance, World, Sports, Lifestyle, Church; the first is the main section) |
| Category    | `category`   | Short text                         |
| Date        | `date`       | Date and time                      |
| Body        | `body`       | Rich text                          |
| Cover image | `coverImage` | Media                              |
| Featured    | `featured`   | Boolean (optional; marks the section lead) |
| What happened | `whatHappened` | Short text (optional) |
| Why it matters | `whyItMatters` | Short text (optional) |
| What it means for you | `whatItMeansForYou` | Short text (optional) |
| Video URL   | `videoUrl`   | Short text (optional; a YouTube or Vimeo link, see "Videos" below) |

> Kilode credits every story to the publication as "By Kilode News", so there
> is no author field. The byline is fixed in the design and appears on every
> article automatically.

**Sections.** The seven sections are News, Politics, Business & Finance, World,
Sports, Lifestyle and Church. Type the section name as listed in Contentful's
Section field (capital letters do not matter). A section with no stories yet is
skipped on the home page, but its own page still exists. To add, rename or
reorder a section, edit `src/lib/sections.js`: it then appears in the top menu,
the mobile drawer, the footer, the home page, and gets its own page.

**The Kilode answer.** Every story can open with three lines: what happened, why
it matters, and what it means for you. In Contentful add the three optional
short-text fields above. The box shows only when all three are filled in;
otherwise it is hidden and the story reads as before.

**Videos.** Add the optional **Video URL** field (`videoUrl`, Short text) to
Article and paste a YouTube or Vimeo link into it. Any normal link works:
`youtube.com/watch?v=...`, `youtu.be/...`, Shorts, live streams, and links
with a start time (`?t=90`). The story then:

- opens with the video instead of the cover image (the cover, if you add one,
  becomes the still shown before play; otherwise YouTube's own thumbnail is used),
- gets a play badge and a "Video" tag on every card, and "Watch the video" in the reel,
- is marked as a video for Google (structured data) and in the RSS feed.

The player loads only when a reader presses play, so pages stay fast and
YouTube sets no cookies until then. Shorts play in a tall frame.

You can also put videos **inside the story body**: paste a YouTube or Vimeo
link on a line of its own and it becomes a player. A link inside a sentence
stays a normal link. Videos uploaded to Contentful's Media library can be
embedded in the body too. If you'd rather upload the lead video than link to
it, make `video` a Media field instead; that works as well.

**The Top stories reel.** At the top of the home page, one portrait card (a 10:16
rectangle) per section, each in that section's own colour. Tapping a card opens a
full-screen player with that section's lead story and the next two: progress bars
along the top, tap the right or left side to move, hold to pause, swipe sideways to
change section, and a button to read the full story. Colours are set per section in
`src/lib/sections.js` (the `color` line). Sections with no stories are skipped.

**c. Write a few articles** and click Publish on each (drafts do not appear on
the live site).

**d. Get your keys.** In Settings > API keys, copy the Space ID, the Content
Delivery token, and the Content Preview token.

**e. Make your keys file.** In the project, copy `.env.example`, rename the copy
to exactly `.env`, and fill in the three Contentful values:

```
CONTENTFUL_SPACE_ID=...
CONTENTFUL_DELIVERY_TOKEN=...
CONTENTFUL_PREVIEW_TOKEN=...
```

**f. Restart** with `npm run dev`.

In `npm run dev` the site uses the Preview API, so **drafts show up** too. The
live site shows only **published** stories. Add `CONTENTFUL_PREVIEW=false` to
`.env` to hide drafts in dev as well. If Contentful has no articles yet, the
samples keep showing (a warning is printed). On the live site, if Contentful
cannot be reached, the last stories that loaded keep showing; the samples are
never shown there by accident.

Reading time is worked out from the body. Cover images, images placed inside
the body, and links to other articles inside the body are all shown.

The site now shows your Contentful stories instead of the samples. Nothing else
changes. The `.env` file is git-ignored, so your keys never leave your machine.

---

## 4. Put it live on the internet

**a. Push to GitHub.** Create a new empty repository at https://github.com,
then, in your project terminal, run the commands GitHub shows you (they look
like this):

```
git add .
git commit -m "My Kilode site"
git branch -M main
git remote add origin https://github.com/yourname/kilode-site.git
git push -u origin main
```

Confirm on GitHub that your files are there, and that `.env` is NOT (its absence
is correct; it means your keys stayed private).

**b. Connect Vercel.** Sign in to Vercel (https://vercel.com) and import your
GitHub repository. Vercel detects Astro and fills in the build settings. The
site is set up for Vercel (`@astrojs/vercel` in `astro.config.mjs`), because
its pages are made on request with the latest stories.

**c. Give Vercel your keys.** In the project's Settings > Environment
Variables, add the same three Contentful values. The live pages read them each
time they load stories. (Never put keys in a committed file.)

**d. Deploy.** The host builds and serves your site at a live address.

---

## 5. How new stories go live (no rebuild needed)

Pages are made on Vercel when someone visits, using the latest published
stories from Contentful. Publish in Contentful and the story is live within
about two minutes, with no rebuild and no webhook.

Why "about two minutes" and not instantly: to keep the site fast and stay
within Contentful's API allowance, each finished page is cached by Vercel for
60 seconds (`src/middleware.js`), and the server keeps one copy of the stories
for 60 seconds (`STORIES_TTL_MS` in `src/lib/content.js`). Lower both for
faster updates, at the cost of more Contentful requests.

You only redeploy when the code changes, or after changing an environment
variable in Vercel (the forms and ads keys below are read at build time).

---

## 6. Connect your own domain

In your host's domain settings, add your domain. Then at your domain registrar,
point the domain to the host (through DNS), and wait for it to spread (minutes
to a day). The secure padlock arrives automatically. See the ebook's going-live
chapter for the full walkthrough.

Remember to set your real domain in **`astro.config.mjs`** (the `site` line) and
in **`public/robots.txt`** so the sitemap and feed use the right address.

---

## 7. The three blanks you fill in

The project is finished. Three small details are left for you, each clearly
marked, none blocking you from going live:

| Blank              | Where                                                   | When                          |
|--------------------|---------------------------------------------------------|-------------------------------|
| Your real domain   | `site` in `astro.config.mjs`, and `public/robots.txt`   | When you know your domain     |
| Your forms key     | `PUBLIC_WEB3FORMS_KEY` in `.env`                        | To switch the forms on        |
| Your ad codes      | The `PUBLIC_ADSENSE_*` lines in `.env`                 | After Google approves your site |

---

## 8. Turn on the forms

The tip and contact forms are built and working. To make them deliver to your
inbox:

1. Go to https://web3forms.com and enter **kilodenews247@gmail.com** (the
   official Kilode address, set as `CONTACT_EMAIL` in `src/lib/forms.js`).
2. They email you an access key.
3. Put it in `.env`:

   ```
   PUBLIC_WEB3FORMS_KEY=your-access-key-here
   ```

4. Add the same variable in Vercel (Settings → Environment Variables) and redeploy.

Until you do this, pressing send opens the reader's own email app with the
message already addressed to kilodenews247@gmail.com, so nothing is lost. The access key is safe to be public: it only lets people
send you messages.

---

## 9. Turn on advertising

Every ad position on the site is a real ad slot showing a placeholder until you
connect advertising.

1. Apply to Google AdSense. Approval usually needs a real domain, real content,
   and a privacy policy, all of which this project has.
2. Once approved, get your publisher ID (starts with `ca-pub-`) and create an
   ad unit for each position, each giving you a slot ID (a number).
3. Put them in `.env`:

   ```
   PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
   PUBLIC_ADSENSE_SLOT_LEADERBOARD=xxxxxxxxxx
   PUBLIC_ADSENSE_SLOT_INFEED=xxxxxxxxxx
   PUBLIC_ADSENSE_SLOT_INARTICLE=xxxxxxxxxx
   ```

4. Rebuild. The placeholders become real ads.

---

## 10. The sitemap

Already on. `/sitemap-index.xml` lists every page, including stories as soon
as they are published (`src/pages/sitemap-0.xml.js`), and
`robots.txt` points search engines to it. Just update the domain in
`astro.config.mjs` and `public/robots.txt` to your real one.

---

## 11. Everyday use

Once live, publishing a story is:

1. Open Contentful, add a new Article.
2. Fill the form, click Publish.
3. Wait a minute or two. The story is live, no rebuild needed.

### Uploading stories from JSON or ZIP files (the back office)

Open `/admin` (locally http://localhost:4321/admin, or on your live site),
sign in, drop in one or more `.json` or `.zip` files, look over the list, and
press Import.

**Setup.** It needs three settings on top of the Contentful ones:

| Setting | What it is |
|---------|------------|
| `CONTENTFUL_MANAGEMENT_TOKEN` | Contentful: Settings > CMA tokens > Create personal access token. It can change and delete content, so keep it secret. |
| `ADMIN_USERNAME` | The username for signing in at /admin. Choose your own. |
| `ADMIN_PASSWORD` | The password. Choose a long one: on the live site anyone can reach the sign-in page. |

- **Locally:** put them in `.env`, with the password in double quotes, avoiding
  `$`, `"` and `\` in it. Restart `npm run dev`.
- **On Vercel:** Project > Settings > Environment Variables, add all three, then
  redeploy. Never name them with `PUBLIC_` in front.

The page stays locked until the username and password are set. Five wrong tries
lock sign-in for 30 seconds. Sessions last 12 hours; changing the password signs
everyone out.

**Files it reads:** Contentful exports, Contentful entries (one or a list),
Contentful API responses, and Kilode stories (`hed`, `dek`, `cat`, `answer`,
`body` blocks) or simple `{ "title": ..., "body": ... }` stories.

- **Stories with images in one go:** put the JSON files and the image folder in
  one `.zip` and upload that. Each image record names its picture with
  `"localPath": "images/photo.jpg"` (see `upload/kilode-import.zip`).
- Stories are saved as **drafts** unless you tick "Publish straight away".
- A story already in Contentful (same ID or slug) is left alone unless you choose
  "update it". Updating replaces only the fields in the file, so a cover image
  you added by hand stays.
- The content model in Contentful is never changed.
- **On the live site, one upload can be up to 4 MB** (a Vercel limit). For a
  bigger batch, split it into several zips, or use `npm run dev`, which takes
  up to 50 MB.
- Published stories appear on the live site within about two minutes (see
  section 5). Drafts never appear there.

To change the **design** (not content), edit the project, see it in
`npm run dev`, then push to GitHub, and the host rebuilds. Content goes through
Contentful; design goes through the project.

---

## 12. Where things live

- `src/lib/content.js`: the one place the site asks for stories. Contentful if
  keys are present, sample data if not.
- `src/lib/sections.js`: the list of sections (names, intros, order). Edit here to add one.
- `src/lib/sample-data.js`: the 37 sample stories (fictional), with their answer lines.
- `src/layouts/Kilode.astro`: the shared page frame: data strip, ticker,
  header, nav, black footer, and the AdSense loader.
- `backoffice/` and `src/pages/admin/`: the upload page at `/admin`, the one part
  of the site that runs on the server.
- `src/components/Ad.astro`: one ad slot; placeholder until AdSense is set.
- `src/components/Reel.astro`: the Top stories reel on the home page.
- `src/components/StoryCard.astro`: one story card, used in grids.
- `src/pages/`: every page. Files map to URLs.
- `src/lib/forms.js`: the forms on/off switch, read from `.env`.
- `public/kilode.css`: the Kilode design, carried across from the original site.
- `.env.example`: every optional key in one place, documented.

---

## 13. Troubleshooting

**The samples still show after adding my keys.** Check the keys are spelled
correctly in `.env`, that you restarted (`npm run dev`), and that your stories
are *published* in Contentful, not just saved.

**Build works locally but fails on the host.** The host is almost certainly
missing the Contentful keys in its own environment settings (step 4c). Add them
there.

**A field is empty on the site.** Check the field's identifier in Contentful
matches exactly (including capital letters) the names in `src/lib/content.js`.

**A change is not showing.** Stories take up to about two minutes (section 5).
For a code change, confirm the host finished redeploying, then do a hard
refresh (Shift + reload).

**Forms or ads not working.** They are off until you add their keys to `.env`
(steps 8 and 9). Until then they show their "not connected" or placeholder
state, which is expected.

The ebook's debugging chapter covers all of this in more depth.

---

## A note on what changed from the single-file version

The single-file site used a hash-router, iframes, and in-page tricks to behave
like many pages inside one file. Astro gives you the same experience the
standard way: real pages, real URLs, and content that comes from Contentful.
The look is the same; the machinery underneath is simpler and more robust.
