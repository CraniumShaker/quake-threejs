# Natural Disaster Survey System — Three.js UAV Survey

This is a Vite + Three.js application. The rendered 3D environment, flight controls, survey raycasts, reconstruction point cloud, findings and exports are implemented in JavaScript ES modules under `src/` using Three.js WebGL.

## Run

1. Install Node.js LTS.
2. Open this `quake-threejs` folder in VS Code.
3. In the terminal run:

```bash
npm install
npm run dev
```

4. Open the localhost URL printed by Vite.

## Flight controls

- `W / S` or arrow up/down: forward / reverse.
- `A / D` or arrow left/right: strafe.
- `Space / Shift`: climb / descend.
- `Q / E`: yaw.
- `M`: toggle the live sensor-return overlay.
- Click a building to record a visual inspection.
- Use Pause to pause the flight and End Survey to generate the final reconstruction.
- Use **Finish & export Unity** to immediately finalize the current scan and download a GLB scene for Unity.

The scan runs while the aircraft is in flight. Sensor rays record surface returns, fill the survey coverage grid, inspect building surfaces, sample seismic fractures and register possible-person cues within the sensor footprint.

## End-survey reconstruction

End Survey switches to a dedicated reconstruction workspace:

- Dense, coloured Three.js point cloud sampled from surveyed ground, roads, buildings, debris and other visible surfaces.
- Separate ground-fracture point layer.
- Selectable findings for collapsed / damaged structures, road obstructions, ground ruptures and possible human-presence cues.
- Selecting a finding pans and zooms the camera to its location.
- `Show complete site model` toggles the full solid environment as a reference against the point-cloud scan.
- `Show full survey area` fits the camera to the entire site.

The coverage map includes survivor-cue markers. Dim amber markers are simulated cue locations; brighter markers indicate that the scan footprint has registered them.

## Export formats

The reconstruction panel provides:

- **GLB** — binary glTF scene for Unity, including the full site reference, point cloud and identified-location markers.
- **glTF** — JSON glTF scene export.
- **PLY** — coloured point cloud with XYZ coordinates and RGB colour.
- **JSON** — survey metadata, local coordinate system, coverage, findings and survivor-cue status.
- **CSV** — findings register.

For Unity, the GLB is the simplest starting point. Install the glTFast package (`com.unity.cloud.gltfast`) through Package Manager, then import the `.glb` file into `Assets/`. PLY can be imported with a point-cloud package or converted to a mesh/point representation.

## Prototype limitations

This is a synthetic academic prototype. The town, aircraft, sensor returns, survivor-cue locations, confidence values and classifications are generated demonstration data. It does not process real drone footage, thermal imagery or LiDAR, and must not be used for actual emergency response or structural safety decisions. The point cloud is a simulated reconstruction sampled from the synthetic environment only in cells covered by the simulated scan.
