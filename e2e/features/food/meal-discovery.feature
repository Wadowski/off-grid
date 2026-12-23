# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meal discovery

  A person searches the meals on this server by title, meal type, diet type,
  allergens and prep time, and adds a meal they find to their own plan.

  @wip @ui
  Scenario: A person finds a meal another person created by searching its title
    Given a signed-in person
    And another signed-in person
    And the other person has created the meal "Lentil soup"
    When the person searches meals for "lentil"
    Then the results list the meal "Lentil soup"

  @wip @ui
  Scenario: A person filters meals by meal type
    Given a signed-in person
    And the meal "Porridge" is a "Breakfast" meal
    And the meal "Lentil soup" is a "Dinner" meal
    When the person filters meals by the meal type "Breakfast"
    Then the results list only the meal "Porridge"

  @wip @ui
  Scenario: A person filters meals by diet type
    Given a signed-in person
    And every ingredient of the meal "Lentil soup" is "Vegan"
    And the meal "Omelette" has an ingredient that is not "Vegan"
    When the person filters meals by the diet type "Vegan"
    Then the results list only the meal "Lentil soup"

  @wip @ui
  Scenario: A person hides meals with an allergen
    Given a signed-in person
    And the meal "Porridge" has an ingredient with the allergen "Gluten"
    And the meal "Fruit salad" has no ingredient with the allergen "Gluten"
    When the person hides meals with the allergen "Gluten"
    Then the results list only the meal "Fruit salad"

  @wip @ui
  Scenario: A person filters meals by prep time
    Given a signed-in person
    And the meal "Toast" takes 10 minutes to prepare
    And the meal "Stew" takes 90 minutes to prepare
    When the person filters meals to a prep time of up to 30 minutes
    Then the results list only the meal "Toast"

  @wip @ui
  Scenario: A person clears the filters when no meal matches
    Given a signed-in person
    And the meal "Stew" takes 90 minutes to prepare
    And the person filters meals to a prep time of up to 15 minutes
    And the results say that no meal matches
    When the person clears the filters
    Then the results list the meal "Stew"

  @wip @ui @screen:meal-discovery
  Scenario: A meal card shows its nutrition and opens the meal details
    Given a signed-in person
    And the person has created the meal "Porridge" with the ingredient "Oats" and the allergen "Gluten"
    When the person opens meal discovery
    Then the card of "Porridge" shows its nutrition per serving
    When the person opens the card of "Porridge"
    Then the meal details show "Porridge" at version 1

  @wip @ui
  Scenario: A person sees the cover image of a meal someone outside their family created
    Given a signed-in person
    And another signed-in person
    And the other person has created the meal "Lentil soup" with a cover photo
    When the person opens meal discovery
    Then the card of "Lentil soup" shows the cover photo

  @wip @ui
  Scenario: A cover disappears for others when the photo is deleted
    Given a signed-in person
    And another signed-in person
    And the other person has created the meal "Lentil soup" with a cover photo
    When the other person deletes the cover photo
    And the person opens meal discovery
    Then the card of "Lentil soup" shows no photo

  @wip @ui @screen:add-to-plan
  Scenario: A person adds a meal to the plan and sees it in the planner
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person adds the meal "Porridge" to the plan for tomorrow
    Then the planner shows "Porridge" tomorrow

  @wip @ui @a11y
  Scenario: A person adds a meal to the plan using only the keyboard
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person adds the meal "Porridge" to the plan using only the keyboard
    Then the planner shows "Porridge" today

  @wip @ui
  Scenario: A person opens meal discovery from the planner
    Given a signed-in person
    When the person chooses to find meals from the planner
    Then meal discovery opens
