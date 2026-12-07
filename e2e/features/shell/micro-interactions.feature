# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui @motion
Feature: Micro-interactions on buttons, inputs and controls

  Buttons, fields and selection controls give short, calm feedback. A button
  that is saving shows a spinner without changing its size, and the saving
  state is announced to assistive technology. A field with an error shakes
  once. Hovering a button, checking a box and opening a picker change them with
  a short transition. With reduced motion on, nothing loops or shakes, and the
  saving state is still announced.

  @smoke
  Scenario: Saving a new family shows a spinner on the button without changing its size
    Given I am signed in as "Anna Kowalska", a regular member
    And the family save request is held
    When Anna creates a family named "The Smiths" and the save is still pending
    Then the create family button shows a spinner
    And the create family button keeps its size
    And assistive technology announces "Saving…"
    When the family save finishes
    Then Anna sees "The Smiths" in her families

  Scenario: A field with an invalid entry shakes once when the error appears
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna submits the create family form with an empty name
    Then the family name field shakes once when the error appears

  Scenario: Hovering a button changes its colour with a short transition
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna hovers the create family button
    Then the create family button changes its colour with a short transition

  Scenario: Checking an option in a calendar picker animates its check mark
    Given I am signed in as "Anna Kowalska", a regular member
    And a 390 px wide screen
    When Anna opens the calendar filter picker
    And Anna checks the first calendar in the picker
    Then the calendar check mark animates in with a short transition

  Scenario: Opening a calendar picker rotates its chevron
    Given I am signed in as "Anna Kowalska", a regular member
    And a 390 px wide screen
    When Anna opens the calendar filter picker
    Then the calendar filter chevron is rotated to show it is open

  Scenario: With reduced motion on, the spinner does not loop and the saving state is still announced
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    And the family save request is held
    When Anna creates a family named "The Smiths" and the save is still pending
    Then the create family button spinner does not loop
    And assistive technology announces "Saving…"
    When the family save finishes
    Then Anna sees "The Smiths" in her families

  @a11y
  Scenario: The create family form with a saving button has no accessibility violations
    Given I am signed in as "Anna Kowalska", a regular member
    And the family save request is held
    When Anna creates a family named "The Smiths" and the save is still pending
    Then the create family form has no accessibility violations
    When the family save finishes
    Then Anna sees "The Smiths" in her families
