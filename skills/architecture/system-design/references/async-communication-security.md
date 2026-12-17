# Asynchronism, communication, security, numbers

Moved unchanged from SKILL.md; open only when its trigger in the core index applies.

### Asynchronism — work off the request path
57. **Move expensive work off the request path:** async workflows reduce request times for slow operations and let you pre-compute (e.g. periodic aggregation) in advance.
*Source: donnemartin/system-design-primer — `README.md`, "Asynchronism"*

58. **Message queues** (Redis as simple broker — messages can be lost; RabbitMQ — AMQP, self-managed; Amazon SQS — hosted, higher latency, possible duplicate delivery): app publishes a job and notifies the user of status; a worker picks it up, processes it, signals completion — the user is never blocked.
*Source: donnemartin/system-design-primer — `README.md`, "Asynchronism" (message queues)*

59. **Task queues** receive tasks + data, run them, deliver results; they support scheduling and run compute-intensive jobs in the background (e.g. Celery, mainly Python).
*Source: donnemartin/system-design-primer — `README.md`, "Asynchronism" (task queues)*

60. **Do not queue what should be synchronous:** cheap calculations and real-time workflows are better inline — queues add delay and complexity. (Backpressure and 503-on-overflow live in `nodejs-quality`'s Backend Performance section, rule 6.)
*Source: donnemartin/system-design-primer — `README.md`, "Asynchronism" (disadvantages)*

### Communication — how services talk
61. **HTTP is a stateless request/response protocol:** GET reads (idempotent, safe, cacheable), POST creates/triggers (not idempotent), PUT creates/replaces (idempotent), PATCH partially updates, DELETE removes (idempotent). Use status codes for errors — don't reinvent them.
*Source: donnemartin/system-design-primer — `README.md`, "Communication" (HTTP, REST)*

62. **TCP guarantees delivery in order without corruption** (sequence numbers, checksums, ACKs, retransmission, flow + congestion control) — at the cost of delay and memory for many open connections; use connection pooling. Use TCP when all data must arrive intact (web servers, databases, SMTP, FTP, SSH). **UDP is connectionless and faster but unreliable** — datagrams may arrive out of order or not at all, no congestion control; it can broadcast. Use UDP when lowest latency matters, late data is worse than lost data, or you implement your own error correction (VoIP, video chat, streaming, real-time games).
*Source: donnemartin/system-design-primer — `README.md`, "Communication" (TCP, UDP)*

63. **RPC makes a remote call look like a local call** (client stub marshals id/args, server stub unmarshals and executes) — good for internal performance with hand-crafted native calls (Protobuf, Thrift, Avro), but clients couple tightly to the implementation, every new operation needs a new API, and debugging/caching is harder.
*Source: donnemartin/system-design-primer — `README.md`, "Communication" (RPC)*

64. **REST exposes data as resources via URIs + verbs + headers, stateless and cacheable** — minimize client/server coupling, prefer it for public HTTP APIs; its statelessness is great for horizontal scaling and partitioning. Its limits: resources that don't fit a simple hierarchy are awkward, the few verbs don't fit every action, nested resources need multiple round trips (bad on mobile), and new response fields bloat payloads for old clients.
*Source: donnemartin/system-design-primer — `README.md`, "Communication" (REST)*

65. **Choose by audience:** RPC for internal performance-critical communication, REST for public APIs; a native library/SDK when you know the target platform and performance/UX is the priority.
*Source: donnemartin/system-design-primer — `README.md`, "Communication" (RPC / REST comparison)*

### Security basics
66. **Encrypt in transit and at rest. Sanitize all user inputs** (and any user-exposed input parameters) to prevent XSS and SQL injection. **Use parameterized queries** to prevent SQL injection. **Apply the principle of least privilege.** (The primer's security section is short by its own admission — depth lives in `owasp-top10` and `api-security`.)
*Source: donnemartin/system-design-primer — `README.md`, "Security"*

### Back-of-the-envelope numbers
67. **Sequential throughput rules of thumb:** HDD ~30 MB/s, 1 Gbps Ethernet ~100 MB/s, SSD ~1 GB/s, main memory ~4 GB/s.
*Source: donnemartin/system-design-primer — `README.md`, "Appendix" (latency numbers, handy metrics)*

68. **Round-trip budget:** ~6–7 world-wide round trips per second, ~2,000 round trips per second within a data center — design chatty protocols accordingly. (The full latency table — L1 ~0.5ns, RAM ~100ns, SSD ~150µs, HDD ~10ms — lives in `nodejs-quality`'s Backend Performance section, rule 8.)
*Source: donnemartin/system-design-primer — `README.md`, "Appendix" (latency numbers, handy metrics)*

### Also apply (general practice — NOT in the primer, labeled honestly)
- **Rate limiting:** the primer names it only as an interview-question topic ("Design an API rate limiter") with no implementation guidance. For real rules, use `nodebestpractices` §6.2 (express-rate-limit, nginx, cloud load balancers) — see `api-security`.
- **Monitoring / observability / error tracking:** not covered in the primer. Track the four golden signals (errors, latency, throughput, saturation — see `nodejs-quality`'s Backend Performance section, rule 10) and use an APM product (Sentry free tier is a good start) to discover errors and downtime.
- **Autoscaling:** not a named topic in the primer; only horizontal scaling and cloning are discussed. In practice: scale on CPU/requests/latency metrics, never on vibes — and keep services stateless so new instances can join safely (rule 32).
- **CI/CD:** not covered in the primer. Automate typecheck → lint → test → build on every push so broken code never reaches main.

