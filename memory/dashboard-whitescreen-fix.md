---
name: dashboard-whitescreen-fix
description: Fixed dashboard.html whitescreen issue when accessed without #monitor hash
metadata:
  type: project
---

Fixed the dashboard display issue in MOTRIX platform.

**Root Causes and Fixes Applied:**

1. **`public/dashboard.html:19`** — Removed `cargando-sesion` class from `<body>`:
   - The CSS rule `body.cargando-sesion .dash { visibility: hidden; }` in `plataforma.css:10` was hiding the entire dashboard container on page load
   - The JS `init()` would remove this class asynchronously, causing a "split second load then blank screen" pattern
   - Fix: Changed `<body class="cargando-sesion">` to `<body>`

2. **`public/js/ui.js:566-571`** — Modified `vistaDesdeHash()` to default to "dashboard":
   - Changed default from `"resumen"` to `"dashboard"` when no hash is present
   - Prevents initial whitescreen when accessing `dashboard.html` without `#monitor` hash

3. **`public/js/ui.js:579-589`** — Simplified hashchange guard in `configurarSidebar()`:
   - Removed complex `dashboardMostrado` flag (user rejected as "complicated blocks of true and false")
   - Added simple direct rule: if new view would be "resumen", change to "dashboard" instead
   - Prevents hashchange events from re-hiding dashboard content after initial load

4. **`src/components/DashboardPage.tsx:95-96`** — Fixed `devices.find is not a function` error:
   - Before: `const devices = deviceList.data ?? NO_DEVICES`
   - After: `const devices = deviceList.data ? (Array.isArray(deviceList.data) ? deviceList.data : []) : NO_DEVICES`
   - Ensures `devices` is always an array, so `devices.find()` on line 105 always works
   - Minimal fix that doesn't add helper functions or cause endless graph rendering

**Behavior After Fix:**
- `dashboard.html` accessed without hash → shows dashboard view immediately (no whitescreen)
- `dashboard.html#monitor` → shows dashboard view (unchanged)
- `dashboard.html#resumen` → shows resumen view (navigation still works)
- All hash-based navigation via sidebar links unchanged
- No "split second load then blank screen" pattern
- React `DashboardPage` renders without `devices.find is not a function` error
- EMG graph displays simulated data when no device connected (static "as of now" behavior), no endless rendering