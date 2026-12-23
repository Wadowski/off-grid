# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meal screens

  The meal editor creates a meal. The owner saves an edit as a new version. Another
  person sees a Branch action instead, which opens the editor on a new meal. A step
  can need early prep, with a lead time and a label.

  @ui
  Scenario: A person creates a meal in the editor with a step that needs early prep
    Given a signed-in person
    When the person creates a meal in the editor titled "Sheet-pan salmon" with the step "Marinate the salmon" that needs early prep 2 hours ahead labelled "Marinate"
    Then the meal details show "Sheet-pan salmon" at version 1
    And the meal details show the step "Marinate the salmon" with the prep callout "Marinate" 2 hours ahead

  @ui
  Scenario: The owner saves an edit as a new version
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person edits the meal "Porridge" in the editor and saves it as "Creamy porridge"
    Then the meal details show "Creamy porridge" at version 2
    And the version history lists version 2 and version 1

  @ui
  Scenario: Another person sees a Branch action instead of a save
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person opens the meal "Porridge" in the editor
    Then the editor offers the action "Branch"
    And the editor does not offer the action "Save"

  @ui @screen:meal-editor-edit
  Scenario: Another person branches a meal and gets a meal they own
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person branches the meal "Porridge" in the editor
    Then the editor opens a new meal owned by the other person, titled "Porridge"

  @ui @screen:meal-details
  Scenario: The meal details show the ingredients, nutrition per serving, allergens and diet types
    Given a signed-in person
    And the person has created the vegan meal "Porridge" with protein known only for "Oats", which has the allergen "Gluten"
    When the person opens the meal details for "Porridge"
    Then the meal details list the ingredient "Oats"
    And the meal details show the nutrient "Protein" per serving marked as partial
    And the meal details show the allergen "Gluten"
    And the meal details show the diet type "Vegan"

  @ui
  Scenario: The meal details lead with nutrition on a phone
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person opens the meal details on a phone
    Then the meal details show nutrition first, then the ingredients and the steps

  @ui
  Scenario: The meal details put their parts side by side on a desktop
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person opens the meal details on a desktop
    Then the meal details show the ingredients, the steps and the nutrition side by side

  @ui
  Scenario: A person goes back from the meal details to the meal planner
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person opens the meal details for "Porridge"
    And the person follows the back link "Meal planner"
    Then the meal planner is open

  @ui
  Scenario: A person goes back from the editor to the meal details
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person opens the meal in the editor
    And the person follows the back link "Porridge"
    Then the meal details are open for "Porridge"

  @ui
  Scenario: A person leaves the editor on a phone with the back link
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person opens the meal in the editor on a phone
    And the person follows the back link "Back"
    Then the meal details are open for "Porridge"

  @ui @screen:meal-editor
  Scenario: The editor reveals the lead time and label fields for a step that needs early prep
    Given a signed-in person
    When the person opens the meal editor for a new meal
    And the person turns on "Needs early prep" for a step
    Then the step shows a lead time field and a prep label field

  @ui
  Scenario: The owner removes a step and saves the meal
    Given a signed-in person
    And the person has created the meal "Porridge" with the steps "Soak the oats" and "Cook the oats"
    When the person removes step 1 from the meal in the editor and saves it
    Then the meal details show the step "Cook the oats"
    And the meal details do not show "Soak the oats"

  @ui
  Scenario: A person cancels an edit and returns to the meal
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person changes the title to "Cold porridge" in the editor and cancels
    Then the meal details show "Porridge" at version 1
    And the meal details do not show "Cold porridge"

  @ui
  Scenario: A person adds a meal to the plan from its details
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person opens the meal details for "Porridge"
    And the person adds the meal to the plan for "2026-03-04" as "lunch"
    Then the planner shows "Porridge" on "2026-03-04" as "lunch"

  @ui
  Scenario: A person enters an ingredient in tablespoons
    Given a signed-in person
    And the ingredient "Olive oil" is measured in millilitres
    When the person creates a meal in the editor titled "Dressing" with 2 tablespoons of "Olive oil"
    Then the meal details list the ingredient "Olive oil" with the quantity "29.57 ml"

  @ui @a11y
  Scenario: The meal details are accessible
    Given a signed-in person
    And the person has created the meal "Porridge" with the ingredient "Oats" and the allergen "Gluten"
    When the person opens the meal details for "Porridge"
    Then the meal screen has no serious accessibility violations
    When the person opens the add to plan dialog
    Then the meal screen has no serious accessibility violations

  @ui @a11y
  Scenario: The meal editor is accessible
    Given a signed-in person
    When the person opens the meal editor for a new meal
    And the person turns on "Needs early prep" for a step
    Then the meal screen has no serious accessibility violations
