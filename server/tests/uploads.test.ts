import { PassThrough } from "node:stream";

import {
  v2 as cloudinary,
  type UploadApiErrorResponse,
  type UploadApiOptions,
  type UploadApiResponse,
  type UploadResponseCallback,
} from "cloudinary";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";

import User, { type UserDocument } from "../models/user.model.ts";
import { api, sessionOf, createUser } from "./helpers.ts";

const FOLDER_URL = "https://res.cloudinary.com/demo/image/upload/v1/nijatech_uploads";

let uploaded: string[];
let destroy: MockInstance;

// The library has several forms of this function; the server uses this one.
type UploadStream = (options: UploadApiOptions, done: UploadResponseCallback) => PassThrough;
const replaceUpload = (upload: UploadStream) =>
  vi.spyOn(cloudinary.uploader, "upload_stream").mockImplementation(upload as never);

// Only the calls to Cloudinary's servers are replaced.
beforeEach(() => {
  uploaded = [];
  replaceUpload((options, done) => {
    const stream = new PassThrough();
    stream.resume();
    stream.on("end", () => {
      uploaded.push(options.public_id!);
      const public_id = `nijatech_uploads/${options.public_id}`;
      done(undefined, {
        public_id,
        bytes: 1,
        secure_url: `${FOLDER_URL}/${options.public_id}.${options.format}`,
      } as UploadApiResponse);
    });
    return stream;
  });
  destroy = vi.spyOn(cloudinary.uploader, "destroy").mockImplementation((_id, ...rest) => {
    rest.findLast((arg) => typeof arg === "function")?.(null, { result: "ok" });
    return Promise.resolve({ result: "ok" });
  });
});

afterEach(() => vi.restoreAllMocks());

const upload = (user: UserDocument, { size = 10, type = "image/png", name = "me.png" } = {}) =>
  api()
    .put("/api/auth/profile/avatar")
    .set(sessionOf(user))
    .attach("image", Buffer.alloc(size), { filename: name, contentType: type });

const MB = 1024 * 1024;

describe("avatar uploads", () => {
  it.each([["image/png"], ["image/jpeg"], ["image/webp"], ["image/heic"]])(
    "accepts %s",
    async (type) => {
      const user = await createUser();

      const res = await upload(user, { type, size: 2 * MB });

      expect(res.status).toBe(200);
      expect((await User.findById(user._id))!.avatar).toBe(res.body.avatar);
    },
  );

  it("refuses a file over 2 MB and says why", async () => {
    const user = await createUser();

    const res = await upload(user, { size: 2 * MB + 1 });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain("2 MB");
    expect((await User.findById(user._id))!.avatar).toBe("");
    expect(uploaded).toEqual([]);
  });

  it.each([["image/svg+xml"], ["application/pdf"], ["text/html"]])(
    "refuses %s without uploading it",
    async (type) => {
      const res = await upload(await createUser(), { type });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: expect.any(String) });
      expect(uploaded).toEqual([]);
    },
  );

  it("gives uploads made in the same millisecond different names", async () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.now());

    await upload(await createUser());
    await upload(await createUser());

    expect(new Set(uploaded).size).toBe(2);
  });
});

describe("a picture sent with the profile", () => {
  const save = (user: UserDocument) =>
    api()
      .put("/api/auth/profile")
      .set(sessionOf(user))
      .field("name", "New name")
      .attach("avatar", Buffer.alloc(10), { filename: "me.png", contentType: "image/png" });

  it("is saved and replaces the old one", async () => {
    const user = await createUser({ avatar: `${FOLDER_URL}/avatar-old.jpg` });

    const res = await save(user);

    expect(res.status).toBe(200);
    expect(res.body.avatar).toContain(uploaded[0]);
    expect(await User.findById(user._id)).toMatchObject({
      name: "New name",
      avatar: res.body.avatar,
    });
    expect(destroy.mock.calls.map(([id]) => id)).toEqual(["nijatech_uploads/avatar-old"]);
  });
});

describe("a picture that can't be saved", () => {
  it("is not sent to Cloudinary when another field is wrong", async () => {
    const res = await api()
      .put("/api/auth/profile")
      .set(sessionOf(await createUser()))
      .field("name", "")
      .attach("avatar", Buffer.alloc(10), { filename: "me.png", contentType: "image/png" });

    expect(res.status).toBe(400);
    expect(uploaded).toEqual([]);
  });

  it("is not sent to Cloudinary when the current password is wrong", async () => {
    const res = await api()
      .put("/api/auth/profile")
      .set(sessionOf(await createUser()))
      .field("password", "brand-new-password")
      .field("currentPassword", "not-my-password")
      .attach("avatar", Buffer.alloc(10), { filename: "me.png", contentType: "image/png" });

    expect(res.status).toBe(400);
    expect(uploaded).toEqual([]);
  });

  it("keeps the old one when Cloudinary fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    replaceUpload((_options, done) => {
      const stream = new PassThrough();
      stream.resume();
      stream.on("end", () =>
        done({ message: "Cloudinary is down", http_code: 500 } as UploadApiErrorResponse),
      );
      return stream;
    });
    const user = await createUser({ avatar: `${FOLDER_URL}/avatar-old.jpg` });

    const res = await upload(user);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ message: "Server xətası" });
    expect((await User.findById(user._id))!.avatar).toBe(user.avatar);
    expect(destroy).not.toHaveBeenCalled();
  });
});

describe("replaced avatars", () => {
  it("deletes the previous picture from Cloudinary", async () => {
    const user = await createUser({ avatar: `${FOLDER_URL}/avatar-old.jpg` });

    expect((await upload(user)).status).toBe(200);

    expect(destroy).toHaveBeenCalledOnce();
    expect(destroy.mock.calls[0][0]).toBe("nijatech_uploads/avatar-old");
  });

  it.each([[""], ["https://example.com/nijatech_uploads.png"]])(
    "deletes nothing when the previous picture was %j",
    async (avatar) => {
      await upload(await createUser({ avatar }));

      expect(destroy).not.toHaveBeenCalled();
    },
  );

  it("still saves the new picture when deleting the old one fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    destroy.mockRejectedValue(new Error("Cloudinary is down"));
    const user = await createUser({ avatar: `${FOLDER_URL}/avatar-old.jpg` });

    const res = await upload(user);

    expect(res.status).toBe(200);
    expect((await User.findById(user._id))!.avatar).toBe(res.body.avatar);
  });
});

describe("removing the avatar", () => {
  const remove = (user: UserDocument) =>
    api().delete("/api/auth/profile/avatar").set(sessionOf(user));

  it("clears it and deletes the picture from Cloudinary", async () => {
    const user = await createUser({ avatar: `${FOLDER_URL}/avatar-old.jpg`, phone: "123" });
    const other = await createUser({ avatar: `${FOLDER_URL}/avatar-other.jpg` });

    const res = await remove(user);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ _id: user.id, avatar: "" });
    expect(await User.findById(user._id)).toMatchObject({ avatar: "", phone: "123" });
    expect((await User.findById(other._id))!.avatar).toBe(other.avatar);
    expect(destroy.mock.calls.map(([id]) => id)).toEqual(["nijatech_uploads/avatar-old"]);
  });

  it("is fine when there is no picture", async () => {
    const res = await remove(await createUser());

    expect(res.status).toBe(200);
    expect(res.body.avatar).toBe("");
    expect(destroy).not.toHaveBeenCalled();
  });

  it("still clears it when Cloudinary fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    destroy.mockRejectedValue(new Error("Cloudinary is down"));
    const user = await createUser({ avatar: `${FOLDER_URL}/avatar-old.jpg` });

    expect((await remove(user)).status).toBe(200);
    expect((await User.findById(user._id))!.avatar).toBe("");
  });
});
