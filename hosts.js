const CATEGORIES = [
    { id: "all", label: "All Stacks" },
    { id: "Python", label: "Python" },
    { id: "Node.js", label: "Node.js / JS" },
    { id: "Go", label: "Go (Golang)" },
    { id: "Rust", label: "Rust" },
    { id: "Java", label: "Java / Kotlin" },
    { id: "PHP", label: "PHP" },
    { id: "Ruby", label: "Ruby" },
    { id: ".NET", label: "C# / .NET" },
    { id: "Docker", label: "Docker / Any" },
    { id: "Static", label: "Static Web" }
];

const HOSTS_DATABASE = [
    {
        id: "render",
        name: "Render",
        tagline: "Deploy web services, APIs, containers, and static sites straight from Git.",
        plan: {"kind": "Recurring free tier", "allowance": "750 web instance hours per workspace per month", "overage": "Free web services pause when the workspace runs out of instance hours.", "tradeoff": "Web services sleep after 15 minutes. Free Postgres expires after 30 days.", "url": "https://render.com/docs/free", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "512 MB",
        ramValue: 512,
        sleep: "Sleeps after 15 minutes",
        coldStartSec: 60,
        database: "Postgres (expires after 30 days)",
        includesDatabase: true,
        docker: true,
        languages: ["Python", "Node.js", "Go", "Rust", "Java", "PHP", "Ruby", ".NET", "Docker", "Static"],
        frameworks: ["Flask", "Django", "FastAPI", "Express", "Next.js", "Gin", "Actix", "Spring Boot", "Laravel", "Rails"],
        features: ["Free SSL", "Native Git Integration", "Docker support", "Static Site Hosting"],
        drawbacks: ["Web services take about a minute to wake. Free PostgreSQL databases expire after 30 days."],
        url: "https://render.com",
        sourceUrl: "https://render.com/docs/free",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Any App to Render",
            steps: [
                { text: "Push your code to GitHub or GitLab." },
                { text: "Create a `render.yaml` or set configuration manually in Render Dashboard:", code: "services:\n  - type: web\n    name: my-app\n    env: docker # or node, python, go, etc.\n    plan: free\n    buildCommand: docker build -t app .\n    startCommand: ./app" },
                { text: "In Render Dashboard, select **New +** -> **Web Service** and connect your repository." },
                { text: "Select **Free Tier** and click **Create Web Service**." }
            ]
        }
    },
    {
        id: "pythonanywhere",
        name: "PythonAnywhere",
        tagline: "Deploy a Python web app with a browser-based shell and a managed WSGI environment.",
        plan: {"kind": "Recurring free tier", "allowance": "1 web app with 1 worker and 512 MiB disk", "overage": "The free web app expires after one month.", "tradeoff": "New free accounts do not get a managed MySQL database.", "url": "https://help.pythonanywhere.com/pages/FreeAccountsFeatures/", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "Unspecified",
        ramValue: 0,
        sleep: "Web app expires after 1 month",
        coldStartSec: null,
        database: "SQLite in app; MySQL on legacy accounts",
        docker: false,
        languages: ["Python"],
        frameworks: ["Flask", "Django", "FastAPI", "Bottle"],
        features: ["No Credit Card Needed", "Persistent Disk Storage", "In-Browser Bash Terminal"],
        drawbacks: ["Outbound web requests restricted to whitelist on free plan"],
        url: "https://www.pythonanywhere.com",
        sourceUrl: "https://help.pythonanywhere.com/pages/FreeAccountsFeatures/",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Python Apps on PythonAnywhere",
            steps: [
                { text: "Sign up for a free account (No credit card required)." },
                { text: "Open a **Bash Console** and clone your code:", code: "git clone https://github.com/youruser/your-repo.git\ncd your-repo\npython3 -m venv venv\nsource venv/bin/activate\npip install -r requirements.txt" },
                { text: "Navigate to **Web** tab -> **Add a new web app** -> Select Framework & WSGI path." },
                { text: "Click **Reload App** to go live." }
            ]
        }
    },
    {
        id: "vercel",
        name: "Vercel",
        tagline: "Frontend cloud and serverless function deployment for Next.js, Node, Python, and Go.",
        plan: {"kind": "Recurring free tier", "allowance": "Hobby includes 100 GB fast data transfer and 1M function invocations", "overage": "When you reach a Hobby limit, usage may be blocked until the allowance resets.", "tradeoff": "Hobby is for personal, non-commercial projects.", "url": "https://vercel.com/docs/plans/hobby", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "2 GB (Functions)",
        ramValue: 2048,
        sleep: "On-demand functions",
        coldStartSec: 1,
        database: "Third-party integrations",
        docker: false,
        languages: ["Node.js", "Python", "Go", "Static"],
        frameworks: ["Next.js", "Express", "FastAPI", "Flask"],
        features: ["No Credit Card Required", "Global Edge Network", "Deploy previews", "Custom Domains"],
        drawbacks: ["Hobby is for personal, non-commercial use. Function limits apply."],
        url: "https://vercel.com",
        sourceUrl: "https://vercel.com/docs/functions/limitations",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Microservices on Vercel",
            steps: [
                { text: "Add a `vercel.json` file to your root folder:", code: "{\n  \"rewrites\": [{ \"source\": \"/(.*)\", \"destination\": \"/api/index\" }]\n}" },
                { text: "Place your backend code inside `/api/index.js` or `/api/index.py`." },
                { text: "Import project into Vercel via GitHub or run `npx vercel` via terminal." }
            ]
        }
    },
    {
        id: "koyeb",
        name: "Koyeb",
        tagline: "Serverless container platform deploying Docker, Node.js, Python, Go, and Rust direct from Git.",
        plan: {"kind": "Recurring free tier", "allowance": "1 free web service with 512 MB RAM", "overage": "The free instance itself stays free. Other instance types can incur charges.", "tradeoff": "Sleeps after 1 hour. No persistent volumes on the free instance.", "url": "https://www.koyeb.com/docs/faqs/pricing", "checkedAt": "2026-12-03"},
        cardRequired: true,
        recommended: true,
        ram: "512 MB",
        ramValue: 512,
        sleep: "Sleeps after 1 hour",
        coldStartSec: 5,
        database: "Postgres (5 active hours and 1 GB)",
        includesDatabase: true,
        docker: true,
        languages: ["Python", "Node.js", "Go", "Rust", "Java", "PHP", "Ruby", ".NET", "Docker"],
        frameworks: ["Express", "FastAPI", "Gin", "Actix", "Spring Boot", "Laravel"],
        features: ["Native Dockerfile Builder", "Global Edge Network", "Custom Domain Support"],
        drawbacks: ["One free web service per organization, with no persistent volumes"],
        url: "https://www.koyeb.com",
        sourceUrl: "https://www.koyeb.com/docs/faqs/pricing",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Docker Containers on Koyeb",
            steps: [
                { text: "Include a valid `Dockerfile` in your repository root." },
                { text: "Log in to Koyeb, click **Create Service** and link your GitHub repo." },
                { text: "Set port exposure to your container's internal listening port (e.g., 8080)." },
                { text: "Click **Deploy**." }
            ]
        }
    },
    {
        id: "cloudflare-pages",
        name: "Cloudflare Pages & Workers",
        tagline: "Host static sites on Pages and run serverless code on Workers.",
        plan: {"kind": "Recurring free tier", "allowance": "500 Pages builds/month and 100,000 Workers requests/day", "overage": "Additional Pages builds are blocked at the monthly limit. Workers requests fail past the daily free quota.", "tradeoff": "Use Pages for static assets. Workers run in an edge runtime, with its own limits.", "url": "https://developers.cloudflare.com/pages/platform/limits/", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "128 MB Edge",
        ramValue: 128,
        sleep: "Instant (No Cold Start)",
        coldStartSec: 0,
        database: "Cloudflare D1 (SQLite) / KV",
        includesDatabase: true,
        docker: false,
        languages: ["Static", "Node.js", "Go", "Rust"],
        frameworks: ["React", "Vue", "Svelte", "Astro", "Wasm"],
        features: ["No Credit Card Needed", "Static CDN delivery", "Free Edge SQLite (D1)", "Custom Domains"],
        drawbacks: ["Full server frameworks require serverless adaptation"],
        url: "https://pages.cloudflare.com",
        sourceUrl: "https://developers.cloudflare.com/pages/platform/limits/",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Hosting Static Web & Workers on Cloudflare",
            steps: [
                { text: "Connect your GitHub account in Cloudflare Dashboard under **Workers & Pages**." },
                { text: "Select repository and set build command (e.g. `npm run build`) and output path (e.g. `dist`)." },
                { text: "Deploy and review the current limits for Pages and Workers." }
            ]
        }
    },
    {
        id: "netlify",
        name: "Netlify",
        tagline: "Essential cloud platform for static web applications, Jamstack, and serverless Node functions.",
        plan: {"kind": "Recurring free tier", "allowance": "300 credits/month on the current Free plan", "overage": "Sites pause until the next billing cycle or an upgrade.", "tradeoff": "Deploys, bandwidth, requests, and compute draw from the same credit pool.", "url": "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "1024 MB (Functions)",
        ramValue: 1024,
        sleep: "On-demand functions",
        coldStartSec: 1,
        database: "Netlify Database / Blobs",
        includesDatabase: true,
        docker: false,
        languages: ["Static", "Node.js"],
        frameworks: ["Next.js", "Nuxt", "Gatsby", "Express (Serverless)"],
        features: ["No Credit Card Required", "Form Handling & Auth", "Deploy Previews"],
        drawbacks: ["300 monthly credits shared across deploys and production usage"],
        url: "https://www.netlify.com",
        sourceUrl: "https://www.netlify.com/pricing/",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Frontend and Functions on Netlify",
            steps: [
                { text: "Drag-and-drop your project build folder into Netlify UI, or connect GitHub." },
                { text: "Set build command: `npm run build` and publish directory `dist`." },
                { text: "Place API serverless functions inside `netlify/functions`." }
            ]
        }
    },
    {
        id: "flyio",
        name: "Fly.io",
        tagline: "Run Docker apps on micro-VMs with $5 in monthly usage after adding a card.",
        plan: {"kind": "Monthly credit · overages billed", "allowance": "$5/month after adding a card", "overage": "Using up the $5 upgrades you to Pay As You Go and bills the entire month at standard rates.", "tradeoff": "The no-card $1 starter credit expires after 7 days.", "url": "https://docs.fly.io/about/free-plan", "checkedAt": "2026-12-03"},
        cardRequired: true,
        recommended: false,
        ram: "Configurable (from 256 MB)",
        ramValue: 256,
        sleep: "Configurable auto-stop",
        coldStartSec: null,
        database: "Managed Postgres counts toward $5",
        docker: true,
        languages: ["Python", "Node.js", "Go", "Rust", "Java", "PHP", "Ruby", ".NET", "Docker"],
        frameworks: ["Django", "Express", "Gin", "Laravel", "Rails", "Spring Boot", "Blazor"],
        features: ["Persistent Storage Volume support", "Docker container freedom", "Global regions"],
        drawbacks: ["A card is required for recurring credits. Exhausting the allowance moves the account to paid usage and bills the full month at standard rates."],
        url: "https://fly.io",
        sourceUrl: "https://docs.fly.io/about/free-plan",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying via Fly.io CLI",
            steps: [
                { text: "Install `flyctl` CLI tool and authenticate: `fly auth login`." },
                { text: "Run `fly launch` in project root directory containing a `Dockerfile`." },
                { text: "Deploy using: `fly deploy`." }
            ]
        }
    },
    {
        id: "shuttle",
        name: "Shuttle.rs",
        tagline: "Rust-native serverless cloud platform with zero-infra code annotations.",
        plan: {"kind": "Recurring free tier", "allowance": "1 running Rust project, 100 build minutes/month, and 0.5 GB database storage", "overage": "Additional resources require a different tier.", "tradeoff": "Community deployments use spot capacity and may restart.", "url": "https://www.shuttle.dev/blog/2025/03/19/pricing-update", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "512 MB",
        ramValue: 512,
        sleep: "Sleeps on idle",
        coldStartSec: 3,
        database: "Shuttle Shared Postgres",
        includesDatabase: true,
        docker: false,
        languages: ["Rust"],
        frameworks: ["Axum", "Actix-web", "Rocket", "Tower"],
        features: ["No Credit Card Needed", "Pure Rust Infrastructure as Code", "Auto-provisioned Postgres"],
        drawbacks: ["Strictly for Rust backend projects"],
        url: "https://www.shuttle.rs",
        sourceUrl: "https://www.shuttle.rs/pricing",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Rust Backends with Shuttle",
            steps: [
                { text: "Install Shuttle CLI: `cargo install cargo-shuttle`." },
                { text: "Initialize Shuttle app: `cargo shuttle init`." },
                { text: "Deploy directly from terminal: `cargo shuttle deploy`." }
            ]
        }
    },
    {
        id: "infinityfree",
        name: "InfinityFree",
        tagline: "Shared PHP hosting with MySQL and a browser-based control panel.",
        plan: {"kind": "Recurring free tier", "allowance": "5 GB disk space and up to 400 MySQL databases", "overage": "Account limits can interrupt service. Check the provider’s fair-use terms.", "tradeoff": "Shared PHP hosting with no SSH access.", "url": "https://www.infinityfree.com/", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "Shared Web Server",
        ramValue: 512,
        sleep: "Always Active (No Sleep)",
        coldStartSec: 0,
        database: "MySQL included",
        includesDatabase: true,
        docker: false,
        languages: ["PHP", "Static"],
        frameworks: ["Laravel", "WordPress", "CodeIgniter", "Slim"],
        features: ["No Credit Card Required", "Free MySQL Databases", "cPanel Access", "No Forced Ads"],
        drawbacks: ["PHP execution memory limits", "No SSH access"],
        url: "https://www.infinityfree.com",
        sourceUrl: "https://www.infinityfree.com/",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Hosting PHP Apps on InfinityFree",
            steps: [
                { text: "Create a free account without entering a credit card." },
                { text: "Open **Control Panel** and create a MySQL database." },
                { text: "Upload your PHP source files via File Manager or FTP to `/htdocs`." }
            ]
        }
    },
    {
        id: "huggingface",
        name: "Hugging Face Spaces",
        tagline: "Publish static demos and frontends from a Hugging Face Space.",
        plan: {"kind": "Recurring free tier", "allowance": "Free Static Spaces with optional frontend builds", "overage": "Storage and repository limits apply. Review the Hub limits for your account.", "tradeoff": "General-purpose Gradio and Docker Spaces have separate subscription requirements.", "url": "https://huggingface.co/docs/hub/main/en/spaces-sdks-static", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "Static hosting",
        ramValue: 0,
        sleep: "Static delivery",
        coldStartSec: 0,
        database: "External database required",
        docker: false,
        languages: ["Static"],
        frameworks: ["HTML/CSS/JS"],
        features: ["Static Spaces", "Git integration"],
        drawbacks: ["Creating a general-purpose Docker or Gradio Space requires a paid plan, with a limited ZeroGPU exception for Gradio."],
        url: "https://huggingface.co/spaces",
        sourceUrl: "https://huggingface.co/docs/hub/spaces-overview",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Deploying Apps to Hugging Face Spaces",
            steps: [
                { text: "Create a new **Space** on Hugging Face." },
                { text: "Select **Static** as the Space SDK." },
                { text: "Add your static assets and an `index.html` file to the Space repository." }
            ]
        }
    },
    {
        id: "github-pages",
        name: "GitHub Pages",
        tagline: "Free static web hosting directly from your GitHub repositories.",
        plan: {"kind": "Recurring free tier", "allowance": "1 GB per published site and a soft 100 GB/month bandwidth limit", "overage": "GitHub may rate-limit or stop serving sites that exceed the quotas.", "tradeoff": "Custom domains are supported. Free accounts publish from public repositories.", "url": "https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits", "checkedAt": "2026-12-03"},
        cardRequired: false,
        recommended: true,
        ram: "Static hosting",
        ramValue: 0,
        sleep: "Always Active",
        coldStartSec: 0,
        database: "External database required",
        docker: false,
        languages: ["Static"],
        frameworks: ["HTML/CSS/JS", "Jekyll", "React", "Vue", "Astro"],
        features: ["No Credit Card Needed", "Built into GitHub workflows", "Custom domain support"],
        drawbacks: ["Free GitHub accounts need a public repository; Pages serves static files only."],
        url: "https://pages.github.com",
        sourceUrl: "https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Publishing Static Sites with GitHub Pages",
            steps: [
                { text: "In your GitHub repository, go to **Settings** -> **Pages**." },
                { text: "Under **Build and deployment**, set Source to `Deploy from a branch` (e.g. `main` or `gh-pages`)." },
                { text: "Save settings to publish instantly." }
            ]
        }
    },
    {
        id: "oracle-cloud",
        name: "Oracle Cloud Free Tier",
        tagline: "Configure an Arm virtual machine with up to 2 OCPUs and 12 GB of memory across the tenancy.",
        plan: {"kind": "Recurring tier + trial", "allowance": "Ampere A1 allowance of 2 OCPUs and 12 GB RAM total", "overage": "Usage outside Always Free needs a paid account after the trial.", "tradeoff": "Availability varies by region. Idle instances may be reclaimed.", "url": "https://www.oracle.com/cloud/free/", "checkedAt": "2026-12-03"},
        cardRequired: true,
        recommended: false,
        ram: "Up to 12 GB",
        ramValue: 12000,
        sleep: "Idle instances may be reclaimed",
        coldStartSec: null,
        database: "Full root DB install freedom",
        docker: true,
        languages: ["Python", "Node.js", "Go", "Rust", "Java", "PHP", "Ruby", ".NET", "Docker"],
        frameworks: ["Spring Boot", "Django", "Laravel", "Dotnet", "Anything"],
        features: ["Full Root SSH VPS access", "12 GB RAM Allowance", "Persistent Storage"],
        drawbacks: ["Requires credit card for identity check during registration"],
        url: "https://www.oracle.com/cloud/free/",
        sourceUrl: "https://www.oracle.com/cloud/free/",
        verifiedAt: null, // ISO date (YYYY-MM-DD) of last manual check against sourceUrl
        limits: { bandwidth: null, buildMinutes: null, storage: null }, // fill from sourceUrl, e.g. "100 GB/mo"
        guide: {
            title: "Setting up Always-Free Oracle Compute VPS",
            steps: [
                { text: "Register an account (Credit card required for anti-fraud check)." },
                { text: "Provision an **Ampere A1 Compute Instance** (Select up to 2 OCPUs & 12 GB RAM)." },
                { text: "SSH into server, install Docker / Language Runtimes, and run apps." }
            ]
        }
    },
    {
        id: "railway",
        name: "Railway",
        tagline: "Deploy apps, containers, and single-node databases from Git or a Docker image.",
        cardRequired: false,
        recommended: false,
        ram: "Up to 0.5 GB per Free service",
        ramValue: 500,
        sleep: "Sleeps after 5–10 minutes without outbound traffic",
        coldStartSec: null,
        database: "Postgres, Redis, MySQL, or MongoDB share the monthly credit",
        includesDatabase: true,
        docker: true,
        languages: ["Node.js", "Python", "Go", "Rust", "Java", "PHP", "Ruby", ".NET", "Docker"],
        frameworks: [],
        drawbacks: ["Custom domains require a paid plan after the trial."],
        url: "https://railway.com/",
        sourceUrl: "https://docs.railway.com/pricing/free-plan",
        verifiedAt: "2026-12-03",
        plan: {
            kind: "Monthly credit + trial",
            allowance: "$1/month on Free; $5 once for a trial of up to 30 days",
            overage: "Free services stop when the monthly credit runs out and resume next cycle or after an upgrade.",
            tradeoff: "CPU, memory, storage, and egress draw from the same credit. Idle services sleep.",
            services: [
                { name: "Free compute", limit: "One project with up to three services, each capped at 1 vCPU and 0.5 GB RAM", url: "https://docs.railway.com/pricing/free-plan" },
                { name: "Free storage", limit: "One 0.5 GB volume and one 10 GB bucket", url: "https://docs.railway.com/pricing/free-plan" },
                { name: "Trial", limit: "$5 credit for up to 30 days. Services stop when the trial ends; switch to Free or upgrade to redeploy.", url: "https://docs.railway.com/pricing/free-plan#trial" }
            ]
        },
        guide: {
            steps: [
                { text: "Create a Railway project and connect a repository or deploy a Docker image." },
                { text: "Check the deployment logs and generate a Railway domain for your web service." },
                { text: "Review resource usage before adding services or databases that share the monthly credit." }
            ]
        }
    },
    {
        id: "aws",
        name: "AWS",
        tagline: "Run event-driven APIs on Lambda and store application data in DynamoDB.",
        cardRequired: null,
        recommended: false,
        ram: "Varies by service",
        ramValue: 0,
        sleep: "Lambda starts on demand",
        coldStartSec: null,
        database: "DynamoDB provisioned free tier",
        includesDatabase: true,
        docker: false,
        languages: [
            "Node.js",
            "Python",
            "Java",
            "Ruby",
            ".NET"
        ],
        frameworks: [],
        drawbacks: [
            "New accounts start with $100 credit and can earn up to $100 more. A payment method may be requested for verification."
        ],
        url: "https://aws.amazon.com/free/",
        sourceUrl: "https://aws.amazon.com/free/",
        verifiedAt: "2026-12-03",
        plan: {
            kind: "Recurring tier + trial",
            allowance: "Lambda: 1M requests and 400,000 GB-seconds/month",
            overage: "The Free plan ends when credits run out or after 6 months. On the Paid plan, usage outside service quotas or available credits can be billed.",
            tradeoff: "New accounts start with $100 credit and can earn up to $100 more. A payment method may be requested for verification.",
            services: [
                {
                    name: "Lambda",
                    limit: "1M requests and 400,000 GB-seconds per month",
                    url: "https://aws.amazon.com/lambda/pricing/"
                },
                {
                    name: "DynamoDB",
                    limit: "25 GB storage plus 25 provisioned read and 25 provisioned write capacity units",
                    url: "https://aws.amazon.com/free/serverless/"
                },
                {
                    name: "Free account plan",
                    limit: "Up to 6 months and $200 in credits for eligible new customers",
                    url: "https://aws.amazon.com/free/free-tier-faqs/"
                }
            ]
        },
        guide: {
            steps: [
                {
                    text: "Choose an AWS account plan and confirm which services it includes."
                },
                {
                    text: "Create a Lambda function in a supported runtime."
                },
                {
                    text: "Review associated service charges and monitor usage in Billing and Cost Management."
                }
            ]
        }
    },
    {
        id: "google-cloud",
        name: "Google Cloud",
        tagline: "Deploy a container on Cloud Run or run a small VM on Compute Engine.",
        cardRequired: true,
        recommended: false,
        ram: "Varies by service",
        ramValue: 0,
        sleep: "Cloud Run can scale to zero; VMs run continuously",
        coldStartSec: null,
        database: "Firestore free quota",
        includesDatabase: true,
        docker: true,
        languages: [
            "Node.js",
            "Python",
            "Java",
            "Go",
            "Rust",
            "Ruby",
            "PHP",
            ".NET",
            "Docker"
        ],
        frameworks: [],
        drawbacks: [
            "CPU and memory have separate monthly quotas. The free Compute Engine VM is restricted to eligible US regions."
        ],
        url: "https://docs.cloud.google.com/free/docs/free-cloud-features",
        sourceUrl: "https://docs.cloud.google.com/free/docs/free-cloud-features",
        verifiedAt: "2026-12-03",
        plan: {
            kind: "Recurring tier + trial",
            allowance: "Cloud Run: 2M requests/month on request-based billing",
            overage: "The trial stops at $300 or 90 days unless you upgrade. A paid billing account charges for usage beyond free quotas.",
            tradeoff: "CPU and memory have separate monthly quotas. The free Compute Engine VM is restricted to eligible US regions.",
            services: [
                {
                    name: "Cloud Run",
                    limit: "2M requests, 180,000 vCPU-seconds and 360,000 GiB-seconds per month with request-based billing",
                    url: "https://cloud.google.com/run/pricing"
                },
                {
                    name: "Compute Engine",
                    limit: "One eligible non-preemptible e2-micro equivalent per month, 30 GB standard disk and 1 GB eligible outbound transfer",
                    url: "https://docs.cloud.google.com/free/docs/free-cloud-features"
                },
                {
                    name: "Free trial",
                    limit: "Up to $300 for 90 days for eligible new customers",
                    url: "https://cloud.google.com/signup-faqs"
                }
            ]
        },
        guide: {
            steps: [
                {
                    text: "Enable billing and choose an eligible region."
                },
                {
                    text: "Deploy a container as a Cloud Run service with request-based billing."
                },
                {
                    text: "Set minimum instances to zero and monitor compute, memory and request usage."
                }
            ]
        }
    },
    {
        id: "azure",
        name: "Microsoft Azure",
        tagline: "Deploy static sites, web APIs, or containers with service-specific free quotas.",
        cardRequired: true,
        recommended: false,
        ram: "Varies by service",
        ramValue: 0,
        sleep: "Container Apps can scale to zero",
        coldStartSec: null,
        database: "Azure SQL Database serverless free offer",
        includesDatabase: true,
        docker: true,
        languages: [
            "Static",
            "Node.js",
            "Python",
            "Java",
            "Go",
            "Rust",
            "Ruby",
            "PHP",
            ".NET",
            "Docker"
        ],
        frameworks: [],
        drawbacks: [
            "VM grants are limited to the first 12 months. Container Apps and Static Web Apps have separate quotas."
        ],
        url: "https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account",
        sourceUrl: "https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account",
        verifiedAt: "2026-12-03",
        plan: {
            kind: "Recurring tier + trial",
            allowance: "Container Apps: 2M requests/month on Consumption",
            overage: "The trial stops at $200 or 30 days unless you switch to pay as you go. Usage above eligible free amounts can then be billed.",
            tradeoff: "VM grants are limited to the first 12 months. Container Apps and Static Web Apps have separate quotas.",
            services: [
                {
                    name: "Container Apps",
                    limit: "180,000 vCPU-seconds, 360,000 GiB-seconds and 2M requests per month",
                    url: "https://azure.microsoft.com/en-us/pricing/details/container-apps/"
                },
                {
                    name: "Static Web Apps",
                    limit: "100 GB bandwidth per subscription and 0.25 GB per app deployment on Free",
                    url: "https://azure.microsoft.com/en-us/pricing/details/app-service/static/"
                },
                {
                    name: "Virtual Machines",
                    limit: "750 hours/month each of eligible Linux VM sizes for 12 months",
                    url: "https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account"
                },
                {
                    name: "Free account credit",
                    limit: "$200 for up to 30 days for eligible new customers",
                    url: "https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account"
                }
            ]
        },
        guide: {
            steps: [
                {
                    text: "Choose the Azure free account and review eligibility."
                },
                {
                    text: "Deploy to a Consumption Container Apps environment or choose the Free Static Web Apps plan."
                },
                {
                    text: "Use Azure Cost Management to monitor free allocations and any resources outside them."
                }
            ]
        }
    }
];
