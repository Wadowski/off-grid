# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell
Feature: Reduced motion is the default in the end-to-end suite

  Scenarios run with the reduced-motion preference set, so the suite does not wait on
  animation. A scenario tagged @motion runs with motion on and checks the animation itself.

  @wip
  Scenario: A loading skeleton does not pulse while reduced motion is on
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And the folder contents load slowly
    When Anna opens the Files page in the browser
    Then the Files screen shows a folder loading skeleton
    And the loading skeleton does not pulse
    When the Files requests finish loading

  @wip
  Scenario: A dialog opens without animation while reduced motion is on
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    Then the New folder dialog is open
    And the New folder dialog does not animate

  @motion @wip
  Scenario: A loading skeleton pulses when motion is on
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And the folder contents load slowly
    When Anna opens the Files page in the browser
    Then the Files screen shows a folder loading skeleton
    And the loading skeleton pulses
    When the Files requests finish loading
