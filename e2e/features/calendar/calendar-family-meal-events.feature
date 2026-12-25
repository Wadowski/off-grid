# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar
Feature: Family meal events in personal calendars

  A family meal shows in the Meal plan calendar of the members who eat it.

  Background:
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And both people have a "Meal plan" calendar
    And the person has created the meal "Porridge" with the prep step "Soak oats" 2 hours ahead

  Scenario: Only the chosen member gets the meal and its prep step
    When the person plans the family meal in 3 days as "dinner" to be eaten by the person
    Then the person's "Meal plan" calendar has the events "Dinner: Porridge" and "Soak oats for dinner: Porridge"
    And the other person's "Meal plan" calendar is empty

  Scenario: A meal with no chosen members is in every member's calendar
    When the person plans the family meal in 3 days as "dinner" for everyone
    Then the person's "Meal plan" calendar has the events "Dinner: Porridge" and "Soak oats for dinner: Porridge"
    And the other person's "Meal plan" calendar has the events "Dinner: Porridge" and "Soak oats for dinner: Porridge"

  Scenario: Choosing another member moves the events
    Given the person has planned the family meal in 3 days as "dinner" to be eaten by the person
    And the person's "Meal plan" calendar has 2 events
    When the person changes the family meal to be eaten by the other person
    Then the other person's "Meal plan" calendar has the events "Dinner: Porridge" and "Soak oats for dinner: Porridge"
    And the person's "Meal plan" calendar is empty

  Scenario: Unchoosing a member removes only that member's events
    Given the person has planned the family meal in 3 days as "dinner" to be eaten by both people
    And the other person's "Meal plan" calendar has 2 events
    When the person changes the family meal to be eaten by the person
    Then the other person's "Meal plan" calendar is empty
    And the person's "Meal plan" calendar has the events "Dinner: Porridge" and "Soak oats for dinner: Porridge"

  Scenario: A member who leaves the family loses the upcoming meals and keeps the earlier ones
    Given the person has planned the family meal 2 days ago as "lunch" for everyone
    And the person has planned the family meal in 10 days as "dinner" for everyone
    And the other person's "Meal plan" calendar has 4 events
    When the other person has left the family
    Then the other person's "Meal plan" calendar has the events "Lunch: Porridge" and "Start now: Soak oats for lunch: Porridge"
    And the person's "Meal plan" calendar has 4 events

  Scenario: Removing an earlier meal keeps it in the calendar of a member who left
    Given the person has planned the family meal 2 days ago as "lunch" for everyone
    And the other person's "Meal plan" calendar has 2 events
    And the other person has left the family
    When the person removes the family meal of 2 days ago
    Then the person's "Meal plan" calendar is empty
    And the other person's "Meal plan" calendar has the events "Lunch: Porridge" and "Start now: Soak oats for lunch: Porridge"

  Scenario: A member who rejoins gets the events of a meal only from its next change
    Given the person has planned the family meal in 3 days as "dinner" for everyone
    And the other person's "Meal plan" calendar has 2 events
    And the other person has left the family
    And the other person's "Meal plan" calendar is empty
    And the other person has joined the family again
    When the person plans the family meal in 4 days as "lunch" for everyone
    Then the other person's "Meal plan" calendar has the events "Lunch: Porridge" and "Soak oats for lunch: Porridge"
    When the person changes the family meal in 3 days to be eaten by both people
    Then the other person's "Meal plan" calendar has 4 events

  Scenario: Removing a family meal removes it from every calendar
    Given the person has planned the family meal in 3 days as "dinner" for everyone
    And the other person's "Meal plan" calendar has 2 events
    When the person removes the family meal
    Then the person's "Meal plan" calendar is empty
    And the other person's "Meal plan" calendar is empty
