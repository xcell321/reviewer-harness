# Databases, NoSQL, caching

Moved unchanged from SKILL.md; open only when its trigger in the core index applies.

### Databases — scaling the data layer
40. **RDBMS transactions guarantee ACID:** atomicity (all or nothing), consistency (valid state to valid state), isolation (concurrent = serial), durability (committed stays committed).
*Source: donnemartin/system-design-primer — `README.md`, "Database" (RDBMS)*

41. **Master-slave replication:** master serves reads and writes, replicating writes to slaves that serve only reads; if the master dies the system can run read-only until a slave is promoted — but promotion needs extra logic.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (master-slave replication)*

42. **Master-master replication:** both masters serve reads and writes and coordinate on writes; either can fail and the system keeps reading and writing — but you need an LB or app logic to pick where to write, most systems are loosely consistent or slower to write, and conflict resolution grows with more write nodes and latency.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (master-master replication)*

43. **Replication risks (both modes):** data loss if the master fails before writes replicate; read replicas can bog down replaying heavy writes; more slaves = more replication lag; replication adds hardware and complexity.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (replication disadvantages)*

44. **Federation (functional partitioning):** split the DB by function (forums, users, products) — less read/write traffic per DB, less replication lag, more data fits in memory (better cache locality), parallel writes with no central master serializing them.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (federation)*

45. **Sharding:** distribute data across databases so each manages a subset (e.g. shard users by last-name initial or geography) — less traffic, less replication, more cache hits, smaller indexes/faster queries, one shard down doesn't stop the others (but add replication to avoid data loss).
*Source: donnemartin/system-design-primer — `README.md`, "Database" (sharding)*

46. **Sharding risks:** app logic must work with shards (complex SQL); distribution can go lopsided (power users overload one shard) and rebalancing is complex — consistent hashing reduces data moved during rebalancing; cross-shard joins are complex.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (sharding disadvantages)*

47. **Denormalization:** duplicate data across tables to avoid expensive joins and improve read performance at the cost of write performance; use materialized views (PostgreSQL, Oracle) to keep redundant copies consistent. Reads often outnumber writes 100:1 or even 1000:1, so a join-heavy read is very expensive.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (denormalization)*

48. **Benchmark and profile before optimizing:** benchmark with load tools (e.g. `ab`) and profile with the slow query log to find real bottlenecks. Then tighten the schema (`CHAR` for fixed-length, `TEXT` for large blocks, `DECIMAL` for currency, `NOT NULL` where applicable), index columns you query (`SELECT`, `GROUP BY`, `ORDER BY`, `JOIN` — usually B-trees), avoid expensive joins, and partition hot spots into separate tables.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (SQL tuning)*

### NoSQL — when relational doesn't fit
49. **NoSQL = key-value, document, wide-column, or graph stores; data is denormalized and joins move into application code; most NoSQL lacks true ACID and favors eventual consistency.** BASE (basically available, soft state, eventually consistent) chooses availability over consistency.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (NoSQL)*

50. **Key-value store (abstraction: hash table):** O(1) reads/writes, often memory- or SSD-backed; high performance for simple or rapidly-changing data such as a cache layer — but limited operations push complexity to the app layer. **Document store (abstraction: key-value with documents as values):** documents (XML/JSON/binary) hold all info for one object, queryable by internal structure; flexible schema, good for occasionally changing data (MongoDB, CouchDB, DynamoDB).
*Source: donnemartin/system-design-primer — `README.md`, "Database" (key-value store, document store)*

51. **Wide column store (abstraction: nested map):** columns grouped in families, keys in lexicographic order for selective range retrieval, timestamps for versioning/conflict resolution; high availability and scalability for very large datasets (Bigtable, HBase, Cassandra). **Graph database (abstraction: graph):** nodes are records, arcs are relationships; optimized for complex relationships with many foreign keys or many-to-many links (e.g. social networks); newer, fewer tools, often REST-only access.
*Source: donnemartin/system-design-primer — `README.md`, "Database" (wide column store, graph database)*

52. **Choose SQL when:** structured data, strict schema, relational data, complex joins, transactions, clear scaling patterns, established tooling, fast index lookups. **Choose NoSQL when:** semi-structured/flexible schema, non-relational, no complex joins, TB–PB scale, data-intensive workloads, very high IOPS (clickstream/log ingest, leaderboards, shopping carts, hot tables, metadata tables).
*Source: donnemartin/system-design-primer — `README.md`, "Database" (SQL or NoSQL)*

### Caching layers (patterns live in nodejs-quality's Backend Performance section)
53. **Cache at every layer:** client (OS/browser), CDN, web server/reverse proxy (e.g. Varnish — serves static and dynamic content without contacting app servers), database (tune built-in defaults), and application (in-memory Redis/Memcached between app and storage — RAM is faster than disk).
*Source: donnemartin/system-design-primer — `README.md`, "Cache" (client/CDN/web server/database/application caching)*

54. **Prefer in-memory caches (Redis/Memcached) over file-based caching** — file-based caching makes cloning and auto-scaling harder. Redis adds persistence and built-in structures (sorted sets, lists).
*Source: donnemartin/system-design-primer — `README.md`, "Cache" (application caching)*

55. **Cache by query or by object:** hashing the query as the key suffers expiration problems (one cell change invalidates many cached queries); object-level caching lets the app assemble datasets into objects, evict on underlying change, and use workers to assemble asynchronously. Good candidates: user sessions, fully rendered pages, activity streams, user-graph data.
*Source: donnemartin/system-design-primer — `README.md`, "Cache" (query level / object level)*

56. **Cache-aside, write-through, write-behind, refresh-ahead** — the four patterns, their staleness and failure tradeoffs, live in `nodejs-quality`'s Backend Performance section, rules 3–4. Use this skill for *where* to cache; use that skill for *how* each pattern behaves.
*Source: donnemartin/system-design-primer — `README.md`, "Cache" (cache-aside, write-through, write-behind, refresh-ahead); see also `nodejs-quality` (Backend Performance section)*

