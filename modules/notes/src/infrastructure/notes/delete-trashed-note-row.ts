import type { ModuleTransaction } from "@offgrid/db";

export const deleteTrashedNoteRow = async (
  tx: ModuleTransaction,
  noteId: string,
  trashedBefore?: Date,
): Promise<boolean> => {
  const result = await tx.notesNote.deleteMany({
    where: {
      noteId,
      deletedAt: trashedBefore === undefined ? { not: null } : { lt: trashedBefore },
    },
  });
  return result.count > 0;
};
