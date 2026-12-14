/* =====================================================================
   B.SEVEN CARD – THE ONLY FILE YOU NEED TO EDIT
   ---------------------------------------------------------------------
   NOTE: Keep the quotes "" and the commas , exactly where they are.
   NOTE: To hide a line, delete it or leave its text empty "".
   ===================================================================== */
window.CARD = {

  // Which design the NFC link opens: "a" (Projector), "b" (Foil), "c" (Arcade), "d" (Projector, your colours), "e" (Arcade, your colours)
  design: "e",

  // ---- Who you are ----
  firstName: "Blake",
  lastName:  "",                       // optional, used in the saved contact
  company:   "b.seven",
  showCardLink: true,                 // show your website link in the PLAYER 1 box
  siteUrl:   "https://blokenamedblake.github.io/",   // where that link goes
  title:     "I Do Computers",
  tagline:   "I do computers… and stuff. Apps, automation and other useful mischief.",
  location:  "Canberra, ACT",
  phone:     "",                       // WARNING: anything here is PUBLIC. Use phoneLocked instead.
  phoneLocked: "G9vmnme-S0lm0cwDzwhJcByrPolhY7zX3_OYhWY5OtOP6ypejmk8GU3wMQ",                     // scrambled number; only the NFC card link (#k=…) unlocks it. Make it with 🔒 Lock phone in admin.
  showPhoneOnPage: false,              // true = also show the number on the page
  publicView: false,                   // true = always hide the phone and Save contact (the ?public=1 link does this anyway)

  // ---- Section headings ("" = use the design's own heading) ----
  headings: {
    about:   "",                      // e.g. "About me"
    contact: "",                      // e.g. "Get in touch"
    things:  ""                       // e.g. "Things I do"
  },

  // ---- Emails ----
  emails: [
    { label: "Personal",        address: "blokenamedblake@gmail.com" },
    { label: "App development", address: "ipromiseimnotspam69@gmail.com" }
  ],

  // ---- Links (buttons) ----
  links: [
    // PLACEHOLDER: replace with your real Google Play developer page link
    { label: "My apps on Google Play", url: "https://play.google.com/store/apps/developer?id=Bseven", icon: "▶" }
  ],

  // ---- Things I do (edit freely; 'level' is used by the Arcade design, 1 to 99) ----
  thingsIDo: [
    { icon: "🌌", title: "Universe ponderer",      text: "Big questions, small hours.",                               level: 99 },
    { icon: "📱", title: "Bespoke apps",           text: "Android apps built for one job, done properly.",          level: 92 },
    { icon: "🐍", title: "Python automation",      text: "If it is boring and repeats, a script does it now.",      level: 88 },
    { icon: "🏀", title: "Pro basketball watcher", text: "Courtside energy. Couch location.",                         level: 99 },
    { icon: "❤️", title: "Full-time wife adorer",   text: "Undefeated. Unpaid. Best job going.",                      level: 99 },
    { icon: "🕹️", title: "Retro gaming",           text: "Old games, new hardware, too many controllers.",           level: 81 },
    { icon: "🌱", title: "Alternative gardening",  text: "Automating nature's processes to feed the world.",          level: 64 },
    { icon: "👂", title: "A listening ear",        text: "Mental health injury and return-to-work support.",          level: 90 },
    { icon: "🚑", title: "Patient transport",      text: "Local and border-town patient transport services.",         level: 85 },
    { icon: "🏠", title: "Home lab tinkerer",      text: "The network is fine. Mostly.",                              level: 77 }
  ],

  // ---- Effects (true = on, false = off) ----
  effects: {
    loopGlitch: true,                 // glitch burst where the video loops
    glitchAt: [0.33, 0.66],           // extra crackles, as fractions of the standing clip ([] = only at the loop)
    glitchLen: 0.35,                  // length of each crackle in seconds
    hologram: true,                   // see-through, glowing, flickering projector look (designs C and E)
    holoAlpha: 0.78,                  // how solid you look (0.5 = ghostly, 1 = solid)
    holoFlicker: 0.012,               // how often the projector dips (0 = never)
    grain: true,                      // retro-futuristic film grain + VHS wobble (designs C and E)
    demon: "media/demon.png",         // image that flickers behind you now and then ("" = off)
    demonEvery: [4, 12]               // seconds between flickers (random in this range)
  },

  // ---- Projects (used by the easter eggs; 'flyby' = "plane" or an emoji that flies across the page) ----
  projects: [
    { name: "SkyDrift", icon: "✈️", flyby: "plane", url: "", text: "A paper-plane flying game. (Placeholder: real details coming.)" },
    { name: "HandToys", icon: "🖐️", flyby: "🖐️",   url: "", text: "Play with toys using just your hands and the camera. (Placeholder.)" }
  ],

  // ---- Easter eggs ----
  eggs: {
    flybys: false,                    // projects fly across the page now and then; tap to catch
    showScore: false,                 // show the ★ score badge (top left)
    flyEvery: [12, 25],               // seconds between fly-bys (random in this range)
    secrets: true,                    // "Secrets" switch (starts OFF; camera only turns on when the visitor switches it on)
    secretsPlace: "things",           // where the switch sits: "things" (beside the Things I do heading), "list" (inside the list), "corner" (bottom left)
    gesture: "Middle_Finger",         // Middle_Finger, or a built-in: Victory, Thumb_Up, Open_Palm, Pointing_Up, ILoveYou, Closed_Fist
    reward: "hearts"                  // "hearts" = hearts rush at the screen, "projects" = secret level with your projects
  },

  // ---- Background music (made in the browser; plays only after the ♫ Music tap) ----
  music: {
    on: true,                         // false = no music button
    echo: { delay: 0.38, level: 0.3, room: 1.2 },   // voice clips: ONE whispery repeat. delay = seconds, level 0-1 (0 = no repeat), room = reverb seconds
    volume: 0.5,                      // 0 to 1
    bpm: 96,                          // speed
    everyBars: 4,                     // a voice snippet every N bars
    // Voice clips dropped into the music (slightly far away, with one whispery repeat). start/end in seconds; 0/0 = whole file
    voices: [
      { file: "media/idocomputers.m4a", start: 0,    end: 0,   says: "I do computers and stuff" },
      { file: "media/voice.m4a",        start: 0.42, end: 0.98, says: "G'day" },
      { file: "media/voice.m4a",        start: 1.42, end: 2.6, says: "I'm Blake from b.seven" },
      { file: "media/voice.m4a",        start: 4.95, end: 7.5, says: "I ponder the universe…" },
      { file: "media/idocomputers.m4a", start: 0,    end: 0,   says: "I do computers and stuff" }
    ]
  },

  // ---- Media (put files in the media folder with these names) ----
  media: {
    standing: "media/standing.mp4",   // 10 s silent loop of you
    greeting: "media/greeting.mp4",   // you saying hello, with sound
    headshot: "media/headshot.jpg",   // photo saved into the contact
    pointAt:  9.4,                    // second in the greeting when you point at Save Contact
    cropBottom: 0.22,                 // cut this share off the bottom of the video (0 = none, 0.2 = a fifth)
    tickle:   "media/tickle.m4a",       // plays when someone taps you ("Ah, that tickles")
    nonono:   "media/nonono.m4a",       // plays when someone holds on you for 1 s, then you explode
    pointFor: 2.5                     // how many seconds the button glows
  },

  // ---- Visitor stats + skill voting (free Google Sheet; set-up steps in stats/SETUP.md) ----
  stats: {
    url: "",                          // your Apps Script web app link (ends in /exec). "" = all stats OFF
    voting: true,                     // visitors can rate your skills with sliders
    voteButton: "⭐ Rate my skills",   // text on the vote button
    showAverage: false,               // show the visitors' average next to each skill
    minVotes: 3,                      // only show an average once this many people voted
    privacyNote: "Anonymous stats: this page counts visits and skill votes. No names, emails or IP addresses are kept."
  },

  // ---- Hologram colour for design D (Blake style: Miami blue; pink = "#F0508C") ----
  hologramD: { colour: "#2FB4D6" },

  // ---- Hologram tuning (designs A and D) ----
  hologram: {
    colour: "#5effc4",                // mint. Try "#5ec8ff" (blue) or "#ff5ec8" (pink)
    keyThreshold: 55                  // raise if wall shows as dots, lower if you lose bits of you
  }
};
