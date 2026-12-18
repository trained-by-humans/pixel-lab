# Markdown extensions

## Reading notes

Use a shared baseline[^grid] when aligning labels. Check it again after scaling.[^grid]

## Release checklist

- [x] Choose a palette
- [ ] Test both layouts
    - [x] Check desktop
    - [ ] Check mobile

## Definitions

Pixel
:   A single sample in the image.

!!! note "Drawing coordinates"

    Origin
    :   The point where both coordinates are zero.

    Return a label with `#!python return "pixel"` or inspect
    `#!python horizontal_position_in_the_unscaled_coordinate_system`.

## Formulas

For a square with side $s$, the area is $s^2$.

$$
A = \underbrace{s + s + \cdots + s}_{s\text{ rows}} = s \times s = s^2 = \text{width} \times \text{height}
$$

[^grid]: A baseline is the line on which most letters sit.
