---
title: Model Damage Sections
img: headshot.jpg
caption: Dealing headshot damage to the head region has instantly killed this unit
keywords:
  - damage section
  - instant response
about: tag:h3/model
thanks:
  odchylanie_uderzenia: Writing and research
---
[Model](~) tags allow the user to alter various aspects of an [object](~) such as vitality, regions, permutations of those regions and many other components. One of the most important aspects is the creation and assignment of damage sections, **damage sections are responsible for mechanics such as headshots or vehicle weakpoints**.

# Distinction from other geometry

In order to allow the game to tell geometry apart when being interacted with, we need some way mark geometry as distinct from other geometry, this is done in the collision model by *assigning different materials*. When exported tool will keep these material assignments and allow us to reference them.

![View of the brute collision model](blender.jpg "Note the materials selection at the bottom right, with the head using a distinct material from the body")

# Damage Sections

Damage sections are created to handle how each region of a collision model should respond under certain interactins, the most notable example of this is the **head** section that many bipeds contain, featuring the flag `headshottable` that when this section takes headshot damage, *instantly kills the unit*.

![Example of the brute head damage section](damage_section.jpg "Note the headshottable flag, killing this unit when taking headshot damage to this section")

# Assignment

Now that we have distinct collision materials and damage sections, we can mate these together to allow the game to transfer damage when certain geometry are damaged. Near the top of the [model](~) tag under the `variants` and `instance groups` you will see the section `materials`, this is what we need.

![Location of the materials section](materials.jpg "")

If we look at the materials fields, we can see three entries:
- material name
- damage section
- global material name

The first up is *material name*, this is directly linked to our modeling software and uses the name of the materials you used. So, if your head region in Blender uses the name "cheeseballs", then you will use that name here to assign this set of geometry to a damage section.

Next up is the *damage section* selection, from here you can open a dropdown and **link** a damage section to a collision material, such as assigning the head region to the cheeseballs collision material.

Finally, we have *global material name*, this is where we define the in-game material of our collision materials. So for this we can use something like `hard_metal_thin_hum`, this means our "cheeseball" geometry uses the damage multipliers and effects of `hard_metal_thin_hum` when shot, and damage taken is transfered into the head section.


