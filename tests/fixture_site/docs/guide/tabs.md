# Tab layouts

## Automatic layout

<div id="automatic-tabs" markdown="1">

=== "Code"

    ```python
    print("A code-only tab fills its panel without an extra surrounding frame or gap.")
    ```

=== "Table"

    | Payload | Preview |
    | --- | --- |
    | `a_very_long_unbroken_payload_name_to_exercise_horizontal_scrolling_in_a_narrow_tab_panel` | ![Preview](../assets/pixel-lab-preview.svg) |

=== "Mixed"

    Prose still needs a comfortable inset.

    ```python
    print("Code with an introduction stays padded")
    ```

=== "Multiple blocks"

    ```python
    print("First")
    ```

    ```python
    print("Second")
    ```

</div>

## Forced padding

<div id="padded-tabs" class="tabs-padded" markdown="1">

=== "Code"

    ```python
    print("Padding is explicitly requested")
    ```

</div>

## Forced flush

<div class="tabs-padded" markdown="1">
<div id="flush-tabs" class="tabs-flush" markdown="1">

=== "Mixed"

    This mixed-content panel explicitly opts out of the inset.

    ```python
    print("The closest wrapper wins")
    ```

</div>
</div>

## Nested tabs

<div id="nested-tabs" markdown="1">

=== "Outer"

    === "Inner code"

        ```python
        print("The inner panel is flush; the outer panel is padded")
        ```

</div>

## Large groups

<div id="many-tabs" markdown="1">

=== "Tab 1"

    Panel 1.

=== "Tab 2"

    Panel 2.

=== "Tab 3"

    Panel 3.

=== "Tab 4"

    Panel 4.

=== "Tab 5"

    Panel 5.

=== "Tab 6"

    Panel 6.

=== "Tab 7"

    Panel 7.

=== "Tab 8"

    Panel 8.

=== "Tab 9"

    Panel 9.

=== "Tab 10"

    Panel 10.

    === "Inner 1"

        Nested panel 1.

    === "Inner 2"

        Nested panel 2.

    === "Inner 3"

        Nested panel 3.

    === "Inner 4"

        Nested panel 4.

    === "Inner 5"

        Nested panel 5.

    === "Inner 6"

        Nested panel 6.

    === "Inner 7"

        Nested panel 7.

    === "Inner 8"

        Nested panel 8.

    === "Inner 9"

        Nested panel 9.

    === "Inner 10"

        Nested panel 10.

</div>
