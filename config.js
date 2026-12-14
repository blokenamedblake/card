/* =====================================================================
   BSEVEN CARD – THE ONLY FILE YOU NEED TO EDIT
   ---------------------------------------------------------------------
   NOTE: Keep the quotes "" and the commas , exactly where they are.
   NOTE: To hide a line, delete it or leave its text empty "".
   ===================================================================== */
window.CARD = {

  // Which design the NFC link opens: "a" (Projector), "b" (Foil), "c" (Arcade)
  design: "a",

  // ---- Who you are ----
  firstName: "Blake",
  lastName:  "",                       // optional, used in the saved contact
  company:   "Bseven",
  title:     "Founder & App Developer",
  tagline:   "Apps, automation and other useful mischief.",
  location:  "Canberra, ACT",
  phone:     "",                       // e.g. "+61 400 000 000" – leave "" to hide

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
    { icon: "📱", title: "Bespoke apps",           text: "Android apps built for one job, done properly.",          level: 92 },
    { icon: "🐍", title: "Python automation",      text: "If it is boring and repeats, a script does it now.",      level: 88 },
    { icon: "🏀", title: "Pro basketball watcher", text: "Courtside energy. Couch location.",                         level: 99 },
    { icon: "❤️", title: "Full-time wife adorer",   text: "Undefeated. Unpaid. Best job going.",                      level: 99 },
    { icon: "🕹️", title: "Retro gaming",           text: "Old games, new hardware, too many controllers.",           level: 81 },
    { icon: "🌱", title: "Indoor hydro",           text: "Growing food under lights, in coco coir.",                  level: 64 },
    { icon: "🏠", title: "Home lab tinkerer",      text: "The network is fine. Mostly.",                              level: 77 }
  ],

  // ---- Media (put files in the media folder with these names) ----
  media: {
    standing: "media/standing.mp4",   // 10 s silent loop of you
    greeting: "media/greeting.mp4",   // you saying hello, with sound
    headshot: "media/headshot.jpg",   // photo saved into the contact
    pointAt:  6.5,                    // second in the greeting when you point at Save Contact
    pointFor: 2.5                     // how many seconds the button glows
  },

  // ---- Hologram tuning (design A) ----
  hologram: {
    colour: "#2FB4D6",                // Miami blue. Try "#F0508C" (Miami pink)
    keyThreshold: 55                  // raise if wall shows as dots, lower if you lose bits of you
  }
};
