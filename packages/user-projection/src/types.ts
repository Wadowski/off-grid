// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FailurePolicy, HandlerContext } from "@offgrid/event-bus";

export interface UserNameChange {
  readonly userId: string;
  readonly displayName: string;
  readonly sourceVersion: number;
}

export interface UserNameTableAccess<Tx> {
  findSourceVersion(tx: Tx, userId: string): Promise<number | null>;
  write(tx: Tx, change: UserNameChange): Promise<void>;
}

export interface UserNameStore<Tx> extends UserNameTableAccess<Tx> {
  setUserContext(tx: Tx, userId: string): Promise<void>;
}

export interface UserNameEvent {
  readonly payload: { readonly userId: string; readonly displayName: string };
  readonly sourceVersion: number;
}

export type UserNameHandler = (change: UserNameChange, context: HandlerContext) => Promise<void>;

export interface UserNameSubscriptionsOptions {
  readonly prefix: string;
  readonly runAs: string;
  readonly onFailure?: FailurePolicy;
  readonly handle: UserNameHandler;
}
