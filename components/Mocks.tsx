// Drawn stand-ins for real captures. Each one is modelled on what the project's code
// actually produces, so swapping in the real screenshot later changes nothing else.
// All values shown are sample data.

const garment: Record<string, string> = {
  tee: "M30 14 L44 8 Q50 14 56 8 L70 14 L84 30 L72 40 L66 32 V88 H34 V32 L28 40 L16 30 Z",
  jacket: "M30 12 L44 8 L50 20 L56 8 L70 12 L86 34 L74 44 L68 34 V90 H52 V24 H48 V90 H32 V34 L26 44 L14 34 Z",
  pants: "M32 8 H68 L74 92 H56 L50 34 L44 92 H26 Z",
  shorts: "M28 20 H72 L78 66 H56 L50 40 L44 66 H22 Z",
  shoe: "M14 64 Q16 46 34 46 L44 36 Q52 34 54 42 L70 54 Q88 58 88 68 V72 H14 Z",
  hoodie: "M30 18 L40 10 Q50 2 60 10 L70 18 L86 40 L74 48 L68 38 V90 H32 V38 L26 48 L14 40 Z M42 14 Q50 26 58 14",
};

function Garment({ kind, tone = 0 }: { kind: keyof typeof garment; tone?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={`garment tone-${tone}`} aria-hidden="true">
      <path d={garment[kind]} />
    </svg>
  );
}

function FitrWardrobe() {
  const items: [keyof typeof garment, string, number][] = [
    ["tee", "White tee", 0], ["jacket", "Black jacket", 3], ["pants", "Cargo pants", 2],
    ["hoodie", "Grey hoodie", 1], ["shoe", "Low sneakers", 0], ["shorts", "Mesh shorts", 2],
  ];
  return (
    <div className="mk mk-app">
      <div className="mk-app-head">
        <b>Wardrobe</b>
        <span>24 pieces</span>
      </div>
      <div className="mk-chips">
        <i className="on">All</i><i>Tops</i><i>Bottoms</i><i>Shoes</i>
      </div>
      <div className="mk-grid">
        {items.map(([k, name, tone]) => (
          <div key={name} className="mk-tile">
            <Garment kind={k} tone={tone} />
            <span>{name}</span>
          </div>
        ))}
      </div>
      <div className="mk-tabs"><i className="on">Wardrobe</i><i>Today</i><i>Outfits</i><i>Watch</i></div>
    </div>
  );
}

function FitrCutout() {
  return (
    <div className="mk mk-split">
      <div className="mk-photo">
        <Garment kind="hoodie" tone={1} />
        <span>Photo</span>
      </div>
      <div className="mk-arrow" aria-hidden="true">→</div>
      <div className="mk-cut">
        <Garment kind="hoodie" tone={1} />
        <span>Cutout, made on device</span>
      </div>
    </div>
  );
}

function FitrOutfit() {
  return (
    <div className="mk mk-app">
      <div className="mk-app-head">
        <b>Friday fit</b>
        <span>3 slots</span>
      </div>
      <div className="mk-slots">
        <div className="mk-slot">
          <Garment kind="jacket" tone={3} />
          <div><b>Black jacket</b><span>Owned</span></div>
        </div>
        <div className="mk-slot">
          <Garment kind="pants" tone={2} />
          <div><b>Cargo pants</b><span>Wishlist</span></div>
        </div>
        <div className="mk-slot gap">
          <Garment kind="shoe" tone={4} />
          <div><b>White low-top sneaker</b><span>Gap · find one</span></div>
        </div>
      </div>
      <div className="mk-tabs"><i>Wardrobe</i><i>Today</i><i className="on">Outfits</i><i>Watch</i></div>
    </div>
  );
}

function Term({ lines }: { lines: [string, string][] }) {
  return (
    <pre className="mk mk-term">
      {lines.map(([cls, text], i) => (
        <span key={i} className={cls}>
          {text}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}

const stockProducer: [string, string][] = [
  ["cmd", "$ python api_to_kinesis/mock_stock_producer.py"],
  ["dim", "Sending data....."],
  ["", "Sent AAPL: $227.31 - Shard: shardId-000000000000"],
  ["", "Sent GOOGL: $206.84 - Shard: shardId-000000000000"],
  ["", "Sent MSFT: $509.12 - Shard: shardId-000000000000"],
  ["", "Sent TSLA: $343.57 - Shard: shardId-000000000000"],
  ["", "Sent AAPL: $229.02 - Shard: shardId-000000000000"],
  ["", "Sent GOOGL: $209.47 - Shard: shardId-000000000000"],
  ["", "Sent MSFT: $498.66 - Shard: shardId-000000000000"],
  ["hl", "Sent TSLA: $351.20 - Shard: shardId-000000000000"],
];

const stockS3: [string, string][] = [
  ["cmd", "$ aws s3 ls s3://ak-market-processed/processed/ --recursive"],
  ["", "processed/_SUCCESS"],
  ["hl", "processed/stock_symbol=AAPL/"],
  ["dim", "    part-00000.snappy.parquet"],
  ["hl", "processed/stock_symbol=GOOGL/"],
  ["dim", "    part-00000.snappy.parquet"],
  ["hl", "processed/stock_symbol=MSFT/"],
  ["dim", "    part-00000.snappy.parquet"],
  ["hl", "processed/stock_symbol=TSLA/"],
  ["dim", "    part-00000.snappy.parquet"],
];

function StockQuery() {
  const rows = [
    ["AAPL", "14:00", "227.84", "41,208"],
    ["AAPL", "15:00", "228.31", "38,917"],
    ["GOOGL", "14:00", "207.62", "36,450"],
    ["GOOGL", "15:00", "208.95", "40,113"],
    ["MSFT", "14:00", "503.77", "39,584"],
    ["TSLA", "14:00", "346.19", "42,076"],
  ];
  return (
    <div className="mk mk-query">
      <pre>
        <span className="kw">SELECT</span> stock_symbol, <span className="fn">DATE_TRUNC</span>(&apos;hour&apos;, trade_timestamp) <span className="kw">AS</span> hour,{"\n"}
        {"       "}<span className="fn">AVG</span>(stock_price), <span className="fn">SUM</span>(trade_volume){"\n"}
        <span className="kw">FROM</span> public.stock_data <span className="kw">GROUP BY</span> 1, 2 <span className="kw">ORDER BY</span> 1, 2;
      </pre>
      <table>
        <thead>
          <tr><th>stock_symbol</th><th>hour</th><th>avg_price</th><th>total_volume</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0] + r[1]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SolarForm() {
  const fields = [
    ["Panel quantity", "19"], ["System rating (kW DC)", "6.84"], ["Roof type", "Asphalt Shingles"],
    ["Array type", "Roof Mount"], ["Drive time (min)", "21"], ["Stories", "2"],
    ["Attachment type", "Flashfoot 2"], ["Install season", "Spring"],
  ];
  return (
    <div className="mk mk-form">
      <div className="mk-form-fields">
        {fields.map(([l, v]) => (
          <label key={l}>
            <span>{l}</span>
            <i>{v}</i>
          </label>
        ))}
      </div>
      <div className="mk-form-out">
        <span>Predicted install time</span>
        <b>38.2<small>hours</small></b>
        <em>Sample output</em>
      </div>
    </div>
  );
}

function SolarChart() {
  return (
    <div className="mk mk-chart">
      <svg viewBox="0 0 520 300" aria-hidden="true">
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="56" x2="500" y1={y} y2={y} className="grid" />
        ))}
        <line x1="56" x2="56" y1="24" y2="252" className="axis" />
        <line x1="56" x2="500" y1="252" y2="252" className="axis" />
        <path className="l l1" d="M60 150 C100 190 150 206 220 210 S400 214 496 215" />
        <path className="l l2" d="M60 70 C100 104 150 116 220 112 S400 120 496 118" />
        <path className="l l3" d="M60 92 C100 132 150 140 220 134 S400 142 496 138" />
        <text x="278" y="286" textAnchor="middle">Number of trees</text>
        <text x="-138" y="22" transform="rotate(-90)" textAnchor="middle">Mean absolute error (minutes)</text>
        <g className="key">
          <rect x="350" y="30" width="10" height="2" className="k1" /><text x="366" y="34">Train</text>
          <rect x="350" y="46" width="10" height="2" className="k2" /><text x="366" y="50">Validation</text>
          <rect x="350" y="62" width="10" height="2" className="k3" /><text x="366" y="66">Test</text>
        </g>
      </svg>
    </div>
  );
}

const solarApi: [string, string][] = [
  ["cmd", "$ curl -X POST localhost:5000/predict \\"],
  ["cmd", "    -H 'Content-Type: application/json' \\"],
  ["cmd", "    -d @job.json"],
  ["dim", ""],
  ["dim", "# job.json (excerpt)"],
  ["", '{ "Panel QTY": 19, "Roof Type": "Asphalt Shingles",'],
  ["", '  "Array Type": "Roof Mount", "Drive Time": 21,'],
  ["", '  "Install Season": "Spring", ... }'],
  ["dim", ""],
  ["hl", '{ "prediction": 38.2 }'],
];

const gcpTerraform: [string, string][] = [
  ["dim", "# main.tf (sketch)"],
  ["", 'resource "google_pubsub_topic" "trades" {'],
  ["", '  name = "crypto-trades"'],
  ["", "}"],
  ["dim", ""],
  ["", 'resource "google_cloud_run_v2_service" "loader" {'],
  ["", '  name     = "trade-loader"'],
  ["", "  location = var.region"],
  ["", "}"],
  ["dim", ""],
  ["", 'resource "google_bigquery_table" "trades" {'],
  ["", "  dataset_id = google_bigquery_dataset.market.dataset_id"],
  ["hl", '  time_partitioning { type = "DAY" }'],
  ["", "}"],
];

export function Mock({ name }: { name: string }) {
  switch (name) {
    case "fitr-wardrobe": return <FitrWardrobe />;
    case "fitr-cutout": return <FitrCutout />;
    case "fitr-outfit": return <FitrOutfit />;
    case "stock-producer": return <Term lines={stockProducer} />;
    case "stock-s3": return <Term lines={stockS3} />;
    case "stock-query": return <StockQuery />;
    case "solar-form": return <SolarForm />;
    case "solar-chart": return <SolarChart />;
    case "solar-api": return <Term lines={solarApi} />;
    case "gcp-terraform": return <Term lines={gcpTerraform} />;
    default: return null;
  }
}
