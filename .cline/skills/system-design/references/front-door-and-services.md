# DNS, CDN, load balancing, services

Moved unchanged from SKILL.md; open only when its trigger in the core index applies.

### DNS and CDN — the front door
19. **DNS translates domain names to IPs**; it is hierarchical, and lower-level servers, browsers, and OSes cache mappings that can go stale during propagation — respect TTL.
*Source: donnemartin/system-design-primer — `README.md`, "Domain name system"*

20. **Use the right record type:** NS = name servers, MX = mail servers, A = name→IP, CNAME = name→name.
*Source: donnemartin/system-design-primer — `README.md`, "Domain name system"*

21. **Use managed DNS routing policies when needed:** weighted round-robin (maintenance, cluster-size balancing, A/B testing), latency-based, geolocation-based.
*Source: donnemartin/system-design-primer — `README.md`, "Domain name system"*

22. **DNS is a dependency and a risk:** lookups add slight delay, management is complex, and DNS DDoS can take a site offline even when the site itself is healthy.
*Source: donnemartin/system-design-primer — `README.md`, "Domain name system" (disadvantages)*

23. **Serve static content (HTML/CSS/JS, photos, video) from a CDN** close to the user — users get content from nearby data centers, and origin servers skip requests the CDN fulfills.
*Source: donnemartin/system-design-primer — `README.md`, "Content delivery network"*

24. **Push CDN:** you upload content on change; good for small/low-traffic sites or rarely updated content; minimizes traffic, maximizes storage.
*Source: donnemartin/system-design-primer — `README.md`, "Content delivery network" (push)*

25. **Pull CDN:** the CDN fetches from origin on first request; good for heavy-traffic sites; TTL controls cache lifetime; minimizes storage but can create redundant traffic on expiry.
*Source: donnemartin/system-design-primer — `README.md`, "Content delivery network" (pull)*

26. **CDN costs can be significant at scale** — weigh them against the costs of not using one. Content can go stale if updated before TTL expires, and using a CDN requires rewriting static-content URLs to point at it.
*Source: donnemartin/system-design-primer — `README.md`, "Content delivery network" (disadvantages)*

### Load balancing and reverse proxies
27. **Put a load balancer in front of app servers and databases** to keep requests off unhealthy servers, prevent overload, and eliminate a single point of failure.
*Source: donnemartin/system-design-primer — `README.md`, "Load balancer"*

28. **Terminate SSL at the load balancer** so backends skip expensive decrypt/encrypt work and you avoid installing certificates on every server.
*Source: donnemartin/system-design-primer — `README.md`, "Load balancer" (SSL termination)*

29. **Use session persistence (sticky sessions)** — issue cookies routing a client to the same instance — when the app does not track sessions centrally. Better: store sessions centrally (DB or Redis) and stay stateless.
*Source: donnemartin/system-design-primer — `README.md`, "Load balancer" (session persistence)*

30. **Protect the load balancer itself:** run multiple LBs in active-passive or active-active mode, because a single LB is a single point of failure.
*Source: donnemartin/system-design-primer — `README.md`, "Load balancer"*

31. **Layer 4 balancing** decides on transport-layer info (source/destination IP and ports) without inspecting packet contents — faster, less flexible. **Layer 7 balancing** decides on application-layer info (headers, message, cookies) — e.g. video traffic to video servers, billing traffic to hardened servers — at the cost of more time and compute.
*Source: donnemartin/system-design-primer — `README.md`, "Load balancer" (Layer 4 / Layer 7)*

32. **Prefer horizontal scaling (more commodity machines) over vertical scaling (one bigger machine)** — cheaper and more available — but keep servers stateless and store sessions in a centralized store; downstream caches and databases must handle more simultaneous connections as you scale out.
*Source: donnemartin/system-design-primer — `README.md`, "Load balancer" (horizontal scaling)*

33. **Use a reverse proxy to centralize internal services behind one public interface** — it forwards client requests and returns responses, adding security (hide backend details, blacklist IPs, limit connections per client), SSL termination, compression, caching, and static-content serving.
*Source: donnemartin/system-design-primer — `README.md`, "Reverse proxy (web server)"*

34. **Load balancer vs reverse proxy:** an LB is useful with multiple servers doing the same function; a reverse proxy is useful even with a single server. NGINX and HAProxy can do both. A single reverse proxy is a single point of failure — plan fail-over if it fronts production traffic.
*Source: donnemartin/system-design-primer — `README.md`, "Reverse proxy" (vs load balancer, disadvantages)*

### Application layer — services
35. **Separate the web layer from the application (platform) layer** so each scales and is configured independently; adding an API means adding app servers, not necessarily web servers.
*Source: donnemartin/system-design-primer — `README.md`, "Application layer"*

36. **Follow the single responsibility principle:** small, autonomous services that work together; small teams with small services can plan more aggressively for growth.
*Source: donnemartin/system-design-primer — `README.md`, "Application layer"*

37. **Use microservices as independently deployable, small, modular services**, each running its own process and communicating through a well-defined lightweight mechanism to serve one business goal (e.g. user profile, follower, feed, search, photo upload as separate services).
*Source: donnemartin/system-design-primer — `README.md`, "Application layer" (microservices)*

38. **Use service discovery** (Consul, Etcd, Zookeeper) so services find each other by registered name/address/port; verify integrity with health checks, often over an HTTP endpoint; the built-in key-value store can hold config and shared data.
*Source: donnemartin/system-design-primer — `README.md`, "Application layer" (service discovery)*

39. **Microservices cost complexity** in deployments and operations versus a monolith — do not adopt them without a reason.
*Source: donnemartin/system-design-primer — `README.md`, "Application layer" (disadvantages)*

