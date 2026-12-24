# 0081. List mentionables endpoint and shared web mention code

- **Status:** Accepted

## Context

The web app offers a mention picker in list titles and item text. It needs the people who can see a list. [ADR 0066](0066-lists-module-data-model.md) section 4 defines who that is, and [ADR 0057](0057-note-mentions.md) sets the mention rules that notes and lists share. The share list is only for people who may manage a list, and the family member list does not include share recipients. The web app can import only `contracts`, `api-client`, `ui` and `units`, so it cannot use `@offgrid/mentions`, and its matching and picker logic lived in the notes folder.

## Decision

We will add `GET /lists/:id/mentionables`. It returns the user id and display name of every active person in the audience of a live list, without the caller, and no email address. The lists module decides the audience with the same read that stores mentions. A caller needs edit access: a view sharee is refused, and a list the caller cannot see is not found. A person with edit access therefore sees the names of the other people in the audience, including people who share no family with them. This is an exception to [ADR 0023](0023-display-names-visible-to-family-members.md) for the people who share a list, as [ADR 0057](0057-note-mentions.md) section 7 makes for notes.

A list that does not exist yet has no audience to read. The web app offers the other members of the chosen family from the family member list, and nobody for a personal list. The lists module still decides what is stored when the list is saved.

The web mention matching, picker state and name chip move to `apps/main-web/src/mentions/`, so notes and lists use one copy.

## Consequences

For an existing list, the picker offers the same audience that the lists module stores mentions from, apart from changes that have not reached the projections yet. A name that two people share is still offered, with a note that no notice is sent, and it stores no mention. For a new family list, a member whose account is not active can be offered and then stores no mention. A new field that offers mentions reuses the shared folder and needs only a way to load its people.
