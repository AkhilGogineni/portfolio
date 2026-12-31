export type Status = "live" | "building" | "offline" | "planned";

export type DiagramNode = {
  id: string;
  label: string;
  sub?: string;
  col: number;
  row: number;
  note: string;
};

export type DiagramEdge = { from: string; to: string; planned?: boolean };

export type Shot = {
  // "image" is a real screenshot in /public; "mock" is a drawn stand-in from components/Mocks.tsx.
  kind: "image" | "mock" | "video";
  frame: "browser" | "phone" | "terminal" | "plain";
  src?: string;
  mock?: string;
  title: string;
  // For stand-ins: what real capture should replace this.
  swap?: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  status: Status;
  statusNote: string;
  when: string;
  story: string;
  // Longer text for the project's own page, one string per paragraph.
  writeup?: string[];
  decisions: { q: string; a: string }[];
  shots: Shot[];
  stack: string[];
  links: { label: string; href: string }[];
  diagram: { nodes: DiagramNode[]; edges: DiagramEdge[] };
};

export const statusLabel: Record<Status, string> = {
  live: "Live",
  building: "In progress",
  offline: "Completed",
  planned: "Planned",
};

export const projects: Project[] = [
  {
    slug: "fitr",
    title: "fitr",
    summary: "A wardrobe and shopping app built around the clothes I actually own.",
    status: "building",
    statusNote: "In active development",
    when: "Aug 2026 – present",
    story:
      `Every wardrobe app I tried opened with a form: type in each shirt, pick a color, pick a category. I wanted one that already knows what's in my closet. fitr starts from a photo or a store link and does the boring part itself, then uses the closet to judge what's worth buying next.`,
    decisions: [
      { q: `Why cut out the background in the browser?`, a: `It's the heaviest step in adding a garment. Running it on the visitor's own GPU, with a slower fallback when there isn't one, means I don't pay for an image server and a photo of someone's bedroom floor never leaves their phone.` },
      { q: `Why can an outfit have a hole in it?`, a: `A slot in an outfit holds one of three things: a piece I own, a piece on my wishlist, or a description of a piece I don't have yet. That third kind is the trick. Putting outfits together writes my shopping list for me.` },
      { q: "Why lock down every table for an app with one user?", a: "Each table has had its own Postgres security policy since the first migration, so no query filters by user by hand. Opening fitr to other people becomes a setting, not a rewrite." },
    ],
    shots: [
      { kind: "mock", frame: "phone", mock: "fitr-wardrobe", title: `Wardrobe`, swap: `Screenshot of the Wardrobe tab` },
      { kind: "mock", frame: "plain", mock: "fitr-cutout", title: `Photo to cutout`, swap: `A real before and after from intake` },
      { kind: "mock", frame: "phone", mock: "fitr-outfit", title: `An outfit with a gap`, swap: `Screenshot of the outfit builder` },
      { kind: "video", frame: "plain", title: `Adding a garment, start to finish`, swap: `30 second screen recording: photo, cutout, tagged item` },
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL (Supabase)", "Cloudflare R2", "Gemini", "WebGPU"],
    links: [{ label: "Code", href: "https://github.com/AkhilGogineni/fitr" }],
    diagram: {
      nodes: [
        { id: "in", label: "Photo or link", sub: "intake", col: 0, row: 1, note: "A garment enters as a camera photo or a pasted product URL. Both paths end in the same item card." },
        { id: "cut", label: "Cutout", sub: "in the browser", col: 1, row: 1, note: "Background removal runs on the user's device with WebGPU, falling back to WASM. No image-processing server to pay for, and raw photos stay local." },
        { id: "app", label: "Next.js server", sub: "server actions", col: 2, row: 1, note: "Server actions receive the cutout, request tags, and write the item. The App Router keeps data fetching on the server." },
        { id: "tag", label: "Gemini", sub: "auto-tagging", col: 3, row: 0, note: "An LLM labels each garment (type, color, style) so nothing is typed by hand." },
        { id: "db", label: "PostgreSQL", sub: "row-level security", col: 3, row: 1, note: "Supabase Postgres with one RLS policy per table. Going multi-user is a config change, not a rewrite." },
        { id: "img", label: "Cloudflare R2", sub: "image storage", col: 3, row: 2, note: "Cutout images live in R2 object storage; the database stores only their keys." },
      ],
      edges: [
        { from: "in", to: "cut" },
        { from: "cut", to: "app" },
        { from: "app", to: "tag" },
        { from: "app", to: "db" },
        { from: "app", to: "img" },
      ],
    },
  },
  {
    slug: "stock-pipeline",
    title: "Real-Time Stock Data Pipeline",
    summary: "A streaming pipeline on AWS from market quotes to a queryable warehouse.",
    status: "offline",
    statusNote: "Torn down to stop AWS charges",
    when: "2025",
    story:
      `I wanted to watch a single record travel from an API all the way into a warehouse and find out where that trip breaks. So I built the trip one AWS service at a time, and it broke in more interesting places than I expected.`,
    decisions: [
      { q: `Why is there a fake data source?`, a: `The free stock API allows about 25 calls a day, and 25 records a day isn't a stream. I wrote a second producer that sends the same record shape with prices drifting a couple of percent, and tested the pipeline against that.` },
      { q: "What broke first?", a: "Firehose. It writes records back to back with no line breaks, so a file reads {...}{...}{...} and Spark sees one broken object. The cleaning job reads each file as plain text and pulls the records apart before parsing them." },
      { q: `Why trigger on upload instead of a schedule?`, a: `A small function listens for new files in the landing folder and starts the Spark job. Work happens when data shows up, and nothing runs when it doesn't.` },
      { q: `What would I do differently?`, a: `I clicked all of it together in the AWS console, so it can't be rebuilt with one command. Next time the infrastructure would be code from the first commit.` },
    ],
    shots: [
      { kind: "mock", frame: "terminal", mock: "stock-producer", title: `Producer sending to Kinesis`, swap: `Terminal capture of mock_stock_producer.py running` },
      { kind: "mock", frame: "terminal", mock: "stock-s3", title: `Parquet, partitioned by symbol`, swap: `Listing of the processed bucket` },
      { kind: "mock", frame: "browser", mock: "stock-query", title: `Querying the warehouse`, swap: `Redshift query editor with real results` },
      { kind: "video", frame: "plain", title: `One file, landing to Redshift`, swap: `Recording of a file moving through each stage` },
    ],
    stack: ["Python", "Kinesis", "Firehose", "S3", "Lambda", "Glue (PySpark)", "Redshift"],
    links: [{ label: "Code", href: "https://github.com/AkhilGogineni/real-time-stock-data-pipeline" }],
    diagram: {
      nodes: [
        { id: "prod", label: "Producers", sub: "real + mock", col: 0, row: 0, note: "One producer polls Alpha Vantage; a mock producer emits the same schema with prices moving within ±2%. Both partition by ticker symbol." },
        { id: "kin", label: "Kinesis", sub: "data stream", col: 1, row: 0, note: "The stream decouples producers from everything downstream. Records for one symbol stay in order on the same shard." },
        { id: "fh", label: "Firehose", sub: "batching", col: 2, row: 0, note: "Firehose batches the stream into files. It writes JSON records back to back with no newline, which the Spark job has to handle." },
        { id: "land", label: "S3 landing", sub: "raw JSON", col: 3, row: 0, note: "The raw zone. Files are deleted after a successful clean so they aren't processed twice." },
        { id: "lam", label: "Lambda", sub: "S3 trigger", col: 4, row: 0, note: "Fires on object-created events, ignores keys outside landing/, and starts the Glue job with the bucket taken from the event." },
        { id: "clean", label: "Glue: clean", sub: "PySpark", col: 4, row: 1, note: "Splits the concatenated JSON, casts types, drops nulls and non-positive values, and deduplicates on (symbol, timestamp)." },
        { id: "pq", label: "S3 processed", sub: "Parquet", col: 3, row: 1, note: "Columnar Parquet partitioned by stock symbol, which keeps per-symbol reads cheap." },
        { id: "load", label: "Glue: load", sub: "PySpark", col: 2, row: 1, note: "Partitioning moves the symbol into the folder path, so this job rebuilds the column with a regex before writing to Redshift." },
        { id: "rs", label: "Redshift", sub: "warehouse", col: 1, row: 1, note: "The final table, typed to match the casts in the load job. I connected QuickSight briefly and dropped it because of its cost." },
      ],
      edges: [
        { from: "prod", to: "kin" },
        { from: "kin", to: "fh" },
        { from: "fh", to: "land" },
        { from: "land", to: "lam" },
        { from: "lam", to: "clean" },
        { from: "clean", to: "pq" },
        { from: "pq", to: "load" },
        { from: "load", to: "rs" },
      ],
    },
  },
  {
    slug: "solar",
    title: "Solar Scheduler",
    summary: "Predicting how long a solar installation will take, for Midwest Solar Power.",
    status: "offline",
    statusNote: "Ran locally; never hosted",
    when: "Jan 2025 – May 2025",
    story:
      `A solar installer was scheduling crews on gut feel. Our student team spent a semester with their staff trying to predict how long a job would take from what's known before anyone climbs a roof: roof type, panel count, drive time, season.`,
    decisions: [
      { q: "Which part was mine?", a: "The service that turns a submitted form into a prediction, and the model tuning. A teammate found that a random forest beat the alternatives; I varied the number of trees and compared error on training, validation and test data to settle the setup." },
      { q: "Why so much translation code?", a: "The model was trained on numbers, and the client thinks in phrases like standing seam metal roof. The API maps every answer to the code the model expects and falls back to a safe default when it sees something new." },
      { q: `What's unfinished?`, a: `The team's form and my API were never joined up, and nothing was hosted. Connecting them and putting it online is on my list.` },
    ],
    shots: [
      { kind: "mock", frame: "browser", mock: "solar-form", title: `Job details in, hours out`, swap: `Screenshot of the dashboard once it calls the API` },
      { kind: "mock", frame: "plain", mock: "solar-chart", title: `Error as the forest grows`, swap: `The error-curve plot from model_code.ipynb` },
      { kind: "mock", frame: "terminal", mock: "solar-api", title: `Calling the prediction API`, swap: `A real request and response from server.py` },
    ],
    stack: ["Python", "Flask", "scikit-learn", "pandas", "React", "Vite", "Firebase Auth"],
    links: [{ label: "Code", href: "https://github.com/AkhilGogineni/solarscheduler" }],
    diagram: {
      nodes: [
        { id: "ui", label: "React UI", sub: "team-built", col: 0, row: 0, note: "A form for job details behind Firebase login, built by teammates. Connecting it to the API is the remaining step." },
        { id: "api", label: "Flask API", sub: "POST /predict", col: 1, row: 0, note: "Takes the job details as JSON and returns the predicted time in hours." },
        { id: "enc", label: "Encoding", sub: "categorical maps", col: 2, row: 0, note: "Answers like roof type or inverter brand are mapped to the numeric codes the model was trained on, with safe defaults for unknown values." },
        { id: "rf", label: "Random Forest", sub: "regression", col: 3, row: 0, note: "Predicts total direct labor time. Loaded once at startup from a saved model file." },
        { id: "data", label: "Install records", sub: "client data", col: 1, row: 1, note: "A few hundred past installations from the client, one row per job." },
        { id: "train", label: "Training", sub: "notebook", col: 2, row: 1, note: "Cleans the records, splits train/validation/test, and sweeps the number of trees while tracking mean absolute error." },
        { id: "model", label: "Saved model", sub: "joblib", col: 3, row: 1, note: "The trained pipeline is serialized once and served by the API." },
      ],
      edges: [
        { from: "ui", to: "api", planned: true },
        { from: "api", to: "enc" },
        { from: "enc", to: "rf" },
        { from: "data", to: "train" },
        { from: "train", to: "model" },
        { from: "model", to: "rf" },
      ],
    },
  },
  {
    slug: "fitfoodfinder",
    title: "Fit Food Finder",
    summary: "Finds nearby restaurant meals that fit a calorie and protein target.",
    status: "live",
    statusNote: "Running on Vercel",
    when: "Sep 2026",
    story:
      `If you track calories and protein, eating out means opening six menus and doing arithmetic. This asks what you have left for the day and ranks real meals from the places actually around you.`,
    decisions: [
      { q: "Why does the page never call a data provider itself?", a: "Four small server functions sit in the middle. API keys stay on the server, and I can cache, retry or swap a provider without touching the page." },
      { q: `How is it fast?`, a: `Nutrition data for 33 chains is rebuilt once a day on a timer and served from the edge. A search only has to find what's nearby and filter a catalog that already exists.` },
      { q: `Why are some prices missing?`, a: `Prices come from each restaurant's own menu page, and I attach one only when the item names match closely. A missing price beats a wrong one.` },
    ],
    shots: [
      { kind: "image", frame: "browser", src: "/demo/fff-desktop.png", title: `Ranked matches for 650 calories and 50g protein` },
      { kind: "image", frame: "phone", src: "/demo/fff-mobile.png", title: `Nearby scan on a phone` },
      { kind: "image", frame: "browser", src: "/demo/fff-filters.png", title: `Filters` },
      { kind: "video", frame: "plain", title: `From location to a ranked meal`, swap: `20 second recording of a nearby scan` },
    ],
    stack: ["JavaScript", "Vercel Functions", "Vercel Cron", "OpenStreetMap", "FatSecret API"],
    links: [
      { label: "Live site", href: "https://fit-food-finder-zeta.vercel.app" },
      { label: "Code", href: "https://github.com/AkhilGogineni/fitfoodfinder" },
    ],
    diagram: {
      nodes: [
        { id: "web", label: "Browser", sub: "vanilla JS", col: 0, row: 1, note: "No framework and no build step. A finished scan is cached locally for six hours, so a reload costs nothing." },
        { id: "cron", label: "Daily cron", sub: "Vercel", col: 0, row: 3, note: "Rebuilds the shared catalog once a day so users never wait on the nutrition provider." },
        { id: "near", label: "/api/nearby", sub: "function", col: 1, row: 0, note: "Finds restaurants around the user. Only chains found nearby are ever shown." },
        { id: "cat", label: "/api/catalog", sub: "function", col: 1, row: 1, note: "Serves nutrition for 33 chains. The CDN keeps it fresh for 22 hours and serves the old copy while a refresh runs." },
        { id: "nut", label: "/api/nutrition", sub: "function", col: 1, row: 2, note: "Looks up chains that are nearby but missing from the catalog." },
        { id: "price", label: "/api/prices", sub: "function", col: 1, row: 3, note: "Crawls each location's own menu page and attaches a price only when the item name matches closely." },
        { id: "osm", label: "OpenStreetMap", sub: "Overpass", col: 2, row: 0, note: "Queried through several Overpass servers in order, falling back when one is rate limited." },
        { id: "fs", label: "FatSecret", sub: "OAuth 1.0", col: 2, row: 1.5, note: "Requests are signed with HMAC-SHA1 inside the function, which also works with Vercel's changing outbound IPs." },
        { id: "menu", label: "Menu pages", sub: "restaurant sites", col: 2, row: 3, note: "The restaurant's own published menu is the source for prices." },
      ],
      edges: [
        { from: "web", to: "near" },
        { from: "web", to: "cat" },
        { from: "web", to: "nut" },
        { from: "web", to: "price" },
        { from: "cron", to: "cat" },
        { from: "near", to: "osm" },
        { from: "cat", to: "fs" },
        { from: "nut", to: "fs" },
        { from: "price", to: "menu" },
      ],
    },
  },
];
