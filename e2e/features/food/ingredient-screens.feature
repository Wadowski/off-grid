# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Ingredient screens

  The ingredient list shows the shared ingredients by name. A person creates an
  ingredient from a form that works on a desktop and on a phone. Only the person
  who created an ingredient can edit or archive it.

  @ui @screen:ingredient-list
  Scenario: A person opens the ingredient list and sees ingredients sorted by name
    Given a signed-in person
    And ingredients "Oats", "Apple" and "Rice" exist
    When the person opens the ingredient list
    Then the list shows "Apple", "Oats" and "Rice" in that order

  @ui
  Scenario: A person searches ingredients by name
    Given a signed-in person
    And ingredients "Oats", "Apple" and "Rice" exist
    When the person opens the ingredient list
    And the person searches for "oat"
    Then the list shows "Oats"
    And the list does not show "Apple"

  @ui
  Scenario: A person filters ingredients by category
    Given a signed-in person
    And ingredients "Oats" in the category "grains" and "Apple" in the category "fruit" exist
    When the person opens the ingredient list
    And the person filters the list by the category "Fruit"
    Then the list shows "Apple"
    And the list does not show "Oats"

  @ui
  Scenario: A person sees an empty state when no ingredient matches the search
    Given a signed-in person
    And ingredients "Oats" and "Apple" exist
    When the person opens the ingredient list
    And the person searches for "zzz"
    Then the list says no ingredients match the search

  @ui @screen:ingredient-empty
  Scenario: A person sees an empty state when there are no ingredients
    Given a signed-in person
    And no ingredients exist yet
    When the person opens the ingredient list
    Then the list says there are no ingredients yet

  @ui
  Scenario: The list shows the calories, macros and allergens of an ingredient
    Given a signed-in person
    And the person has created the ingredient "Cheese" with macros, the allergen "milk" and the diet type "vegetarian"
    When the person opens the ingredient list
    Then the list shows 280 kcal, 22 g protein, 2 g carbohydrates, 21 g fat and the allergen "Milk" for "Cheese"

  @ui
  Scenario: A phone list shows the energy and allergens of an ingredient
    Given a 390 px wide screen
    And a signed-in person
    And the person has created the ingredient "Cheese" with macros, the allergen "milk" and the diet type "vegetarian"
    When the person opens the ingredient list
    Then the phone list shows 280 kcal per 100 g and the allergen "Milk" for "Cheese"

  @ui
  Scenario: A person loads the next page of ingredients
    Given a signed-in person
    And more ingredients than fit on one page exist
    When the person opens the ingredient list
    And the person loads more ingredients
    Then the list shows the ingredients from the next page

  @ui @screen:ingredient-create
  Scenario: A person creates an ingredient with a category, unit and macros
    Given a signed-in person
    When the person opens the new ingredient form
    And the person enters the name "Oats"
    And the person chooses the category "Grains"
    And the person chooses the unit "Weight (g)"
    And the person enters the protein "13.5" g
    And the person saves the ingredient
    Then the ingredient list shows "Oats" in the category "Grains"

  @ui
  Scenario: A person enters a nutrient in a display unit and the stored value is converted
    Given a signed-in person
    When the person opens the new ingredient form
    And the person enters the name "Butter"
    And the person chooses the category "Grains"
    And the person chooses the unit "Weight (g)"
    And the person enters the fat "1" oz
    And the person saves the ingredient
    Then the ingredient "Butter" has fat 28.35

  @ui
  Scenario: A person adds a new category while creating an ingredient
    Given a signed-in person
    When the person opens the new ingredient form
    And the person enters the name "Quinoa"
    And the person adds the category "Seeds"
    And the person saves the ingredient
    Then the ingredient list shows "Quinoa" in the category "Seeds"

  @ui
  Scenario: A person sees that a category name already exists
    Given a signed-in person
    And the category "Grains" exists
    When the person opens the new ingredient form
    And the person adds the category "Grains"
    Then the form says a category with this name already exists

  @ui
  Scenario: A person enters micronutrients from the expandable section
    Given a signed-in person
    When the person opens the new ingredient form
    And the person enters the name "Spinach"
    And the person chooses the category "Grains"
    And the person chooses the unit "Weight (g)"
    And the person opens the more nutrients section
    And the person enters the iron "2" mg
    And the person saves the ingredient
    Then the ingredient "Spinach" has iron 2

  @ui
  Scenario: A person sets allergens and diet types
    Given a signed-in person
    When the person opens the new ingredient form
    And the person enters the name "Milk"
    And the person chooses the category "Grains"
    And the person chooses the unit "Weight (g)"
    And the person selects the allergen "Milk"
    And the person selects the diet type "Vegetarian"
    And the person saves the ingredient
    Then the ingredient "Milk" lists the allergen "Milk" and the diet type "Vegetarian"

  @ui
  Scenario: A person sees an error when the name is empty
    Given a signed-in person
    When the person opens the new ingredient form
    And the person saves the ingredient
    Then the form says to enter a name
    And the name field has focus

  @ui
  Scenario: A person keeps the entered values when saving fails
    Given a signed-in person
    When the person opens the new ingredient form
    And the person enters the name "Oats"
    And the person chooses the category "Grains"
    And the person chooses the unit "Weight (g)"
    And the server refuses to save the ingredient
    And the person saves the ingredient
    Then the name field still shows "Oats"
    And the form shows a save error

  @ui @screen:ingredient-edit
  Scenario: The creator edits an ingredient and the list shows the new name
    Given a signed-in person
    And the person has created the ingredient "Oats"
    When the person opens the ingredient "Oats" from the list
    And the person renames the ingredient to "Rolled oats"
    And the person saves the ingredient
    Then the ingredient list shows "Rolled oats"

  @ui
  Scenario: The creator sees a conflict when the ingredient changed meanwhile
    Given a signed-in person
    And the person has created the ingredient "Oats"
    When the person opens the ingredient "Oats" from the list
    And the ingredient is changed by another request
    And the person renames the ingredient to "Rolled oats"
    And the person saves the ingredient
    Then the form says the ingredient was changed by someone else

  @ui @screen:ingredient-archive
  Scenario: The creator archives an ingredient and it leaves the list
    Given a signed-in person
    And the person has created the ingredient "Oats"
    When the person opens the ingredient "Oats" from the list
    And the person archives the ingredient from its page
    Then the ingredient list no longer shows the archived ingredient

  @ui @screen:ingredient-read-only
  Scenario: Another person does not see edit or archive actions
    Given a signed-in person
    And another signed-in person
    And the person has created the ingredient "Oats" with macros, the allergen "milk" and the diet type "vegetarian"
    When the other person opens the ingredient "Oats" from the list
    Then the ingredient page has no edit or archive actions
    And the ingredient page shows its category, unit, macros, allergens and diet types

  @ui
  Scenario: The ingredient form is usable on a phone
    Given a 390 px wide screen
    And a signed-in person
    When the person opens the new ingredient form
    Then the form shows the name field and the save button

  @ui
  Scenario: A phone keeps saving in reach and confirms before archiving
    Given a 390 px wide screen
    And a signed-in person
    And the person has created the ingredient "Oats"
    When the person opens the ingredient "Oats" from the list
    Then the save button is in view at the top of the page
    And archiving asks for confirmation

  @a11y
  Scenario: The ingredient list and form have no blocking accessibility violations
    Given a signed-in person
    And ingredients "Oats" and "Apple" exist
    When the person opens the ingredient list
    Then the page has no blocking accessibility violations
    When the person opens the new ingredient form
    Then the page has no blocking accessibility violations
    When the person opens the ingredient "Oats" from the list
    Then the page has no blocking accessibility violations
