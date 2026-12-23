// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getInlineFileUrl, listDrives, uploadFile } from "../../../../files/files-api.js";
import { MealCoverField } from "./meal-cover-field.js";

vi.mock("../../../../files/files-api.js", () => ({
  getInlineFileUrl: vi.fn(),
  listDrives: vi.fn(),
  uploadFile: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
});

describe("MealCoverField", () => {
  it("shows who can see the photo and offers no removal without one", () => {
    render(<MealCoverField coverFileId={undefined} onChange={vi.fn()} />);

    expect(screen.getByTestId("meal-cover-notice")).toHaveTextContent(
      "Everyone with an account on this server can see this photo",
    );
    expect(screen.queryByTestId("meal-cover-remove")).not.toBeInTheDocument();
  });

  it("selects the uploaded photo", async () => {
    vi.mocked(listDrives).mockResolvedValue([{ id: "mine", familyId: null }] as unknown as Awaited<
      ReturnType<typeof listDrives>
    >);
    vi.mocked(uploadFile).mockResolvedValue({ id: "photo-1" } as unknown as Awaited<
      ReturnType<typeof uploadFile>
    >);
    const onChange = vi.fn();
    render(<MealCoverField coverFileId={undefined} onChange={onChange} />);

    fireEvent.change(screen.getByTestId("meal-cover-upload-input"), {
      target: { files: [new File(["x"], "pizza.jpg", { type: "image/jpeg" })] },
    });

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("photo-1"));
  });

  it("keeps a photo the person cannot read until they remove it", async () => {
    vi.mocked(getInlineFileUrl).mockRejectedValue(new Error("gone"));
    const onChange = vi.fn();
    render(<MealCoverField coverFileId="photo-1" onChange={onChange} />);

    expect(await screen.findByText("This photo is not available to you")).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("meal-cover-remove"));

    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
