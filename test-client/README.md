# Fuse Multi-Instance Test Client

## 1. Recommended Tech Stack
- **Pure Java 21 (JDK Standard Library Only)**: Uses `com.sun.net.httpserver.HttpServer` (virtual-thread-per-task) as the **Receiver** and `java.net.http.HttpClient` as the **Requester**.
- **Why?** Zero external dependencies, no Maven/npm/pip required, and launches directly from source with `java FuseTestClient.java`.

## 2. Supported Request & Response Formats
Every instance sends and receives **all 5 formats** supported by Enterprise Integration Fuse:
- `JSON` (`application/json`)
- `XML` (`application/xml`)
- `SOAP` (`text/xml; charset=utf-8` — SOAP 1.1/1.2 Envelope)
- `CSV` (`text/csv`)
- `TEXT` (`text/plain`)

## 3. Running Multiple Concurrent Instances Locally

Replace `<INTEGRATION_UUID>` with an integration ID from Fuse (`GET /api/v1/integrations`).

### Windows (Open 3 Separate PowerShell Windows)
```powershell
# Terminal 1 — Instance A (port 9001, routes replies to Instance B on 9002)
cd c:\AI_Practice\Fuse\test-client
java FuseTestClient.java --id=client-A --port=9001 --peerUrl=http://localhost:9002/receive --integrationId=<INTEGRATION_UUID> --intervalSec=5

# Terminal 2 — Instance B (port 9002, routes replies to Instance C on 9003)
cd c:\AI_Practice\Fuse\test-client
java FuseTestClient.java --id=client-B --port=9002 --peerUrl=http://localhost:9003/receive --integrationId=<INTEGRATION_UUID> --intervalSec=5

# Terminal 3 — Instance C (port 9003, routes replies to Instance A on 9001)
cd c:\AI_Practice\Fuse\test-client
java FuseTestClient.java --id=client-C --port=9003 --peerUrl=http://localhost:9001/receive --integrationId=<INTEGRATION_UUID> --intervalSec=5
```

### Unix / Linux (Run in Background or Separate Terminals)
```bash
cd /opt/fuse/test-client
java FuseTestClient.java --id=client-A --port=9001 --peerUrl=http://localhost:9002/receive --integrationId=<INTEGRATION_UUID> --intervalSec=5 &
java FuseTestClient.java --id=client-B --port=9002 --peerUrl=http://localhost:9003/receive --integrationId=<INTEGRATION_UUID> --intervalSec=5 &
java FuseTestClient.java --id=client-C --port=9003 --peerUrl=http://localhost:9001/receive --integrationId=<INTEGRATION_UUID> --intervalSec=5 &
```

### Inspecting Live Received Messages
Open or `curl` any instance's status endpoint:
```bash
curl http://localhost:9001/status
curl http://localhost:9002/status
curl http://localhost:9003/status
```
