# CarbonIQ — Carbon Footprint Awareness Platform

## Architecture Blueprint v1.0

**Author:** Solutions Architecture Team
**Date:** June 2026
**Status:** Design — Pre-Implementation

---

## Table of Contents

1. [Product Scope](#1-product-scope)
2. [Architecture Design](#2-architecture-design)
3. [Data Model](#3-data-model)
4. [Footprint Calculation Engine](#4-footprint-calculation-engine)
5. [API Structure](#5-api-structure)
6. [Security & Compliance](#6-security--compliance)
7. [Scalability Considerations](#7-scalability-considerations)
8. [Development Roadmap](#8-development-roadmap)
9. [Folder Structure](#9-folder-structure)

---

## 1. Product Scope

### 1.1 Core User Journey

```
Onboarding → Footprint Calculation → Tracking → Recommendations → Progress
```

| Stage | Description |
|---|---|
| **Onboarding** | User registers, selects region (UK/EU/US/India), enters household size, energy tariff type, and primary transport mode. A 2-minute "quick footprint" quiz generates their baseline estimate. |
| **Footprint Calculation** | System applies regional emission factors to the user's profile and logged activities. Result: a single `kg CO₂e` figure with a category breakdown (transport, energy, food, shopping). |
| **Tracking** | User logs activities manually (drive 30 km, ate beef, ran heating 4 hrs). Each entry triggers an async recalculation of their rolling footprint snapshot. Dashboard shows daily/weekly/monthly trends. |
| **Recommendations** | Engine analyses the user's highest-emission categories and surfaces the top 5 actionable reduction steps (e.g., "Switch to LED lighting — est. saving 120 kg CO₂e/year"). User can adopt or dismiss. |
| **Progress** | Gamification layer: streaks for consecutive logging days, badges for milestones (first 100 kg saved, 30-day streak), and anonymised peer comparison against their regional cohort. |

### 1.2 Primary User Segments

| Segment | Motivation | Key Features Used |
|---|---|---|
| **Eco-conscious individuals** | Genuinely want to reduce their footprint. Already make some green choices but lack quantification. | Full tracking, recommendations, progress badges. |
| **Students** | Academic interest, coursework, or campus sustainability challenges. Price-sensitive — free tier is essential. | Quick footprint quiz, peer comparison, CSV export for reports. |
| **Corporate employees (personal use)** | Company has a sustainability programme; employees use CarbonIQ individually to track personal emissions alongside corporate goals. | Weekly email digest, progress tracking, potential future corporate dashboard integration. |

### 1.3 MVP Feature Set vs. Post-MVP Roadmap

#### MVP (Phase 1)

- User authentication (email + password)
- Region selection and profile setup (household size, energy tariff)
- Manual activity logging across 3 categories: **Transport**, **Energy**, **Food**
- Footprint calculation engine with regional emission factors (UK, EU, US, India)
- Basic dashboard: total footprint, category breakdown (pie/bar chart), weekly trend line
- Top 5 personalised recommendations with estimated savings
- Responsive web UI (mobile-friendly, not a native app)

#### Post-MVP

- Gamification: streaks, badges, milestone celebrations
- Anonymised peer comparison (cohort by region + household size)
- CSV bulk import for historical activity data
- Weekly/monthly email digest with progress summary
- Shopping category with per-item emission lookup
- Bank transaction parsing for auto-categorisation (Phase 3)
- Mobile native app (Phase 3)
- Corporate team dashboards (Phase 3)

### 1.4 Key Differentiators

| Competitor | Limitation | CarbonIQ Advantage |
|---|---|---|
| **Klima** | Subscription-based offset marketplace. Tracking is secondary to selling offsets. | CarbonIQ is tracking-first. No offset upselling. Focus on behaviour change, not guilt-driven payments. |
| **Pawprint** | UK-centric. Limited regional emission factor support. | Multi-region from day one (UK, EU, US, India). Emission factor table is admin-updateable without code deploy. |
| **CarbonFootprint.com** | Calculator-only — one-time snapshot, no ongoing tracking or recommendations. | Continuous tracking with trend visualisation, async recalculation, and personalised recommendations that evolve as the user's footprint changes. |
| **General** | Most tools treat the footprint as a static number. | CarbonIQ treats it as a living metric: every new activity, every emission factor update, every profile change triggers a queued recalculation. The number is always current. |

---

## 2. Architecture Design

### 2.1 Architecture Pattern: Modular Monolith

**Decision:** Modular Monolith for v1.

**Rationale:**

| Option | Verdict | Reason |
|---|---|---|
| Pure Monolith | ❌ Rejected | Tightly coupled modules make it hard to isolate the calculation engine for async processing. No clear boundary between API, calculation, and background jobs. |
| Microservices | ❌ Rejected for v1 | Operational overhead (service mesh, distributed tracing, inter-service auth) is unjustifiable for a team of 1–3 engineers building an MVP. Premature. |
| **Modular Monolith** | ✅ Selected | Single deployable unit, but internally organised into clearly bounded modules (`auth`, `activities`, `calculator`, `recommendations`, `insights`). Each module has its own service layer and repository. If any module needs to be extracted into a standalone service later (e.g., the calculator), the boundaries are already clean. |

The modular monolith is deployed as a single container but internally respects module boundaries. Background workers run as a separate process from the same codebase.

### 2.2 Frontend: React (Vite)

**Decision:** React with Vite (not Next.js for MVP).

**Rationale:**

- The MVP is a dashboard application behind authentication. SEO is irrelevant for logged-in pages.
- The only public-facing page (landing/marketing) can be a static HTML page or added later when SEO matters.
- Vite offers faster dev server startup, simpler deployment (static files served by Express), and lower operational complexity than Next.js SSR.
- If SEO for a public "calculate your footprint" page becomes critical post-MVP, we can add Next.js or a static site generator for marketing pages only.

**Stack:** React 19 + Vite + Framer Motion + Recharts (charting) + Vanilla CSS (glassmorphic dark-mode design system).

### 2.3 Backend: Node.js / Express

**Decision:** Node.js with Express.

**Rationale:**

| Option | Verdict | Reason |
|---|---|---|
| FastAPI (Python) | Considered | Excellent for data-heavy computation. But: the footprint calculation itself is simple arithmetic (`quantity × factor`), not ML or matrix ops. Python's advantage in scientific computing is unnecessary here. Adds polyglot complexity (Python backend + JS frontend + JS workers). |
| **Node.js / Express** | ✅ Selected | Same language across frontend, backend, and workers. The calculation engine is arithmetic — no NumPy/Pandas dependency. Express is well-understood, has a massive middleware ecosystem, and the team (based on Project-1 and Project-2 patterns) is already proficient. Enables code sharing via `/shared` for types and emission factor schemas. |

### 2.4 Database: PostgreSQL + Redis

| Store | Role |
|---|---|
| **PostgreSQL** | Primary relational store. Users, activities, emission factors, footprint snapshots, recommendations, badges. Full ACID compliance. JSONB columns for flexible metadata (e.g., activity details that vary by category). |
| **Redis** | Session store (JWT blacklist for logout), rate-limit counters, and cache layer for expensive queries (cohort comparison aggregates, emission factor lookups). Also used as the job queue backend for BullMQ. |

### 2.5 Background Jobs: BullMQ

**Decision:** BullMQ (over Celery).

**Rationale:** Celery requires Python. Since the backend is Node.js, BullMQ is the native choice. It uses Redis as its broker (already in the stack), supports job priorities, retries, rate limiting, and delayed jobs. The primary job types are:

| Job | Trigger | Priority |
|---|---|---|
| `recalculate-footprint` | New activity logged, profile change, emission factor update | High |
| `generate-weekly-digest` | Cron (every Monday 08:00 UTC) | Low |
| `update-peer-cohort` | Cron (nightly) | Low |
| `send-badge-notification` | Streak/badge milestone reached | Medium |

### 2.6 External API Integrations

| API | Purpose | Usage |
|---|---|---|
| **Electricity Maps API** | Real-time and historical carbon intensity of electricity grids by region. | Fetch grid intensity (`gCO₂/kWh`) for the user's region to calculate Scope 2 emissions from electricity usage. Cached in Redis with 1-hour TTL. |
| **Google Maps Distance Matrix API** | Calculate driving/transit distances when the user logs a trip by origin/destination instead of raw km. | Optional enrichment. User can always enter km directly. API called only when user provides addresses. |
| **DEFRA Emission Factors** | UK Government's Department for Environment, Food & Rural Affairs publishes annual greenhouse gas conversion factors. | Primary source for transport, energy, and material emission factors. Loaded into `emission_factors` table. Updated annually via admin panel or versioned CSV seed. |
| **Open Food Facts API** | Crowdsourced food product database with environmental impact scores (Eco-Score). | Look up carbon footprint of specific food items by barcode or name. Fallback to category-level estimates from our own dataset. |

### 2.7 System Architecture Diagram

```mermaid
graph TD
    subgraph Client
        A[React SPA - Vite]
    end

    subgraph Server ["Express Server (Modular Monolith)"]
        B[Auth Module]
        C[Activities Module]
        D[Calculator Module]
        E[Recommendations Module]
        F[Insights Module]
        G[Admin Module]
    end

    subgraph Workers ["BullMQ Workers (Separate Process)"]
        H[Footprint Recalculator]
        I[Digest Generator]
        J[Cohort Aggregator]
    end

    subgraph Data
        K[(PostgreSQL)]
        L[(Redis)]
    end

    subgraph External
        M[Electricity Maps API]
        N[Google Maps API]
        O[Open Food Facts API]
    end

    A -->|HTTPS / JWT| B & C & D & E & F
    B & C & D & E & F & G --> K
    B & C --> L
    C -->|Enqueue Job| L
    L -->|Dequeue| H & I & J
    H & I & J --> K
    D --> M
    C --> N
    C --> O
```

---

## 3. Data Model

### 3.1 `users`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, default `gen_random_uuid()` | Unique user identifier. |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Login email. |
| `password_hash` | VARCHAR(255) | NOT NULL | Argon2id hash. |
| `display_name` | VARCHAR(100) | NOT NULL | Public display name. |
| `region` | VARCHAR(10) | NOT NULL, CHECK IN ('UK','EU','US','IN') | Determines which emission factors apply. |
| `country_code` | VARCHAR(3) | | ISO 3166-1 alpha-2 code for sub-regional factors. |
| `household_size` | SMALLINT | DEFAULT 1 | Number of people in household (for per-capita calculations). |
| `energy_tariff_type` | VARCHAR(20) | DEFAULT 'standard' | `'standard'`, `'green'`, `'mixed'`. Affects Scope 2 factors. |
| `primary_transport` | VARCHAR(30) | | `'car_petrol'`, `'car_diesel'`, `'car_electric'`, `'public_transit'`, `'bicycle'`, `'walk'`. |
| `onboarding_completed` | BOOLEAN | DEFAULT FALSE | Whether the user has completed the initial profile quiz. |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Account creation timestamp. |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last profile update. |
| `deleted_at` | TIMESTAMPTZ | NULLABLE | Soft delete for GDPR. Non-null = account deleted. |

**Indexes:** `email` (unique), `region` (for cohort queries), `deleted_at` (partial index WHERE NULL for active users).

### 3.2 `activities`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Unique activity entry. |
| `user_id` | UUID | FK → users.id, NOT NULL | Owner. |
| `category` | VARCHAR(20) | NOT NULL, CHECK IN ('transport','energy','food','shopping') | Top-level emission category. |
| `subtype` | VARCHAR(50) | NOT NULL | Specific activity within category. E.g., `'car_petrol'`, `'electricity'`, `'beef'`, `'flight_short_haul'`. |
| `quantity` | DECIMAL(12,4) | NOT NULL | Numeric amount. |
| `unit` | VARCHAR(20) | NOT NULL | Unit of measurement: `'km'`, `'kWh'`, `'kg'`, `'hours'`, `'litres'`, `'flights'`. |
| `co2e_kg` | DECIMAL(12,4) | | Calculated emission in kg CO₂e. Filled by the calculation engine. |
| `emission_factor_id` | UUID | FK → emission_factors.id | Which factor was used for calculation (audit trail). |
| `metadata` | JSONB | DEFAULT '{}' | Flexible extra data: `{"origin": "London", "destination": "Manchester"}` for transport, `{"brand": "..."}` for food. No raw PII (addresses resolved to regions before storage). |
| `activity_date` | DATE | NOT NULL | When the activity occurred (user-specified). |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | When the entry was logged. |

**Indexes:** `(user_id, activity_date)` composite for dashboard queries, `(user_id, category)` for breakdown aggregations, `activity_date` for time-range filters.

**Partitioning consideration:** For scale, partition by `activity_date` (monthly range partitions) post-MVP.

### 3.3 `emission_factors`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Unique factor identifier. |
| `category` | VARCHAR(20) | NOT NULL | `'transport'`, `'energy'`, `'food'`, `'shopping'`. |
| `subtype` | VARCHAR(50) | NOT NULL | E.g., `'car_petrol'`, `'electricity_grid'`, `'beef'`, `'flight_short_haul'`. |
| `region` | VARCHAR(10) | NOT NULL | `'UK'`, `'EU'`, `'US'`, `'IN'`, `'GLOBAL'`. |
| `scope` | SMALLINT | NOT NULL, CHECK IN (1,2,3) | Scope 1, 2, or 3. |
| `factor_value` | DECIMAL(12,6) | NOT NULL | kg CO₂e per unit. |
| `unit` | VARCHAR(20) | NOT NULL | The unit the factor applies to: `'per_km'`, `'per_kWh'`, `'per_kg'`, `'per_litre'`. |
| `source` | VARCHAR(100) | NOT NULL | Data provenance: `'DEFRA 2025'`, `'EPA 2024'`, `'IPCC AR6'`, `'Electricity Maps'`. |
| `source_url` | TEXT | | Link to the original publication. |
| `valid_from` | DATE | NOT NULL | Start of validity period. |
| `valid_to` | DATE | NULLABLE | End of validity period (NULL = currently active). |
| `last_updated` | TIMESTAMPTZ | DEFAULT NOW() | When this record was last modified. |

**Indexes:** `(category, subtype, region)` composite unique for active factors, `valid_to` (partial index WHERE NULL for current factors).

**Design Note:** This table is the single source of truth for all conversion factors. It is seeded from a versioned CSV file (`/shared/data/emission_factors_v*.csv`) and can be updated at runtime via the admin panel without redeployment. When a factor is updated, the old row gets a `valid_to` date and a new row is inserted — full audit history.

### 3.4 `footprint_snapshots`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Snapshot identifier. |
| `user_id` | UUID | FK → users.id, NOT NULL | Owner. |
| `period_type` | VARCHAR(10) | NOT NULL, CHECK IN ('daily','weekly','monthly','yearly') | Aggregation granularity. |
| `period_start` | DATE | NOT NULL | Start of the period (inclusive). |
| `period_end` | DATE | NOT NULL | End of the period (inclusive). |
| `total_kg_co2e` | DECIMAL(12,4) | NOT NULL | Total emissions for this period. |
| `breakdown` | JSONB | NOT NULL | Category breakdown: `{"transport": 45.2, "energy": 30.1, "food": 22.5, "shopping": 8.0}` |
| `activity_count` | INTEGER | NOT NULL | Number of activities in this period. |
| `per_capita_kg_co2e` | DECIMAL(12,4) | | `total_kg_co2e / household_size`. For fair peer comparison. |
| `calculated_at` | TIMESTAMPTZ | DEFAULT NOW() | When this snapshot was generated/last recalculated. |

**Indexes:** `(user_id, period_type, period_start)` unique composite, `(period_type, period_start)` for cohort aggregation.

**Design Note:** Snapshots are materialised aggregates, not live queries. They are created/updated by the `recalculate-footprint` BullMQ worker. The dashboard reads from snapshots for instant page loads — never queries raw activities at render time.

### 3.5 `recommendations`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Recommendation identifier. |
| `user_id` | UUID | FK → users.id, NOT NULL | Target user. |
| `category` | VARCHAR(20) | NOT NULL | Which emission category this addresses. |
| `action` | TEXT | NOT NULL | Human-readable recommendation: "Switch to a green energy tariff". |
| `description` | TEXT | | Detailed explanation with context. |
| `estimated_saving_kg` | DECIMAL(10,2) | NOT NULL | Estimated annual CO₂e saving in kg. |
| `difficulty` | VARCHAR(10) | CHECK IN ('easy','medium','hard') | How much lifestyle change is required. |
| `status` | VARCHAR(10) | DEFAULT 'pending', CHECK IN ('pending','adopted','dismissed') | User's response. |
| `adopted_at` | TIMESTAMPTZ | NULLABLE | When the user marked as adopted. |
| `dismissed_at` | TIMESTAMPTZ | NULLABLE | When the user dismissed it. |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | When the recommendation was generated. |

**Indexes:** `(user_id, status)` for filtering active recommendations, `(user_id, category)` for deduplication.

**Generation Logic:** Recommendations are generated by the calculator module after each snapshot recalculation. The engine examines the user's top-emission categories and selects from a curated `recommendation_templates` table, personalising the `estimated_saving_kg` based on the user's actual data. Dismissed recommendations are not re-surfaced for 90 days.

### 3.6 `badges` and `streaks` (Gamification)

#### `badge_definitions`

| Column | Type | Description |
|---|---|---|
| `id` | VARCHAR(50) | PK. Machine-readable slug: `'first_log'`, `'100kg_saved'`, `'30_day_streak'`. |
| `name` | VARCHAR(100) | Display name: "First Step 🌱", "Century Saver 💯". |
| `description` | TEXT | Unlock condition explanation. |
| `icon_emoji` | VARCHAR(10) | Emoji icon for the badge. |
| `unlock_condition` | JSONB | Machine-readable condition: `{"type": "streak", "days": 30}` or `{"type": "total_saved", "kg": 100}`. |
| `tier` | VARCHAR(10) | `'bronze'`, `'silver'`, `'gold'`, `'platinum'`. |

#### `user_badges`

| Column | Type | Description |
|---|---|---|
| `id` | UUID | PK. |
| `user_id` | UUID | FK → users.id. |
| `badge_id` | VARCHAR(50) | FK → badge_definitions.id. |
| `unlocked_at` | TIMESTAMPTZ | When the badge was earned. |

**Unique constraint:** `(user_id, badge_id)` — each badge earned once.

#### `user_streaks`

| Column | Type | Description |
|---|---|---|
| `user_id` | UUID | FK → users.id, PK. |
| `current_streak_days` | INTEGER | Current consecutive logging days. |
| `longest_streak_days` | INTEGER | All-time best streak. |
| `last_activity_date` | DATE | Date of last logged activity (for streak continuity check). |
| `updated_at` | TIMESTAMPTZ | Last streak update. |

**Streak Logic:** When an activity is logged, the worker checks `last_activity_date`. If it's yesterday → increment `current_streak_days`. If it's today → no change (already counted). If it's older → reset `current_streak_days` to 1. Always update `longest_streak_days = MAX(current, longest)`.

---

## 4. Footprint Calculation Engine

### 4.1 Core Formula

```
Activity Emission (kg CO₂e) = Quantity × Emission Factor
```

Where:
- **Quantity** is the user-logged value (e.g., 50 km driven, 200 kWh consumed, 2 kg beef purchased).
- **Emission Factor** is sourced from the `emission_factors` table, matched by `(category, subtype, region)` with `valid_to IS NULL`.

### 4.2 Scope Classification

| Scope | Category | Examples | Factor Source |
|---|---|---|---|
| **Scope 1** (Direct) | Transport (personal vehicle), Home Heating | Petrol car: 0.171 kg CO₂e/km, Natural gas: 2.02 kg CO₂e/m³ | DEFRA, EPA |
| **Scope 2** (Indirect — Electricity) | Energy (grid electricity) | UK grid avg: 0.207 kg CO₂e/kWh, India grid avg: 0.708 kg CO₂e/kWh | Electricity Maps API (real-time), DEFRA (annual avg fallback) |
| **Scope 3** (Supply Chain) | Food, Shopping, Flights | Beef: 27.0 kg CO₂e/kg, Chicken: 6.9 kg CO₂e/kg, Short-haul flight: 0.255 kg CO₂e/passenger-km | DEFRA, IPCC AR6, Open Food Facts |

### 4.3 Regional Emission Factor Variation

The `emission_factors` table stores per-region values. The calculation engine resolves the factor as follows:

```
1. Look up (category, subtype, region=user.region, valid_to IS NULL)
2. If no match → fall back to (category, subtype, region='GLOBAL', valid_to IS NULL)
3. If no match → log warning, return 0 with a "missing factor" flag in metadata
```

**Sample Factor Table (subset):**

| Category | Subtype | UK | US | EU | India | Unit |
|---|---|---|---|---|---|---|
| Transport | car_petrol | 0.171 | 0.213 | 0.190 | 0.186 | kg CO₂e/km |
| Transport | car_diesel | 0.168 | 0.195 | 0.175 | 0.172 | kg CO₂e/km |
| Transport | car_electric | 0.046 | 0.060 | 0.038 | 0.112 | kg CO₂e/km |
| Transport | bus | 0.089 | 0.097 | 0.068 | 0.052 | kg CO₂e/km |
| Transport | train | 0.035 | 0.041 | 0.028 | 0.010 | kg CO₂e/km |
| Transport | flight_short | 0.255 | 0.255 | 0.255 | 0.255 | kg CO₂e/pkm |
| Transport | flight_long | 0.195 | 0.195 | 0.195 | 0.195 | kg CO₂e/pkm |
| Energy | electricity | 0.207 | 0.390 | 0.230 | 0.708 | kg CO₂e/kWh |
| Energy | natural_gas | 2.02 | 1.89 | 2.02 | 1.95 | kg CO₂e/m³ |
| Food | beef | 27.0 | 27.0 | 27.0 | 27.0 | kg CO₂e/kg |
| Food | chicken | 6.9 | 6.9 | 6.9 | 6.9 | kg CO₂e/kg |
| Food | rice | 2.7 | 2.7 | 2.7 | 2.7 | kg CO₂e/kg |
| Food | vegetables | 2.0 | 2.0 | 2.0 | 2.0 | kg CO₂e/kg |
| Food | dairy_milk | 3.2 | 3.2 | 3.2 | 3.2 | kg CO₂e/litre |

### 4.4 Green Tariff Adjustment

If `user.energy_tariff_type = 'green'`, electricity emissions are multiplied by a reduction factor of `0.15` (representing residual emissions from renewable generation infrastructure). For `'mixed'`, the factor is `0.60`.

### 4.5 Recalculation Triggers

The footprint snapshot is recalculated asynchronously via BullMQ when any of these events occur:

| Trigger | Event | What Recalculates |
|---|---|---|
| New activity logged | `POST /api/activities` | Daily + weekly + monthly snapshots containing that activity's date. |
| Activity updated/deleted | `PUT/DELETE /api/activities/:id` | Same as above. |
| User profile change | Region, household size, or energy tariff updated. | All snapshots (full recalculation). Per-capita figures change. |
| Emission factor update | Admin updates a factor via panel. | All users in the affected region whose activities reference the changed `(category, subtype)`. This is a bulk job with priority: low. |

**Recalculation Algorithm:**

```
1. Fetch all activities for the user in the target period.
2. For each activity:
   a. Resolve the current emission factor (category, subtype, user.region).
   b. Calculate: co2e_kg = quantity × factor_value.
   c. Apply adjustments (green tariff multiplier for electricity).
   d. Update activity.co2e_kg and activity.emission_factor_id.
3. Aggregate by category → build breakdown JSON.
4. Sum → total_kg_co2e.
5. Divide by household_size → per_capita_kg_co2e.
6. Upsert footprint_snapshot for the period.
7. Run recommendation engine against new snapshot.
8. Check streak/badge conditions.
```

---

## 5. API Structure

### 5.1 Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account. Body: `{email, password, display_name, region}`. Returns JWT access + refresh tokens. |
| POST | `/api/auth/login` | Authenticate. Body: `{email, password}`. Returns JWT pair. |
| POST | `/api/auth/refresh` | Rotate refresh token. Body: `{refresh_token}`. Returns new JWT pair. Old refresh token is blacklisted in Redis. |
| POST | `/api/auth/logout` | Blacklist current access token in Redis. Body: `{refresh_token}` (also blacklisted). |
| DELETE | `/api/auth/account` | GDPR account deletion. Soft-deletes user, anonymises activities, purges PII. Requires re-authentication. |
| GET | `/api/auth/export` | GDPR data export. Returns full JSON dump of user's data. |

### 5.2 User Profile

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/profile` | Get current user's profile. |
| PUT | `/api/profile` | Update profile fields. Triggers full footprint recalculation if `region`, `household_size`, or `energy_tariff_type` changes. |
| POST | `/api/profile/onboarding` | Submit onboarding quiz answers. Creates initial activities from quiz data and generates baseline snapshot. |

### 5.3 Activities

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/activities` | List user's activities. Query params: `category`, `from`, `to`, `page`, `limit`. |
| POST | `/api/activities` | Log a new activity. Body: `{category, subtype, quantity, unit, activity_date, metadata?}`. Enqueues recalculation. |
| PUT | `/api/activities/:id` | Update an activity. Enqueues recalculation. |
| DELETE | `/api/activities/:id` | Delete an activity. Enqueues recalculation. |
| POST | `/api/activities/bulk` | CSV bulk import. Accepts `multipart/form-data` with a CSV file. Validates, inserts, and enqueues a single batch recalculation. |

### 5.4 Footprint

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/footprint/current` | Get the latest snapshot (current month). |
| GET | `/api/footprint/history` | Get historical snapshots. Query params: `period_type` (`weekly`/`monthly`/`yearly`), `from`, `to`. |
| GET | `/api/footprint/breakdown` | Get category breakdown for a specific period. Query params: `period_type`, `period_start`. |
| POST | `/api/footprint/calculate` | Force a full recalculation (manual trigger). Rate-limited: 5 req/hour. Returns `202 Accepted` with job ID. |
| GET | `/api/footprint/job/:jobId` | Poll recalculation job status. Returns `{status: 'pending'|'completed'|'failed', result?}`. |

### 5.5 Recommendations

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/recommendations` | List active recommendations for the user. Query params: `status` (default: `pending`). |
| PUT | `/api/recommendations/:id/adopt` | Mark a recommendation as adopted. |
| PUT | `/api/recommendations/:id/dismiss` | Dismiss a recommendation (won't re-appear for 90 days). |

### 5.6 Insights

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/insights/summary` | Weekly/monthly progress summary. Query params: `period` (`week`/`month`). Returns: total, delta vs. previous period, top category, top recommendation. |
| GET | `/api/insights/peers` | Anonymised peer comparison. Returns: `{user_per_capita, cohort_avg, cohort_percentile}`. Cohort = same region + similar household size (±1). |

### 5.7 Admin

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/admin/emission-factors` | List all emission factors with filters. | Admin role required. |
| POST | `/api/admin/emission-factors` | Create a new emission factor. | Admin role required. |
| PUT | `/api/admin/emission-factors/:id` | Update a factor (creates a new version, sets `valid_to` on old). Triggers bulk recalculation job. | Admin role required. |
| POST | `/api/admin/emission-factors/seed` | Upload a versioned CSV to bulk-update factors. | Admin role required. |
| GET | `/api/admin/stats` | Platform-wide stats: total users, total emissions tracked, active streaks. | Admin role required. |

---

## 6. Security & Compliance

### 6.1 GDPR Compliance

| Requirement | Implementation |
|---|---|
| **Consent** | Registration includes explicit opt-in checkbox for data processing. Terms of Service and Privacy Policy links required before account creation. |
| **Right to Access** | `GET /api/auth/export` returns a complete JSON archive of all user data (profile, activities, snapshots, recommendations, badges). |
| **Right to Erasure** | `DELETE /api/auth/account` performs: (1) soft-delete user record (`deleted_at` set), (2) anonymise all activities (set `user_id` to a tombstone UUID, strip metadata), (3) delete snapshots, recommendations, badges, (4) purge Redis sessions. Actual row deletion runs as a scheduled cleanup job 30 days after soft-delete (grace period for undo). |
| **Data Minimisation** | No raw addresses stored. Transport origins/destinations are resolved to region codes before persistence. `metadata` JSONB never contains full addresses, only city-level or route descriptions. |
| **Data Portability** | Export endpoint provides data in structured JSON format. CSV export available from the dashboard UI. |

### 6.2 Authentication & Authorisation

| Mechanism | Detail |
|---|---|
| **Password Hashing** | Argon2id with default parameters (memory: 64 MB, iterations: 3, parallelism: 1). |
| **JWT Access Token** | Short-lived (15 minutes). Contains `{user_id, role, iat, exp}`. Signed with RS256 (asymmetric — public key can be shared with future microservices). |
| **Refresh Token** | Long-lived (7 days). Stored as a hashed value in PostgreSQL `refresh_tokens` table. Single-use: each refresh rotates the token and blacklists the old one in Redis. |
| **Token Blacklist** | Redis SET with TTL matching token expiry. Checked on every authenticated request via middleware. |
| **Roles** | `'user'` (default), `'admin'`. Admin role required for `/api/admin/*` endpoints. Enforced via middleware. |

### 6.3 Rate Limiting

| Endpoint Group | Limit | Rationale |
|---|---|---|
| `/api/auth/login` | 10 req/min per IP | Brute-force protection. |
| `/api/auth/register` | 5 req/hour per IP | Spam account prevention. |
| `/api/footprint/calculate` | 5 req/hour per user | Computationally expensive (queries all activities, recalculates). |
| `/api/activities/bulk` | 3 req/hour per user | CSV parsing and bulk insert is resource-intensive. |
| All other endpoints | 100 req/min per user | General abuse prevention. |

Implementation: `express-rate-limit` with Redis store (shared across instances if horizontally scaled).

### 6.4 PII Isolation

- No raw GPS coordinates stored.
- No street addresses persisted beyond the request lifecycle.
- Transport metadata stores only city names or route descriptions (e.g., "London → Manchester"), never postcodes or coordinates.
- Email is the only PII. Encrypted at rest via PostgreSQL TDE or application-level encryption (AES-256-GCM) for the `email` column.

---

## 7. Scalability Considerations

### 7.1 Updatable Emission Factors Without Code Deploy

The `emission_factors` table is the single source of truth. Updates can happen via:

1. **Admin Panel UI** (`/api/admin/emission-factors`): Create/update individual factors with full validation.
2. **CSV Seed** (`/api/admin/emission-factors/seed`): Upload a versioned CSV (e.g., `emission_factors_v2025.2.csv`). The system diffs against existing records, archives changed factors (sets `valid_to`), and inserts new rows.
3. **Startup Seed**: On first boot (empty table), the server seeds from `/shared/data/emission_factors_v1.csv`.

No environment variable changes, no code changes, no redeployment required for factor updates.

### 7.2 Async Footprint Recalculation

Recalculation is **never** performed synchronously in an API response. The flow:

```
Client logs activity → API writes to DB → API enqueues BullMQ job → API returns 201 immediately
                                                ↓
                              Worker picks up job → Recalculates → Updates snapshots
                                                ↓
                              Client polls /footprint/current (or uses WebSocket push in future)
```

This ensures:
- API response times remain < 200ms regardless of user's activity history size.
- Recalculation jobs can be retried on failure without data loss.
- Bulk operations (emission factor update affecting 10,000 users) are processed as queued batches without server strain.

### 7.3 Multi-Region Emission Factors from Day One

The data model supports region-specific factors natively:
- Every factor row includes a `region` column.
- The calculation engine resolves factors by `(category, subtype, region)` with a `GLOBAL` fallback.
- Adding a new region (e.g., Australia) requires only inserting new rows into `emission_factors` — no schema changes, no code changes.

### 7.4 Database Scaling Path

| Stage | Strategy |
|---|---|
| MVP (< 10K users) | Single PostgreSQL instance. Redis single instance. |
| Growth (10K–100K) | PostgreSQL read replicas for dashboard/insights queries. Redis Sentinel for HA. Activity table partitioned by month. |
| Scale (100K+) | Consider extracting the calculation engine into a standalone service. PgBouncer for connection pooling. Dedicated Redis cluster for BullMQ vs. cache. |

---

## 8. Development Roadmap

### Phase 1 — MVP (Weeks 1–8)

| Week | Milestone |
|---|---|
| 1–2 | Project scaffolding. Database schema + migrations. Auth module (register, login, refresh, logout). Basic profile CRUD. Seed emission factors from CSV. |
| 3–4 | Activities module: CRUD for transport, energy, food. Footprint calculation engine with Bellman-Ford-style factor resolution. BullMQ worker for async recalculation. |
| 5–6 | Frontend: Auth screens, onboarding quiz, activity logging form, dashboard with Recharts (pie chart breakdown, weekly trend line). |
| 7 | Recommendations engine: top 5 based on highest-emission category. Recommendations UI panel. |
| 8 | Integration testing. Performance baseline. Security audit (rate limiting, JWT rotation, PII check). Bug fixes. Staging deployment. |

**MVP Deliverable:** A working web app where users can register, log activities in 3 categories, see their footprint dashboard with category breakdown and trend, and receive personalised reduction recommendations.

### Phase 2 — Engagement (Weeks 9–16)

| Week | Milestone |
|---|---|
| 9–10 | Gamification: streak tracking, badge definitions, badge unlock logic in worker. Badge display on dashboard. |
| 11–12 | Peer comparison: nightly cohort aggregation job, insights API, anonymised percentile display on dashboard. |
| 13–14 | CSV bulk import: upload, parse, validate, insert, recalculate. Email digest: weekly summary email via SendGrid/Resend. |
| 15–16 | Admin panel: emission factor CRUD UI, platform stats dashboard. Shopping category with Open Food Facts integration. Polish and performance optimisation. |

### Phase 3 — Expansion (Weeks 17+)

| Feature | Description |
|---|---|
| **Bank transaction parsing** | Integrate with Plaid or TrueLayer (open banking). Auto-categorise transactions into emission categories using keyword matching + ML classifier. |
| **Mobile app** | React Native or Expo. Shares API backend. Offline activity logging with sync. Push notifications for streak reminders. |
| **Corporate team dashboards** | Multi-tenant extension. Company creates a team, invites employees. Aggregated (anonymised) team footprint. Team challenges and leaderboards. |
| **Real-time grid intensity** | Live Electricity Maps integration. Show users "Now is a good/bad time to use electricity" based on current grid carbon intensity. |
| **Carbon offset marketplace** | Optional: partner with verified offset providers. Users can offset remaining footprint after reductions. Clearly separated from the tracking/reduction core. |

---

## 9. Folder Structure

```
Project-3/
├── frontend/                    # React SPA (Vite)
│   ├── public/                  # Static assets, favicon, manifest
│   ├── src/
│   │   ├── assets/              # Images, icons, fonts
│   │   ├── components/          # Reusable UI components
│   │   │   ├── layout/          #   Header, Sidebar, Footer
│   │   │   ├── charts/          #   PieChart, TrendLine, BarChart
│   │   │   ├── forms/           #   ActivityForm, OnboardingQuiz
│   │   │   └── common/          #   Button, Card, Modal, Badge
│   │   ├── pages/               # Route-level page components
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Onboarding.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Activities.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── Insights.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Admin.jsx
│   │   ├── hooks/               # Custom React hooks (useAuth, useFootprint)
│   │   ├── context/             # React context providers (AuthContext)
│   │   ├── services/            # API client functions
│   │   ├── utils/               # Formatters, validators, constants
│   │   ├── App.jsx              # Root component with router
│   │   ├── main.jsx             # Vite entry point
│   │   └── index.css            # Global styles / design system
│   ├── index.html               # Vite HTML template
│   ├── vite.config.js
│   ├── eslint.config.js
│   └── package.json
│
├── backend/                     # Express API server (Modular Monolith)
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/            # Register, login, JWT, GDPR
│   │   │   │   ├── auth.controller.js
│   │   │   │   ├── auth.service.js
│   │   │   │   ├── auth.routes.js
│   │   │   │   └── auth.validation.js
│   │   │   ├── activities/      # CRUD, CSV import
│   │   │   │   ├── activities.controller.js
│   │   │   │   ├── activities.service.js
│   │   │   │   ├── activities.routes.js
│   │   │   │   └── activities.validation.js
│   │   │   ├── calculator/      # Footprint calculation engine
│   │   │   │   ├── calculator.service.js
│   │   │   │   ├── calculator.routes.js
│   │   │   │   └── factors.resolver.js
│   │   │   ├── recommendations/ # Recommendation engine
│   │   │   │   ├── recommendations.controller.js
│   │   │   │   ├── recommendations.service.js
│   │   │   │   ├── recommendations.routes.js
│   │   │   │   └── templates.js
│   │   │   ├── insights/        # Summary, peer comparison
│   │   │   │   ├── insights.controller.js
│   │   │   │   ├── insights.service.js
│   │   │   │   └── insights.routes.js
│   │   │   └── admin/           # Emission factor mgmt, stats
│   │   │       ├── admin.controller.js
│   │   │       ├── admin.service.js
│   │   │       └── admin.routes.js
│   │   ├── middleware/          # Auth, rate-limit, error handler, validation
│   │   ├── database/
│   │   │   ├── connection.js    # PostgreSQL pool + Redis client
│   │   │   ├── migrations/      # SQL migration files (sequential)
│   │   │   └── seeds/           # Initial data seeding scripts
│   │   ├── config/              # Environment config loader
│   │   └── app.js               # Express app setup + route mounting
│   ├── server.js                # Entry point (starts HTTP server)
│   ├── package.json
│   └── .env.example
│
├── workers/                     # BullMQ background job processors
│   ├── src/
│   │   ├── jobs/
│   │   │   ├── recalculate.job.js
│   │   │   ├── digest.job.js
│   │   │   ├── cohort.job.js
│   │   │   └── badge.job.js
│   │   ├── queues.js            # Queue definitions and config
│   │   └── index.js             # Worker entry point
│   └── package.json
│
├── shared/                      # Shared code and datasets
│   ├── types/                   # Shared TypeScript-like JSDoc types
│   │   └── index.js
│   ├── constants/               # Category enums, unit mappings
│   │   └── index.js
│   └── data/                    # Versioned emission factor datasets
│       ├── emission_factors_v1.csv
│       └── recommendation_templates.json
│
├── infra/                       # Infrastructure and DevOps
│   ├── docker/
│   │   ├── Dockerfile.backend
│   │   ├── Dockerfile.frontend
│   │   └── Dockerfile.worker
│   ├── docker-compose.yml       # Local dev: backend + frontend + postgres + redis
│   ├── docker-compose.prod.yml  # Production compose
│   ├── nginx/
│   │   └── nginx.conf           # Reverse proxy config
│   └── ci/
│       ├── cloudbuild.yaml      # Google Cloud Build
│       └── .github/             # GitHub Actions (if used)
│           └── workflows/
│               └── ci.yml
│
├── .gitignore
├── .dockerignore
├── LICENSE
├── README.md                    # Project overview, setup, API docs
└── ARCHITECTURE.md              # This document
```

---

## Appendix: Decision Log

| # | Decision | Alternatives Considered | Rationale |
|---|---|---|---|
| D1 | Modular monolith over microservices | Pure monolith, microservices | Clean module boundaries enable future extraction. Microservices add ops overhead unjustifiable for MVP team size. |
| D2 | Vite over Next.js | Next.js with SSR | Dashboard is auth-gated; SEO irrelevant. Vite is simpler, faster DX. |
| D3 | Node.js over FastAPI | FastAPI (Python) | Same-language stack (JS everywhere). Calculation is arithmetic, not scientific compute. Team proficiency. |
| D4 | BullMQ over Celery | Celery, Agenda, pg-boss | Native Node.js. Redis already in stack. Mature, well-documented, supports priorities and retries. |
| D5 | PostgreSQL over MongoDB | MongoDB, DynamoDB | Relational data (users → activities → factors) fits naturally. JSONB for flexible metadata. Strong ecosystem. |
| D6 | Argon2id over bcrypt | bcrypt, scrypt | OWASP current recommendation. Memory-hard, resistant to GPU/ASIC attacks. |
| D7 | RS256 JWT over HS256 | HS256 | Asymmetric signing allows public key distribution to future services without sharing secrets. |
| D8 | Emission factors as DB rows over env vars / config files | Environment variables, JSON config | DB storage enables runtime updates via admin panel. Versioned with `valid_from`/`valid_to` for audit trail. |

---

*End of Architecture Blueprint.*
