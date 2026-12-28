import { GUIDES, type Guide } from "./guides";

/**
 * The public page for each kind of thing people swap. Only kinds with
 * something useful to say get a page, so no two read alike.
 */
export type CategoryGuide = {
  slug: string;
  categoryIds: string[];
  /** Picks items by their title, for kinds that cut across categories. */
  titles?: RegExp;
  /** Short name for links. */
  name: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  swapsWell: string[];
  check: { title: string; points: string[] };
  fair: string;
  /** Longer answers to things people look up about this kind of item. */
  more?: { title: string; text?: string; points?: string[] }[];
  questions: { q: string; a: string }[];
  /** Guides worth reading next. */
  guides?: Guide[];
  /** When the words last really changed, if that was after launch. */
  updated?: string;
};

const KEYWORDS_ADDED = "2026-12-28";

export const CATEGORY_GUIDES: CategoryGuide[] = [
  {
    slug: "books",
    categoryIds: ["books"],
    name: "Books",
    title: "Book swap India: exchange old books with readers near you",
    description: "Exchange old books for ones you haven't read. List novels, comics and children's books on Zwyp and swap with readers near you in India, free.",
    heading: "Swap books you've finished for ones you haven't",
    intro:
      "Most books are read once and then sit on a shelf. On Zwyp you can put up the ones you're done with, see what other readers near you have, and exchange them in person. There is no cover price to argue about and nothing to post.",
    swapsWell: [
      "Novels and non-fiction in good condition",
      "A full series or a set by one author, which is easier to agree on than single paperbacks",
      "Children's books, since kids outgrow them quickly",
      "Comics, manga and graphic novels",
      "Cookbooks, art books and other hardbacks that cost a lot new",
    ],
    check: {
      title: "What to check before you exchange books",
      points: [
        "Edition and year, for anything with a syllabus. An old edition may have different chapters.",
        "Missing or loose pages. Flick through to the end, not just the first chapter.",
        "Writing and highlighting. Fine for a novel, annoying in a question bank with the answers filled in.",
        "Damp, mould or insect marks, which can spread to the rest of your shelf.",
        "Whether it's an original print. Photocopied and pirated copies aren't allowed on Zwyp.",
      ],
    },
    fair:
      "Swapping book for book usually works: one novel for one novel, whatever the printed price. For textbooks, compare what each would cost second-hand. A current medical or engineering text can fairly go for three or four paperbacks.",
    questions: [
      { q: "Can I exchange textbooks and exam books too?", a: "Yes. Course books have their own page, with what to check on editions and syllabus: see Textbooks and college gear below." },
      { q: "Can I swap textbooks for novels?", a: "Yes. You can swap anything for anything, as long as the other person agrees. Say in your listing what you'd like to read, and people can offer it." },
      { q: "Can I give books away instead?", a: "Yes. Choose \"Give away\" when you list them. People tell you why they'd like them, and you pick who gets them." },
    ],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "textbooks",
    categoryIds: [],
    titles: /\b(text ?books?|jee|neet|ncert|gate|upsc|cbse|engineering|semester|calculator|drafter|lab coat|arduino|raspberry)\b/i,
    name: "Textbooks and college gear",
    title: "Swap textbooks online: engineering, JEE and NEET books",
    description: "Exchange engineering, semester, JEE and NEET books with students near you, plus calculators, drafters, lab coats and Arduino kits. Free on Zwyp.",
    heading: "Swap textbooks and college gear you're done with",
    intro:
      "Last semester's books are no use to you and exactly what a junior needs. On Zwyp you can exchange engineering books, JEE and NEET material, calculators, drafters, lab coats and electronics kits with someone nearby, and get next semester's in return. No money changes hands.",
    swapsWell: [
      "Engineering books from the semester you've just finished, listed as one set",
      "JEE and NEET books: question banks, coaching modules and NCERTs",
      "Scientific calculators, which many people stop using after college",
      "Mini drafters, drawing boards and instrument boxes, often needed for only a semester or two",
      "Lab coats, safety goggles, Arduino boards and sensor kits",
    ],
    check: {
      title: "What to check before you exchange textbooks",
      points: [
        "The edition and year against your own syllabus. NCERT has revised several books in recent years.",
        "The university or scheme, for local-author semester books. The same subject can have different units elsewhere.",
        "Answers already marked in a question bank. Pencil rubs out; pen doesn't.",
        "That a coaching set is complete, module by module.",
        "That it's an original print. Photocopied and pirated books aren't allowed on Zwyp.",
      ],
    },
    fair:
      "Swap a semester for a semester: your third-semester set for someone's fourth. When the sets don't match, compare what each would cost second-hand. A calculator or a drafter is a handy extra to even things out.",
    more: [
      {
        title: "How can students get textbooks without buying them?",
        text: "Swap with a senior who has just finished the course, borrow from the college library or book bank, or ask for a set someone is giving away. Start a week or two before the semester, when seniors are clearing their shelves. On Zwyp you can list the books you've finished, write the ones you need as what you'd like in return, and see who offers.",
      },
      {
        title: "What to do with old college books",
        points: [
          "Current edition and clean: swap them for next semester's books, or for anything else you need.",
          "Useful, but nobody has offered a swap: give them away to a junior, or to your department's book bank if it has one.",
          "Out-of-date syllabus: keep the reference books and list the rest as free, saying the year plainly.",
          "Torn, damp or full of answers: send them for paper recycling.",
        ],
      },
      {
        title: "Exchanging a calculator, drafter, lab coat or Arduino kit",
        points: [
          "Scientific calculator: press every key and work out a sum you know the answer to. Check that your exam allows that model.",
          "Engineering drafter: clamp it to a board, slide it across, and see that the scales stay parallel. A loose joint ruins a drawing sheet.",
          "Lab coat: check the size, the buttons, and the sleeves for burns and acid holes. Wash it before you use it.",
          "Arduino kit: plug the board in and upload the Blink example. Count the sensors and wires against the list.",
        ],
      },
    ],
    questions: [
      { q: "Can I swap JEE books for NEET books, or for college books?", a: "Yes, if the other person agrees. A student who has finished entrance exams often wants first-year books, so say in your listing that you'd take either." },
      { q: "I'm under 18. Can I use Zwyp for exam books?", a: "Members must be 18 or older. A parent can open the account, list the books and come with you to meet the other person." },
      { q: "Are coaching institute modules allowed?", a: "Original printed modules that you own are fine. Photocopies, scans and PDFs aren't." },
      { q: "Can I exchange books by courier?", a: "Zwyp doesn't deliver, and swaps are handed over in person. Agree on somewhere easy for both of you, such as the college gate or library." },
    ],
    guides: [GUIDES.noMoney, GUIDES.value, GUIDES.safety],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "hostel",
    categoryIds: [],
    titles: /\b(hostel|study table|study lamp|table lamp|lamp|kettle|mattress|bucket|extension|chair|rack|induction|mini fridge|bedside|organi[sz]er)\b/i,
    name: "Hostel and campus",
    title: "Swap hostel items: a free exchange app for students",
    description: "A free campus swap for students in India. Exchange hostel items such as study tables, kettles, lamps, headphones and cycles with people near you on Zwyp.",
    heading: "Swap hostel items with students near you",
    intro:
      "Every summer, final-years leave behind the things first-years buy a few weeks later. Zwyp is a free exchange app where students can pass them on instead: list your study table, kettle or cycle, say what you need, and swap with someone on or near your campus.",
    swapsWell: [
      "Study tables, chairs, bookshelves and laptop stands",
      "Kettles, extension boards, lamps, buckets and drying racks",
      "Headphones, Bluetooth speakers, keyboards and mice",
      "Mattresses and bedding, clean and with honest photos",
      "Cycles, guitars and sports gear that won't fit in the train home",
    ],
    check: {
      title: "What to check before you swap hostel items",
      points: [
        "Your hostel's rules. Many don't allow kettles, induction cooktops or heaters in rooms.",
        "Plugs, wires and switches on anything electrical. Leave it if a wire is cut or taped.",
        "Under mattresses and inside drawers for bed bugs.",
        "Whether a study table folds or comes apart, and fits the door and the stairs.",
        "Whether the furniture is yours to swap. Hostel beds and tables with a number painted on them belong to the college.",
      ],
    },
    fair:
      "Think in terms of what each would cost to replace this week. A study table for a pair of headphones, or a kettle and a lamp for an extension board and a chair, can suit both sides. If you leave tomorrow, a quick yes is worth more than a perfect match.",
    more: [
      {
        title: "When to list things on campus",
        points: [
          "Two to three weeks before you leave: tables, cycles and anything big. This is the best time to find a real swap.",
          "In the last week: choose \"Either\", so people can also ask for it free.",
          "In the first weeks of a new year: say what you're looking for. New students are bringing doubles from home.",
        ],
      },
      {
        title: "How to exchange a study table",
        text: "Photograph it from the front, the side and underneath. Write the length, width and height, whether it folds, and which floor it's on. Agree who carries it and when, and let the warden or guard know if your hostel needs a gate pass. If it's only going to another block, two people and ten minutes will do.",
      },
    ],
    questions: [
      { q: "Is there an app to swap things on campus in India?", a: "Yes. Zwyp works in your phone's browser at zwyp.in, and it's free. Set your location to the area around your college and the nearest items come first." },
      { q: "Is Zwyp only for students?", a: "No. Anyone aged 18 or over in India can join, so you can also swap with people living near the campus. Zwyp doesn't check college IDs, so meet at a gate, canteen or common room." },
      { q: "What if I'm leaving and nobody has swapped?", a: "Edit the listing to \"Give away\" and pick someone who can collect today. It beats leaving it in the corridor." },
    ],
    guides: [GUIDES.moving, GUIDES.noMoney, GUIDES.safety],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "clothes",
    categoryIds: ["fashion"],
    name: "Clothes and shoes",
    title: "Clothes exchange app: swap old clothes online in India",
    description: "Exchange old clothes, or an outfit worn only once, for something you'll wear. Swap sarees, lehengas, jackets and shoes near you on Zwyp, free.",
    heading: "Exchange old clothes for something you'll wear",
    intro:
      "The lehenga worn to one wedding, the jeans that no longer fit, the jacket from a winter you spent somewhere colder. On Zwyp you can exchange clothes with someone nearby who will wear them, and pick up something new to you in return.",
    swapsWell: [
      "Occasion wear: sarees, lehengas, sherwanis and suits worn once or twice",
      "Winter jackets and thermals, for people travelling or moving north",
      "Denim and branded basics in good condition",
      "Shoes that were the wrong size from the start",
      "Baby and children's clothes, best listed as a bundle by age",
    ],
    check: {
      title: "What to check before you swap clothes",
      points: [
        "Measurements, not just the size on the label. Ask for chest, waist and length in inches.",
        "Underarms, collar and hems, where wear shows first.",
        "Zips, hooks and buttons. Try every one.",
        "For shoes, the sole and the inside heel.",
        "Wash everything before you hand it over, and again when you get it home.",
      ],
    },
    fair:
      "Think about how much wear is left, not what it cost. A saree worn once and a good winter jacket can be an even swap even if one had a much higher price tag. For everyday clothes, two or three pieces for one better piece is normal.",
    more: [
      {
        title: "What to do with an outfit you wore only once",
        text: "Swap it while it's still in style. Have it cleaned, photograph it on a hanger in daylight, and give the measurements and any alterations. Wedding season is when others are looking for the same thing, so list it a month or two before. Ask for another occasion outfit in your size, or for something you'll use every week.",
      },
    ],
    questions: [
      { q: "Can I exchange clothes for something that isn't clothes?", a: "Yes. Plenty of people would take books, a lamp or a plant for a jacket. Write what you'd like in return and see who offers." },
      { q: "What about clothes that are too worn to swap?", a: "Don't list anything torn or stained as if it were good. Worn cotton makes good cleaning cloth, and some NGOs and textile recyclers collect the rest." },
    ],
    guides: [GUIDES.gifts, GUIDES.kids],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "phones",
    categoryIds: ["phones"],
    name: "Phones and tablets",
    title: "Exchange your old phone for something else: phone swap",
    description: "Swap an old phone or tablet for a camera, a console or another phone. What to wipe and check first, and how to exchange with someone near you on Zwyp.",
    heading: "Exchange your old phone for something you'll use",
    intro:
      "Shops usually take an old phone only against a new one they're selling. On Zwyp you can exchange a phone or tablet directly with another person, for a different phone or for something else entirely, such as headphones, a camera or a cycle.",
    swapsWell: [
      "Phones up to about four years old that still get updates",
      "Tablets, which many homes use for a few months and forget",
      "Older phones that work, as a first phone or a spare",
      "Phones with the box, bill and original charger",
    ],
    check: {
      title: "What to do before you swap a phone",
      points: [
        "Giving one away: back it up, sign out of your Google account or iCloud, turn off Find My, then erase it. A phone still locked to your account is useless to the next person.",
        "Remove your SIM and memory card, and sign out of UPI and banking apps before you erase it.",
        "Getting one: dial *#06# to see its IMEI number, and check it on the government's Sanchar Saathi site (sancharsaathi.gov.in) to see whether it was reported lost or stolen.",
        "Put in your own SIM and make a call. Try the cameras, speaker, charging port, fingerprint reader and every edge of the screen.",
        "Look at battery health in the settings if the phone shows it, and ask for the bill.",
      ],
    },
    fair:
      "Look up what the same model, storage and condition sells for second-hand, and do the same for what you're being offered. Phones lose value quickly, so use this month's prices, not what you paid.",
    more: [
      {
        title: "Old phone lying at home? What to do with it",
        points: [
          "It works and still gets updates: swap it for something you'll use, or for headphones or a speaker.",
          "It works but no longer gets updates: give it to someone for calls and music, and tell them so. It isn't a good choice for banking apps.",
          "It doesn't switch on: offer it for parts, saying so in the title, or hand it to an authorised e-waste collection point.",
          "The battery is swollen: don't charge it, post it or swap it. Take it straight to e-waste collection.",
        ],
      },
    ],
    questions: [
      { q: "Can I swap a phone with a cracked screen?", a: "Yes, if you say so clearly and show it in the photos. Someone may want it for parts or be happy to repair it." },
      { q: "Is it safe to swap a phone with a stranger?", a: "Meet somewhere public, check the IMEI, and test the phone with your own SIM before you hand yours over. Don't confirm the swap on Zwyp until you're satisfied." },
    ],
    guides: [GUIDES.declutter, GUIDES.safety],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "electronics",
    categoryIds: ["electronics"],
    name: "Electronics",
    title: "Exchange headphones, speakers, keyboards and gadgets",
    description: "Swap headphones, earphones, Bluetooth speakers, keyboards, mice and laptops with people near you on Zwyp. Free, with what to test before you agree.",
    heading: "Swap electronics you no longer switch on",
    intro:
      "Every home has a drawer of working gadgets nobody uses. Put yours up on Zwyp and exchange it for something you'd actually plug in. You meet the person, test both things, and only then swap.",
    swapsWell: [
      "Headphones, earphones and Bluetooth speakers",
      "Keyboards, mice, monitors and other desk gear",
      "Laptops that still run a current system",
      "Smartwatches and fitness bands",
      "Routers, streaming sticks and power banks in good health",
    ],
    check: {
      title: "What to test before you swap electronics",
      points: [
        "See it switched on. Meet somewhere with a power socket if it needs one, such as a cafe.",
        "Charge it for a few minutes. A battery that jumps or drops quickly is near the end.",
        "Try every port, button and channel, not only the obvious ones.",
        "For laptops and watches, make sure the old owner has signed out and erased their data.",
        "Swollen batteries are dangerous. Don't swap them; take them to an e-waste collection point.",
      ],
    },
    fair:
      "Check the second-hand price of both things and look for roughly equal amounts. The original box, bill or time left on the warranty is worth a little extra. Missing chargers and worn ear pads are worth a little less.",
    more: [
      {
        title: "Checks for the gadgets people swap most",
        points: [
          "Headphones: play the same song in both ears, pair them with your own phone, and move the cable or hinge while it plays. Worn ear pads can usually be replaced.",
          "Earphones: check both buds charge and connect. Clean them with a dry cloth and fit new tips. Many people won't share in-ear buds, so say if spare tips are included.",
          "Bluetooth speaker: turn it up for a full song and listen for rattling. Then run it for ten minutes off the charger.",
          "Keyboard and mouse: type every key into a blank note, try both mouse buttons and the wheel, and look for the tiny USB receiver if it's wireless.",
        ],
      },
      {
        title: "Want new headphones without spending?",
        text: "Look around for something you own that costs about the same second-hand: a speaker, a game, a power bank, a jacket. List it on Zwyp and write \"headphones\" as what you'd like in return. You're looking for one person with a spare pair, so the wider you leave the brand, the sooner you'll find them.",
      },
    ],
    questions: [
      { q: "Can I list something that doesn't work?", a: "Yes, if you say so plainly in the title and description. People who repair things look for exactly that. Never leave it for them to find out." },
      { q: "Does Zwyp give a warranty on swapped items?", a: "No. Items are swapped as they are between two people, so test before you hand yours over. If the maker's warranty is still running, ask for the bill." },
    ],
    guides: [GUIDES.noMoney, GUIDES.value],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "games-and-consoles",
    categoryIds: ["gaming"],
    name: "Games and consoles",
    title: "Swap video games in India: PS5, PS4, Xbox and Switch",
    description: "Finished a game? Swap it for one you haven't played. Exchange console games, controllers and consoles with players near you on Zwyp, for free.",
    heading: "Swap games you've finished for ones you haven't",
    intro:
      "A story game is worth most to someone who hasn't played it. On Zwyp you can swap finished discs and cartridges with other players near you, or exchange a console and controllers you've stopped using.",
    swapsWell: [
      "PS4, PS5 and Xbox discs, and Switch cartridges",
      "Controllers, charging docks and headsets",
      "Older consoles with a few games, as one bundle",
      "Board games and card games with all their pieces",
    ],
    check: {
      title: "What to check before you swap games",
      points: [
        "The disc surface, tilted under a light. Light marks are fine; deep scratches or cracks aren't.",
        "That it's the right version for your console and region.",
        "Codes in the box. Extras that need a code have usually been used already.",
        "Controller sticks. Slow drift when nobody is touching them means a repair is due.",
        "On consoles, that the previous owner has signed out and reset it, and that it isn't banned from online play.",
        "For board games, count the pieces against the rule book.",
      ],
    },
    fair:
      "Game for game works when both came out around the same time. A new release is worth two or three older ones. Sports games lose most of their value when the next year's comes out.",
    questions: [
      { q: "Can I swap digital games or accounts?", a: "No. Zwyp is for physical things you own. Digital games are tied to an account, and sharing or trading accounts usually breaks the store's rules." },
      { q: "Can I swap a game for something else?", a: "Yes. List it, say what you'd like, and people can offer anything they have on Zwyp." },
    ],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "musical-instruments",
    categoryIds: ["music"],
    name: "Musical instruments",
    title: "Exchange a guitar or keyboard: swap instruments",
    description: "Exchange a guitar, keyboard, tabla or ukulele you've stopped playing. Swap musical instruments with people near you on Zwyp, and what to check first.",
    heading: "Exchange an instrument you've stopped playing",
    intro:
      "A lot of guitars are bought in January and quiet by March. If yours is gathering dust, swap it on Zwyp for a different instrument, or for something you'll use more. It's also a cheap way to try an instrument before you commit to one.",
    swapsWell: [
      "Acoustic and electric guitars, ukuleles and basses",
      "Keyboards with their adaptor and stand",
      "Tabla, harmonium, cajon and hand percussion",
      "Pedals, small amplifiers, microphones and stands",
    ],
    check: {
      title: "What to check before you swap an instrument",
      points: [
        "Play it, or bring a friend who can. Ten minutes tells you more than any photo.",
        "On guitars, look along the neck for a bend, play every fret for buzzing, and turn each tuning peg.",
        "On keyboards, press every key softly and hard, and try the sustain and headphone sockets.",
        "Cracks in the body, bridge or drum skin. Humidity does more damage than playing.",
        "What comes with it: case, strap, adaptor, spare strings.",
      ],
    },
    fair:
      "Compare second-hand prices for the exact model. Beginner instruments from different makers are often close enough in value to swap evenly. New strings or a proper case can balance a small gap.",
    questions: [
      { q: "Can I swap a guitar for a camera?", a: "Yes, if someone with a camera wants a guitar. Write \"a camera\" as what you'd like in return and people can offer theirs." },
      { q: "My guitar has been lying unused for years. Is it still worth swapping?", a: "Usually, yes. Wipe it down, put on new strings and check that the neck is straight. Say how long it's been unplayed, and record a few chords so people can hear it when they ask." },
      { q: "How do I hand over something large?", a: "Agree in chat where to meet. For a full-size keyboard or amp, somewhere close to one of you with a power socket works best." },
    ],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "cameras",
    categoryIds: ["cameras"],
    name: "Cameras and lenses",
    title: "Swap cameras and lenses with photographers near you",
    description: "Exchange a DSLR, mirrorless or film camera, or a lens you never use. Swap photo gear with people near you on Zwyp, with a checklist for testing it.",
    heading: "Swap cameras and lenses you rarely take out",
    intro:
      "Changing camera systems, moving from DSLR to mirrorless, or curious about film? Swapping lets you change gear without selling at a loss first. Put yours up on Zwyp and see what photographers near you would exchange.",
    swapsWell: [
      "Prime and zoom lenses, as long as you name the mount",
      "DSLR and mirrorless bodies with a known shutter count",
      "Film cameras that have been tested with a roll",
      "Action cameras, tripods, flashes and bags",
    ],
    check: {
      title: "What to check before you swap camera gear",
      points: [
        "The lens mount. A Canon EF lens doesn't fit a Nikon body.",
        "Shine a phone torch through the lens for fungus, haze and scratches. Fungus is common in humid cities.",
        "Take your own memory card, shoot a few frames and zoom in on them.",
        "Photograph a plain bright wall at a small aperture to show up dust on the sensor.",
        "The shutter count, and whether the battery and charger are originals.",
        "On film cameras, open the back and look at the light seals and the shutter at slow speeds.",
      ],
    },
    fair:
      "Lenses hold their value better than bodies. Look up the second-hand price of the exact version, and allow for shutter count and any marks on the glass.",
    questions: [
      { q: "Can I swap a lens for one with a different mount?", a: "Yes, that's one of the best reasons to swap: someone changing systems the other way may want exactly what you have." },
      { q: "Where should we meet to test a camera?", a: "Somewhere public with decent light and a table, such as a cafe. Bring your own memory card." },
    ],
  },
  {
    slug: "furniture",
    categoryIds: ["furniture", "home"],
    name: "Furniture and home",
    title: "Exchange old furniture or give it away near you",
    description: "Moving out or redecorating? Exchange old furniture and home things with people near you on Zwyp, or give them away to someone who'll collect.",
    heading: "Exchange old furniture, or pass it on when you move",
    intro:
      "Furniture is hard to sell in a hurry and a shame to leave behind. On Zwyp, people in your area can offer something for your study table, or simply tell you why they need it and come and collect it.",
    swapsWell: [
      "Study tables, office chairs and bookshelves",
      "Single beds, mattresses in clean condition and clothes racks",
      "Lamps, mirrors, rugs and curtains",
      "Mixers, kettles, cookware and dinner sets",
      "Cots and high chairs, which are only needed for a year or two",
    ],
    check: {
      title: "What to sort out before you swap furniture",
      points: [
        "Measure it, and measure your door, stairs and lift too. Put the size in your listing.",
        "Say which floor it's on, whether there's a lift, and whether it comes apart.",
        "Look underneath and behind for termites, bed bugs, rust and loose joints.",
        "Agree who arranges and pays for the tempo before the day. Zwyp doesn't do delivery.",
        "Ask your building about gate passes and moving hours.",
      ],
    },
    fair:
      "With large things, convenience counts. A person who collects tomorrow with their own transport is worth more than a slightly better offer next month. If you're moving out soon, choose \"Swap or give away\" and see both kinds of reply.",
    more: [
      {
        title: "Extra mixer grinder or an old appliance lying unused?",
        points: [
          "Working: swap it. A spare mixer, iron, toaster or fan suits someone setting up a first kitchen.",
          "Before you list a mixer grinder: run each jar for a few seconds, look at the rubber coupler underneath, and check the lids and blades.",
          "Before you list anything electrical: switch it on in the photo, and say how old it is and whether you have the bill.",
          "Not working: say so plainly for people who repair things, or take it to an authorised e-waste collection point.",
        ],
      },
    ],
    questions: [
      { q: "How do I give away furniture for free?", a: "List it as \"Give away\". People nearby tell you why it should go to them, you choose one, and you agree a time to collect in chat." },
      { q: "Is it safe to let someone come home to collect?", a: "Have another person with you, bring the item to the entrance or lobby if you can, and keep your messages in Zwyp's chat so there's a record." },
    ],
    guides: [GUIDES.moving, GUIDES.declutter, GUIDES.gifts],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "cycles",
    categoryIds: ["bikes"],
    name: "Bikes and cycles",
    title: "Swap a bicycle: exchange your old cycle near you",
    description: "Exchange an old bicycle for a different size or type, or for something else. Swap cycles with people near you on Zwyp, with a quick test-ride checklist.",
    heading: "Exchange an old cycle for one that fits",
    intro:
      "Children outgrow cycles faster than they wear them out, and plenty of grown-ups' cycles live on a balcony. Swap yours on Zwyp for a bigger size, a different type, or something you'll get more use from.",
    swapsWell: [
      "Children's cycles, swapped up a size as they grow",
      "City and hybrid cycles for commuting",
      "Geared and mountain cycles that need a rider",
      "Helmets, locks, pumps, lights and indoor trainers",
    ],
    check: {
      title: "What to check before you swap a cycle",
      points: [
        "Ride it. Go through every gear and brake hard at least once.",
        "The frame, especially around the joins, for cracks or dents.",
        "Spin each wheel and watch for a wobble against the brake pads.",
        "The chain, brake pads and tyres. A cycle that needs all three will cost you a visit to the shop.",
        "The frame number and, if there is one, the bill, so you know it isn't stolen.",
        "Don't take a helmet that has been in a crash, even if it looks fine.",
      ],
    },
    fair:
      "Compare second-hand prices, then take off what it needs. A serviced cycle with new tyres is worth noticeably more than the same one with flat tyres and rust.",
    questions: [
      { q: "Can I swap motorbikes or cars on Zwyp?", a: "People do list them. Swapping one takes more than a handshake: check that the registration certificate (RC), insurance and pollution certificate match the vehicle, look for unpaid loans or fines, and transfer the RC through the RTO. Until that's done, the old owner is still the one on record." },
      { q: "What can I do with a bicycle no one uses?", a: "Pump the tyres, oil the chain and see how it rides. If it's sound, swap it for something the family will use, or give it to someone who needs it to get to work or school. If the frame is cracked, only the parts are worth passing on." },
      { q: "What size cycle does my child need?", a: "Go by height rather than age, and let them sit on it: they should be able to touch the ground with both feet." },
    ],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "sports-and-fitness",
    categoryIds: ["sports"],
    name: "Gym and sports gear",
    title: "Exchange unused gym equipment and sports gear near you",
    description: "Unused gym equipment at home? Exchange dumbbells, a treadmill, a cricket bat or a badminton racket with someone near you on Zwyp, or give it away.",
    heading: "Exchange gym equipment nobody at home uses",
    intro:
      "The treadmill holding up laundry and the dumbbells behind the door are just what someone nearby is about to buy. On Zwyp you can swap home gym and sports gear for something you'll use, or give it to a person who'll come and collect it.",
    swapsWell: [
      "Dumbbells, plates, kettlebells and resistance bands",
      "Exercise cycles, treadmills and benches",
      "Cricket bats and pads, badminton and tennis rackets",
      "Yoga mats and rollers in clean condition",
      "Children's sports shoes, skates and kit, by size",
    ],
    check: {
      title: "What to check before you swap gym equipment",
      points: [
        "Run a treadmill or exercise cycle for five minutes, and listen for slipping or grinding.",
        "Look at cables, pins, welds and clamps on anything that holds weight. Don't take one with a crack.",
        "Weigh plates and dumbbells if the marking has worn off.",
        "Rackets and bats: look along the frame, press the strings, and check the handle for splits.",
        "Measure large machines, and ask whether they fold and how many people it takes to carry them.",
        "Don't take a used helmet that has been in a crash.",
      ],
    },
    fair:
      "Weights hold their value because they don't wear out. Machines lose it quickly, since they're awkward to move and may need servicing. Someone who brings two friends and a tempo for your treadmill is already offering you something.",
    questions: [
      { q: "How do I get rid of a treadmill?", a: "List it with its size, floor and working condition, and choose \"Either\" so people can offer a swap or ask for it free. Make clear that whoever takes it arranges the transport." },
      { q: "Can I swap a gym membership?", a: "No. Zwyp is for physical things you own, not memberships or services." },
    ],
    guides: [GUIDES.declutter, GUIDES.moving],
    updated: KEYWORDS_ADDED,
  },
  {
    slug: "toys",
    categoryIds: ["kids"],
    name: "Toys and kids' things",
    title: "Toy exchange: swap kids' toys and baby things",
    description: "Swap toys your children have outgrown for ones they'll play with. A free toy and baby-things exchange with other parents near you on Zwyp.",
    heading: "Swap toys they've outgrown for ones they'll play with",
    intro:
      "To a child, a toy that's new to them is a new toy. On Zwyp, parents exchange what their children have outgrown for the next stage, with other families nearby and without buying anything.",
    swapsWell: [
      "Building blocks and train sets, by the box",
      "Puzzles and board games with every piece",
      "Ride-ons, scooters and tricycles",
      "Prams, carriers and high chairs",
      "Picture books and activity kits, bundled by age",
    ],
    check: {
      title: "What to check before you swap toys",
      points: [
        "Small parts and loose button batteries, if it's going to a child under three.",
        "Sharp edges, peeling paint and cracked plastic.",
        "Battery compartments for leaks and rust. Bring batteries to test it.",
        "Straps, brakes and folding locks on prams. Fold and open them yourself.",
        "Wash or wipe everything before it changes hands.",
        "Don't take a used car seat unless you know its age and that it has never been in a crash.",
      ],
    },
    fair:
      "Bundles are easiest. A box of things for ages two to three against a box for ages four to five feels fair to both families, and nobody has to price a wooden duck.",
    questions: [
      { q: "Can my child use Zwyp?", a: "Members must be 18 or older, so a parent should list things and meet the other family. Children are welcome to help choose." },
      { q: "Can I give toys away instead of swapping?", a: "Yes. Choose \"Give away\", and pick the family or person you'd like to have them." },
    ],
    guides: [GUIDES.kids, GUIDES.gifts],
    updated: KEYWORDS_ADDED,
  },
];

/** Whether an item belongs on this page. */
export const fits = (guide: CategoryGuide, item: { title: string; categoryId: string }) =>
  guide.categoryIds.includes(item.categoryId) || Boolean(guide.titles?.test(item.title));

export const categoryPath = (guide: CategoryGuide) => `/swap/${guide.slug}`;
export const findCategory = (slug: string) => CATEGORY_GUIDES.find((guide) => guide.slug === slug);
