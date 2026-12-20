# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meal screens

  The meal editor creates a meal. The owner saves an edit as a new version. Another
  person sees a Branch action instead, which opens the editor on a new meal. A step
  can need early prep, with a lead time and a label.

  @wip @ui @screen:meal-editor
  Scenario: A person creates a meal in the editor with a step that needs early prep
    Given a signed-in person
    When the person creates a meal in the editor titled "Sheet-pan salmon" with the step "Marinate the salmon" that needs early prep 2 hours ahead labelled "Marinate"
    Then the meal details show "Sheet-pan salmon" at version 1
    And the meal details show the step "Marinate the salmon" with the prep callout "Marinate" 2 hours ahead

  @wip @ui
  Scenario: The owner saves an edit as a new version
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person edits the meal "Porridge" in the editor and saves it as "Creamy porridge"
    Then the meal details show "Creamy porridge" at version 2
    And the version history lists version 2 and version 1

  @wip @ui
  Scenario: Another person sees a Branch action instead of a save
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person opens the meal "Porridge" in the editor
    Then the editor offers the action "Branch"
    And the editor does not offer the action "Save"

  @wip @ui
  Scenario: Another person branches a meal and gets a meal they own
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person branches the meal "Porridge" in the editor
    Then the editor opens a new meal owned by the other person, titled "Porridge"

  @wip @ui
  Scenario: The meal details show the ingredients, nutrition per serving and allergens
    Given a signed-in person
    And the person has created the meal "Porridge" with the ingredient "Oats" and the allergen "Gluten"
    When the person opens the meal details for "Porridge"
    Then the details list the ingredient "Oats"
    And the details show nutrition per serving with partial markers
    And the details show the allergen "Gluten"

  @wip @ui
  Scenario: The editor saves a prep lead time for a step
    Given a signed-in person
    When the person opens the meal editor for a new meal
    And the person turns on "Needs early prep" for a step
    Then the step shows a lead time field and a prep label field
    And the saved step keeps its lead time and prep label
