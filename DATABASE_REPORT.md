# MaslaSolve — Database Design Report

**Course:** Advanced Database Systems
**Project:** MaslaSolve — Civic Issue Reporting & City Operations Platform
**Database:** MongoDB (Document-Oriented NoSQL)
**Student:** Ali Abdullah
**Date:** 16 June 2026

---

## 1. Executive Summary

**MaslaSolve** is a civic-issue reporting and city-operations platform for Lahore.
Citizens report municipal problems — potholes, garbage, broken traffic signals,
streetlight outages, sewage overflow, and water leaks — through a map-based web
app. City staff triage those reports from an operations dashboard, update their
status, and let AI assist with classification, duplicate detection, and routing.

This report focuses on the **database side** of the application: how the data is
modeled in **MongoDB**, why a document model fits this problem, the collection
design, indexing strategy, representative queries and aggregation pipelines, and
the data-integrity and performance considerations relevant to an advanced
database course.

---

## 2. Application Overview (Brief)

| Aspect | Detail |
|--------|--------|
| Purpose | Crowd-sourced civic issue reporting + municipal operations dashboard |
| Primary users | Citizens (report/upvote), Admins & Crew (triage/resolve) |
| Platform | Web app (Next.js 15, React 19, TypeScript) |
| Maps | Leaflet / React-Leaflet with marker clustering |
| Auth | Credential-based login with hashed passwords (bcrypt) + sessions |
| AI assist | Google Gemini — image analysis, voice intake, text rewrite, **vector embeddings for duplicate detection**, triage |
| Database | **MongoDB** |

**Core workflows**

1. **Report** — A citizen submits an issue with a title, description, category,
   location text, and optional GPS coordinates and photo. AI can auto-classify
   the category/priority from the photo or a voice note.
2. **Discover** — Issues appear on a map and in a filterable list. The system
   detects likely duplicates using vector embeddings + location + recency.
3. **Engage** — Users upvote issues; an issue auto-escalates to *URGENT* after
   crossing 50 upvotes. Citizens and officials can comment.
4. **Operate** — Admin/crew filter the inbox by area, category, status, and
   priority, update status, and run AI triage that routes the report to a
   department and drafts a citizen reply.

---

## 3. Why MongoDB for This Application

This application is a strong fit for a document database for several concrete
reasons:

- **An issue is a natural aggregate.** A civic report and its progress
  *timeline* are read and written together almost every time. Embedding the
  timeline inside the issue document keeps the whole "story of a report" in one
  read — no joins on the hot path.
- **Flexible, evolving fields.** AI features add fields over time (embedding
  vectors, AI-suggested priority, triage output). MongoDB's flexible schema lets
  these be added without migrations on a rigid table.
- **Geospatial + vector workloads.** MongoDB natively supports **2dsphere
  geospatial indexes** (nearby-issue search) and **Atlas Vector Search**
  (semantic duplicate detection on Gemini embeddings) — both central to this
  app.
- **Read-heavy, denormalization-friendly.** Dashboards and map views are
  read-dominant. Storing pre-computed counters (`upvotes`, `views`) on the issue
  document avoids aggregating child records on every page load.

---

## 4. Data Model

The schema is organized into **two domains**:

1. **Authentication domain** — `users`, `accounts`, `sessions`,
   `verificationTokens` (the standard NextAuth model).
2. **Civic domain** — `issues` (with embedded `timeline`), `comments`, `votes`.

### 4.1 Collection Overview

| Collection | Purpose | Embeds | References |
|------------|---------|--------|------------|
| `users` | Citizens, admins, crew | — | — |
| `accounts` | OAuth/provider links per user | — | `userId → users` |
| `sessions` | Active login sessions | — | `userId → users` |
| `verificationTokens` | Email/identity tokens | — | — |
| `issues` | Civic reports (core entity) | `timeline[]` | `reporterId → users` |
| `comments` | Citizen/official comments | — | `issueId`, `authorId` |
| `votes` | One upvote per user per issue | — | `issueId`, `userId` |

### 4.2 Design Decision: Embed vs. Reference

This is the central modeling decision in the project, and it is made
**per-relationship** based on access pattern, cardinality, and unboundedness.

| Relationship | Decision | Rationale |
|--------------|----------|-----------|
| Issue → Timeline items | **Embed** (`timeline: [...]`) | Bounded (a handful of steps), always read with the issue, never queried independently. Classic "contains" relationship. |
| Issue → Comments | **Reference** (separate `comments` collection) | Potentially unbounded, paginated separately, written independently of the issue. Avoids the 16 MB document limit and unbounded array growth. |
| Issue → Votes | **Reference** (separate `votes` collection) | Needs a **unique constraint** of one vote per `(issueId, userId)` — best enforced by a unique compound index on its own collection. A denormalized `upvotes` count is kept on the issue. |
| User → Issues / Comments / Votes | **Reference** | High and unbounded cardinality; these are queried independently of the user. |

> **Teaching point:** This mirrors the MongoDB rule of thumb —
> *"embed for 'contains' and one-to-few that are read together; reference for
> one-to-many/many-to-many, unbounded growth, or independent access."*

---

## 5. Collection Schemas (with sample documents)

### 5.1 `users`

```jsonc
{
  "_id": "clx9a1b2c3d4e5f6",          // string id (CUID)
  "name": "Ayesha Khan",
  "email": "ayesha@example.com",       // unique
  "emailVerified": null,
  "password": "$2a$10$...",            // bcrypt hash — never plaintext
  "image": null,
  "phone": "+92-300-1234567",
  "role": "CITIZEN",                   // enum: CITIZEN | ADMIN | CREW
  "createdAt": ISODate("2026-01-04T08:30:00Z"),
  "updatedAt": ISODate("2026-06-01T11:15:00Z")
}
```

**Constraints / validation**
- `email` — unique index.
- `role` — restricted to `CITIZEN`, `ADMIN`, `CREW` via JSON-Schema validation.
- `password` — stored only as a bcrypt hash.

### 5.2 `issues` (core entity, with embedded timeline)

```jsonc
{
  "_id": "clx_issue_001",
  "title": "Large pothole near Liberty roundabout",
  "description": "Deep pothole causing traffic to swerve...",
  "category": "POTHOLE",               // POTHOLE|GARBAGE|TRAFFIC|STREETLIGHT|SEWAGE|WATER|OTHER
  "status": "IN_PROGRESS",             // REPORTED|IN_PROGRESS|RESOLVED|REJECTED
  "priority": "URGENT",                // URGENT|HIGH|MEDIUM|LOW
  "location": "Liberty Market, Gulberg",
  "area": "Gulberg",
  "lat": 31.5102,
  "lng": 74.3434,
  "geo": { "type": "Point", "coordinates": [74.3434, 31.5102] }, // GeoJSON for 2dsphere
  "photo": "https://utfs.io/f/abc123.jpg",
  "resolvedPhoto": null,
  "embedding": [0.0123, -0.0456, ...], // Gemini vector (duplicate detection)
  "upvotes": 62,                       // denormalized counter
  "views": 540,                        // denormalized counter
  "isAnonymous": false,
  "reporterId": "clx9a1b2c3d4e5f6",    // nullable for anonymous reports
  "timeline": [                        // EMBEDDED one-to-few
    { "label": "Reported",    "note": null,                 "done": true,  "timestamp": ISODate("2026-06-10T09:00:00Z") },
    { "label": "Acknowledged","note": "Routed to Roads Dept","done": true,  "timestamp": ISODate("2026-06-11T10:30:00Z") },
    { "label": "In Progress", "note": "Crew dispatched",    "done": false, "timestamp": ISODate("2026-06-12T08:00:00Z") }
  ],
  "createdAt": ISODate("2026-06-10T09:00:00Z"),
  "updatedAt": ISODate("2026-06-12T08:00:00Z")
}
```

> **Note on `geo`:** In the relational version coordinates are two floats
> (`lat`, `lng`). In MongoDB we additionally store a **GeoJSON `Point`** so a
> `2dsphere` index can power "issues near me" queries efficiently.

### 5.3 `comments` (referenced)

```jsonc
{
  "_id": "clx_comment_001",
  "body": "This has been a problem for weeks.",
  "issueId": "clx_issue_001",          // reference
  "authorId": "clx9a1b2c3d4e5f6",      // reference
  "upvotes": 4,
  "isOfficial": false,                 // true when posted by ADMIN/CREW
  "createdAt": ISODate("2026-06-11T12:00:00Z"),
  "updatedAt": ISODate("2026-06-11T12:00:00Z")
}
```

### 5.4 `votes` (referenced, with uniqueness rule)

```jsonc
{
  "_id": "clx_vote_001",
  "issueId": "clx_issue_001",
  "userId": "clx9a1b2c3d4e5f6",
  "createdAt": ISODate("2026-06-11T09:30:00Z")
}
```

**Rule enforced:** one vote per user per issue → **unique compound index** on
`{ issueId: 1, userId: 1 }`.

### 5.5 Auth support collections

`accounts`, `sessions`, and `verificationTokens` follow the standard auth
adapter shape — provider linkage, session tokens with `expires`, and one-time
verification tokens. They are referenced to `users` by `userId`.

---

## 6. Indexing Strategy

Indexes are chosen directly from the application's real query patterns
(dashboard filters, map search, duplicate detection, uniqueness rules).

| Collection | Index | Type | Why |
|------------|-------|------|-----|
| `users` | `{ email: 1 }` | Unique | Login lookup; prevent duplicate accounts |
| `issues` | `{ status: 1 }` | Single | Dashboard filter by status |
| `issues` | `{ category: 1 }` | Single | Filter/aggregate by category |
| `issues` | `{ area: 1 }` | Single | Filter by city area |
| `issues` | `{ createdAt: -1 }` | Single | Default "newest first" sort |
| `issues` | `{ status: 1, area: 1, category: 1 }` | Compound | Dashboard multi-filter (ESR rule) |
| `issues` | `{ geo: "2dsphere" }` | Geospatial | "Issues near me" / nearby duplicates |
| `issues` | `embedding` | **Atlas Vector Search** | Semantic duplicate detection |
| `comments` | `{ issueId: 1 }` | Single | Load comments for an issue |
| `votes` | `{ issueId: 1, userId: 1 }` | **Unique compound** | Enforce one-vote-per-user |
| `sessions` | `{ sessionToken: 1 }` | Unique | Session lookup |
| `verificationTokens` | `{ identifier: 1, token: 1 }` | Unique | Token validation |

> **ESR rule applied:** the compound dashboard index orders fields as
> **E**quality (`status`) → **S**ort/range → **R**ange, matching how filters and
> sorts are actually issued.

---

## 7. Representative Queries & Aggregations

### 7.1 Dashboard inbox — filter + sort

```js
db.issues.find({
  status:   "REPORTED",
  area:     "Gulberg",
  category: "POTHOLE"
}).sort({ createdAt: -1 }).limit(20);
```
*Served by the `{ status, area, category }` compound index + `createdAt` sort.*

### 7.2 Live operational metrics (counts by status)

```js
db.issues.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 } } },
  { $project: { _id: 0, status: "$_id", count: 1 } }
]);
```
*Powers the open / in-progress / resolved / total tiles on the dashboard.*

### 7.3 Nearby open issues (geospatial)

```js
db.issues.find({
  status: { $in: ["REPORTED", "IN_PROGRESS"] },
  geo: {
    $near: {
      $geometry: { type: "Point", coordinates: [74.3434, 31.5102] },
      $maxDistance: 500          // metres
    }
  }
});
```
*Uses the `2dsphere` index — counts open issues within ~500 m of a new report.*

### 7.4 Duplicate detection (vector search)

```js
db.issues.aggregate([
  {
    $vectorSearch: {
      index: "issue_embedding_index",
      path: "embedding",
      queryVector: geminiEmbedding,   // embedding of the new report
      numCandidates: 100,
      limit: 5
    }
  },
  { $match: { category: "POTHOLE", status: { $ne: "RESOLVED" } } },
  { $project: { title: 1, area: 1, score: { $meta: "vectorSearchScore" } } }
]);
```
*Combines **semantic similarity** (embeddings) with category/recency filtering —
the standout "advanced" feature of the project.*

### 7.5 Auto-escalation to URGENT after 50 upvotes (atomic update)

```js
db.issues.updateOne(
  { _id: issueId },
  [
    { $set: { upvotes: { $add: ["$upvotes", 1] } } },
    { $set: {
        priority: {
          $cond: [{ $gte: ["$upvotes", 50] }, "URGENT", "$priority"]
        }
    }}
  ]
);
```
*Uses an **aggregation-pipeline update** so the counter increment and the
conditional escalation happen atomically in one operation.*

### 7.6 Issue detail with reporter + comments (joins via `$lookup`)

```js
db.issues.aggregate([
  { $match: { _id: issueId } },
  { $lookup: { from: "users",    localField: "reporterId", foreignField: "_id", as: "reporter" } },
  { $lookup: { from: "comments", localField: "_id",        foreignField: "issueId", as: "comments" } },
  { $unwind: { path: "$reporter", preserveNullAndEmptyArrays: true } } // anonymous-safe
]);
```

---

## 8. Data Integrity & Consistency

Because MongoDB does not enforce foreign keys, integrity is maintained at the
**application + index + schema-validation** layers:

- **Uniqueness** — unique indexes on `users.email`, `votes.{issueId,userId}`,
  `sessions.sessionToken`.
- **Referential cleanup** — deleting an issue cascades (application-side) to its
  `comments` and `votes`. Embedded `timeline` is removed automatically with the
  parent document.
- **Enum validation** — `category`, `status`, `priority`, and `role` are
  constrained with **JSON-Schema validators** (`$jsonSchema`) on each
  collection.
- **Multi-document transactions** — when creating an issue together with its
  first timeline entry, or recording a vote and incrementing the counter, a
  MongoDB transaction guarantees both succeed or neither does.

**Example collection validator (`issues`):**

```js
db.createCollection("issues", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["title", "description", "category", "status", "priority", "area"],
    properties: {
      category: { enum: ["POTHOLE","GARBAGE","TRAFFIC","STREETLIGHT","SEWAGE","WATER","OTHER"] },
      status:   { enum: ["REPORTED","IN_PROGRESS","RESOLVED","REJECTED"] },
      priority: { enum: ["URGENT","HIGH","MEDIUM","LOW"] },
      upvotes:  { bsonType: "int", minimum: 0 }
    }
  }}
});
```

---

## 9. Normalization vs. Denormalization (Trade-offs)

| Technique | Where used | Benefit | Cost |
|-----------|------------|---------|------|
| **Denormalized counters** (`upvotes`, `views`) | `issues` | O(1) reads, no aggregation per page load | Must keep counter in sync on vote insert/delete |
| **Embedding** (`timeline`) | `issues` | Single-read issue detail; atomic updates | Slight document growth |
| **Referencing** (`comments`, `votes`) | separate collections | Independent pagination; bounded doc size; uniqueness enforcement | Requires `$lookup` to join |
| **Duplicated GeoJSON** (`geo` alongside `lat`/`lng`) | `issues` | Enables `2dsphere` queries | Two representations to keep consistent |

This deliberate mix of normalized and denormalized structures is exactly the
kind of **access-pattern-driven schema design** that an advanced database
project should demonstrate.

---

## 10. Entity-Relationship Overview

```
                         ┌────────────┐
                         │   users    │
                         │  _id (PK)  │
                         └─────┬──────┘
            ┌──────────────────┼──────────────────────────┐
            │ 1:N              │ 1:N                        │ 1:N
            ▼                  ▼                            ▼
     ┌────────────┐    ┌──────────────┐            ┌──────────────┐
     │  accounts  │    │   sessions   │            │    issues    │
     │ userId(FK) │    │  userId(FK)  │            │  _id (PK)    │
     └────────────┘    └──────────────┘            │ reporterId↗  │
                                                    │ timeline[] ⊂ │  (embedded)
                                                    └──────┬───────┘
                                       ┌───────────────────┼──────────────────┐
                                       │ 1:N               │ 1:N              │
                                       ▼                   ▼                  │
                                ┌────────────┐      ┌────────────┐           │
                                │  comments  │      │   votes    │           │
                                │ issueId FK │      │ issueId FK │           │
                                │ authorId FK│      │ userId  FK │ unique ───┘
                                └────────────┘      └────────────┘
```

Legend: `⊂` = embedded sub-documents, `↗` = optional reference (nullable for
anonymous reports).

---

## 11. Scalability & Performance Considerations

- **Sharding key candidate:** `area` (or hashed `_id`) — distributes the issue
  workload across shards by city zone while keeping zone-scoped dashboard
  queries targeted.
- **Counter contention:** very high upvote rates on a single hot issue could be
  smoothed using the **bucketing / sharded-counter** pattern if needed.
- **TTL index** on `sessions.expires` and `verificationTokens.expires` to
  auto-purge expired auth records.
- **Read scaling:** map/list views can be served from **secondary replicas**
  with eventual-consistency reads, since slightly stale issue lists are
  acceptable.
- **Projection discipline:** the large `embedding` array is excluded from list
  queries (`{ embedding: 0 }`) to keep payloads small.

---

## 12. Summary of Database Features Demonstrated

This project exercises a broad range of **advanced database** concepts:

- Document modeling with deliberate **embed-vs-reference** decisions
- **Compound, unique, geospatial (2dsphere), TTL,** and **vector** indexes
- **Aggregation pipelines** (`$group`, `$lookup`, `$vectorSearch`, pipeline updates)
- **Multi-document transactions** for consistency without foreign keys
- **Schema validation** via JSON Schema
- **Denormalization** of counters and **selective normalization** of child data
- **Geospatial** and **semantic (vector) search**
- Sharding, replication, and TTL-based data lifecycle considerations

---

## Appendix A — Collection / Field Reference

| Collection | Key fields |
|------------|-----------|
| `users` | name, email*, password(hash), phone, role, image, createdAt |
| `accounts` | userId, provider, providerAccountId, tokens |
| `sessions` | sessionToken*, userId, expires |
| `verificationTokens` | identifier, token*, expires |
| `issues` | title, description, category, status, priority, location, area, lat, lng, geo, photo, resolvedPhoto, embedding, upvotes, views, isAnonymous, reporterId, timeline[] |
| `comments` | body, issueId, authorId, upvotes, isOfficial, createdAt |
| `votes` | issueId, userId, createdAt |

`*` = unique

## Appendix B — Enumerated Domains

| Field | Allowed values |
|-------|----------------|
| `role` | CITIZEN, ADMIN, CREW |
| `category` | POTHOLE, GARBAGE, TRAFFIC, STREETLIGHT, SEWAGE, WATER, OTHER |
| `status` | REPORTED, IN_PROGRESS, RESOLVED, REJECTED |
| `priority` | URGENT, HIGH, MEDIUM, LOW |
