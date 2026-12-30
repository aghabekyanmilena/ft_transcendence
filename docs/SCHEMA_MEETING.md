# Database schema meeting

**Goal:** agree on all the database tables, so that everyone can build on the same ones.

The proposed tables are in [`schema-draft.prisma`](schema-draft.prisma): `users` and
`sessions`, which already exist, plus 16 new ones. **Before the meeting, read the section
with your name.** You will have to explain your tables at the evaluation.

## Decisions

The numbers match the `DECIDE` comments in the draft. Start with 2, 4 and 9: they affect
the most code and are the hardest to change later.

| # | The draft assumes | The alternative | Affects most | Decision |
|---|---|---|---|---|
| 1 | Friend requests must be accepted | Adding a friend works at once | Anush | |
| 2 | An artist is just a name, not a user account | Every uploader is an artist | Ani, Arina | |
| 3 | One genre per song, from a fixed list | Several genres per song, or free text | Ani, Arina | |
| 4 | Every logged-in user can play every song; only the uploader can edit or delete it | Songs can be private | Ani | |
| 5 | New table `playlist_members`: who can edit a playlist | Only the owner edits (not enough for module 9) | Arina, Milena | |
| 6 | A song can be in a playlist only once | The same song can be added again | Arina, Milena | |
| 7 | A room's current song, position and skip votes stay in server memory | Save them in the database | Milena | |
| 8 | New table `room_invites`: who can enter a private room | A secret link or code | Milena | |
| 9 | A play counts after 30 seconds, or at the end of a shorter song | Count it as soon as it starts | Everyone | |
| 10 | Deleting a song also deletes its plays, so past statistics change | Keep the plays without the song | Milena, Ani | |

**Needs an owner:** the backend route that saves a play (decision 9). Listening history
and the analytics dashboard both depend on it.

## Good to know

- **Friendships:** there is one row per pair of users, and the smaller user id always goes
  in `user1Id`. This stops two people creating two rows by sending each other a request at
  the same moment. The backend code must put the ids in that order, because the database
  does not check it.
- **Deleting a user** also deletes the songs they uploaded, which then disappear from
  other people's playlists.
- **Playlist order:** every edit must run in a transaction that locks the playlist first,
  so that two people editing at once cannot mix up the order.
- **Files:** deleting a row does not delete the audio or cover file. The backend must do it.

## After the meeting

1. Merge the `Anush` branch into `main`, because the new tables build on its migrations.
2. On a new branch, copy the agreed tables into `backend/prisma/schema.prisma`.
3. Run `make migrate name=full_schema`, then add the genre list to a migration, so that it
   also exists after a fresh clone and `make`.
4. Open one pull request with the schema and its migration. Everyone reviews it.
5. Add `playlist_members` and `room_invites` to the table list in `PROJECT.md` §5.
6. Delete `schema-draft.prisma`, so there is only one schema. Keep this file as the record
   of what was decided.
