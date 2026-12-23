# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
@module:files
Feature: Meal cover photos

  The creator of a meal chooses its cover photo. Everyone with an account on this
  server can see that photo, and the sharing ends when the creator loses access to it.

  @ui @screen:meal-cover @a11y
  Scenario: A person uploads a cover and someone outside their family sees it
    Given a signed-in person
    And another signed-in person
    When the person starts a meal titled "Lentil soup" with an uploaded cover photo
    Then the editor says that everyone on this server can see the photo
    When the person saves the meal "Lentil soup"
    Then the other person sees the cover photo of "Lentil soup"

  @ui
  Scenario: A person uses a family photo as a cover
    Given a signed-in person
    And another signed-in person
    And the person's family drive has a photo
    When the person creates a meal titled "Lentil soup" with the family photo as its cover
    Then the other person sees the cover photo of "Lentil soup"

  @ui
  Scenario: A person edits a meal and the cover stays
    Given a signed-in person
    And the person has created the meal "Lentil soup" with a cover photo
    When the person renames the meal "Lentil soup" to "Red lentil soup" in the editor
    Then the person sees the cover photo of "Red lentil soup"

  @ui
  Scenario: A person removes a cover
    Given a signed-in person
    And the person has created the meal "Lentil soup" with a cover photo
    And the person sees the cover photo of "Lentil soup"
    When the person removes the cover of "Lentil soup" in the editor and saves it
    Then the person sees no cover photo for "Lentil soup"

  @ui
  Scenario: A family cover disappears for others when the publisher leaves the family
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Lentil soup" with a family photo as its cover
    And the other person sees the cover photo of "Lentil soup"
    When the person leaves the family
    Then the other person sees no cover photo for "Lentil soup"

  @ui
  Scenario: A photo the publisher cannot read is never shared
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Lentil soup" with the other person's private photo as its cover
    Then the person sees no cover photo for "Lentil soup"
    And the other person sees no cover photo for "Lentil soup"
