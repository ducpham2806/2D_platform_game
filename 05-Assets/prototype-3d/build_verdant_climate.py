"""Greenhouse climate fixtures, with mounting origins on the frame (Z-up)."""

from math import cos, sin, tau

from build_thorna import ModelPart
from build_verdant_roof import beam
from build_verdant_service import box


CLIMATE_PALETTE = {
    "Fan vane": ("739084", 0.77, 0.24, 0.0),
    "Climate face": ("758779", 0.83, 0.15, 0.0),
}

FAN_CENTER = -0.82
ROTOR_DEPTH = -0.408


def revolve_fan(part, sections, surface):
    """Close a stepped section around the fan's horizontal axis."""
    sides = 18
    vertices = [
        (cos(tau * i / sides) * radius, depth, FAN_CENTER + sin(tau * i / sides) * radius)
        for depth, radius in sections for i in range(sides)
    ]
    faces = []
    for band in range(len(sections)):
        start = band * sides
        end = (start + sides) % len(vertices)
        faces.extend(
            (start + i, start + (i + 1) % sides, end + (i + 1) % sides, end + i)
            for i in range(sides)
        )
    part.add(vertices, faces, surface)


def make_circulation_fan():
    fan = ModelPart("CirculationFan", None)
    for x in (-0.34, 0.34):
        box(fan, (x, 0.015, -0.015), (0.20, 0.27, 0.26), "Frame mount")
        beam(fan, (x, -0.055, -0.055), (x, -0.29, -0.32), 0.071, "Frame enamel")

    revolve_fan(fan, ((-0.22, 0.64), (-0.27, 0.697), (-0.51, 0.697),
                     (-0.56, 0.65), (-0.56, 0.585), (-0.22, 0.585)), "Frame enamel")
    box(fan, (0, -0.26, FAN_CENTER), (1.22, 0.078, 0.113), "Service chassis")
    fan.stem([(0, -0.54, FAN_CENTER), (0, -0.27, FAN_CENTER), (0, -0.19, FAN_CENTER)],
             (0.155, 0.155, 0.111), "Service chassis", sides=10)
    rotor = ModelPart("CirculationRotor", None, (0, ROTOR_DEPTH, FAN_CENTER))
    blade = ((0.10, -0.045), (0.29, -0.10), (0.50, -0.072),
             (0.545, 0.035), (0.37, 0.125), (0.15, 0.085))
    for i in range(5):
        angle = (i + 0.24) * tau / 5
        dx, dz = cos(angle), sin(angle)
        outline = [(x * dx - z * dz, FAN_CENTER + x * dz + z * dx) for x, z in blade]
        rotor.plate_front(outline, -0.435, 0.060, "Fan vane", bevel=0.94)

    revolve_fan(fan, ((-0.583, 0.394), (-0.583, 0.416),
                     (-0.561, 0.416), (-0.561, 0.394)), "Service trim")
    for i in range(6):
        angle = (i + 0.25) * tau / 6
        dx, dz = cos(angle), sin(angle)
        beam(fan, (dx * 0.10, -0.563, FAN_CENTER + dz * 0.10),
             (dx * 0.62, -0.563, FAN_CENTER + dz * 0.62), 0.021, "Frame mount")
    fan.stem([(0, -0.537, FAN_CENTER), (0, -0.594, FAN_CENTER)],
             (0.157, 0.129), "Service trim", sides=10)
    return fan, rotor


def make_climate_sensor():
    sensor = ModelPart("ClimateSensor", None)
    box(sensor, (0, 0.05, 0), (0.33, 0.23, 0.74), "Frame mount")
    for z in (-0.28, 0.28):
        box(sensor, (0, 0.02, z), (0.44, 0.21, 0.072), "Service chassis")
    sensor.plate_front([(-0.222, -0.25), (0.222, -0.25), (0.222, 0.22),
                        (0.13, 0.32), (-0.195, 0.32), (-0.222, 0.24)],
                       -0.25, 0.27, "Climate face", bevel=0.89)
    box(sensor, (0, -0.252, 0.118), (0.275, 0.039, 0.151), "Service recess")
    for x, length in ((-0.07, 0.047), (0.014, 0.070), (0.087, 0.051)):
        box(sensor, (x, -0.274, 0.10 + length / 2), (0.029, 0.012, length), "Service lens")
    for z in (-0.173, -0.120, -0.067):
        box(sensor, (0, -0.26, z), (0.275, 0.031, 0.021), "Service recess")
    return sensor
