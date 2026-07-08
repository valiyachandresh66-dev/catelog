## React Three Fiber: 3D Room Builder with Interactive Ceiling Cutouts

### Objective

Build a room visualization system using React Three Fiber that reconstructs a room from a provided JSON definition, procedurally generates the ceiling geometry, and supports interactive ceiling cutouts that reveal the external environment.

---

## Requirements

### 1. Room Reconstruction

A `room_setting_json` will be provided containing:

* Camera configuration

  * Field of View (FOV)
  * Camera quaternion
  * Additional projective camera information

* Room object definitions

  * Walls
  * Floor
  * Corner coordinates
  * Metadata

The input coordinates represent points traced in image space from a photograph.

The implementation must:

* Reconstruct all wall surfaces as 3D geometry.
* Reconstruct the floor as 3D geometry.
* Use only Three.js primitive geometry.
* Not use prebuilt room models or imported geometry assets.
* Align reconstructed geometry with the supplied camera configuration.

The JSON will not contain any ceiling information.

---

### 2. Procedural Ceiling Generation

The ceiling must be generated entirely from the reconstructed room geometry.

The implementation must determine:

* Ceiling position
* Ceiling dimensions
* Ceiling orientation

The generated ceiling must:

* Span the complete room perimeter.
* Align correctly with the room coordinate system.
* Contain no visible gaps with surrounding walls.

No manual ceiling definition is permitted.

---

### 3. Leva Controls

Provide a dedicated Leva folder containing:

| Control     | Description                |
| ----------- | -------------------------- |
| num_holes   | Number of ceiling openings |
| hole_width  | Width of all openings      |
| hole_height | Height of all openings     |

Requirements:

* Holes must update dynamically when values change.
* Increasing or decreasing `num_holes` must add or remove openings immediately.
* All openings initially share the same dimensions.

---

### 4. Interactive Hole Manipulation

Each ceiling opening must be independently draggable.

Requirements:

* Click-and-drag interaction.
* Movement constrained within ceiling boundaries.
* Openings must never extend outside the ceiling.
* Visual feedback during hover and drag interaction.
* Dragging must operate in 3D space using projection onto the ceiling plane.

Preferred:

* Prevent overlap between openings.

---

### 5. Environment Visibility

Ceiling openings must reveal the external environment.

Requirements:

* Use an HDR or equirectangular environment.
* Environment must be visible through every opening.
* Openings must behave as true cutouts rather than visual decals.
* No surrounding sky geometry should be visible around ceiling edges.
* Rendering order must correctly composite room geometry, openings, and environment.

---

### 6. Technical Constraints

* React Three Fiber only.
* No imported room models.
* Use the camera definition supplied in the JSON.
* All geometry must be generated procedurally.
* Proper disposal of geometries, materials, and textures.
* No memory leaks.

---

## Acceptance Criteria

1. Walls and floor reconstruct correctly.
2. Ceiling covers the room perimeter without gaps.
3. Leva controls update openings immediately.
4. Every opening is independently draggable.
5. Openings remain constrained within valid bounds.
6. Environment is visible through all openings.
7. No noticeable rendering artifacts.
8. Camera interaction preserves room alignment.
9. Three.js resources are cleaned up correctly.

---

## Deliverables

* Single React component accepting `room_setting_json` as a prop.
* Complete React Three Fiber implementation.
* Leva control panel.
* Working demonstration using a valid room JSON.

---