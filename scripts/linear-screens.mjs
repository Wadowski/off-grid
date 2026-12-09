#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const LINEAR_API = "https://api.linear.app/graphql";
const { fetch } = globalThis;

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const featureSlugsFromSources = (sources) =>
  new Set(
    sources
      .map((source) => /^\s*Feature:\s*(.+?)\s*$/m.exec(source)?.[1])
      .filter(Boolean)
      .map(slug),
  );

const selectScreens = (screens, featureSlugs) =>
  screens.filter((screen) => featureSlugs.has(screen.feature));

const buildCommentBody = ({ branch, sha, uploads }) => {
  const lines = [`UI screenshots (${branch}, ${sha.slice(0, 7)})`, ""];
  for (const { name, url } of uploads) {
    lines.push(`**${name}**`, "", `![${name}](${url})`, "");
  }
  return lines.join("\n");
};

const titleFor = (screen) => `${screen.feature} / ${screen.screen}`;

const sheetPathFor = (manifestFile, screen) =>
  join(dirname(manifestFile), screen.feature, `${screen.screen}-sheet.png`);

const graphql = async (apiKey, query, variables) => {
  const response = await fetch(LINEAR_API, {
    method: "POST",
    headers: { Authorization: apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json();
  if (!response.ok || body.errors) {
    const message = body.errors?.map((error) => error.message).join("; ") ?? response.statusText;
    throw new Error(`Linear API: ${message}`);
  }
  return body.data;
};

const FILE_UPLOAD_MUTATION = `
  mutation ($contentType: String!, $filename: String!, $size: Int!) {
    fileUpload(contentType: $contentType, filename: $filename, size: $size) {
      success
      uploadFile {
        uploadUrl
        assetUrl
        headers {
          key
          value
        }
      }
    }
  }
`;

const uploadSheet = async (apiKey, file) => {
  const bytes = readFileSync(file);
  const filename = basename(file);
  const data = await graphql(apiKey, FILE_UPLOAD_MUTATION, {
    contentType: "image/png",
    filename,
    size: bytes.length,
  });
  const { uploadUrl, assetUrl, headers } = data.fileUpload.uploadFile;
  const putHeaders = Object.fromEntries(headers.map(({ key, value }) => [key, value]));
  if (!Object.keys(putHeaders).some((key) => key.toLowerCase() === "content-type")) {
    putHeaders["Content-Type"] = "image/png";
  }
  const put = await fetch(uploadUrl, { method: "PUT", headers: putHeaders, body: bytes });
  if (!put.ok) {
    const detail = (await put.text().catch(() => "")).slice(0, 300);
    throw new Error(`upload of ${filename} failed: HTTP ${put.status} ${detail}`.trimEnd());
  }
  return assetUrl;
};

const ISSUE_ID_QUERY = `
  query ($id: String!) {
    issue(id: $id) {
      id
    }
  }
`;

const COMMENT_CREATE_MUTATION = `
  mutation ($input: CommentCreateInput!) {
    commentCreate(input: $input) {
      success
      comment {
        url
      }
    }
  }
`;

const postComment = async (apiKey, issueKey, body) => {
  const issue = await graphql(apiKey, ISSUE_ID_QUERY, { id: issueKey });
  const data = await graphql(apiKey, COMMENT_CREATE_MUTATION, {
    input: { issueId: issue.issue.id, body },
  });
  return data.commentCreate.comment.url;
};

const changedFeatureSources = (base) =>
  execFileSync("git", ["diff", "--name-only", `${base}...HEAD`, "--", "*.feature"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean)
    .map((path) => readFileSync(path, "utf8"));

const argValue = (args, name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};

const main = async () => {
  const args = process.argv.slice(2);
  const manifestFile = argValue(args, "--manifest");
  const base = argValue(args, "--base");
  const issueKey = argValue(args, "--issue");
  const branch = argValue(args, "--branch");
  const sha = argValue(args, "--sha");
  const apiKey = process.env.LINEAR_API_KEY;
  if (!manifestFile || !base || !issueKey || !branch || !sha) {
    console.error(
      "usage: linear-screens --manifest <file> --base <ref> --issue <KEY> --branch <name> --sha <sha>",
    );
    return 2;
  }
  if (!apiKey) {
    console.error("linear-screens: LINEAR_API_KEY is not set");
    return 1;
  }

  const { screens } = JSON.parse(readFileSync(manifestFile, "utf8"));
  const featureSlugs = featureSlugsFromSources(changedFeatureSources(base));
  const selected = selectScreens(screens, featureSlugs);
  if (selected.length === 0) {
    console.log("linear-screens: no captured screen belongs to a changed feature; nothing posted");
    return 0;
  }

  const uploads = [];
  for (const screen of selected) {
    const url = await uploadSheet(apiKey, sheetPathFor(manifestFile, screen));
    uploads.push({ name: titleFor(screen), url });
  }
  const body = buildCommentBody({ branch, sha, uploads });
  const commentUrl = await postComment(apiKey, issueKey, body);
  console.log(`linear-screens: posted ${uploads.length} screens to ${issueKey}: ${commentUrl}`);
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await main();
}
