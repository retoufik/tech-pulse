// Built-in catalogue beyond the 22 measured technologies.
// No star histories, no scores — entries carry curated context and literal aliases only.

export type Scene = "sail" | "hills" | "desk" | "garden" | "town" | "beacon";
export type CatalogueEntry = {
  name: string;
  category: string;
  description: string;
  aliases: string[];
  idea: string;
  scene: Scene;
};

type Row = [string, string, string, string, string];

const rows: Row[] = [
  ["JavaScript","Language","The language of the browser, now also common on servers and desktop apps.","javascript|ecmascript|js","Build a small browser app that reads a file, transforms it and renders a preview."],
  ["C","Systems","A compact systems language that still underpins operating systems and embedded code.","\\bC\\b|c language|c programming","Write a tiny memory-safe arena allocator and test it with sanitizers."],
  ["C++","Systems","A systems language used for performance-critical engines, games and infrastructure.","c\\+\\+|cpp|clang\\+\\+","Implement a thread-safe ring buffer with benchmarks against a simple queue."],
  ["C#","Backend","Microsoft's general-purpose language used across .NET services, games and desktop apps.","c\\#|csharp|dotnet c\\#","Build a typed API with validation and structured logging in ASP.NET Core."],
  ["F#","Language","A functional-first .NET language valued for concision and strong type inference.","f\\#|fsharp","Model a state machine with discriminated unions and unit-test each transition."],
  ["Gleam","Language","A statically typed functional language that compiles to Erlang and JavaScript.","gleam|gleam lang|gleamlang","Build a small typed web service with the actor model and tests."],
  ["Elixir","Backend","A functional language on the Erlang VM built for concurrent, fault-tolerant services.","elixir|phoenix framework","Build a chat room that survives process restarts with supervision trees."],
  ["Erlang","Backend","A language designed for distributed, always-on telecommunications systems.","erlang|otp|beam vm","Implement a small actor-based worker pool that recovers from crashes."],
  ["Haskell","Language","A purely functional language with lazy evaluation and a powerful type system.","haskell|ghc|cabal","Write a parser combinator library and use it to validate a config format."],
  ["OCaml","Language","A statically typed functional language widely used in compilers and formal tools.","ocaml|reasonml","Write a small typed interpreter with pattern matching and clear error messages."],
  ["Scala","Backend","A JVM language combining object-oriented and functional programming.","scala|akka|scala 3","Model event streams with typed effects and test failure handling."],
  ["Clojure","Language","A Lisp on the JVM known for immutable data and interactive development.","clojure|cljs|clojurescript","Build a data-transformation pipeline from immutable maps and test each stage."],
  ["Lisp","Language","The original family of symbolic languages, still used for scripting and AI research.","common lisp|emacs lisp|elisp|lisp","Write a small rule-based evaluator with macros for repeated patterns."],
  ["Scheme","Language","A minimal, elegant Lisp dialect used in teaching and language research.","scheme|r5rs|r7rs","Implement a recursive interpreter with tail-call optimisation."],
  ["Racket","Language","A Scheme descendant with a rich module system and language-building tools.","racket|typed racket","Create a small domain-specific language for describing schedules."],
  ["Julia","Data","A high-performance language designed for numerical and scientific computing.","julia|julialang","Implement a numerical simulation and compare its speed against a prototype."],
  ["MATLAB","Data","A numerical computing environment common in engineering and research.","matlab|simulink","Analyse a measured signal, filter noise and plot the before and after."],
  ["Fortran","Systems","A long-standing language for numerical weather, physics and HPC workloads.","fortran|fortran 90|fortran 2008","Write a matrix solver and verify numerical stability on test inputs."],
  ["COBOL","Backend","A business-oriented language still running banking and insurance systems.","cobol","Parse a fixed-width ledger record and reconcile totals with clear errors."],
  ["Ada","Systems","A strongly typed language built for safety-critical avionics and defence systems.","ada|ada 2012","Implement a bounded stack with explicit contracts and runtime checks."],
  ["Nim","Systems","A compiled language with Python-like syntax and manual memory control.","nim|nimlang","Write a fast command-line log summary tool with deterministic memory use."],
  ["Crystal","Backend","A Ruby-like compiled language with static type checking.","crystal|crystlang","Build a small HTTP endpoint with typed parameters and a test suite."],
  ["D","Systems","A systems language aiming at C-like performance with modern abstractions.","d language|d programming|dmd|dlang","Implement a small generic container with compile-time unit tests."],
  ["V","Systems","A compiled language focused on simplicity and safe defaults.","vlang|v language","Build a cross-platform file hashing utility with simple error handling."],
  ["Odin","Systems","A systems language emphasising explicit control and simple compilation.","odin|odinlang","Write a small data-oriented particle update loop and profile it."],
  ["Carbon","Systems","An experimental successor language being developed for C++ interoperability.","carbon lang|carbon language","Experiment with a small interoperable module and document design trade-offs."],
  ["Mojo","AI / ML","An emerging language aiming to unify Python ergonomics with systems performance.","mojo|mojolang","Write a typed kernel, compare its timing with Python and explain the gap."],
  ["Lua","Language","A lightweight embedded scripting language used in games and network tools.","lua|luajit","Add a safe plugin configuration layer driven by short Lua scripts."],
  ["Perl","Backend","A text-processing scripting language still present in legacy automation.","perl|perl 5|raku","Write a log-cleaning script with explicit encoding and regression fixtures."],
  ["R","Data","A language built for statistics, data analysis and reproducible research.","\\bR\\b|r language|r programming|rstudio|tidyverse","Clean a public dataset, fit a model and publish a reproducible report."],
  ["PHP","Backend","A server-side scripting language powering a large share of the web.","php|php 8|composer","Build a small form-handling endpoint with validation and prepared queries."],
  ["Ruby","Backend","A dynamic language prized for readable code and rapid web development.","ruby|ruby on rails|rails","Write a small command-line task tracker with tests and clear errors."],
  ["Dart","Mobile","A client-optimised language used by Flutter for mobile, web and desktop.","dart|dart lang","Model immutable app state and write unit tests for its transitions."],
  ["Objective-C","Mobile","The long-standing language of Apple's Cocoa and Cocoa Touch APIs.","objective-c|obj-c|objc","Wrap a small Cocoa API with clear ownership annotations and tests."],
  ["Groovy","Backend","A dynamic JVM language used for scripting, build tools and Gradle.","groovy|gradle groovy","Write a build helper that validates project files before release."],
  ["Bash","Infrastructure","A shell language for composing command-line tools and automation.","bash|shell script|posix sh","Write an idempotent backup script with strict error handling and dry-run mode."],
  ["PowerShell","Infrastructure","An object-oriented shell used across Windows administration and automation.","powershell|pwsh","Write a script that inventories services and exports a verified report."],
  ["Solidity","Web3","A contract language for Ethereum and compatible smart-contract platforms.","solidity|solc|evm","Write a small escrow contract with tests for invalid and adversarial calls."],
  ["Move","Web3","A resource-oriented language for safe digital-asset contracts.","move lang|move contract|sui move|aptos move","Model a resource transfer with explicit ownership and rejected duplicates."],
  ["Cairo","Web3","A language for provable programs on Starknet.","cairo|starknet cairo","Write a small verifiable computation and test its boundary cases."],
  ["Vyper","Web3","A Python-like contract language focused on auditability and simplicity.","vyper","Implement a limited-access vault and test every failure path."],
  ["Assembly","Systems","Low-level mnemonic programming tied to a specific processor architecture.","assembly|asm|x86 assembly|arm assembly","Compare two small loops for instruction count and document the trade-off."],
  ["WebAssembly","Systems","A portable binary format that runs sandboxed code in browsers and servers.","webassembly|wasm|wasi","Compile a small helper module and call it safely from a web page."],
  ["SQL","Database","The declarative language for querying and shaping relational data.","sql|mysql|postgresql|sqlite|tsql|pl/sql","Write an indexed query plan, compare it before and after indexing and explain it."],
  ["Prolog","Language","A logic programming language built around relations and inference.","prolog|swi-prolog","Encode a small family of rules and query them with clear termination."],
  ["Smalltalk","Language","A pure object-oriented language with an influential interactive environment.","smalltalk|pharo|squeak","Build a small MVC example where every value is an object."],
  ["Pascal","Language","A structured teaching language that influenced modern typed languages.","pascal|delphi|free pascal","Write a typed geometry utility with explicit range checks."],
  ["Vala","Systems","A GObject-oriented language compiling to C for GNOME applications.","vala|valac","Build a small desktop utility with typed signals and memory management."],
  ["Elm","Frontend","A functional frontend language with no runtime exceptions.","elm|elm lang","Build a form with typed validation and test every update path."],
  ["PureScript","Frontend","A strongly typed functional language compiling to JavaScript.","purescript|purs","Model an API client with typed effects and test decoding failures."],
  ["ReScript","Frontend","A typed functional language with a JavaScript-friendly output.","rescript|rescript lang","Build an immutable state store and document its JavaScript boundary."],
  ["Haxe","Language","A cross-compiling language targeting JavaScript, C++, Java and more.","haxe|haxeflixel","Write one module, compile it to two targets and compare the output."],
  ["CoffeeScript","Frontend","A syntax-light language that compiles to readable JavaScript.","coffeescript|coffee script","Translate a small module and verify behaviour with the original tests."],
  ["VHDL","Systems","A hardware description language for digital design and verification.","vhdl","Describe a small synchronous counter and test its waveform."],
  ["Verilog","Systems","A hardware description language widely used for RTL design.","verilog|systemverilog|sv","Implement a FIFO buffer and verify overflow and reset behaviour."],
  ["JavaScript frameworks","Frontend","Libraries and runtimes that shape how interactive web apps are built.","sveltekit|nuxt|astro|remix|solidjs|qwik|htmx|next.js|react native|expo","Build one small page in two frameworks and compare rendering trade-offs."],
  ["Django","Backend","A batteries-included Python web framework with an integrated ORM.","django|django rest","Ship a small authenticated CRUD service with migrations and tests."],
  ["FastAPI","Backend","A typed Python web framework with automatic API documentation.","fastapi|pydantic","Define a validated API schema and test malformed requests."],
  ["Flask","Backend","A minimal Python web framework suited to small services and prototypes.","flask|jinja2","Build a small JSON service with clear error responses and a test client."],
  ["Rails","Backend","A convention-driven Ruby web framework for full-stack applications.","ruby on rails|rails|activerecord","Build a resource with migrations, validations and request tests."],
  ["Laravel","Backend","A PHP framework with routing, migrations and a broad ecosystem.","laravel|eloquent|artisan","Build a validated API endpoint with queue-backed background work."],
  ["Symfony","Backend","A modular PHP framework built from reusable components.","symfony|doctrine","Compose a small service with dependency injection and functional tests."],
  ["Spring Boot","Backend","A JVM framework for standalone, production-grade services.","spring boot|spring framework|spring mvc","Build a REST service with persistence, validation and actuator checks."],
  [".NET","Backend","A cross-platform developer platform spanning web, desktop, mobile and cloud.","\\.net|dotnet|asp\\.net|blazor|entity framework","Build a typed service with dependency injection and integration tests."],
  ["Deno","Runtime","A secure-by-default TypeScript and JavaScript runtime.","deno|denojs|fresh framework","Write a small server with explicit permissions and structured tests."],
  ["Electron","Desktop","A framework for building desktop apps with web technologies.","electron","Build a small note-taking desktop app with safe IPC and offline storage."],
  ["Tauri","Desktop","A lightweight desktop toolkit pairing a web front end with a Rust core.","tauri","Build a small utility with a narrow IPC boundary and offline storage."],
  ["Unity","Games","A broad game engine used for 2D, 3D and cross-platform interactive work.","unity3d|unity engine|unity developer","Create a small playable prototype with clean state transitions."],
  ["Unreal Engine","Games","A real-time 3D engine used for high-fidelity games and simulations.","unreal engine|unreal|blueprints","Build a small interactable scene and profile frame time."],
  ["Godot","Games","An open-source game engine with a scene-based workflow.","godot|gdscript","Create a small platformer slice and tune input responsiveness."],
  ["TensorFlow","AI / ML","An end-to-end machine-learning framework for training and deployment.","tensorflow|keras|tfjs","Train a small classifier, export it and measure inference latency."],
  ["JAX","AI / ML","A numerical computing library for composable, accelerated transforms.","jax|flax|jit compile","Implement autodiff on a small model and compare compiled and eager runs."],
  ["scikit-learn","AI / ML","A Python library of classical machine-learning algorithms and tooling.","scikit-learn|sklearn","Compare two models with cross-validation and a leakage-free split."],
  ["pandas","Data","A Python library for tabular data cleaning, grouping and analysis.","pandas|dataframe","Clean a messy CSV, validate column types and summarise the findings."],
  ["NumPy","Data","The foundational Python array library for numerical work.","numpy|ndarray","Vectorise a slow loop and verify identical results with a benchmark."],
  ["Apache Spark","Data","A distributed processing engine for large-scale data and ML workloads.","spark|pyspark|spark sql","Process a sample dataset in batches and inspect the execution plan."],
  ["Apache Airflow","Data","A platform for authoring and scheduling data workflows.","airflow|dag|airflow dag","Define a small DAG with retries and test backfill behaviour."],
  ["dbt","Data","A SQL-first transformation framework for analytics engineering.","dbt|data build tool","Model a tested metric layer with lineage and documentation."],
  ["PostgreSQL","Database","An open-source relational database known for correctness and extensibility.","postgresql|postgres|psql","Design a schema with constraints, indexes and an explained query plan."],
  ["MongoDB","Database","A document database used for flexible schemas and nested records.","mongodb|mongoose|bson","Model an evolving document, add validation and test query indexes."],
  ["DuckDB","Database","An in-process analytical database for fast local queries over files.","duckdb","Query a Parquet file locally and compare columnar and row-based scans."],
  ["Terraform","Infrastructure","An infrastructure-as-code tool for declaring cloud resources.","terraform|hcl|opentofu","Declare a small network module, plan changes and review the diff."],
  ["Ansible","Infrastructure","An agentless automation tool for configuration and provisioning.","ansible|ansible playbook","Write an idempotent playbook and verify a second run changes nothing."],
  ["Docker","Infrastructure","A container platform for packaging and running applications consistently.","docker|dockerfile|compose","Containerise a service with a minimal image and a health check."],
  ["Prometheus","Infrastructure","A metrics system built for time-series monitoring and alerting.","prometheus|promql","Instrument a service, write an alert rule and test its threshold."],
  ["GraphQL","Backend","A typed query language for APIs with client-shaped responses.","graphql|apollo|graphene","Design a schema with pagination and guard against costly queries."],
  ["gRPC","Backend","A high-performance RPC framework using typed protocol contracts.","grpc|protobuf|protocol buffers","Define a service contract and test streaming and error propagation."],
  ["RabbitMQ","Infrastructure","A message broker for decoupling producers and consumers.","rabbitmq|amqp","Build a retry queue with dead-letter handling and failure tests."],
  ["Temporal","Backend","A durable execution system for long-running workflows.","temporal|temporal.io","Model an order workflow with retries, timeouts and cancellation."],
  ["LLVM","Systems","A compiler infrastructure used to build modern language toolchains.","llvm|clang|mlir","Write a small pass that inspects IR and verify it with tests."],
  ["CMake","Systems","A cross-platform build system generator for C and C++ projects.","cmake|ninja","Configure a small project with a test target and sanitizer flags."],
  ["Nix","Infrastructure","A declarative package and system configuration tool with reproducible builds.","nix|nixos|nix flakes","Write a development shell that pins a toolchain reproducibly."],
  ["Qt","Desktop","A cross-platform C++ toolkit for native desktop and embedded interfaces.","qt|qml|pyqt","Build a small desktop form with signals, slots and accessible labels."],
  ["GTK","Desktop","A native widget toolkit used across Linux desktops.","gtk|gtk4|libadwaita","Build a small accessible window with responsive layout and saved settings."],
  ["WASM runtimes","Infrastructure","Sandboxed runtimes that execute WebAssembly outside the browser.","wasmtime|wasmer|wasmcloud","Run a small guest module with explicit capability limits."],
  ["Kubernetes tooling","Infrastructure","Tools that package, deploy and observe workloads on Kubernetes.","helm|argocd|istio|kustomize|kubectl","Write a Helm chart with values validation and a dry-run install."],
  ["Cloud platforms","Infrastructure","Managed compute, storage and networking services used to ship applications.","aws|azure|gcp|cloud run|lambda|s3|ec2","Deploy a small service with least-privilege roles and a cost estimate."],
  ["Cybersecurity","Security","Defensive engineering across application, network and cloud security.","cybersecurity|penetration testing|appsec|siem|soc","Audit a small app for injection risks and write regression tests."],
  ["Data engineering","Data","The practice of building reliable pipelines, warehouses and data contracts.","etl|elt|data engineering|data pipeline|data warehouse","Build a small pipeline with schema checks and idempotent backfills."],
  ["Site reliability","Infrastructure","Engineering for uptime, observability, incident response and capacity.","sre|site reliability|observability|incident response","Define a service-level objective and test an alerting rule against it."],
];

const sceneByCategory: Record<string, Scene> = {
  "Language": "town",
  "Systems": "beacon",
  "Backend": "hills",
  "Frontend": "desk",
  "Mobile": "garden",
  "AI / ML": "sail",
  "Data": "sail",
  "Database": "beacon",
  "Infrastructure": "beacon",
  "Web3": "town",
  "Desktop": "desk",
  "Games": "garden",
  "Security": "beacon",
};

export const catalogue: CatalogueEntry[] = rows.map(([name, category, description, aliases, idea]) => ({
  name, category, description,
  aliases: aliases.split("|").filter(Boolean),
  idea,
  scene: sceneByCategory[category] ?? "town",
}));

export const catalogueByName: Record<string, CatalogueEntry> = Object.fromEntries(catalogue.map(entry => [entry.name, entry]));

export function escapeLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const AMBIGUOUS = new Set(["go", "r", "c", "d", "v", "sql", "aws", "gcp", "sre", "soc", "etl", "elt", "dag", "asm", "js", "otp", "solc", "sv", "hcl", "java", "php", "lua"]);
const TECH_ADJACENT = "(?:developer|engineer|programming|programmer|language|backend|front.?end|jobs?|roles?|hiring|stack|team|coding|framework|library|runtime|compiler|code|script)";

function aliasPattern(alias: string): string {
  const escaped = escapeLiteral(alias);
  const left = "(?<![A-Za-z0-9+#_.\\u00C0-\\u024F])";
  const right = "(?![A-Za-z0-9+#_.\\u00C0-\\u024F])";
  if (AMBIGUOUS.has(alias.toLowerCase())) {
    return `(?:${left}${escaped}\\s+${TECH_ADJACENT}${right}|${left}${TECH_ADJACENT}\\s+${escaped}${right})`;
  }
  return `${left}${escaped}${right}`;
}

const regexCache = new Map<string, RegExp>();
export function aliasRegex(aliases: string[]): RegExp {
  const key = aliases.join("\u0000");
  const cached = regexCache.get(key);
  if (cached) return cached;
  const parts = aliases.filter(a => typeof a === "string" && a.length > 0 && a.length <= 60).map(aliasPattern);
  const pattern = parts.length ? `(?:${parts.join("|")})` : "(?!)";
  const re = new RegExp(pattern, "i");
  if (regexCache.size > 400) regexCache.clear();
  regexCache.set(key, re);
  return re;
}

export function matchAliases(text: string, aliases: string[]): boolean {
  if (!text || !aliases?.length) return false;
  return aliasRegex(aliases).test(text);
}
