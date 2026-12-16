# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0055 section 2 (trash and trashed folders hide a link, restore
# shows it, permanent delete removes the owner's links), section 3 (both ends
# must be visible; a hidden end is not found), section 3b (view sharees list
# links, edit sharees and members create and delete them; a visible note that
# may not be linked is refused as forbidden), section 4 (note with file and
# note with event only; the backlinks count), section 5 ("Set a time" creates
# an event and links it, a failed link step is retried). ADR 0054 section 4
# (a revoked share hides the sharee's links).

@module:notes @module:relations
Feature: Links from notes to files and events

  A person who can see and edit a note can link it to a file or to a calendar
  event, and sees those links on the note, together with the count of links
  to it. A link never reveals an item that the person cannot see.

  Scenario: I link a note to a file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    When Anna links the note "Trip plan" to the file "Flight.pdf"
    Then Anna sees the file "Flight.pdf" in the links of the note "Trip plan"

  Scenario: I link a note to a calendar event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    When Anna links the note "Trip plan" to the event "Flight"
    Then Anna sees the event "Flight" in the links of the note "Trip plan"

  Scenario: A linked note shows in the links of the file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    When Anna opens the links of the file "Flight.pdf"
    Then Anna sees the note "Trip plan" in the links of the file "Flight.pdf"

  Scenario: A note shows how many links point to it
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Anna opens the note "Trip plan"
    Then the note "Trip plan" shows 2 backlinks

  Scenario: I remove a link from a note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    When Anna removes the link between the note "Trip plan" and the file "Flight.pdf"
    Then Anna sees no links in the links of the note "Trip plan"

  @ui @a11y @screen:notes-desktop-link-picker
  Scenario: The link picker of a note lists the files I can see
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    When Anna opens the link picker of the note "Trip plan" for files
    Then the link picker lists the file "Flight.pdf"

  @ui @screen:notes-mobile-link-picker
  Scenario: The link picker of a note opens on the phone
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    When Anna opens the link picker of the note "Trip plan" for files on her phone
    Then the link picker lists the file "Flight.pdf"

  @ui
  Scenario: A note is offered in the link picker of an event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    When Anna opens the link picker of the event "Flight" for notes
    Then the link picker lists the note "Trip plan"

  @ui
  Scenario: A note shared with edit access is offered in the link picker of a file
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has shared the note "Trip plan" with Cara for editing
    When Cara opens the link picker of the file "Flight.pdf" for notes
    Then the link picker lists the note "Trip plan" under Shared with me

  @ui
  Scenario: A note shared with view access is not offered in the link picker of a file
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara opens the link picker of the file "Flight.pdf" for notes
    Then the link picker does not list the note "Trip plan"

  @ui @a11y @screen:notes-desktop-editor-links
  Scenario: A person opens the linked items from the backlinks chip
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Anna opens the note "Trip plan"
    And Anna chooses the backlinks chip of the note "Trip plan"
    Then Anna sees the linked items of the note "Trip plan" with the heading focused

  @ui @screen:notes-desktop-editor-links
  Scenario: A person with view access sees no remove action on a shared note
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara opens the links of the shared note "Trip plan"
    Then Cara sees no remove action on the links of the note "Trip plan"

  @ui
  Scenario: A person with view access sees no link control on a shared note
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara opens the links of the shared note "Trip plan"
    Then Cara sees no link control on the links of the note "Trip plan"

  @ui
  Scenario: A note I can edit shows the link and remove controls
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    When Anna opens the note "Trip plan"
    Then Anna sees a link control on the links of the note "Trip plan"
    And Anna sees a remove control on the links of the note "Trip plan"

  @ui @screen:notes-desktop-linked-items
  Scenario: Linked items sit flat against the left edge of the note links section
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    When Anna opens the note "Trip plan"
    Then Anna sees the linked items of the note "Trip plan" flat against the left edge

  @ui @screen:notes-mobile-editor-links
  Scenario: The phone editor shows the linked items of a note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Anna opens the note "Trip plan" on her phone
    Then Anna sees the event "Flight" in the links of the note "Trip plan" on her phone

  @wip
  Scenario: A note cannot be linked to another note
    Given Anna is signed in
    And Anna has a personal note "Trip plan"
    And Anna has a personal note "Packing"
    When Anna tries to link the note "Trip plan" to the note "Packing"
    Then Anna is told a note cannot be linked to another note

  @wip
  Scenario: Setting a time for a note creates a linked event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    When Anna sets a time for the note "Trip plan" with the event title "Book flights"
    Then Anna sees the event "Book flights" in her calendar
    And Anna sees the event "Book flights" in the links of the note "Trip plan"

  @wip
  Scenario: Setting a time is retried when the link step fails
    Given Anna is signed in
    And Anna has a personal note "Trip plan"
    And the link step fails when Anna sets a time for the note "Trip plan" with the event title "Book flights"
    When Anna retries the link step for the event "Book flights"
    Then Anna sees the event "Book flights" in the links of the note "Trip plan"
    And Anna sees the event "Book flights" once in her calendar

  @ui @wip
  Scenario: Setting a time for a note on my phone creates a linked event
    Given Anna is signed in
    And Anna has a personal note "Trip plan"
    When Anna sets a time for the note "Trip plan" on her phone with the event title "Book flights"
    Then Anna sees the event "Book flights" in the links of the note "Trip plan" on her phone

  @ui @wip
  Scenario: A note I can edit offers Set a time in its more menu
    Given Anna is signed in
    And Anna has a personal note "Trip plan"
    When Anna opens the more menu of the note "Trip plan"
    Then Anna sees the action "Set a time" in the more menu of the note "Trip plan"

  @ui @a11y @wip
  Scenario: The set a time dialog has no accessibility problems in light and dark themes
    Given Anna is signed in
    And Anna has a personal note "Trip plan"
    When Anna opens the set a time dialog for the note "Trip plan"
    Then the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme

  @ui @wip
  Scenario: A note I may only view is not offered Set a time
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara opens the more menu of the shared note "Trip plan"
    Then Cara sees no "Set a time" action in the more menu of the note "Trip plan"

  @ui @wip
  Scenario: A family note's event goes to the family calendar
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Trip plan" in the family "Home"
    When Anna sets a time for the note "Trip plan" with the event title "Book flights"
    Then Anna sees the event "Book flights" in the family calendar of "Home"

  @wip
  Scenario: A family member links a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Trip plan" in the family "Home"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    When Ben links the note "Trip plan" to the file "Flight.pdf"
    Then Anna sees the file "Flight.pdf" in the links of the note "Trip plan"

  Scenario: A person with view access sees the links of a shared note
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara opens the links of the shared note "Trip plan"
    Then Cara sees the event "Flight" in the links of the note "Trip plan"

  @wip
  Scenario: A person with view access cannot link a shared note
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara tries to link the note "Trip plan" to the event "Flight"
    Then Cara is told the change is not allowed

  @wip
  Scenario: A person with view access cannot remove a link of a shared note
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Cara tries to remove the link between the note "Trip plan" and the event "Flight"
    Then Cara is told the change is not allowed

  @wip
  Scenario: A person with edit access links a shared note to their own event
    Given Anna is signed in
    And Cara belongs to a family of her own
    And Anna has a personal note "Trip plan"
    And Cara has an event "Her flight" in a personal calendar
    And Anna has shared the note "Trip plan" with Cara for editing
    When Cara links the note "Trip plan" to the event "Her flight"
    Then Cara sees the event "Her flight" in the links of the note "Trip plan"

  @wip
  Scenario: The owner removes a link that a person with edit access made
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has shared the note "Trip plan" with Cara for editing
    And Cara has linked the note "Trip plan" to the event "Flight"
    When Anna removes the link between the note "Trip plan" and the event "Flight"
    Then Anna sees no links in the links of the note "Trip plan"

  @wip
  Scenario: Removing a share hides the links of the person it was shared with
    Given Anna is signed in
    And Anna and Cara are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has shared the note "Trip plan" with Cara for viewing
    When Anna removes the share of the note "Trip plan" with Cara
    Then Cara is told the note cannot be found

  @wip
  Scenario: A trashed note is hidden from the links of a file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    When Anna deletes the note "Trip plan"
    Then Anna sees no links in the links of the file "Flight.pdf"

  @wip
  Scenario: A restored note shows again in the links of a file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has a file "Flight.pdf" in the family drive of "Home"
    And Anna has linked the note "Trip plan" to the file "Flight.pdf"
    And Anna has deleted the note "Trip plan"
    When Anna restores the note "Trip plan"
    Then Anna sees the note "Trip plan" in the links of the file "Flight.pdf"

  @wip
  Scenario: A note in a trashed folder is hidden from the links of an event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note folder "Trips"
    And Anna has a personal note "Trip plan" in the folder "Trips"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Anna deletes the note folder "Trips"
    Then Anna sees no links in the links of the event "Flight"

  @wip
  Scenario: A note shows again in the links of an event when its folder is restored
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note folder "Trips"
    And Anna has a personal note "Trip plan" in the folder "Trips"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has deleted the note folder "Trips"
    When Anna restores the note folder "Trips"
    Then Anna sees the note "Trip plan" in the links of the event "Flight"

  @wip
  Scenario: Pinning or archiving a note does not hide its links
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Anna archives the note "Trip plan"
    Then Anna sees the event "Flight" in the links of the note "Trip plan"

  @wip
  Scenario: A note deleted for good leaves no links
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    And Anna has deleted the note "Trip plan"
    When Anna confirms deleting the note "Trip plan" for good
    Then Anna sees no links in the links of the event "Flight"

  @wip
  Scenario: A note moved to another owner is not linked at its new place
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Anna moves the note "Trip plan" to the family "Home"
    Then Anna sees no links in the links of the note "Trip plan" in the family "Home"

  @wip
  Scenario: A link to a private event of someone else is refused
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal calendar named "Work"
    And Anna has an event "Private review" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    And Ben has a personal note "Review prep"
    When Ben tries to link the note "Review prep" to the event "Private review"
    Then Ben is told the event cannot be found

  @wip
  Scenario: A link to a note the person cannot see is refused
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Flight" in a family calendar of "Home"
    When Ben tries to link the note "Trip plan" to the event "Flight"
    Then Ben is told the note cannot be found

  @wip
  Scenario: The link picker of a note offers only the event and file types
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    When Anna opens the link picker of the note "Trip plan"
    Then Anna sees only the link picker types "Event" and "File"
