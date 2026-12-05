# Customer location restriction — Kanyakumari district

## Current prototype behaviour

LocalBite accepts delivery coordinates only when they fall inside the Kanniyakumari district ADM2 polygon bundled in `mobile/src/data/kanyakumari-boundary.ts`.

The shared check lives in `mobile/src/lib/serviceArea.ts` and is used by:

- GPS location selection on the map.
- Map taps and draggable-pin changes.
- Address search results.
- Address saving (coordinates must be present and inside the district; manually edited address text must be re-verified on the map).
- Selecting an existing saved address.
- Delivery checkout as a final client-side check.

Outside locations show a clear delivery-area modal and cannot be confirmed or saved. Restaurant-specific locality/service coverage remains a separate check and is not replaced by the district geofence.

## Boundary data and attribution

- Dataset: geoBoundaries gbOpen, India ADM2.
- Feature: `Kanniyakumari`.
- Boundary year represented: 2021.
- Source metadata: Pathways Data Pvt. Ltd. / Local Government Directory.
- Licence reported by the geoBoundaries API: Open Data Commons Open Database License 1.0 (ODbL 1.0).
- API/source: https://www.geoboundaries.org/api/current/gbOpen/IND/ADM2/

The bundled geometry is a simplified polygon for a lightweight client-side point-in-polygon check. Preserve the attribution and review ODbL obligations when distributing the app or database-derived data.

## Validation performed

The geofence utility was compiled and smoke-tested with representative coordinates:

- Accepted: Marthandam, Colachel, Nagercoil, Kanyakumari.
- Rejected: Tirunelveli, Thiruvananthapuram, Dubai.

TypeScript and ESLint checks passed after implementation. These checks do not replace manual Android and web map testing.

## Production limitations / next steps

This is a prototype-side restriction, not a security boundary. Once the backend is connected, enforce the same or a more authoritative district/service-area check in trusted server-side order/address workflows; never rely on the mobile client alone.

Before production launch, verify the geometry and licensing against an authoritative district GIS source and the latest boundary revision. Tamil Nadu's TNGIS publishes administrative boundary layers and notes that commercial use of TNGIS data requires appropriate approval; obtain that approval if using its datasets or APIs.
